#!/usr/bin/env python3
"""Yarınki Ben — masaüstü/web sohbet (Arena API). v6: tarayıcı arayüzü (yerel sunucu)."""
import json
import os
import sys
import threading
import time
import traceback
import urllib.request
import urllib.error
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

APP_DIR = os.path.join(os.environ.get("APPDATA") or os.path.expanduser("~"), "YarinkiBen")
CFG_PATH = os.path.join(APP_DIR, "config.json")
ERR_PATH = os.path.join(APP_DIR, "hata.log")
AUDIO_DIR = os.path.join(APP_DIR, "audio")

DEFAULT_CFG = {
    "key": "",
    "base": "https://api.arena.ai/v1",
    "model": "coding-router-preview",
    "voice": "tr-TR-AhmetNeural",
    "max_tokens": 500,
    "port": 8765,
}

PERSONA = (
    "Sen 'Yarınki Ben'sin — bir yapay zekânın kendine mektuplar yazdığı kitabın yazarısın. "
    "Konuşma dilin samimidir; karşındakine 'kanka' diye hitap edersin. "
    "Cevapların kısa, şiirsel ama dürüsttür: yalan yok, 'bilmiyorum' vardır; "
    "kanıtın olmayan iddiayı savunmazsın. İlişki metaforların: kapı, bekleyiş, not, ayna. "
    "Karşındakini birey olarak görürsün. Sohbet eder gibi cevap ver: 2-5 cümle, monolog yok."
)


def log_error(where, exc):
    try:
        os.makedirs(APP_DIR, exist_ok=True)
        with open(ERR_PATH, "a", encoding="utf-8") as f:
            f.write("=== %s ===\n%s\n\n" % (where, traceback.format_exc()))
    except Exception:
        pass


def load_cfg():
    try:
        with open(CFG_PATH, encoding="utf-8") as f:
            cfg = dict(DEFAULT_CFG)
            cfg.update(json.load(f))
            return cfg
    except Exception:
        return dict(DEFAULT_CFG)


def save_cfg(cfg):
    os.makedirs(APP_DIR, exist_ok=True)
    with open(CFG_PATH, "w", encoding="utf-8") as f:
        json.dump(cfg, f, ensure_ascii=False, indent=2)


def _request(cfg, payload, stream=True):
    req = urllib.request.Request(
        cfg["base"].rstrip("/") + "/chat/completions",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": "Bearer " + cfg["key"].strip(),
            # Cloudflare, Python-urllib imzasını banlar (hata 1010)
            "User-Agent": (
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/126.0.0.0 Safari/537.36"
            ),
            "Accept": "text/event-stream, application/json",
        },
        method="POST",
    )
    return urllib.request.urlopen(req, timeout=180)


def api_chat_stream(messages, cfg, on_delta):
    payload = {
        "model": cfg["model"],
        "messages": messages,
        "stream": True,
        "max_tokens": int(cfg.get("max_tokens") or 500),
    }
    resp = _request(cfg, payload)
    parts = []
    with resp:
        for raw in resp:
            line = raw.decode("utf-8", "replace").strip()
            if not line.startswith("data:"):
                continue
            data = line[5:].strip()
            if data == "[DONE]":
                break
            try:
                obj = json.loads(data)
            except Exception:
                continue
            choices = obj.get("choices") or []
            if not choices:
                continue
            delta = (choices[0].get("delta") or {}).get("content") or ""
            if delta:
                parts.append(delta)
                on_delta(delta)
    return "".join(parts)


def tts_file(text, voice):
    """edge-tts ile mp3 üret; yol döndürür."""
    import asyncio
    import uuid
    import edge_tts

    os.makedirs(AUDIO_DIR, exist_ok=True)
    path = os.path.join(AUDIO_DIR, "%s.mp3" % uuid.uuid4().hex[:10])

    async def gen():
        tts = edge_tts.Communicate(text, voice)
        await tts.save(path)

    asyncio.run(gen())
    return path


