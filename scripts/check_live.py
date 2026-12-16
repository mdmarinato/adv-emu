"""Compare public GitHub Pages resources with the checked-out files."""

from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://mdmarinato.github.io/adv-emu/"
FILES = ("index.html", "css/style.css", "assets/velxio/cardputer-adv.png",
         "src/main.js", "src/ui/binary.js", "src/hw/pcm.js", "src/api/m5.js", "src/hw/buttons.js", "src/board/cardputer-adv.js",
         *(f"firmware/examples/{name}.js" for name in
                          ("hello", "keyboard_test", "buttons_test", "pcm_synth", "sound_test", "storage_test")))


def main():
    failed = False
    for name in FILES:
        url = BASE + name.removesuffix("index.html")
        try:
            body = subprocess.check_output(["curl", "-fsS", "--max-time", "15",
                                            "--max-filesize", "2097152", url])
            if body != (ROOT / name).read_bytes():
                raise ValueError("content differs from the checkout")
            print(f"OK {url}")
        except (OSError, ValueError, subprocess.CalledProcessError) as exc:
            print(f"{url} failed: {exc}", file=sys.stderr)
            failed = True
    return int(failed)


if __name__ == "__main__":
    sys.exit(main())
