"""Check the selected local emulator before replacing a running guest."""
import subprocess

from server.flash import ImageError


def version(executable):
    try:
        result = subprocess.run([executable, "--version"], capture_output=True,
                                timeout=5, text=True, errors="replace")
    except subprocess.TimeoutExpired as error:
        raise ImageError("QEMU did not respond within five seconds.") from error
    except OSError as error:
        raise ImageError(f"Cannot start QEMU: {error}") from error
    if result.returncode or not result.stdout.strip():
        if "libfdt.so.1" in result.stderr:
            raise ImageError("QEMU needs libfdt.so.1. On Debian install libfdt1 and retry.")
        detail = result.stderr.strip()[:320] or "No version information."
        raise ImageError(f"Check QEMU and its runtime libraries. {detail}")
    return result.stdout.strip()


def machine_help(executable, machine):
    try:
        result = subprocess.run([executable, "-machine", machine], capture_output=True,
                                timeout=5, text=True, errors="replace")
    except subprocess.TimeoutExpired as error:
        raise ImageError("QEMU machine capability check exceeded five seconds.") from error
    except OSError as error:
        raise ImageError(f"Cannot inspect QEMU machine capabilities: {error}") from error
    if result.returncode:
        detail = result.stderr.strip()[:320]
        raise ImageError(f"QEMU could not report its ESP32-S3 machine capabilities. {detail}")
    # QEMU builds may direct help to stdout or stderr.
    return result.stdout + "\n" + result.stderr


def check(executable, *, patched=False):
    version_text = version(executable)
    machines = machine_help(executable, "help")
    if not any(line.split() and line.split()[0] == "esp32s3"
               for line in machines.splitlines()):
        raise ImageError("This QEMU executable does not provide the ESP32-S3 machine. Use Espressif QEMU.")
    if patched:
        options = machine_help(executable, "esp32s3,help")
        if not any(line.strip().partition("=")[0].strip() == "cardputer-adv"
                   for line in options.splitlines()):
            raise ImageError("This QEMU executable does not provide the Cardputer ADV profile. "
                             "Use the patched ADV-emu runtime.")
    return version_text
