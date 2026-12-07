import hashlib
import struct
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from server.flash import FLASH_SIZE, ImageError, Profile, build_flash

TABLE = struct.Struct("<HBBII16sI")


def image(data, chip=9):
    header = bytearray(24)
    header[0:2] = b"\xe9\x01"
    header[3] = 0x30
    header[12:14] = chip.to_bytes(2, "little")
    header[23] = 1
    result = header + struct.pack("<II", 0x3C000020, len(data)) + data
    result.extend(b"\x00" * (15 - len(result) % 16))
    checksum = 0xEF
    for byte in data:
        checksum ^= byte
    result.append(checksum)
    return bytes(result) + hashlib.sha256(result).digest()


APP = image(b"\x32\x54\xcd\xabtest")
BOOT = image(b"boot")
PARTITIONS = TABLE.pack(0x50AA, 0, 0x10, 0x20000, 0x30000, b"ota_0", 0) + b"\xff" * 32


class FlashTests(unittest.TestCase):
    def test_profile_and_full_image_preserve_application_bytes(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "bootloader.bin").write_bytes(BOOT)
            (root / "partitions.bin").write_bytes(PARTITIONS)
            profile = Profile.read(root)
            flash = build_flash(APP, "app", profile)
            self.assertEqual(len(flash), FLASH_SIZE)
            self.assertEqual(flash[:len(BOOT)], BOOT)
            self.assertEqual(flash[0x20000:0x20000 + len(APP)], APP)
            self.assertEqual(flash[-1], 0xFF)
            self.assertEqual(build_flash(bytes(flash).rstrip(b"\xff"), "flash", None), flash)

    def test_rejects_invalid_input(self):
        with self.assertRaisesRegex(ImageError, "different chip"):
            build_flash(image(b"\x32\x54\xcd\xabtest", chip=0), "app", None)
        with self.assertRaisesRegex(ImageError, "checksum"):
            build_flash(APP[:39] + b"X" + APP[40:], "app", None)
        with self.assertRaisesRegex(ImageError, "validation hash"):
            build_flash(APP[:-1] + bytes([APP[-1] ^ 1]), "app", None)
        with self.assertRaisesRegex(ImageError, "flash profile"):
            build_flash(APP, "app", None)
        with self.assertRaisesRegex(ImageError, "partition table"):
            build_flash(APP, "flash", None)
