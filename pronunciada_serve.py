#!/usr/bin/env python3
"""Server pronunciada lokal + CORS, supaya halaman Shadowing (browser) bisa memanggilnya.

    pip install pronunciada            # atau "pronunciada[all]" untuk semua bahasa
    python pronunciada_serve.py        # http://127.0.0.1:8765

Server bawaan `pronunciada serve` tidak mengirim header CORS, jadi browser memblokir
jawabannya. Skrip ini memakai handler yang sama dan hanya menambah header CORS + OPTIONS.
"""
import argparse
import sys

from pronunciada.server import App, make_handler
from http.server import ThreadingHTTPServer


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--host", default="127.0.0.1")
    ap.add_argument("--port", type=int, default=8765)
    ap.add_argument("--origin", default="*", help="origin halaman yang diizinkan (default: semua)")
    ap.add_argument("--max-mb", type=int, default=20)
    ap.add_argument("--threads", type=int, default=None)
    a = ap.parse_args()

    Base = make_handler(App(max_bytes=a.max_mb * 1024 * 1024, threads=a.threads))

    class Handler(Base):
        def end_headers(self):
            self.send_header("Access-Control-Allow-Origin", a.origin)
            self.send_header("Access-Control-Allow-Private-Network", "true")
            self.send_header("Vary", "Origin")
            super().end_headers()

        def do_OPTIONS(self):
            self.send_response(204)
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Access-Control-Max-Age", "600")
            self.send_header("Content-Length", "0")
            self.end_headers()

    httpd = ThreadingHTTPServer((a.host, a.port), Handler)
    httpd.daemon_threads = True
    print(f"pronunciada + CORS di http://{a.host}:{a.port} (POST /v1/score). Ctrl-C untuk berhenti.", file=sys.stderr)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        httpd.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
