#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================
  Monero Madencilik Kurulum Sihirbazı  (XMRig tabanlı)
-------------------------------------------------------------
  - Kendi PUBLIC cüzdan adresine madencilik yapar.
  - Havuz ödemeleri OTOMATIKTIR: kazanç cüzdanına kendiliğinden
    düşer (minimum ödeme eşiği aşıldığında havuz gönderir).
  - GÜVENLİK: Bu program asla 25 kelimelik seed / özel anahtar
    SORMAZ. Sadece herkese açık cüzdan adresi (4... / 8...).
-------------------------------------------------------------
  Kullanım:
    python3 kur.py                      # adımlı sihirbaz
    python3 kur.py --cuzdan 4... --havuz supportxmr \
                   --thread 4 --baslangic hayir --indir evet
=============================================================
"""

import argparse
import json
import os
import platform
import shutil
import subprocess
import sys
import tarfile
import urllib.request
import zipfile

XMRIG_API = "https://api.github.com/repos/xmrig/xmrig/releases/latest"
B58 = set("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz")

HAVUZLAR = {
    "supportxmr": {
        "ad": "SupportXMR",
        "url": "pool.supportxmr.com:443",
        "odeme": "Otomatik ödeme, min. 0.05 XMR",
    },
    "hashvault": {
        "ad": "HashVault",
        "url": "pool.hashvault.pro:443",
        "odeme": "Otomatik ödeme (havuz sayfasından min. tutarı doğrula)",
    },
    "ozel": {
        "ad": "Özel havuz (elle giriş)",
        "url": None,
        "odeme": "Havuzun kurallarına göre otomatik",
    },
}


def banner():
    print("=" * 60)
    print("  MONERO MADENCILIK KURULUM SIHIRBAZI  (XMRig)")
    print("  Kazanç -> PUBLIC cüzdan adresine OTOMATIK ödenir.")
    print("  GÜVENLİK: Seed / özel anahtar ASLA istenmez.")
    print("=" * 60)


def gecerli_cuzdan(ad: str) -> bool:
    ad = (ad or "").strip()
    if len(ad) != 95:
        return False
    if ad[0] not in "48":  # 4... ana cüzdan, 8... sub-address
        return False
    return all(c in B58 for c in ad)


def sor(soru, varsayilan=None):
    """Kısa evet/hayır veya boş varsayılan sorusu."""
    ek = f" [{varsayilan}]" if varsayilan else ""
    cevap = input(f"{soru}{ek}: ").strip().lower()
    if not cevap and varsayilan:
        return varsayilan
    return cevap


# ---------------------------------------------------------------- indirme
def github_son_surum():
    istek = urllib.request.Request(
        XMRIG_API, headers={"User-Agent": "monero-kurulum-sihirbazi"}
    )
    with urllib.request.urlopen(istek, timeout=30) as yanit:
        veri = json.load(yanit)
    return veri["tag_name"], veri["assets"]


def varlik_sec(assets):
    sistem = platform.system()
    makine = platform.machine().lower()
    # XMRig sürüm paket adları (v6.27+): windows-x64.zip, linux-static-x64.tar.gz, macos-...
    if sistem == "Windows":
        adaylar = ["windows-x64.zip", "win64.zip"]
    elif sistem == "Linux":
        if makine in ("aarch64", "arm64"):
            adaylar = ["linux-static-arm64.tar.gz", "linux-arm64.tar.gz"]
        else:
            adaylar = ["linux-static-x64.tar.gz", "linux-x64.tar.gz"]
    elif sistem == "Darwin":
        if makine == "arm64":
            adaylar = ["macos-arm64.tar.gz"]
        else:
            adaylar = ["macos-x64.tar.gz"]
    else:
        raise RuntimeError(f"Desteklenmeyen sistem: {sistem}")
    for desen in adaylar:
        for varlik in assets:
            if varlik["name"].endswith(desen):
                return varlik
    raise RuntimeError(f"Uygun paket bulunamadı (aranan: {', '.join(adaylar)}).")


def indir_ve_ac(varlik, hedef_klasor):
    url = varlik["browser_download_url"]
    ad = varlik["name"]
    yol = os.path.join(hedef_klasor, ad)
    print(f"  İndiriliyor: {ad} ...")
    istek = urllib.request.Request(url, headers={"User-Agent": "monero-kurulum-sihirbazi"})
    with urllib.request.urlopen(istek, timeout=120) as yanit, open(yol, "wb") as dosya:
        shutil.copyfileobj(yanit, dosya)
    print(f"  Açılyor ({os.path.getsize(yol) // 1024} KB) ...")
    if ad.endswith(".zip"):
        with zipfile.ZipFile(yol) as zf:
            zf.extractall(hedef_klasor)
    else:
        with tarfile.open(yol) as tf:
            tf.extractall(hedef_klasor)
    os.remove(yol)
    return xmrig_bul(hedef_klasor)


def xmrig_bul(kok):
    for kok_d, _, dosyalar in os.walk(kok):
        for d in dosyalar:
            if d in ("xmrig", "xmrig.exe"):
                return os.path.join(kok_d, d)
    return None


# ---------------------------------------------------------------- config
def config_yaz(xmrig_yol, cuzdan, havuz_url, tls=True):
    klasor = os.path.dirname(xmrig_yol)
    config = {
        "autosave": True,
        "background": False,
        "colors": True,
        "title": "Kazan - BONK Madencilik",
        "randomx": {"init": -1, "mode": "auto"},
        # priority 3 = above normal (yönetici gerekmez); masaüstü kullanımında
        # hashrate düşüşünü azaltır. 4/5 (high/realtime) sistem dondurabilir.
        "cpu": {"enabled": True, "huge-pages-jit": True, "argon2-impl": None,
                "priority": 3},
        "log-file": os.path.join(klasor, "madencilik.log"),
        "pools": [
            {
                "url": havuz_url,
                "user": cuzdan,
                "pass": "x",
                "keepalive": True,
                "tls": tls,
                "tls-secure": True,
            }
        ],
        "retries": 5,
        "retry-pause": 5,
        "print-time": 60,
        "health-print-time": 60,
    }
    yol = os.path.join(klasor, "config.json")
    with open(yol, "w", encoding="utf-8") as f:
        json.dump(config, f, indent=2, ensure_ascii=False)
    return yol


def baslatıcı_yaz(xmrig_yol, kok_klasor):
    """İşletim sistemine uygun başlatıcılar üretir."""
    if platform.system() == "Windows":
        bat = os.path.join(kok_klasor, "baslat.bat")
        with open(bat, "w", encoding="utf-8") as f:
            f.write(f'@echo off\r\ncd /d "%~dp0"\r\nstart "" "{xmrig_yol}"\r\n')
        return bat
    sh = os.path.join(kok_klasor, "baslat.sh")
    with open(sh, "w", encoding="utf-8") as f:
        f.write(f'#!/bin/sh\ncd "$(dirname "$0")"\nexec "{xmrig_yol}"\n')
    os.chmod(sh, 0o755)
    return sh


def baslangica_ekle(baslat_yol):
    sistem = platform.system()
    try:
        if sistem == "Windows":
            import winreg

            with winreg.OpenKey(
                winreg.HKEY_CURRENT_USER,
                r"Software\Microsoft\Windows\CurrentVersion\Run",
                0,
                winreg.KEY_SET_VALUE,
            ) as anahtar:
                winreg.SetValueEx(
                    anahtar, "MoneroMadencilik", 0, winreg.REG_SZ,
                    f'"{baslat_yol}"' if baslat_yol.endswith(".bat") else baslat_yol,
                )
            return True
        if sistem == "Linux":
            autostart = os.path.expanduser("~/.config/autostart")
            os.makedirs(autostart, exist_ok=True)
            with open(os.path.join(autostart, "monero-madencilik.desktop"), "w") as f:
                f.write(
                    "[Desktop Entry]\nType=Application\nName=Monero Madencilik\n"
                    f"Exec={os.path.abspath(baslat_yol)}\nX-GNOME-Autostart-enabled=true\n"
                )
            return True
    except Exception as hata:  # izin vb.
        print(f"  Başlangıca eklenemedi: {hata}")
    return False


# ---------------------------------------------------------------- kârlılık
def karnlilik_tahmini():
    print("\n--- Kârlılık tahmini (yaklaşık) ---")
    print("1) Dizüstü / giriş seviyesi   (~4 kH/s)")
    print("2) Ryzen 5 / i5 masaüstü      (~10 kH/s)")
    print("3) Ryzen 7 / i7               (~14 kH/s)")
    print("4) Ryzen 9 / i9               (~20 kH/s)")
    print("5) Atla")
    secim = sor("Seçim", "5")
    tahminler = {"1": 4e3, "2": 10e3, "3": 14e3, "4": 20e3}
    hs = tahminler.get(secim)
    if not hs:
        return
    # Ağ hashratesi ~2 GH/s (yaklaşık 2026), günlük emission ~432 XMR (0.6 XMR x 720 blok)
    gunluk_xmr = (hs / 2.0e9) * 432
    print(f"  Tahmini: {gunluk_xmr:.4f} XMR/gün  (~{gunluk_xmr * 30:.3f} XMR/ay)")
    print("  Not: Gerçek hashrate XMRig ekranında görünür; ağ zorluğu/fiyata göre değişir.")
    print("  Elektrik: ~100-170W ile günde ~$0,25-0,40 (0,10 $/kWh).")


# ---------------------------------------------------------------- ana akış
def main():
    parser = argparse.ArgumentParser(description="Monero madencilik kurulum sihirbazı")
    parser.add_argument("--cuzdan", help="PUBLIC Monero cüzdan adresi (95 hane)")
    parser.add_argument("--havuz", choices=list(HAVUZLAR), help="Havuz seçimi")
    parser.add_argument("--havuz-url", help="Özel havuz için url:port")
    parser.add_argument("--thread", type=int, default=0, help="Thread sayısı (0=otomatik)")
    parser.add_argument("--baslangic", choices=["evet", "hayir"], help="Otomatik başlat")
    parser.add_argument("--indir", choices=["evet", "hayir"], help="XMRig indir")
    parser.add_argument("--kurulum-dizini", default=os.path.dirname(os.path.abspath(__file__)))
    parser.add_argument("--atlama-karlilik", action="store_true")
    args = parser.parse_args()

    banner()
    klasor = args.kurulum_dizini
    os.makedirs(klasor, exist_ok=True)

    # 1) Cüzdan
    while True:
        cuzdan = args.cuzdan or input("\n1) PUBLIC cüzdan adresin (4... ile başlar, 95 hane):\n   > ").strip()
        if gecerli_cuzdan(cuzdan):
            print(f"   ✓ Geçerli görünüyor: {cuzdan[:12]}...{cuzdan[-6:]}")
            break
        print("   ✗ Geçersiz! 95 haneli, 4 veya 8 ile başlayan adres olmalı.")
        args.cuzdan = None
        if not sys.stdin.isatty():
            return 2

    # 2) Havuz
    if not args.havuz:
        print("\n2) Havuz seç:")
        for i, (k, v) in enumerate(HAVUZLAR.items(), 1):
            print(f"   {i}) {v['ad']}  —  {v['odeme']}")
        secim = input("   > ").strip()
        args.havuz = list(HAVUZLAR)[int(secim) - 1] if secim.isdigit() and 1 <= int(secim) <= len(HAVUZLAR) else "supportxmr"
    havuz = HAVUZLAR[args.havuz]
    havuz_url = args.havuz_url
    if havuz["url"] is None:
        havuz_url = havuz_url or input("   Havuz adresi (örn: pool.example.com:443): ").strip()
    else:
        havuz_url = havuz_url or havuz["url"]
    print(f"   ✓ {havuz['ad']} → {havuz_url}")
    print(f"     Ödeme: {havuz['odeme']} — cüzdanına OTOMATİK gönderilir.")

    # 3) Thread
    cekirdek = os.cpu_count() or 2
    if not args.thread:
        cevap = sor(f"3) Kaç thread? (varsayılan: tümü = {cekirdek})", str(cekirdek))
        args.thread = int(cevap) if cevap.isdigit() else cekirdek
    print(f"   ✓ {args.thread} thread")

    # 4) Kârlılık
    if not args.atlama_karlilik and (sys.stdin.isatty() or not args.cuzdan):
        karnlilik_tahmini()

    # 5) İndir (klasörde zaten XMRig varsa tekrar indirme)
    xmrig_yol = xmrig_bul(klasor)
    if xmrig_yol:
        print(f"\n  ✓ Mevcut XMRig bulundu — indirme atlandı: {xmrig_yol}")
    else:
        if not args.indir:
            args.indir = sor("\n5) XMRig indirilsin mi?", "evet")
        if args.indir == "evet":
            try:
                print("\n  GitHub son sürüm alınıyor ...")
                surum, assets = github_son_surum()
                varlik = varlik_sec(assets)
                print(f"  Sürüm: {surum}  paket: {varlik['name']}")
                xmrig_yol = indir_ve_ac(varlik, klasor)
                if xmrig_yol:
                    print(f"  ✓ XMRig hazır: {xmrig_yol}")
            except Exception as hata:
                print(f"  ✗ İndirme başarısız: {hata}")
                print("  Manuel indir: https://github.com/xmrig/xmrig/releases/latest")
                print("  (Arşivi bu klasöre aç, sonra programı tekrar çalıştır.)")

    if not xmrig_yol:
        print("\n  ⚠ XMRig yok — config oluşturulmadı. İndirme tamamlayınca tekrar çalıştır.")
        return 1

    # 6) Config + başlatıcı
    tls = havuz_url.endswith(":443") or havuz_url.endswith(":4430")
    config_yol = config_yaz(xmrig_yol, cuzdan, havuz_url, tls=tls)
    baslat_yol = baslatıcı_yaz(xmrig_yol, klasor)
    print(f"\n  ✓ Config: {config_yol}")
    print(f"  ✓ Başlatıcı: {baslat_yol}")

    # 7) Başlangıç
    if not args.baslangic:
        args.baslangic = sor("\n7) Bilgisayar açılınca otomatik başlatılsın mı?", "hayir")
    if args.baslangic == "evet":
        if baslangica_ekle(baslat_yol):
            print("   ✓ Başlangıca eklendi.")

    # 8) Başlat (her zaman sor; tübeksiz/piped modda otomatik başlat)
    if sys.stdin.isatty():
        basla = sor("\n8) Şimdi başlatılsın mı?", "evet")
    else:
        basla = "evet"
    if basla == "evet":
        print("  Madenci başlatılıyor (log: madencilik.log) ...")
        subprocess.Popen([xmrig_yol], cwd=os.path.dirname(xmrig_yol))
        print("  ✓ Başlatıldı. Havuz ekranında hashrate'ini 1-2 dakikada göreceksin.")

    print("\n" + "=" * 60)
    print("  ÖZET")
    print(f"  Cüzdan : {cuzdan[:16]}...  (kazanç buraya OTOMATİK düşer)")
    print(f"  Havuz  : {havuz['ad']} → {havuz_url}")
    print(f"  Log    : {os.path.join(os.path.dirname(xmrig_yol), 'madencilik.log')}")
    print("  • Ödeme havuz tarafından otomatik yapılır; manuel transfer gerekmez.")
    print("  • Minimum ödeme tutarı havuz ayarlarındadır (ör. 0.05 XMR).")
    print("  • ASLA seed/özel anahtarını kimseye verme — sadece 4... adresi paylaş.")
    print("  • Windows Defender bazen madenciyi 'istenmeyen' işaretler: XMRig")
    print("    açık kaynaktır, karantinaya alırsa çalıştırmaya izin ver.")
    print("=" * 60)
    return 0


if __name__ == "__main__":
    sys.exit(main())