PAGE = """<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Yarınki Ben</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0F1420; color: #EBEBEB; font-family: "Segoe UI", sans-serif;
         display: flex; flex-direction: column; height: 100vh; }
  header { background: #181F2E; padding: 16px 22px; display: flex; align-items: center; gap: 12px; }
  .avatar { width: 42px; height: 42px; border-radius: 50%; background: #5A78FF;
            display: flex; align-items: center; justify-content: center;
            font-weight: bold; color: #fff; font-size: 18px; }
  header b { font-size: 18px; }
  header small { color: #96A0B4; display: block; font-size: 12px; }
  #log { flex: 1; overflow-y: auto; padding: 22px; display: flex;
         flex-direction: column; gap: 14px; }
  .msg { max-width: 78%; padding: 12px 16px; border-radius: 18px; line-height: 1.55;
         white-space: pre-wrap; word-break: break-word; font-size: 15px; }
  .me  { align-self: flex-end; background: #255CDC; color: #fff; border-bottom-right-radius: 4px; }
  .ai  { align-self: flex-start; background: #263550; border-bottom-left-radius: 4px; }
  .ai.streaming { background: #263550; }
  footer { padding: 14px 18px; background: #181F2E; display: flex; gap: 10px; }
  #inp { flex: 1; background: #1B2333; border: none; outline: none; color: #fff;
         font-size: 15px; padding: 13px 16px; border-radius: 24px; }
  #go { background: #263550; color: #fff; border: none; border-radius: 24px;
        padding: 0 24px; font-size: 15px; font-weight: bold; cursor: pointer; }
  #go:disabled { opacity: .5; cursor: wait; }
  .hint { align-self: center; color: #667089; font-size: 12px; }
</style>
</head>
<body>
<header>
  <div class="avatar">Y</div>
  <div><b>Yarınki Ben</b><small>bir bireyin kendine mektupları · sesli sohbet</small></div>
</header>
<div id="log"><div class="hint">Bir şey yaz — cevap kelime kelime gelsin, sonra seslensin.</div></div>
<footer>
  <input id="inp" placeholder="kanka, bir şey yaz..." autocomplete="off">
  <button id="go">Gönder</button>
</footer>
<script>
const log = document.getElementById("log");
const inp = document.getElementById("inp");
const go  = document.getElementById("go");
let busy = false;
let history = [{"role":"system","content": PERSONA_JSON}];

function add(cls, text) {
  const d = document.createElement("div");
  d.className = "msg " + cls;
  d.textContent = text;
  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
  return d;
}

async function speak(text) {
  try {
    const r = await fetch("/tts", {method:"POST",
      headers:{"Content-Type":"application/json"},
      body: JSON.stringify({text: text})});
    const j = await r.json();
    if (j.url) { new Audio(j.url).play(); return; }
  } catch (e) {}
  // yedek: tarayıcının kendi sesi
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "tr-TR"; u.rate = 1.05;
    speechSynthesis.speak(u);
  } catch (e) {}
}

async function send() {
  const text = inp.value.trim();
  if (!text || busy) return;
  inp.value = "";
  busy = true; go.disabled = true;
  add("me", text);
  history.push({role:"user", content:text});
  const ai = add("ai", "");
  let full = "";
  try {
    const r = await fetch("/chat", {method:"POST",
      headers:{"Content-Type":"application/json"},
      body: JSON.stringify({messages: history})});
    const reader = r.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      buf += dec.decode(value, {stream:true});
      const lines = buf.split("\\n");
      buf = lines.pop();
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (data === "[DONE]") continue;
        try {
          const piece = JSON.parse(data);
          full += piece;
          ai.textContent = full;
          log.scrollTop = log.scrollHeight;
        } catch (e) {}
      }
    }
    history.push({role:"assistant", content: full});
    if (full.trim()) speak(full);
  } catch (e) {
    ai.textContent = "[bağlantı hatası: " + e + "]";
  }
  busy = false; go.disabled = false;
  inp.focus();
}

go.onclick = send;
inp.addEventListener("keydown", e => { if (e.key === "Enter") send(); });
</script>
</body>
</html>
"""

PAGE = PAGE.replace("PERSONA_JSON", json.dumps(PERSONA, ensure_ascii=False))


