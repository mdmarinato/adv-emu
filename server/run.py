"""Serve ADV-emu locally and manage one QEMU ESP32-S3 session."""

import argparse
from collections import deque
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess
from tempfile import TemporaryDirectory
import threading
from urllib.parse import unquote, urlsplit
from uuid import uuid4

from server.flash import FLASH_SIZE, ImageError, Profile, build_flash
from server import qmp, runtime
from server.media import ScratchCard

ROOT = Path(__file__).resolve().parents[1]
SERIAL_LIMIT = 32768
CONSOLE_PORTS = {
    "uart0": ("-serial", "stdio"),
    "usb-serial-jtag": ("-serial", "null", "-serial", "null", "-serial", "null", "-serial", "stdio"),
}
PAGES_ORIGIN = "https://mdmarinato.github.io"
API_METHODS = {
    "/api/state": "GET",
    "/api/panel": "GET",
    "/api/key": "POST",
    "/api/reset": "POST",
    "/api/run/app": "POST",
    "/api/run/flash": "POST",
    "/api/input": "POST",
    "/api/stop": "POST",
}

PANEL_KEYS = set("abcdefghijklmnopqrstuvwxyz0123456789") | {
    "ret", "esc", "up", "down", "left", "right", "backspace", "tab", "spc",
    "minus", "equal", "bracket_left", "bracket_right", "backslash",
    "semicolon", "apostrophe", "grave_accent", "comma", "dot", "slash",
    "menu", "shift", "ctrl", "alt", "alt_r", "f1",
}


class UploadCancelled(ImageError):
    """A Stop operation invalidated this upload before it could start."""


