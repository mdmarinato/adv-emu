import subprocess
import unittest
from unittest.mock import patch

from server import runtime
from server.flash import ImageError


class RuntimeTests(unittest.TestCase):
    @patch("server.runtime.subprocess.run")
    def test_library_and_timeout(self, run):
        run.return_value = subprocess.CompletedProcess([], 127, "", "error loading libfdt.so.1")
        with self.assertRaisesRegex(ImageError, "libfdt1"):
            runtime.version("qemu")
        run.side_effect = subprocess.TimeoutExpired("qemu", 5)
        with self.assertRaisesRegex(ImageError, "five seconds"):
            runtime.version("qemu")

    @patch("server.runtime.subprocess.run")
    def test_version(self, run):
        run.return_value = subprocess.CompletedProcess([], 0, "QEMU 9.2.2\n", "")
        self.assertEqual(runtime.version("qemu"), "QEMU 9.2.2")

    @patch("server.runtime.subprocess.run")
    def test_capability_check_requires_esp32s3_machine(self, run):
        run.side_effect = [
            subprocess.CompletedProcess([], 0, "QEMU 9.2.2\n", ""),
            subprocess.CompletedProcess([], 0, "Supported machines are:\nvirt Virtual machine\n", ""),
        ]
        with self.assertRaisesRegex(ImageError, "ESP32-S3"):
            runtime.check("qemu")
        self.assertEqual(run.call_args.args[0], ["qemu", "-machine", "help"])

    @patch("server.runtime.subprocess.run")
    def test_native_capability_requires_cardputer_option(self, run):
        base = [
            subprocess.CompletedProcess([], 0, "QEMU 9.2.2\n", ""),
            subprocess.CompletedProcess([], 0, "Supported machines are:\nesp32s3 Espressif ESP32-S3\n", ""),
        ]
        run.side_effect = base + [subprocess.CompletedProcess([], 0, "  usb=<bool>\n", "")]
        with self.assertRaisesRegex(ImageError, "Cardputer ADV"):
            runtime.check("qemu", patched=True)
        run.side_effect = base + [subprocess.CompletedProcess([], 0, "  cardputer-adv=<bool>\n", "")]
        self.assertEqual(runtime.check("qemu", patched=True), "QEMU 9.2.2")
        self.assertEqual(run.call_args.args[0], ["qemu", "-machine", "esp32s3,help"])

    def test_unrelated_version_command_is_not_an_emulator(self):
        import shutil
        echo = shutil.which("echo")
        if not echo:
            self.skipTest("System echo unavailable")
        with self.assertRaises(ImageError):
            runtime.check(echo)
