from http.client import HTTPConnection
from http.server import ThreadingHTTPServer
import socket
from threading import Thread
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from server.run import API_METHODS, Handler, PAGES_ORIGIN, Session


class PagesAccessTests(unittest.TestCase):
    def setUp(self):
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.server.session = Session(None, None)
        self.server.allow_pages = True
        self.thread = Thread(target=self.server.serve_forever)
        self.thread.start()
        self.addCleanup(self.server.server_close)
        self.addCleanup(self.thread.join)
        self.addCleanup(self.server.shutdown)

    def request(self, method, path, **headers):
        connection = HTTPConnection("127.0.0.1", self.server.server_port, timeout=5)
        try:
            connection.request(method, path, headers=headers)
            response = connection.getresponse()
            response.read()
            return response.status, response.headers
        finally:
            connection.close()

    def test_local_privacy_headers(self):
        for path in ("/", "/api/state", "/api/panel"):
            with self.subTest(path=path):
                _, headers = self.request("GET", path)
                self.assertEqual(headers["X-Content-Type-Options"], "nosniff")
                self.assertEqual(headers["Referrer-Policy"], "no-referrer")
                if path.startswith("/api/"):
                    self.assertEqual(headers["Cache-Control"], "no-store")

    def test_pages_can_read_state_and_preflight_an_upload(self):
        status, headers = self.request("GET", "/api/state?audio=0", Origin=PAGES_ORIGIN)
        self.assertEqual(status, 200)
        self.assertEqual(headers["Access-Control-Allow-Origin"], PAGES_ORIGIN)
        status, headers = self.request("OPTIONS", "/api/run/app?fence=" + "0" * 32, **{
            "Origin": PAGES_ORIGIN,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
            "Access-Control-Request-Private-Network": "true",
        })
        self.assertEqual(status, 204)
        self.assertEqual(headers["Access-Control-Allow-Private-Network"], "true")

    def test_preflight_uses_only_the_configured_method(self):
        for path, method in API_METHODS.items():
            with self.subTest(path=path):
                status, headers = self.request("OPTIONS", path, **{
                    "Origin": PAGES_ORIGIN,
                    "Access-Control-Request-Method": method,
                    "Access-Control-Request-Headers": "content-type",
                })
                self.assertEqual(status, 204)
                self.assertEqual(headers["Access-Control-Allow-Methods"], method)
                self.assertEqual(headers["Access-Control-Allow-Origin"], PAGES_ORIGIN)
                wrong = "POST" if method == "GET" else "GET"
                status, headers = self.request("OPTIONS", path, **{
                    "Origin": PAGES_ORIGIN, "Access-Control-Request-Method": wrong,
                })
                self.assertEqual(status, 403)
                self.assertNotIn("Access-Control-Allow-Methods", headers)
        status, headers = self.request("OPTIONS", "/api/unknown", **{
            "Origin": PAGES_ORIGIN, "Access-Control-Request-Method": "POST",
        })
        self.assertEqual(status, 403)
        self.assertNotIn("Access-Control-Allow-Methods", headers)

    def test_preflight_does_not_reflect_request_headers(self):
        # The high-level HTTP client rejects multiline values. Send a benign
        # synthetic raw header fixture directly to this disposable local server
        # to exercise the real request parser and response serialization.
        prefix = (f"OPTIONS /api/run/app HTTP/1.1\r\n"
                  f"Host: 127.0.0.1:{self.server.server_port}\r\n"
                  f"Origin: {PAGES_ORIGIN}\r\n"
                  "Connection: close\r\n"
                  "Access-Control-Request-Method: POST\r\n").encode("ascii")
        for suffix, expected_status in (
            (b"\tX-Fixture: not-a-response-header\r\n\r\n", 403),
            (b"X-Fixture: not-a-response-header\r\n\r\n", 204),
        ):
            with self.subTest(expected_status=expected_status):
                with socket.create_connection(("127.0.0.1", self.server.server_port), timeout=5) as conn:
                    conn.sendall(prefix + suffix)
                    response = bytearray()
                    while chunk := conn.recv(4096):
                        response.extend(chunk)
                raw_headers = bytes(response).split(b"\r\n\r\n", 1)[0]
                self.assertIn(f" {expected_status} ".encode("ascii"), raw_headers.split(b"\r\n", 1)[0])
                self.assertNotIn(b"X-Fixture", raw_headers)
                self.assertNotIn(b"not-a-response-header", raw_headers)
                if expected_status == 204:
                    self.assertIn(b"Access-Control-Allow-Methods: POST", raw_headers)
                else:
                    self.assertNotIn(b"Access-Control-Allow-Methods", raw_headers)

    def test_pages_access_is_opt_in_and_checks_the_host_and_origin(self):
        for method, path, headers in (
            ("POST", "/api/stop", {"Origin": "https://other.example"}),
            ("GET", "/api/state", {"Origin": PAGES_ORIGIN, "Host": "other.example"}),
            ("GET", "/", {"Origin": PAGES_ORIGIN}),
            ("OPTIONS", "/api/state", {
                "Origin": PAGES_ORIGIN, "Access-Control-Request-Method": "DELETE",
            }),
        ):
            status, response_headers = self.request(method, path, **headers)
            self.assertEqual(status, 403)
            if "Origin" in headers and headers["Origin"] != PAGES_ORIGIN:
                self.assertNotIn("Access-Control-Allow-Origin", response_headers)
        self.server.allow_pages = False
        status, headers = self.request("GET", "/api/state", Origin=PAGES_ORIGIN)
        self.assertEqual(status, 403)
        self.assertNotIn("Access-Control-Allow-Origin", headers)
        self.assertEqual(self.request("GET", "/api/state")[0], 200)


