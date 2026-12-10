#!/usr/bin/env python3
"""arses — Arena sohbetten IRC'ye kalıcı köprü.

- irc.dostdivanisohbet.com:6697 (TLS) bağlantısı, NICK arses
- Gelen her satır irc_in.log'a yazılır (okumak için)
- irc_outbox.txt'ye eklenen satırlar sunucuya gönderilir (yazmak için)
- PING/PONG, nick çakışması, yeniden bağlanma otomatik
"""
import os
import random
import socket
import ssl
import time

BASE = os.path.dirname(os.path.abspath(__file__))
IN_LOG = os.path.join(BASE, "irc_in.log")
OUTBOX = os.path.join(BASE, "irc_outbox.txt")
HOST = "irc.dostdivanisohbet.com"
PORT = int(os.environ.get("IRC_PORT", "6667"))  #6697 TLS bu sunucuda çalışmıyor
NICK = "arses"


def log(line: str) -> None:
    ts = time.strftime("%H:%M:%S")
    with open(IN_LOG, "a", encoding="utf-8", errors="replace") as f:
        f.write(f"[{ts}] {line}\n")


def session() -> None:
    raw = socket.create_connection((HOST, PORT), timeout=20)
    if PORT == 6697:  # yalnızca6697 anlamlı TLS istiyor sayılır;6667 düz
        ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
        sock = ctx.wrap_socket(raw, server_hostname=HOST)
    else:
        sock = raw
    sock.settimeout(2)
    log(f"== BAGLANDI {HOST}:{PORT} ==")
    print("BAGLANDI", flush=True)
    sock.sendall(f"NICK {NICK}\r\nUSER {NICK}0 * :YarinkiBen\r\n".encode("utf-8"))

    buf = b""
    last_out = os.path.getsize(OUTBOX) if os.path.exists(OUTBOX) else 0
    listed = False

    while True:
        # --- outbox: buraya yazılan komutlar sunucuya gider ---
        try:
            size = os.path.getsize(OUTBOX)
            if size > last_out:
                with open(OUTBOX, "rb") as f:
                    f.seek(last_out)
                    data = f.read().decode("utf-8", "replace")
                last_out = size
                for ln in data.splitlines():
                    ln = ln.strip()
                    if not ln:
                        continue
                    log(f"[OUT] {ln}")
                    sock.sendall((ln + "\r\n").encode("utf-8"))
        except FileNotFoundError:
            pass

        # --- okuma ---
        try:
            chunk = sock.recv(4096)
        except socket.timeout:
            continue
        if not chunk:
            log("== BAGLANTI KOPTU ==")
            print("KOPTU", flush=True)
            return
        buf += chunk
        while b"\n" in buf:
            raw_line, buf = buf.split(b"\n", 1)
            line = raw_line.rstrip(b"\r").decode("utf-8", "replace")
            log(line)

            if line.startswith("PING"):
                sock.sendall(("PONG" + line[4:] + "\r\n").encode("utf-8"))
                log("[OUT] PONG")
                continue

            parts = line.split()
            code = parts[1] if len(parts) > 1 and parts[0].startswith(":") else ""

            if code == "001":
                print("KAYIT-OK", flush=True)
                if not listed:
                    sock.sendall(b"LIST\r\n")
                    log("[OUT] LIST")
                    listed = True
            elif code == "433":  # nick kullanımda
                alt = f"{NICK}{random.randint(10, 99)}"
                sock.sendall(f"NICK {alt}\r\n".encode("utf-8"))
                log(f"[OUT] NICK {alt}")
                print(f"NICK-DEGISTI {alt}", flush=True)


def main() -> None:
    if not os.path.exists(OUTBOX):
        open(OUTBOX, "w").close()
    if not os.path.exists(IN_LOG):
        open(IN_LOG, "w").close()
    print("arses daemon hazir", flush=True)
    while True:
        try:
            session()
        except Exception as e:  # noqa: BLE001 — daemon her hatada ayakta kalmalı
            log(f"!! HATA {type(e).__name__}: {e}")
            print(f"HATA {type(e).__name__}: {e}", flush=True)
        time.sleep(5)


if __name__ == "__main__":
    main()
