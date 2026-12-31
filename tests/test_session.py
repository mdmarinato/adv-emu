import subprocess
import sys
import threading
import time
import unittest
from tempfile import TemporaryDirectory
from unittest.mock import patch

from server.flash import ImageError
from server.run import Session


class SessionTests(unittest.TestCase):
    def test_capability_is_explicit_and_runtime_is_probed_once(self):
        self.assertFalse(Session(None, None).state()["qemuAvailable"])
        with patch("server.run.runtime.check", return_value="QEMU 9.2.2") as version:
            session = Session("qemu", None)
            self.assertTrue(session.state()["qemuAvailable"])
            self.assertFalse(session.state()["applicationProfile"])
            version.assert_called_once_with("qemu", patched=False)
        with patch("server.run.runtime.check", side_effect=ImageError("Missing library")):
            session = Session("qemu", None)
            self.assertFalse(session.state()["qemuAvailable"])
            self.assertEqual(session.state()["qemuError"], "Missing library")

    def test_live_prompt_without_newline_and_split_protocol_line(self):
        with TemporaryDirectory() as directory:
            child = subprocess.Popen([sys.executable, "-u", "-c",
                "import sys; print('prompt> ', end='', flush=True); "
                "sys.stdin.readline(); print('hello', flush=True); "
                "print('ADVEMU LCD ', end='', flush=True); sys.stdin.readline(); "
                "print('ok||', flush=True); sys.stdin.readline()"],
                stdin=subprocess.PIPE, stdout=subprocess.PIPE)
            session = Session(None, None)
            session.process = child
            # Session.record normally owns the temporary guest directory.
            guest = TemporaryDirectory(dir=directory)
            worker = threading.Thread(target=session.record, args=(child, guest))
            worker.start()
            def observe(predicate):
                until = time.monotonic() + 2
                while time.monotonic() < until:
                    result = session.state()
                    if predicate(result):
                        return result
                    time.sleep(.02)
                self.fail(f"Timed out: {session.state()}")
            try:
                self.assertTrue(observe(lambda s: s["serial"] == "prompt> ")["running"])
                child.stdin.write(b"\n"); child.stdin.flush()
                self.assertEqual(observe(lambda s: s["serial"] == "prompt> hello\n")["serial"], "prompt> hello\n")
                time.sleep(.05)
                self.assertNotIn("ADVEMU", session.state()["serial"])
                child.stdin.write(b"\n"); child.stdin.flush()
                self.assertEqual(observe(lambda s: s["lcd"] is not None)["lcd"], ["ok", "", ""])
                self.assertNotIn("ADVEMU", session.state()["serial"])
            finally:
                child.terminate()
                worker.join(timeout=3)
                self.assertFalse(worker.is_alive())


class UploadFenceTests(unittest.TestCase):
    def test_stop_rotates_fence_and_rejects_old_upload_before_processing(self):
        session = Session(None, None)
        first = session.state().get("runFence")
        self.assertIsNotNone(first, "Runner must advertise an upload fence")
        session.stop()
        self.assertNotEqual(first, session.state()["runFence"])
        with patch("server.run.build_flash") as build:
            with self.assertRaisesRegex(ImageError, "cancelled"):
                session.start(b"synthetic image", "flash", fence=first)
            build.assert_not_called()

    def test_stop_during_partial_http_upload_fences_late_start(self):
        from http.client import HTTPConnection
        from http.server import ThreadingHTTPServer
        import json
        import socket
        from server.run import Handler

        session = Session(None, None)
        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        server.session = session
        worker = threading.Thread(target=server.serve_forever)
        worker.start()
        self.addCleanup(server.server_close)
        self.addCleanup(worker.join)
        self.addCleanup(server.shutdown)
        port = server.server_port

        def send(method, path, data=None):
            connection = HTTPConnection("127.0.0.1", port, timeout=3)
            try:
                connection.request(method, path, body=data,
                                   headers={"Content-Type": "application/octet-stream"})
                response = connection.getresponse()
                return response.status, json.loads(response.read())
            finally:
                connection.close()

        status, initial = send("GET", "/api/state")
        self.assertEqual(status, 200)
        first = initial.get("runFence")
        self.assertIsNotNone(first)
        # Pause an actual HTTP upload after only one of two body bytes.
        # The explicit old fence remains stale even if handler scheduling is late.
        with socket.create_connection(("127.0.0.1", port), timeout=3) as upload:
            upload.sendall((f"POST /api/run/flash?fence={first} HTTP/1.1\r\n"
                            f"Host: 127.0.0.1:{port}\r\n"
                            "Content-Type: application/octet-stream\r\n"
                            "Content-Length: 2\r\nConnection: close\r\n\r\nx").encode())
            status, stopped = send("POST", "/api/stop", b"")
            self.assertEqual(status, 200)
            self.assertFalse(stopped["running"])
            self.assertNotEqual(stopped["runFence"], first)
            upload.sendall(b"y")
            with upload.makefile("rb") as response:
                reply = response.read()
        self.assertIn(b"409", reply.split(b"\r\n", 1)[0])
        self.assertIn(b"cancelled", reply)
        status, stale = send("POST", f"/api/run/flash?fence={first}", b"xy")
        self.assertEqual(status, 409)
        self.assertIn("cancelled", stale["error"])
        # Existing published frontends omit the query. Capture the current
        # fence before reading their bodies and invalidate an in-flight upload.
        registered = threading.Event()
        original_fence = session.current_fence
        def capture_fence():
            fence = original_fence()
            registered.set()
            return fence
        with patch.object(session, "current_fence", side_effect=capture_fence):
            with socket.create_connection(("127.0.0.1", port), timeout=3) as upload:
                upload.sendall((f"POST /api/run/app HTTP/1.1\r\n"
                                f"Host: 127.0.0.1:{port}\r\n"
                                "Content-Type: application/octet-stream\r\n"
                                "Content-Length: 2\r\nConnection: close\r\n\r\nx").encode())
                self.assertTrue(registered.wait(2), "Legacy handler did not register the upload")
                status, stopped = send("POST", "/api/stop", b"")
                self.assertEqual(status, 200)
                upload.sendall(b"y")
                with upload.makefile("rb") as response:
                    reply = response.read()
            self.assertIn(b"409", reply.split(b"\r\n", 1)[0])
            self.assertIn(b"cancelled", reply)
        for path in ("/api/run/flash", f"/api/run/flash?fence={stopped['runFence']}"):
            status, current = send("POST", path, b"xy")
            self.assertEqual(status, 400)
            self.assertIn("QEMU is unavailable", current["error"])
        self.assertFalse(send("GET", "/api/state")[1]["running"])
