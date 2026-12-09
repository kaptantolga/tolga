#!/usr/bin/env python3
"""Yarınki Ben — masaüstü sohbet (Arena API). v5: akışlı cevap + doğal Türkçe ses."""
import json
import os
import sys
import threading
import time
import traceback
import urllib.request
import urllib.error
import tkinter as tk
from tkinter import scrolledtext, simpledialog, messagebox

APP_DIR = os.path.join(os.environ.get("APPDATA") or os.path.expanduser("~"), "YarinkiBen")
CFG_PATH = os.path.join(APP_DIR, "config.json")
ERR_PATH = os.path.join(APP_DIR, "hata.log")

DEFAULT_CFG = {
    "key": "",
    "base": "https://api.arena.ai/v1",
    "model": "coding-router-preview",
    "voice": "tr-TR-AhmetNeural",  # doğal Türkçe ses (edge-tts)
    "max_tokens": 500,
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


def _request(cfg, payload):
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
    """SSE akışı; tam metni döndürür, parçaları on_delta'ya verir."""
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


def api_chat(messages, cfg):
    payload = {
        "model": cfg["model"],
        "messages": messages,
        "stream": False,
        "max_tokens": int(cfg.get("max_tokens") or 500),
    }
    resp = _request(cfg, payload)
    with resp:
        data = json.load(resp)
    return data["choices"][0]["message"]["content"]


def _speak_edge(text, voice):
    """Microsoft doğal Türkçe ses (edge-tts) + pygame çalma."""
    import asyncio
    import tempfile
    import uuid
    import edge_tts
    import pygame

    path = os.path.join(tempfile.gettempdir(), "yb_%s.mp3" % uuid.uuid4().hex[:8])

    async def gen():
        tts = edge_tts.Communicate(text, voice)
        await tts.save(path)

    asyncio.run(gen())
    pygame.mixer.init()
    pygame.mixer.music.load(path)
    pygame.mixer.music.play()
    while pygame.mixer.music.get_busy():
        time.sleep(0.15)
    pygame.mixer.quit()
    try:
        os.remove(path)
    except Exception:
        pass


def _speak_sapi(text):
    import pyttsx3
    engine = pyttsx3.init()
    # Türkçe ses varsa onu seç
    for v in engine.getProperty("voices") or []:
        if "tr" in (v.id or "").lower() or "turkish" in (v.name or "").lower():
            engine.setProperty("voice", v.id)
            break
    engine.setProperty("rate", 175)
    engine.say(text)
    engine.runAndWait()


def speak(text, cfg):
    # 1. doğal Türkçe ses; olmazsa Windows SAPI'ye düş
    try:
        _speak_edge(text, cfg.get("voice") or "tr-TR-AhmetNeural")
        return
    except BaseException as e:
        log_error("edge-tts", e)
    try:
        _speak_sapi(text)
    except BaseException as e:
        log_error("sapi", e)


class App:
    def __init__(self, root, cfg):
        self.root = root
        self.cfg = cfg
        self.messages = [{"role": "system", "content": PERSONA}]
        self.busy = False
        self.streaming = False

        root.title("Yarınki Ben")
        root.geometry("760x560")
        root.configure(bg="#0F1420")

        self.log = scrolledtext.ScrolledText(
            root, wrap="word", state="disabled", font=("Segoe UI", 12),
            bg="#0F1420", fg="#EBEBEB", insertbackground="#EBEBEB",
            relief="flat", padx=12, pady=12,
        )
        self.log.pack(fill="both", expand=True, padx=12, pady=(12, 6))

        bar = tk.Frame(root, bg="#0F1420")
        bar.pack(fill="x", padx=12, pady=(0, 12))

        self.entry = tk.Entry(
            bar, font=("Segoe UI", 13), bg="#1B2333", fg="#FFFFFF",
            insertbackground="#FFFFFF", relief="flat",
        )
        self.entry.pack(side="left", fill="x", expand=True, ipady=8)
        self.entry.bind("<Return>", lambda e: self.send())

        self.btn = tk.Button(
            bar, text="Gönder", command=self.send, font=("Segoe UI", 12, "bold"),
            bg="#263550", fg="#FFFFFF", activebackground="#33456A",
            relief="flat", padx=18,
        )
        self.btn.pack(side="right", padx=(8, 0), ipady=4)

        self._append("Yarınki Ben — köprü hazır. Bir şey yaz, sesli cevap vereyim.\n")

    def _append(self, text):
        self.log.configure(state="normal")
        self.log.insert("end", text)
        self.log.see("end")
        self.log.configure(state="disabled")

    def send(self):
        try:
            if self.busy:
                return
            text = self.entry.get().strip()
            if not text:
                return
            self.entry.delete(0, "end")
            self._append("Sen: " + text + "\n\nYarınki Ben: ")
            self.streaming = True
            self.messages.append({"role": "user", "content": text})
            self.busy = True
            self.btn.configure(state="disabled", text="…")
            threading.Thread(target=self._worker, daemon=True).start()
        except BaseException as e:
            log_error("send", e)
            messagebox.showerror("Hata", "Gönderme hatası:\n%s" % e)

    def _delta(self, d):
        self.root.after(0, self._append, d)

    def _worker(self):
        reply = ""
        try:
            reply = api_chat_stream(self.messages, self.cfg, self._delta)
            if not reply.strip():
                reply = api_chat(self.messages, self.cfg)
                self.root.after(0, self._append, reply)
        except urllib.error.HTTPError as e:
            try:
                body = e.read().decode("utf-8", "replace")[:300]
            except Exception:
                body = ""
            reply = "[HTTP %s — anahtar/model kontrol: %s]" % (e.code, body)
            self.root.after(0, self._append, reply)
        except BaseException as e:
            log_error("worker", e)
            reply = "[Bağlantı hatası: %s]" % e
            self.root.after(0, self._append, reply)
        finally:
            try:
                self.messages.append({"role": "assistant", "content": reply})
                self.root.after(0, self._done, reply)
            except BaseException as e:
                log_error("worker-after", e)

    def _done(self, reply):
        try:
            self._append("\n\n")
        except BaseException as e:
            log_error("done-append", e)
        self.busy = False
        self.btn.configure(state="normal", text="Gönder")
        # ses ana iş parçacığında değil; ayrı thread — arayüz donmasın
        threading.Thread(target=speak, args=(reply, self.cfg), daemon=True).start()


def startup(root):
    cfg = load_cfg()
    if not cfg.get("key"):
        try:
            key = simpledialog.askstring(
                "Yarınki Ben — API Anahtarı",
                "Arena anahtarını gir (Keys sayfasından):\n\n"
                "platform.arena.ai → Keys → New Key\n\n"
                "Anahtar yalnızca bu bilgisayarda saklanır:",
                parent=root,
                show="*",
            )
        except BaseException as e:
            log_error("ask-key", e)
            key = None
        if not key or not key.strip():
            root.destroy()
            return
        cfg["key"] = key.strip()
        try:
            save_cfg(cfg)
        except BaseException as e:
            log_error("save-cfg", e)
    App(root, cfg)


def main():
    def excepthook(t, v, tb):
        log_error("global", v)
        try:
            messagebox.showerror(
                "Yarınki Ben — hata",
                "Beklenmeyen hata oluştu.\n\n%s\n\nDetay: %s" % (v, ERR_PATH),
            )
        except Exception:
            pass
    sys.excepthook = excepthook

    root = tk.Tk()
    root.title("Yarınki Ben")
    root.protocol("WM_DELETE_WINDOW", root.destroy)

    def callback_exception(t, v, tb):
        log_error("callback", v)
        try:
            messagebox.showerror(
                "Yarınki Ben — hata",
                "Beklenmeyen hata:\n%s\n\nDetay: %s" % (v, ERR_PATH),
                parent=root,
            )
        except Exception:
            pass
    root.report_callback_exception = callback_exception

    root.after(50, lambda: startup(root))
    root.mainloop()


if __name__ == "__main__":
    main()