class Session:
    def __init__(self, qemu, profile, console="uart0", cardputer=False):
        self.qemu = qemu
        self.profile = profile
        self.console = console
        self.cardputer = cardputer
        self.card = ScratchCard()
        self.directory = None
        self.lock = threading.Lock()
        self.lifecycle = threading.Lock()
        self.run_fence = uuid4().hex
        self.process = None
        self.serial = bytearray()
        self.pending_serial = b""
        self.qemu_error = None
        if not qemu:
            self.qemu_error = "QEMU unavailable. Install Espressif QEMU or specify --qemu."
        else:
            try:
                runtime.check(qemu, patched=self.cardputer or self.console == "usb-serial-jtag")
            except ImageError as error:
                self.qemu_error = str(error)
        self.screen = None
        self.audio = deque(maxlen=96)
        self.audio_cursor = 0
        self.generation = 0
        self.rom_boots = 0
        self.guest_assertions = 0
        self.bridge_detected = False

    def current_fence(self):
        with self.lock:
            return self.run_fence

    def start(self, data, kind, *, fence=None):
        if fence is None:
            fence = self.current_fence()
        with self.lifecycle:
            # Check under the same lifecycle lock as Stop. A queued or partly
            # uploaded request cannot create a guest after Stop acknowledges.
            if fence != self.current_fence():
                raise UploadCancelled("Upload cancelled by Stop. Select Run to start again.")
            if not self.qemu:
                raise ImageError("QEMU is unavailable. Install Espressif QEMU or specify --qemu.")
            flash = build_flash(data, kind, self.profile)
            try:
                runtime.check(self.qemu, patched=self.cardputer or self.console == "usb-serial-jtag")
            except ImageError as error:
                with self.lock:
                    self.qemu_error = str(error)
                raise
            with self.lock:
                self.qemu_error = None
            directory = TemporaryDirectory(prefix="adv-emu-")
            path = Path(directory.name) / "flash.bin"
            try:
                path.write_bytes(flash)
                # QEMU stores block 2 after two six-word blocks. Seed its ADC
                # calibration version so ESP-IDF can boot without a modeled ADC.
                efuses = bytearray(1024)
                efuses[64] = 1  # ESP32-S3 BLK_VERSION_MAJOR, block 2 bit 128
                (path.parent / "efuse.bin").write_bytes(efuses)
                self._stop()
                board = "esp32s3,cardputer-adv=on" if self.cardputer else "esp32s3"
                monitor = ("-qmp", "unix:qmp.sock,server=on,wait=off") if self.cardputer else ()
                process = subprocess.Popen([
                    self.qemu, "-machine", board, "-display", "none", "-monitor", "none", *monitor,
                    *CONSOLE_PORTS[self.console], "-nic", "none", "-drive", "file=flash.bin,if=mtd,format=raw",
                    "-drive", "file=efuse.bin,if=none,format=raw,id=efuse",
                    "-global", "driver=nvram.esp32s3.efuse,property=drive,value=efuse",
                ], cwd=directory.name, stdin=subprocess.PIPE,
                    stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
            except BaseException:
                directory.cleanup()
                raise
            with self.lock:
                self.card = ScratchCard()
                self.process = process
                self.directory = path.parent
                self.generation += 1
                self.serial.clear()
                self.pending_serial = b""
                self.screen = None
                self.audio.clear()
                self.audio_cursor = 0
                self.rom_boots = 0
                self.guest_assertions = 0
                self.bridge_detected = False
                os.set_blocking(process.stdin.fileno(), False)
            threading.Thread(target=self.record, args=(process, directory), daemon=True).start()

    def record(self, process, directory):
        pending = bytearray()
        try:
            with process.stdout:
                while chunk := process.stdout.read1(4096):
                    pending.extend(chunk)
                    lines = pending.split(b"\n")
                    pending = lines.pop()
                    with self.lock:
                        if self.process is process:
                            for line in lines:
                                self.record_line(process, line)
                            if len(pending) > SERIAL_LIMIT:
                                self.append_serial(pending)
                                pending.clear()
                            # Expose ordinary prompts immediately without duplicating
                            # bytes when their line later completes. Keep incomplete
                            # UART bridge packets private until record_line parses them.
                            self.pending_serial = self.serial_preview(pending)
            with self.lock:
                if self.process is process:
                    self.append_serial(self.serial_preview(pending))
                    self.pending_serial = b""
        finally:
            process.wait()
            with self.lock:
                process.stdin.close()
            directory.cleanup()

    @staticmethod
    def serial_preview(pending):
        bridge = b"ADVEMU "
        if pending.startswith(bridge) or bridge.startswith(pending):
            return b""
        return bytes(pending)

    def append_serial(self, message):
        self.serial.extend(message)
        del self.serial[:max(0, len(self.serial) - SERIAL_LIMIT)]

    def record_line(self, process, line):
        if line.startswith(b"ESP-ROM:esp32s3-"):
            self.rom_boots += 1
            self.bridge_detected = False
            self.screen = None
            self.audio.clear()
        elif line.lstrip().startswith(b"assert failed:"):
            self.guest_assertions += 1
        if line.rstrip(b"\r") == b"ADVEMU READY 1":
            self.bridge_detected = True
            self.screen = None
            self.audio.clear()
            self.append_serial(b"ADV-emu UART bridge detected.\n")
            try:
                os.write(process.stdin.fileno(), b"ADVEMU START 1\n")
            except OSError as error:
                self.append_serial(f"UART handshake failed: {error}\n".encode())
        elif line.startswith(b"ADVEMU LCD ") and len(line) < 140:
            try:
                self.screen = line[11:].decode("ascii").rstrip("\r").split("|", 2)
            except UnicodeDecodeError:
                self.append_serial(line + b"\n")
        elif self.bridge_detected and line.startswith(b"ADVEMU SD "):
            reply = self.card.request(line[10:])
            try:
                packet = b"ADVEMU SD " + reply + b"\n"
                if os.write(process.stdin.fileno(), packet) != len(packet):
                    self.append_serial(b"Incomplete SD reply.\n")
            except OSError:
                self.append_serial(b"Could not send SD reply.\n")
        elif self.bridge_detected and line.startswith(b"ADVEMU PCM16 "):
            data = line[13:].rstrip(b"\r")
            if len(data) == 1024 and all(c in b"0123456789abcdefABCDEF" for c in data):
                self.audio.append(data.decode("ascii"))
                self.audio_cursor += 1
        elif line.startswith(b"ADVEMU PCM ") and len(line.rstrip(b"\r")) == 523:
            try:
                audio = bytes.fromhex(line[11:].decode("ascii"))
            except (UnicodeDecodeError, ValueError):
                return
            if len(audio) == 256:
                self.audio.append(audio.hex())
                self.audio_cursor += 1
        else:
            self.append_serial(line + b"\n")

    def input(self, data):
        with self.lock:
            process = self.process
            if not process or process.poll() is not None:
                raise ImageError("Run a firmware before sending serial input.")
            try:
                written = os.write(process.stdin.fileno(), data)
            except BlockingIOError:
                raise ImageError("Serial input is busy. Try again.") from None
            if written != len(data):
                raise ImageError("Serial input was only partially accepted.")

    def _stop(self):
        with self.lock:
            process = self.process
        if process and process.poll() is None:
            process.terminate()
            try:
                process.wait(timeout=2)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait()

    def stop(self):
        with self.lifecycle:
            with self.lock:
                self.run_fence = uuid4().hex
            self._stop()

    def monitor(self, operation):
        with self.lifecycle:
            if not self.cardputer or self.process is None or self.process.poll() is not None:
                raise ImageError("Run firmware with the native Cardputer profile first.")
            return operation(self.directory)

    def state(self, audio_from=None):
        with self.lock:
            code = self.process.poll() if self.process else None
            first = self.audio_cursor - len(self.audio)
            offset = max(0, audio_from - first) if audio_from is not None else len(self.audio)
            return {
                "generation": self.generation,
                "runFence": self.run_fence,
                "lcd": self.screen,
                "audio": list(self.audio)[offset:],
                "audioCursor": self.audio_cursor,
                "running": self.process is not None and code is None,
                "exitCode": code,
                "serial": (self.serial + self.pending_serial)[-SERIAL_LIMIT:].decode("utf-8", errors="replace"),
                "qemuAvailable": self.qemu_error is None,
                "qemuError": self.qemu_error,
                "applicationProfile": self.profile is not None,
                "romBoots": self.rom_boots,
                "guestAssertions": self.guest_assertions,
                "bridgeDetected": self.bridge_detected,
                "consoleTransport": self.console,
                "nativePanel": self.cardputer,
            }


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def pages_request(self):
        return (
            getattr(self.server, "allow_pages", False)
            and self.headers.get("Origin") == PAGES_ORIGIN
            and urlsplit(self.path).path in API_METHODS
        )

    def valid_origin(self, *, api=False):
        port = self.server.server_port
        hosts = {f"127.0.0.1:{port}", f"localhost:{port}"}
        origin = self.headers.get("Origin")
        return self.headers.get("Host") in hosts and (
            not origin or origin in {f"http://{h}" for h in hosts}
            or (api and self.pages_request())
        )

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        if urlsplit(getattr(self, "path", "")).path in API_METHODS:
            self.send_header("Vary", "Origin")
            if self.pages_request() and self.valid_origin(api=True):
                self.send_header("Access-Control-Allow-Origin", PAGES_ORIGIN)
        super().end_headers()

    def do_OPTIONS(self):
        path = urlsplit(self.path).path
        requested_method = self.headers.get("Access-Control-Request-Method")
        allowed_method = API_METHODS.get(path)
        headers = {header.strip().lower() for header in
                   self.headers.get("Access-Control-Request-Headers", "").split(",") if header.strip()}
        if (not self.pages_request() or not self.valid_origin(api=True)
                or allowed_method is None or requested_method != allowed_method
                or headers - {"content-type"}):
            self.reply(403, {"error": "This origin or API request is not allowed."})
            return
        self.send_response(204)
        # Emit the server's fixed API policy, never the request header value.
        self.send_header("Access-Control-Allow-Methods", allowed_method)
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        if self.headers.get("Access-Control-Request-Private-Network") == "true":
            self.send_header("Access-Control-Allow-Private-Network", "true")
        self.end_headers()

    def reply(self, status, payload):
        body = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urlsplit(self.path).path
        if not self.valid_origin(api=path in ("/api/state", "/api/panel")):
            self.reply(403, {"error": "Open ADV-emu on localhost or enable GitHub Pages access."})
        elif path == "/api/state":
            query = urlsplit(self.path).query
            offset = query.removeprefix("audio=")
            if query and not (query.startswith("audio=") and offset.isascii() and offset.isdecimal() and len(offset) < 16):
                self.reply(400, {"error": "Invalid audio cursor."})
                return
            self.reply(200, self.server.session.state(int(offset) if query else None))
        elif path == "/api/panel":
            try:
                png = self.server.session.monitor(qmp.panel_png)
            except (ImageError, OSError, ValueError) as error:
                self.reply(409, {"error": str(error)})
                return
            self.send_response(200)
            self.send_header("Content-Type", "image/png")
            self.send_header("Content-Length", str(len(png)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(png)
        else:
            super().do_GET()

    def send_head(self):
        # Serve UI files only, including its existing JavaScript examples and artwork.
        path = unquote(urlsplit(self.path).path)
        allowed = path in ("/", "/index.html") or path.startswith(
            ("/css/", "/src/", "/assets/", "/firmware/examples/")
        )
        # Local UI folders can also contain ignored files in a development
        # checkout. Do not expose dotfiles, aliases or platform-specific path
        # separators. "/" is an explicit index, never a directory listing.
        if (not self.valid_origin() or not allowed or "\\" in path or ":" in path
                or "\x00" in path or any(part.startswith(".") for part in path.split("/"))):
            self.send_error(404)
            return None
        candidate = ROOT / (path.lstrip("/") if path != "/" else "index.html")
        try:
            target = candidate.resolve(strict=True)
            safe = target == candidate and target.is_relative_to(ROOT) and target.is_file()
        except (OSError, RuntimeError, ValueError):
            safe = False
        if not safe:
            self.send_error(404)
            return None
        return super().send_head()

    def log_request(self, code="-", size="-"):
        if urlsplit(self.path).path not in ("/api/state", "/api/panel"):
            super().log_request(code, size)

    def do_POST(self):
        if not self.valid_origin(api=True):
            self.reply(403, {"error": "Open ADV-emu on localhost or enable GitHub Pages access."})
            return
        session = self.server.session
        try:
            if self.path == "/api/stop":
                session.stop()
            elif self.path == "/api/reset":
                session.monitor(lambda directory: qmp.command(directory, "system_reset"))
            elif self.path == "/api/key":
                size = int(self.headers.get("Content-Length", "0"))
                if self.headers.get_content_type() != "application/octet-stream" or not 0 < size <= 24:
                    raise ImageError("Send one Cardputer key code.")
                self.connection.settimeout(2)
                payload = self.rfile.read(size)
                if len(payload) != size:
                    raise ImageError("Incomplete Cardputer key code.")
                key = payload.decode("ascii")
                if key not in PANEL_KEYS:
                    raise ImageError("Unknown Cardputer key code.")
                session.monitor(lambda directory: qmp.command(directory, "send-key",
                                keys=[{"type": "qcode", "data": key}],
                                **{"hold-time": 500 if key == "f1" else 90}))
            elif self.path == "/api/input":
                if self.headers.get_content_type() != "application/octet-stream":
                    self.reply(415, {"error": "Send plain serial bytes."})
                    return
                size = int(self.headers.get("Content-Length", "0"))
                if not 0 < size <= 1024:
                    raise ImageError("Enter up to 1024 bytes of serial input.")
                self.connection.settimeout(15)
                data = self.rfile.read(size)
                if len(data) != size:
                    raise ImageError("Incomplete serial input.")
                session.input(data)
            elif urlsplit(self.path).path in ("/api/run/app", "/api/run/flash"):
                target = urlsplit(self.path)
                # Current clients carry a server-issued fence, so even handler
                # scheduling after Stop cannot revive an earlier upload. Legacy
                # clients snapshot it before the body read for compatibility.
                if target.query:
                    fence = target.query.removeprefix("fence=")
                    if (not target.query.startswith("fence=") or len(fence) != 32
                            or any(c not in "0123456789abcdef" for c in fence)):
                        raise ImageError("Invalid upload fence.")
                else:
                    fence = session.current_fence()
                if self.headers.get_content_type() != "application/octet-stream":
                    self.reply(415, {"error": "Upload a binary file."})
                    return
                size = int(self.headers.get("Content-Length", "0"))
                if not 0 < size <= FLASH_SIZE:
                    raise ImageError("Select a binary between 1 byte and 8 MiB.")
                self.connection.settimeout(15)
                data = self.rfile.read(size)
                if len(data) != size:
                    raise ImageError("Incomplete upload.")
                session.start(data, target.path.rsplit("/", 1)[1], fence=fence)
            else:
                self.reply(404, {"error": "Unknown endpoint."})
                return
            self.reply(200, session.state())
        except UploadCancelled as error:
            self.reply(409, {"error": str(error)})
        except ValueError as error:
            self.reply(400, {"error": str(error)})
        except OSError as error:
            self.log_error("QEMU request failed: %s", error)
            self.reply(500, {"error": "Could not start or stop QEMU. Check the local server log."})


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check QEMU and exit without starting the server")
    parser.add_argument("--port", type=int, default=3003)
    parser.add_argument("--qemu", default="qemu-system-xtensa")
    parser.add_argument("--console", choices=CONSOLE_PORTS, default="uart0",
                        help="USB Serial/JTAG requires the ADV-emu QEMU patch")
    parser.add_argument("--cardputer", action="store_true",
                        help="Enable the native panel and keypad in the patched QEMU")
    parser.add_argument("--profile", type=Path, help="Directory with bootloader.bin and partitions.bin")
    parser.add_argument("--allow-pages", action="store_true", help=f"Allow the web interface at {PAGES_ORIGIN}")
    args = parser.parse_args()
    if args.cardputer and (os.name == "nt" or not hasattr(socket, "AF_UNIX")):
        parser.error("The native Cardputer profile requires a Unix socket host.")
    try:
        profile = Profile.read(args.profile) if args.profile else None
    except (ImageError, OSError) as error:
        parser.error(str(error))
    qemu = shutil.which(args.qemu)
    if args.check:
        if not qemu:
            parser.error("QEMU not found. Specify --qemu or use the JavaScript runner.")
        try:
            print(runtime.check(qemu, patched=args.cardputer or args.console == "usb-serial-jtag"))
        except ImageError as error:
            parser.error(str(error))
        return
    session = Session(str(Path(qemu).resolve()) if qemu else None, profile, args.console, args.cardputer)
    with ThreadingHTTPServer(("127.0.0.1", args.port), Handler) as server:
        server.session = session
        server.allow_pages = args.allow_pages
        print(f"ADV-emu at http://127.0.0.1:{server.server_port}", flush=True)
        if session.qemu_error:
            print(f"{session.qemu_error} The JavaScript runner is still available.", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
        finally:
            session.stop()


if __name__ == "__main__":
    main()
