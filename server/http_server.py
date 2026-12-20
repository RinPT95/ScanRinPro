#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ScanRinPro v3.0.0 — Multi-Device HTTP Server (PC Hub + Android + iOS)
[LOCKED & VERIFIED] Tier 4 HTTP Delivery Module
Zero external dependencies (Python 3 standard library only).
"""

import argparse
import json
import mimetypes
import os
import socket
import sys
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC_DIR = os.path.join(ROOT_DIR, "public")
VERSION_FILE = os.path.join(ROOT_DIR, "VERSION")


def read_version() -> str:
    try:
        with open(VERSION_FILE, "r", encoding="utf-8") as f:
            return f.read().strip() or "3.0.0"
    except OSError:
        return "3.0.0"


def discover_lan_ipv4() -> list[str]:
    ips: list[str] = []
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.settimeout(0.4)
            s.connect(("8.8.8.8", 80))
            primary = s.getsockname()[0]
            if primary and not primary.startswith("127."):
                ips.append(primary)
    except OSError:
        pass

    try:
        host_ips = socket.gethostbyname_ex(socket.gethostname())[2]
        for ip in host_ips:
            if ip and not ip.startswith("127.") and ip not in ips:
                ips.append(ip)
    except OSError:
        pass

    return ips


class ScanRinProHttpHandler(SimpleHTTPRequestHandler):
    server_version = "ScanRinProHTTP/3.0"

    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".webmanifest": "application/manifest+json; charset=utf-8",
        ".mobileconfig": "application/x-apple-aspen-config",
        ".apk": "application/vnd.android.package-archive",
        ".svg": "image/svg+xml",
        ".js": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8",
        ".json": "application/json; charset=utf-8",
    }

    def __init__(self, *args, app_port: int = 8080, **kwargs):
        self.app_port = app_port
        super().__init__(*args, directory=PUBLIC_DIR, **kwargs)

    def end_headers(self) -> None:
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path in ("/server-info.json", "/api/server-info"):
            lan_ips = discover_lan_ipv4()
            lan_urls = [f"http://{ip}:{self.app_port}/" for ip in lan_ips]
            if not lan_urls:
                lan_urls = [f"http://localhost:{self.app_port}/"]
            payload = {
                "app": "ScanRinPro",
                "version": read_version(),
                "port": self.app_port,
                "lanUrls": lan_urls,
            }
            raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)
            return

        if parsed.path == "/healthz":
            raw = b'{"status":"ok"}'
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)
            return

        super().do_GET()

    def log_message(self, fmt: str, *args) -> None:
        sys.stdout.write(f"[ScanRinPro HTTP] {self.address_string()} - {fmt % args}\n")
        sys.stdout.flush()


def main() -> int:
    mimetypes.init()
    parser = argparse.ArgumentParser(description="ScanRinPro Multi-Device HTTP Server")
    parser.add_argument("--host", default="0.0.0.0", help="Bind address (default: 0.0.0.0 for all PC & Smartphones)")
    parser.add_argument("--port", type=int, default=8080, help="HTTP port (default: 8080)")
    parser.add_argument("--open", action="store_true", help="Open default browser automatically")
    args = parser.parse_args()

    if not os.path.isdir(PUBLIC_DIR):
        sys.stderr.write(f"ERROR: Missing public directory at {PUBLIC_DIR}\n")
        return 1

    handler_cls = partial(ScanRinProHttpHandler, app_port=args.port)
    httpd = ThreadingHTTPServer((args.host, args.port), handler_cls)

    ver = read_version()
    lan_ips = discover_lan_ipv4()
    print("=" * 68)
    print(f"  SCANRINPRO v{ver} — MAY CHU HTTP DA THIET BI (PC / ANDROID / iOS)")
    print("=" * 68)
    print(f"  * Truy cap tren may tinh (PC):   http://localhost:{args.port}/")
    if lan_ips:
        for ip in lan_ips:
            print(f"  * Truy cap tren Dien thoai LAN:  http://{ip}:{args.port}/")
    else:
        print(f"  * Truy cap qua IP mang LAN:      http://<IP_MAY_TINH>:{args.port}/")
    print("-" * 68)
    print("  Bam nut 'Mo Dien Thoai' tren giao dien PC de quet ma QR ket noi ngay.")
    print("  Nhan Ctrl + C de dung may chu.")
    print("=" * 68)
    sys.stdout.flush()

    if args.open:
        try:
            webbrowser.open(f"http://localhost:{args.port}/")
        except Exception:
            pass

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n[ScanRinPro] Da dung may chu HTTP an toan.")
    finally:
        httpd.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