class StaticBoundaryTests(unittest.TestCase):
    def setUp(self):
        temporary = TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name).resolve()
        (self.root / "index.html").write_text("public interface")
        (self.root / "src").mkdir()
        (self.root / "src" / "main.js").write_text("export const visible = true;")
        (self.root / "src" / ".env").write_text("FIXTURE_ONLY")
        (self.root / "private").mkdir()
        (self.root / "private" / "fixture.txt").write_text("FIXTURE_ONLY")
        context = patch("server.run.ROOT", self.root)
        context.start()
        self.addCleanup(context.stop)
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.server.session = Session(None, None)
        self.server.allow_pages = False
        thread = Thread(target=self.server.serve_forever)
        thread.start()
        self.addCleanup(self.server.server_close)
        self.addCleanup(thread.join)
        self.addCleanup(self.server.shutdown)

    def request(self, method, path):
        connection = HTTPConnection("127.0.0.1", self.server.server_port, timeout=5)
        try:
            connection.request(method, path)
            response = connection.getresponse()
            return response.status, response.read()
        finally:
            connection.close()

    def test_ui_files_are_accessible_but_hidden_files_are_not(self):
        for method in ("GET", "HEAD"):
            with self.subTest(method=method):
                self.assertEqual(self.request(method, "/")[0], 200)
                self.assertEqual(self.request(method, "/src/main.js")[0], 200)
                for path in ("/src/.env", "/src/%2eenv", "/src/", "/private/fixture.txt",
                             "/src/../private/fixture.txt", "/src/%2e%2e/private/fixture.txt",
                             "/src/%5cprivate%5cfixture.txt", "/src/main.js%00", "/src/main.js:alternate"):
                    self.assertEqual(self.request(method, path)[0], 404)

    def test_static_symlink_cannot_alias_private_or_external_files(self):
        external = TemporaryDirectory()
        self.addCleanup(external.cleanup)
        external_file = Path(external.name) / "fixture.txt"
        external_file.write_text("FIXTURE_ONLY")
        try:
            (self.root / "src" / "alias.txt").symlink_to(self.root / "private" / "fixture.txt")
            (self.root / "src" / "linked").symlink_to(self.root / "private", target_is_directory=True)
            (self.root / "src" / "public-alias.js").symlink_to(self.root / "src" / "main.js")
            (self.root / "src" / "external.txt").symlink_to(external_file)
            (self.root / "index.html").unlink()
            (self.root / "index.html").symlink_to(external_file)
        except (OSError, NotImplementedError):
            self.skipTest("Symbolic links are unavailable on this host.")
        for method in ("GET", "HEAD"):
            for path in ("/src/alias.txt", "/src/linked/fixture.txt", "/src/public-alias.js",
                         "/src/external.txt", "/", "/index.html"):
                with self.subTest(method=method, path=path):
                    self.assertEqual(self.request(method, path)[0], 404)
