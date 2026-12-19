from http.client import HTTPConnection
from http.server import ThreadingHTTPServer
from threading import Thread
import unittest

from server.run import Handler, PAGES_ORIGIN, Session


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
        status, headers = self.request("OPTIONS", "/api/run/app", **{
            "Origin": PAGES_ORIGIN,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
            "Access-Control-Request-Private-Network": "true",
        })
        self.assertEqual(status, 204)
        self.assertEqual(headers["Access-Control-Allow-Private-Network"], "true")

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
