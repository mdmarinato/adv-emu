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

    def test_disposable_card_and_signed_audio(self):
        session = Session(None, None)
        process = Mock()
        process.stdin.fileno.return_value = 7
        with patch("server.run.os.write", side_effect=lambda fd, packet: len(packet)) as write:
            def send(line):
                session.record_line(process, b"ADVEMU " + line)
            send(b"SD READ 0")
            write.assert_not_called()
            send(b"READY 1")
            send(b"SD WRITE 2047 " + b"ab" * 512)
            write.assert_called_with(7, b"ADVEMU SD OK\n")
            session.record_line(process, b"ESP-ROM:esp32s3-reset")
            send(b"READY 1")
            send(b"SD READ 2047")
            write.assert_called_with(7, b"ADVEMU SD DATA " + b"ab" * 512 + b"\n")
            for invalid in [b"READ 2048", b"WRITE 1 ff", b"READ -1", b"WRITE 0 " + b"zz"*512]:
                send(b"SD " + invalid)
                write.assert_called_with(7, b"ADVEMU SD ERR\n")
            self.assertEqual(Session(None, None).card.request(b"READ 2047"), b"DATA " + b"00"*512)
            send(b"PCM16 " + b"zz" * 512)
            send(b"PCM16 " + b"0080ff7f" * 128)
            self.assertEqual(session.state(0)["audio"], ["0080ff7f" * 128])
