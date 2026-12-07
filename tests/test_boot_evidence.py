import unittest
from unittest.mock import Mock, patch

from server.run import Session


class BootEvidenceTests(unittest.TestCase):
    def test_reset_drops_stale_bridge_output_but_preserves_boot_history(self):
        session = Session(None, None)
        process = Mock()
        process.stdin.fileno.return_value = 7
        session.record_line(process, b"ESP-ROM:esp32s3-20210327\r")
        session.record_line(process, b"assert failed: guest\r")
        session.record_line(process, b"ESP-ROM:esp32s3-20210327\r")

        with patch("server.run.os.write") as write:
            session.record_line(process, b"ADVEMU READY 1\r")
            write.assert_called_once_with(7, b"ADVEMU START 1\n")
        session.record_line(process, b"ADVEMU LCD > start||")
        session.record_line(process, b"ADVEMU PCM " + b"80" * 256)
        bridged = session.state(0)
        self.assertTrue(bridged["bridgeDetected"])
        self.assertEqual(bridged["lcd"], ["> start", "", ""])
        self.assertEqual(len(bridged["audio"]), 1)

        session.record_line(process, b"ESP-ROM:esp32s3-20210327\r")
        restarted = session.state(0)
        self.assertEqual(restarted["romBoots"], 3)
        self.assertEqual(restarted["guestAssertions"], 1)
        self.assertFalse(restarted["bridgeDetected"])
        self.assertIsNone(restarted["lcd"])
        self.assertEqual(restarted["audio"], [])
        self.assertEqual(restarted["audioCursor"], 1)
