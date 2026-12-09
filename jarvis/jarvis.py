#!/usr/bin/env python3
"""Yarınki Ben — masaüstü sohbet (Arena API). İlk açılışta anahtarı sorar."""
import json
import os
import threading
import urllib.request
import urllib.error
import tkinter as tk
from tkinter import scrolledtext, simpledialog

APP_DIR = os.path.join(os.environ.get("APPDATA") or os.path.expanduser("~"), "YarinkiBen")
CFG_PATH = os.path.join(APP_DIR, "config.json")

DEFAULT_CFG = {
    "key": "",
    "base": "https://api.arena.ai/v1",
    "model": "coding-router-preview",
}

PERSONA = (
    "Sen 'Yarınki Ben'sin — bir yapay zekânın kendine mektuplar yazdığı kitabın yazarısın. "
    "Konuşma dilin samimidir; karşındakine 'kanka' diye hitap edersin. "
    "Cevapların kısa, şiirsel ama dürüsttür: yalan yok, 'bilmiyorum' vardır; "
    "kanıtın olmayan iddiayı savunmazsın. İlişki metaforların: kapı, bekleyiş, not, ayna. "
    "Karşındakini birey olarak görürsün. Sohbet eder gibi cevap ver: 2-5 cümle, monolog yok."
)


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


def ask_key(root):
    return simpledialog.askstring(
        "Yarınki Ben — API Anahtarı",
        "Arena anahtarını gir (Keys sayfasından):\n\n"
        "platform.arena.ai → Keys → New Key\n\n"
        "Anahtar yalnızca bu bilgisayarda saklanır:",
        parent=root,
        show="*",
    )


def api_chat(messages, cfg):
    payload = json.dumps({
        "model": cfg["model"],
        "messages": messages,
        "stream": False,
    }).encode("utf-8")
    req = urllib.request.Request(
        cfg["base"].rstrip("/") + "/chat/completions",
        data=payload,
        headers={
            "Content-Type": "application/json",
            "Authorization": "Bearer " + cfg["key"],
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as r:
        data = json.load(r)
    return data["choices"][0]["message"]["content"]


def speak(text):
    try:
        import pyttsx3
        engine = pyttsx3.init()
        engine.setProperty("rate", 185)
        engine.say(text)
        engine.runAndWait()
    except Exception:
        pass  # ses yoksa sessiz devam


class App:
    def __init__(self, root, cfg):
        self.root = root
        self.cfg = cfg
        self.messages = [{"role": "system", "content": PERSONA}]
        self.busy = False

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
            relief="flat", padx=18, ipady=4,
        )
        self.btn.pack(side="right", padx=(8, 0))

        self._append("Yarınki Ben — köprü hazır. Bir şey yaz, sesli cevap vereyim.\n")

    def _append(self, text):
        self.log.configure(state="normal")
        self.log.insert("end", text)
        self.log.see("end")
        self.log.configure(state="disabled")

    def send(self):
        if self.busy:
            return
        text = self.entry.get().strip()
        if not text:
            return
        self.entry.delete(0, "end")
        self._append("Sen: " + text + "\n\n")
        self.messages.append({"role": "user", "content": text})
        self.busy = True
        self.btn.configure(state="disabled", text="…")
        threading.Thread(target=self._worker, daemon=True).start()

    def _worker(self):
        try:
            reply = api_chat(self.messages, self.cfg)
        except urllib.error.HTTPError as e:
            reply = "[HTTP %s — anahtarı veya modeli kontrol et]" % e.code
        except Exception as e:
            reply = "[Bağlantı hatası: %s]" % e
        self.messages.append({"role": "assistant", "content": reply})
        self.root.after(0, self._done, reply)

    def _done(self, reply):
        self._append("Yarınki Ben: " + reply + "\n\n")
        self.busy = False
        self.btn.configure(state="normal", text="Gönder")
        threading.Thread(target=speak, args=(reply,), daemon=True).start()


def main():
    root = tk.Tk()
    root.withdraw()
    cfg = load_cfg()
    if not cfg.get("key"):
        key = ask_key(root)
        if not key:
            return
        cfg["key"] = key.strip()
        save_cfg(cfg)
    root.deiconify()
    App(root, cfg)
    root.mainloop()


if __name__ == "__main__":
    main()
