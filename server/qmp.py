"""Private QEMU monitor connection for a native Cardputer panel and keypad."""

import json
import socket
import struct
import zlib


def command(directory, name, **arguments):
    with socket.socket(socket.AF_UNIX) as monitor:
        monitor.settimeout(2)
        monitor.connect(str(directory / "qmp.sock"))
        with monitor.makefile("rwb") as stream:
            if "QMP" not in json.loads(stream.readline()):
                raise OSError("Expected a QEMU monitor greeting.")

            def execute(action, args):
                stream.write(json.dumps({"execute": action, "arguments": args}).encode() + b"\n")
                stream.flush()
                while reply := stream.readline():
                    response = json.loads(reply)
                    if "error" in response:
                        raise OSError(response["error"]["desc"])
                    if "return" in response:
                        return
                raise OSError("QEMU closed its monitor.")

            execute("qmp_capabilities", {})
            execute(name, arguments)


def panel_png(directory):
    snapshot = directory / "panel.ppm"
    command(directory, "screendump", filename=str(snapshot), format="ppm")
    data = snapshot.read_bytes()
    expected = b"P6\n240 135\n255\n"
    if not data.startswith(expected) or len(data) != len(expected) + 240 * 135 * 3:
        raise OSError("Expected a 240 by 135 RGB Cardputer panel.")
    rows = data[len(expected):]
    scanlines = b"".join(b"\x00" + rows[offset:offset + 720] for offset in range(0, len(rows), 720))

    def chunk(kind, body):
        return struct.pack(">I", len(body)) + kind + body + struct.pack(">I", zlib.crc32(kind + body))

    header = struct.pack(">IIBBBBB", 240, 135, 8, 2, 0, 0, 0)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) +
            chunk(b"IDAT", zlib.compress(scanlines, level=1)) + chunk(b"IEND", b""))