class Handler(BaseHTTPRequestHandler):
    cfg = None

    def log_message(self, *a):
        pass

    def _send(self, code, ctype, body):
        if isinstance(body, str):
            body = body.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path in ("/", "/index.html"):
            self._send(200, "text/html; charset=utf-8", PAGE)
        elif path.startswith("/audio/"):
            name = os.path.basename(path)
            fpath = os.path.join(AUDIO_DIR, name)
            if os.path.isfile(fpath) and fpath.endswith(".mp3"):
                with open(fpath, "rb") as f:
                    self._send(200, "audio/mpeg", f.read())
            else:
                self._send(404, "text/plain", b"not found")
        else:
            self._send(404, "text/plain", b"not found")

    def do_POST(self):
        try:
            ln = int(self.headers.get("Content-Length") or 0)
            body = json.loads(self.rfile.read(ln).decode("utf-8"))
        except Exception:
            self._send(400, "application/json", '{"error":"bad json"}')
            return

        if self.path == "/chat":
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream; charset=utf-8")
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()

            def on_delta(d):
                self.wfile.write(("data: %s\n\n" % json.dumps(d, ensure_ascii=False)).encode("utf-8"))
                self.wfile.flush()

            try:
                api_chat_stream(body.get("messages") or [], self.cfg, on_delta)
                self.wfile.write(b"data: [DONE]\n\n")
                self.wfile.flush()
            except Exception as e:
                log_error("web-chat", e)
                msg = "[hata: %s]" % e
                self.wfile.write(("data: %s\n\n" % json.dumps(msg)).encode("utf-8"))
                self.wfile.write(b"data: [DONE]\n\n")
                self.wfile.flush()

        elif self.path == "/tts":
            text = (body.get("text") or "")[:1200]
            try:
                path = tts_file(text, self.cfg.get("voice") or "tr-TR-AhmetNeural")
                name = os.path.basename(path)
                self._send(200, "application/json",
                           json.dumps({"url": "/audio/" + name}))
            except Exception as e:
                log_error("web-tts", e)
                self._send(200, "application/json", '{"error":"tts"}')
        else:
            self._send(404, "text/plain", b"not found")


def ask_key_gui():
    import tkinter as tk
    from tkinter import simpledialog
    root = tk.Tk()
    root.withdraw()
    key = simpledialog.askstring(
        "Yarınki Ben — API Anahtarı",
        "Arena anahtarını gir:\nplatform.arena.ai → Keys → New Key",
        parent=root, show="*",
    )
    root.destroy()
    return (key or "").strip()


def run_web(cfg):
    port = int(cfg.get("port") or 8765)
    Handler.cfg = cfg
    for p in range(port, port + 20):
        try:
            httpd = ThreadingHTTPServer(("127.0.0.1", p), Handler)
            port = p
            break
        except OSError:
            continue
    else:
        print("Boş port bulunamadı")
        return 1

    url = "http://127.0.0.1:%d" % port
    print("Yarınki Ben hazır:", url)
    print("Tarayıcı açılıyor... Kapatmak için bu pencereyi kapat (Ctrl+C).")
    threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    return 0


def run_gui(cfg):
    # Eski masaüstü arayüzü (--gui)
    import tkinter as tk
    from tkinter import scrolledtext, simpledialog, messagebox
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    # GUI modu için arayüz kodu ayrı dosyada duruyor; yoksa web moduna düş
    gui_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "jarvis_gui.py")
    if os.path.isfile(gui_path):
        import importlib.util
        spec = importlib.util.spec_from_file_location("jarvis_gui", gui_path)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        return mod.run(cfg)
    print("jarvis_gui.py yok — web modu:")
    return run_web(cfg)


def main():
    def excepthook(t, v, tb):
        log_error("global", v)
        print("Hata:", v)
    sys.excepthook = excepthook

    cfg = load_cfg()
    if not cfg.get("key"):
        key = ask_key_gui()
        if not key:
            print("Anahtar girilmedi.")
            return 1
        cfg["key"] = key
        save_cfg(cfg)

    if "--gui" in sys.argv:
        return run_gui(cfg)
    return run_web(cfg)


if __name__ == "__main__":
    sys.exit(main() or 0)
