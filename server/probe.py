"""Record boot evidence for a local ESP32-S3 image using the same QEMU runner as the web UI."""

import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import time

from server import qmp
from server.flash import FLASH_SIZE, ImageError, Profile
from server.run import CONSOLE_PORTS, Session


def observe(session, seconds):
    deadline = time.monotonic() + seconds
    remaining = seconds
    while remaining > 0 and session.state()["running"]:
        time.sleep(min(remaining, .1))
        remaining = deadline - time.monotonic()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("image", type=Path)
    parser.add_argument("--format", choices=("flash", "app"), default="flash")
    parser.add_argument("--profile", type=Path, help="Matching application flash profile directory")
    parser.add_argument("--qemu", default="qemu-system-xtensa")
    parser.add_argument("--console", choices=CONSOLE_PORTS, default="uart0",
                        help="USB Serial/JTAG requires the ADV-emu QEMU patch")
    parser.add_argument("--cardputer", action="store_true", help="Use the patched native cardputer profile")
    parser.add_argument("--seconds", type=int, default=6, choices=range(1, 61), metavar="1-60")
    parser.add_argument("--expect-sha256", help="Reject the image if it differs from this SHA-256")
    parser.add_argument("--uart-line", help="Send one line to the guest console halfway through the observation")
    args = parser.parse_args()
    qemu = shutil.which(args.qemu)
    if not qemu:
        parser.error("QEMU is unavailable. Install Espressif QEMU or specify --qemu.")
    line = None
    if args.uart_line is not None:
        line = args.uart_line.encode("utf-8") + b"\n"
        if len(line) > 1024 or b"\r" in line or b"\n" in line[:-1]:
            parser.error("--uart-line expects one line of up to 1023 bytes.")

    session = None
    try:
        with args.image.open("rb") as file:
            image = file.read(FLASH_SIZE + 1)
        if len(image) > FLASH_SIZE:
            raise ImageError("Firmware must fit in the Cardputer ADV's 8 MiB flash.")
        digest = hashlib.sha256(image).hexdigest()
        if args.expect_sha256 and digest != args.expect_sha256.lower():
            raise ImageError(f"Image SHA-256 mismatch. Read {digest}.")
        profile = Profile.read(args.profile) if args.profile else None
        qemu = str(Path(qemu).resolve())
        version = subprocess.check_output([qemu, "--version"], timeout=5, text=True).strip()
        if not version:
            raise ImageError("QEMU returned no version information.")
        session = Session(qemu, profile, args.console, args.cardputer)
        session.start(image, args.format)
        uart_write = None
        if line is None:
            observe(session, args.seconds)
        else:
            observe(session, args.seconds / 2)
            try:
                session.input(line)
                uart_write = {"acceptedByRunner": True}
            except (ImageError, OSError) as error:
                uart_write = {"acceptedByRunner": False, "error": str(error)}
            observe(session, args.seconds / 2)
        state = session.state()
        panel_digest = None
        if args.cardputer and state["running"]:
            panel_digest = hashlib.sha256(session.monitor(qmp.panel_png)).hexdigest()
        print(json.dumps({
            "image": args.image.name,
            "sha256": digest,
            "format": args.format,
            "profile": None if profile is None else {
                "bootloaderSha256": hashlib.sha256(profile.bootloader).hexdigest(),
                "partitionsSha256": hashlib.sha256(profile.table).hexdigest(),
            },
            "qemu": version.splitlines()[0],
            "consoleTransport": args.console,
            "observationSeconds": args.seconds,
            "qemuRunningAtEnd": state["running"],
            "exitCode": state["exitCode"],
            "romBoots": state["romBoots"],
            "guestAssertions": state["guestAssertions"],
            "bridgeDetected": state["bridgeDetected"],
            "lcd": state["lcd"],
            "nativePanelSha256": panel_digest,
            "pcmBlocks": state["audioCursor"],
            "consoleWrite": uart_write,
            "uart0Write": uart_write if args.console == "uart0" else None,
            "serialTail": state["serial"],
        }, indent=2))
    except (ImageError, OSError, subprocess.SubprocessError) as error:
        parser.exit(1, f"{parser.prog}: {error}\n")
    finally:
        if session is not None:
            session.stop()


if __name__ == "__main__":
    main()
