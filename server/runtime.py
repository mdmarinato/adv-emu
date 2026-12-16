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
