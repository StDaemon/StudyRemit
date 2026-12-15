"""HTTP entry point for the StudyRemit demo."""

import json
import os
import sys
import webbrowser
from contextlib import closing
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from . import storage, workspace
from .config import FRONTEND_ROOT, PUBLIC_HOST, listen_address
from .errors import require
from .markets import enquiries, market

STATIC_ASSETS = {
    **{f"catalog/programs/{key}.json": "application/json" for key in enquiries.POLICIES},
    "index.html": "text/html",
    "app.js": "text/javascript",
    "app.css": "text/css",
    **dict.fromkeys((
        "styles/base.css",
        "styles/account.css",
        "styles/forms.css",
        "styles/charts.css",
        "styles/workspace.css",
        "styles/navigation.css",
    ), "text/css"),
    **dict.fromkeys((
        "js/account/receipt-security.js",
        "js/account/session.js",
        "js/i18n/localization.js",
        "js/i18n/messages.js",
        "js/planning/calculator.js",
        "js/planning/cmu-quotes.js",
        "js/planning/payment-form.js",
        "js/planning/quotes.js",
        "js/workspace/navigation.js",
        "js/workspace/payment-services.js",
        "js/workspace/reports.js",
        "js/workspace/sharing.js",
        "js/workspace/views.js",
        "js/workspace/client.js",
        "js/workspace/workspace.js",
    ), "text/javascript"),
    "assets/Geist-Variable.woff2": "font/woff2",
    "assets/mark.svg": "image/svg+xml",
}

CONTENT_POLICY = (
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; "
    "connect-src 'self' https://api.frankfurter.dev; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"
)


class StudyServer(ThreadingHTTPServer):
    # The workspace loads its scripts, styles and font in parallel.
    request_queue_size = 64


def dispatch_api(path, body, cookie_header):
    try:
        limit = 5_800_000 if path == "/api/upload" else 500_000
        require(0 < len(body) <= limit)
        data = json.loads(body)
        require(isinstance(data, dict))
        cookie = SimpleCookie(cookie_header).get("sr7")
        token = cookie.value if cookie else ""
        operation = path.removeprefix("/api/")
        with closing(storage.connect()) as connection, connection:
            if operation in enquiries.OPERATIONS:
                result = enquiries.enquiry(connection, operation, data, token)
                next_cookie = None
            else:
                result, next_cookie = workspace.api(connection, operation, data, token)
        return 200, result, next_cookie
    except ValueError as error:
        if len(error.args) == 2:
            return error.args[1], {"error": error.args[0]}, None
        return 400, {"error": "Invalid input"}, None
    except (KeyError, TypeError, AttributeError, OverflowError):
        return 400, {"error": "Invalid input"}, None
    except Exception:
        return 500, {"error": "Database or server error"}, None


class Handler(BaseHTTPRequestHandler):
    def send(self, status, data, mime="application/json", cookie=None):
        body = data if isinstance(data, bytes) else json.dumps(data).encode()
        if mime.startswith(("text/", "application/json")):
            mime += "; charset=utf-8"
        self.send_response(status)
        self.send_header("Content-Type", mime)
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Security-Policy", CONTENT_POLICY)
        if cookie is not None:
            max_age = 28800 if cookie else 0
            secure = "; Secure" if PUBLIC_HOST else ""
            self.send_header("Set-Cookie", f"sr7={cookie}; Path=/; HttpOnly; SameSite=Strict; Max-Age={max_age}{secure}")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def hostok(self):
        expected = PUBLIC_HOST or f"127.0.0.1:{self.server.server_port}"
        return self.headers.get("Host", "").lower() == expected

    def do_GET(self):
        if self.path == "/healthz":
            return self.send(200, {"ok": True})

        filename = self.path.lstrip("/") or "index.html"
        if not self.hostok() or filename not in STATIC_ASSETS:
            return self.send(404, {})

        try:
            body = (FRONTEND_ROOT / filename).read_bytes()
        except FileNotFoundError:
            return self.send(404, {})
        self.send(200, body, STATIC_ASSETS[filename])

    def do_POST(self):
        scheme = "https://" if PUBLIC_HOST else "http://"
        if not (
            self.hostok()
            and self.headers.get("Origin") == scheme + self.headers["Host"]
            and self.headers.get("X-Study") == "1"
        ):
            return self.send(403, {"error": "Invalid origin"})
        try:
            size = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return self.send(400, {"error": "Invalid input"})
        limit = 5_800_000 if self.path == "/api/upload" else 500_000
        if not 0 < size <= limit:
            return self.send(400, {"error": "Invalid input"})
        status, result, cookie = dispatch_api(self.path, self.rfile.read(size), self.headers.get("Cookie", ""))
        self.send(status, result, cookie=cookie)


def main():
    os.umask(0o077)
    storage.init()
    market.start(storage.connect)
    with StudyServer(listen_address(), Handler) as server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print("StudyRemit:", url, "  Stop with Ctrl+C", flush=True)
        if "--no-browser" not in sys.argv:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
