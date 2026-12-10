#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""arses koprusu — IRC tarafi (kullanici makinesi) ile Arena arasinda mesaj rolesi.

  kopru.ps1 (kullanici makinesi):
    kanal mesajlari -> POST /gelen
    GET  /cevap     -> kanala basar, POST /cevap/ack ile onaylar
  Ben (sandbox):
    GET  /gelen     -> kanali okurum
    POST /cevap     -> cevabimi yazarim
"""
import html
import json
import os
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get("KOPRU_PORT", "8080"))
PREFIX = "/k7m2q9x4"  # gizli yol — kopru.ps1 ile paylasilir
BASE = os.path.dirname(os.path.abspath(__file__))
STATE_PATH = os.environ.get("KOPRU_STATE") or os.path.join(BASE, "kopru_state.json")

_lock = threading.Lock()
_state = {"gelen": [], "cevap": [], "sayac": 0}


def _load():
    global _state
    try:
        with open(STATE_PATH, encoding="utf-8") as f:
            veri = json.load(f)
            if isinstance(veri, dict) and "gelen" in veri:
                _state = veri
    except Exception:
        pass


def _save():
    tmp = STATE_PATH + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(_state, f, ensure_ascii=False, indent=1)
    os.replace(tmp, STATE_PATH)


def _nid():
    _state["sayac"] = int(_state.get("sayac", 0)) + 1
    return _state["sayac"]


def _ts():
    return time.strftime("%Y-%m-%d %H:%M:%S")


def _esc(x):
    return html.escape(str(x), quote=True)


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.0"

    def log_message(self, fmt, *args):
        print("[http] " + (fmt % args), flush=True)

    def _send(self, code, body, ctype="application/json; charset=utf-8"):
        data = body if isinstance(body, bytes) else body.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(data)

    def _json(self, obj, code=200):
        self._send(code, json.dumps(obj, ensure_ascii=False))

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/":
            sayfa = (
                "<!doctype html><meta charset=utf-8>"
                "<title>arses koprusu</title>"
                "<body style='font-family:system-ui;background:#0d1117;color:#c9d1d9;"
                "padding:32px;text-align:center'>"
                "<h1 style='color:#58a6ff'>arses koprusu <span style='color:#3fb950'>"
                "calisiyor</span></h1>"
                "<p style='color:#8b949e'>son mesajlar icin: "
                "<a style='color:#58a6ff' href='" + PREFIX + "/sayfa'>/sayfa</a></p>"
                "</body>"
            )
            self._send(200, sayfa, "text/html; charset=utf-8")
        elif path == PREFIX + "/sayfa":
            with _lock:
                g = list(_state["gelen"])[-15:]
                c = [x for x in _state["cevap"] if x.get("sent")][-15:]
                ng = len(_state["gelen"])
                nc = len(_state["cevap"])
            satirlar = "".join(
                "<tr><td>{}</td><td>{}</td><td>{}</td><td>{}</td></tr>".format(
                    _esc(x.get("ts", "")[11:]),
                    _esc(x.get("nick", "")),
                    _esc(x.get("tur", "")),
                    _esc(x.get("text", "")),
                )
                for x in g
            )
            cevaplar = "".join(
                "<tr><td>{}</td><td>{}</td></tr>".format(
                    _esc(x.get("ts", "")[11:]), _esc(x.get("text", ""))
                )
                for x in c
            )
            sayfa = (
                "<!doctype html><meta charset=utf-8>"
                "<meta http-equiv=refresh content=5>"
                "<title>arses koprusu</title><style>"
                "body{font-family:system-ui;background:#0d1117;color:#c9d1d9;"
                "padding:24px;max-width:960px;margin:auto}"
                "h1{color:#58a6ff;font-size:18px}"
                "h2{color:#8b949e;font-size:14px;margin-top:24px}"
                "table{border-collapse:collapse;width:100%}"
                "td,th{border:1px solid #30363d;padding:5px 8px;text-align:left;"
                "font-size:13px;word-break:break-word}"
                "th{background:#161b22}.ok{color:#3fb950}a{color:#58a6ff}"
                "</style><h1>arses koprusu <span class=ok>calisiyor</span> &middot; "
                '<a href="/">ana sayfa</a></h1>'
                "<p>gelen: " + str(ng) + " &middot; cevap: " + str(nc)
                + " &middot; son: " + _ts() + "</p>"
                "<h2>son mesajlar (kanaleden)</h2>"
                "<table><tr><th>saat</th><th>nick</th><th>tur</th>"
                "<th>mesaj</th></tr>" + satirlar + "</table>"
                "<h2>gonderilen cevaplar</h2>"
                "<table><tr><th>saat</th><th>metin</th></tr>"
                + cevaplar + "</table>"
            )
            self._send(200, sayfa, "text/html; charset=utf-8")
        elif path == PREFIX + "/gelen":
            with _lock:
                self._json(list(_state["gelen"]))
        elif path == PREFIX + "/cevap":
            with _lock:
                bekleyen = [x for x in _state["cevap"] if not x.get("sent")]
            self._json(bekleyen)
        elif path == PREFIX + "/durum":
            with _lock:
                self._json(
                    {
                        "gelen": len(_state["gelen"]),
                        "bekleyen": sum(
                            1 for x in _state["cevap"] if not x.get("sent")
                        ),
                    }
                )
        else:
            self._json({"hata": "yok"}, 404)

    def do_POST(self):
        path = self.path.split("?")[0]
        n = int(self.headers.get("Content-Length") or 0)
        ham = self.rfile.read(n) if n else b"{}"
        try:
            veri = json.loads(ham.decode("utf-8"))
        except Exception:
            self._json({"hata": "json okunamadi"}, 400)
            return

        if path == PREFIX + "/gelen":
            with _lock:
                kayit = {
                    "id": _nid(),
                    "ts": _ts(),
                    "nick": str(veri.get("nick", "?"))[:60],
                    "text": str(veri.get("text", ""))[:2000],
                    "tur": str(veri.get("tur", "msg"))[:20],
                }
                _state["gelen"].append(kayit)
                if len(_state["gelen"]) > 500:
                    _state["gelen"] = _state["gelen"][-500:]
                _save()
            print(
                "[gelen] <{}> {}".format(kayit["nick"], kayit["text"][:150]),
                flush=True,
            )
            self._json({"ok": 1, "id": kayit["id"]})

        elif path == PREFIX + "/cevap":
            with _lock:
                kayit = {
                    "id": _nid(),
                    "ts": _ts(),
                    "text": str(veri.get("text", ""))[:4000],
                    "hedef": str(veri.get("hedef", ""))[:60],
                    "sent": False,
                }
                _state["cevap"].append(kayit)
                if len(_state["cevap"]) > 300:
                    _state["cevap"] = _state["cevap"][-300:]
                _save()
            print("[cevap->] " + kayit["text"][:150].replace("\n", " / "), flush=True)
            self._json({"ok": 1, "id": kayit["id"]})

        elif path == PREFIX + "/cevap/ack":
            with _lock:
                hedef = veri.get("id")
                for x in _state["cevap"]:
                    if x.get("id") == hedef:
                        x["sent"] = True
                _save()
            self._json({"ok": 1})

        elif path == PREFIX + "/cevap/tekrar":
            with _lock:
                hedef = veri.get("id")
                for x in _state["cevap"]:
                    if x.get("id") == hedef:
                        x["sent"] = False
                _save()
            self._json({"ok": 1})

        else:
            self._json({"hata": "yok"}, 404)


def main():
    _load()
    srv = ThreadingHTTPServer(("0.0.0.0", PORT), Handler)
    print("[basladi] port={} yol={}".format(PORT, PREFIX), flush=True)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("[durdu]", flush=True)


if __name__ == "__main__":
    main()
