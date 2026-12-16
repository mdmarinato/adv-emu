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
