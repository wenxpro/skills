#!/usr/bin/env python3
"""Local CONNECT proxy that pins GitHub hosts to verified-reachable IPs.

Usage:
    python3 gh-pin-proxy.py [--port 8899] [--ip 4.237.22.38] [...]

Then:
    git -c http.proxy=http://127.0.0.1:8899 clone https://github.com/OWNER/REPO.git

Why: DNS for github.com is unreliable on some networks (returns poisoned or
dead addresses). TLS SNI still needs to be "github.com", so pinning at the
connect() layer lets the handshake stay valid while bypassing DNS.
"""
import argparse
import socket
import sys
import threading

DEFAULT_HOSTS = ("github.com",)

# Fallback pool; the first reachable one is used per connection.
IP_POOL = [
    "4.237.22.38",
    "20.27.177.113",
    "140.82.114.3",
    "4.208.26.197",
    "20.205.243.166",
    "140.82.113.3",
]

PIN = {}
LISTEN = ("127.0.0.1", 8899)


def pipe(src, dst):
    try:
        while True:
            chunk = src.recv(65536)
            if not chunk:
                break
            dst.sendall(chunk)
    except Exception:
        pass
    finally:
        try:
            dst.shutdown(socket.SHUT_WR)
        except Exception:
            pass


def connect_upstream(host, port):
    pinned = PIN.get(host)
    candidates = [pinned] if pinned else list(IP_POOL)
    last = None

    # Only github.com needs the fallback pool; other hosts resolve normally.
    if not pinned and host not in DEFAULT_HOSTS:
        try:
            return socket.create_connection((host, port), timeout=20)
        except Exception as exc:
            raise exc

    if not pinned:
        try:
            infos = socket.getaddrinfo(host, port, socket.AF_INET, socket.SOCK_STREAM)
            if infos:
                candidates.insert(0, infos[0][4][0])
        except Exception:
            pass

    last = None
    for ip in candidates:
        try:
            return socket.create_connection((ip, port), timeout=8)
        except Exception as exc:
            last = exc
    raise last or OSError("no reachable upstream")


def handle(conn):
    try:
        header = b""
        while b"\r\n\r\n" not in header:
            chunk = conn.recv(4096)
            if not chunk:
                return
            header += chunk
            if len(header) > 65536:
                return

        line = header.split(b"\r\n", 1)[0].decode("latin1")
        parts = line.split()
        if len(parts) < 2 or parts[0] != "CONNECT":
            conn.sendall(b"HTTP/1.1 405 Method Not Allowed\r\n\r\n")
            return

        host, _, port_s = parts[1].rpartition(":")
        port = int(port_s) if port_s.isdigit() else 443

        try:
            upstream = connect_upstream(host, port)
        except Exception:
            conn.sendall(b"HTTP/1.1 502 Bad Gateway\r\n\r\n")
            return

        conn.sendall(b"HTTP/1.1 200 Connection Established\r\n\r\n")
        t = threading.Thread(target=pipe, args=(upstream, conn), daemon=True)
        t.start()
        pipe(conn, upstream)
        t.join(timeout=5)
        upstream.close()
    except Exception:
        pass
    finally:
        try:
            conn.close()
        except Exception:
            pass


def main():
    global LISTEN
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8899)
    ap.add_argument("--ip", action="append", default=[],
                    help="pin github.com to this IP (repeatable)")
    args = ap.parse_args()

    LISTEN = ("127.0.0.1", args.port)
    if args.ip:
        PIN["github.com"] = args.ip[0]

    srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    srv.bind(LISTEN)
    srv.listen(64)
    sys.stderr.write("listening on %s:%d\n" % LISTEN)
    sys.stderr.flush()

    while True:
        conn, _ = srv.accept()
        threading.Thread(target=handle, args=(conn,), daemon=True).start()


if __name__ == "__main__":
    main()
