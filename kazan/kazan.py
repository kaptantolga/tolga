#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
KAZAN — Bilgisayarın Kazansın (BONK modu)
Türkçe madencilik istemcisi · şeffaf %2 gelir paylaşımı

Akış: XMRig (RandomX) → unMineable havuzu → otomatik BONK ödemesi (Solana).
Bakiye program tarafından her dakika API'den çekilir; ödeme havuzun
kuralıdır (eşik 15.000 BONK, günlük otomatik, ağ ücreti yok).

Modeller:
  python3 kazan.py              # GUI
  python3 kazan.py --otomatik   # GUI + madenciliği hemen başlat
  python3 kazan.py --test       # başsız birim testleri
"""

import argparse
import json
import os
import queue
import re
import socket
import subprocess
import sys
import tempfile
import threading
import time
import urllib.request
import webbrowser

from kur import (
    config_yaz,
    github_son_surum,
    indir_ve_ac,
    varlik_sec,
    xmrig_bul,
)

# ============================ AYARLAR ============================
# GELİŞTİRİCİ SOLANA ADRESİ (ödemenin %2'si buraya BONK olarak gider).
# ⚠ GEÇİCİ PLACEHOLDER — gerçek Solana adresiyle değiştirilecek.
GELISTIRICI_BONK = "53wnrXjAjUcEYLLKCGZZcxfgr8pT3yKUvEe2jBjgcDnN"

UCRET_YUZDE = 2           # şeffaf geliştirici ücreti
KULLANICI_DAKIKA = 49     # kullanıcı havuzunda geçen süre
UCRET_DAKIKA = 1          # geliştirici havuzunda geçen süre (%2 ≈ 1/50)

# unMineable: RandomX madenciliği → otomatik BONK ödemesi (Solana ağı)
HAVUZ_URL = "rx.unmineable.com:443"
HAVUZ_AD = "unMineable → BONK"
ESIK_VARSAYILAN = 15000   # BONK (unMineable min. ödeme, Solana)
BAKIYE_ARALIK = 60        # saniye — dakikada bir bakiye kontrolü (canlı his)
FIYAT_ARALIK = 600        # saniye — fiyat en az 10 dakikada bir (API limiti)
REFERRAL_KOD = ""         # havuz payını düşürür: %1 → %0,75.
                          # Açılışta geliştirici adresinden OTOMATİK çekilir
                          # (ayar dosyasında "referral" anahtarıyla saklanır).

# Hold sayacı: birikimin bugünkü değeri + senaryolar (canlı fiyat, CoinGecko)
BONK_ATH_USD = 0.00005898     # BONK zirvesi (20.11.2024)
FIYAT_URL = ("https://api.coingecko.com/api/v3/simple/price"
             "?ids=bonk&vs_currencies=usd,try")
FIYAT_YEDEK = {"usd": 0.00000213, "try": 0.0001083}  # internet yoksa

try:
    import tkinter as tk
    from tkinter import messagebox, scrolledtext

    TK_OK = True
except Exception:  # başsız ortam
    TK_OK = False

ANSI_RE = re.compile(r"\x1b\[[0-9;]*m")
HIZ_RE = re.compile(r"\((\d+(?:\.\d+)?)\s?H/s\)")
KABUL_RE = re.compile(r"accepted\s+\((\d+)/(\d+)\)")
JOB_RE = re.compile(r"new job from")
HATA_RE = re.compile(r"(FAILED TO APPLY MSR|no alive pools|login failed)", re.I)


# ============================ YARDIMCILAR ============================
def son_log(yol, byte=12288):
    """XMRig log dosyasının son parçasını okur (ANSI temizlenmiş)."""
    try:
        with open(yol, "rb") as f:
            f.seek(0, 2)
            size = f.tell()
            f.seek(max(0, size - byte))
            veri = f.read().decode("utf-8", "replace")
        satirlar = [ANSI_RE.sub("", s) for s in veri.splitlines()]
        if size > byte:
            satirlar = satirlar[1:]  # kırpılmış ilk satırı at
        return satirlar
    except OSError:
        return []


def log_analiz(satirlar):
    """Son satırlardan hız, kabul sayısı, iş durumu, hata çıkarır."""
    hiz, kabul, son_job, hata = 0.0, (0, 0), 0.0, None
    simdi = time.time()
    for i, s in enumerate(satirlar):
        m = HIZ_RE.search(s)
        if m:
            hiz = float(m.group(1))
        m = KABUL_RE.search(s)
        if m:
            kabul = (int(m.group(1)), int(m.group(2)))
        if JOB_RE.search(s):
            son_job = simdi  # kabaca: dosyada job varsa bağlantı canlı
        if HATA_RE.search(s):
            hata = s.strip()
    return {"hiz": hiz, "kabul": kabul, "job": son_job, "hata": hata}


def otomatik_baslat_kaydet(bat_yol, ac):
    """Windows açılışına Kazan-Baslat.bat --otomatik ekler/kaldırır."""
    if sys.platform != "win32":
        return False
    try:
        import winreg

        anahtar_yolu = r"Software\Microsoft\Windows\CurrentVersion\Run"
        with winreg.OpenKey(
            winreg.HKEY_CURRENT_USER, anahtar_yolu, 0, winreg.KEY_SET_VALUE
        ) as k:
            if ac:
                winreg.SetValueEx(
                    k,
                    "KazanMadencilik",
                    0,
                    winreg.REG_SZ,
                    f'"{os.path.abspath(bat_yol)}" --otomatik',
                )
            else:
                try:
                    winreg.DeleteValue(k, "KazanMadencilik")
                except FileNotFoundError:
                    pass
        return True
    except Exception:
        return False


def yonetici_mi():
    if sys.platform != "win32":
        return True
    try:
        import ctypes

        return bool(ctypes.windll.shell32.IsUserAnAdmin())
    except Exception:
        return False


# --------------------- Solana / unMineable ---------------------
SOL_ALFABE = set("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz")


def gecerli_solana(ad):
    """Solana adresi: base58, 32-44 hane (BONK ödemeleri Solana ağından)."""
    ad = (ad or "").strip()
    if not 32 <= len(ad) <= 44:
        return False
    return all(h in SOL_ALFABE for h in ad)


def worker_adi():
    """Her makine farklı worker adı alsın (havuz panelinde ayrışsın)."""
    ad = re.sub(r"[^A-Za-z0-9_-]", "", socket.gethostname() or "PC")
    return f"Kazan-{ad[:14]}" if ad else "Kazan"


def kullanici_yaz(adres, worker=None):
    """unMineable kullanıcı adı: BONK:adres.worker[#referral]."""
    if worker is None:
        worker = worker_adi()
    kod = f"#{REFERRAL_KOD}" if REFERRAL_KOD else ""
    return f"BONK:{adres}.{worker}{kod}"


def ucret_fazi_gerekli(cuzdan):
    """Ücret döngüsü (49/1 dk) gerekli mi?

    Geliştirici cüzdanı = maden cüzdanı ise döngü saf kayıptır:
    her geçişte XMRig durur + RandomX dataset yeniden üretilir
    (zayıf işlemcide 30-90 sn) → saatte %1-5 hashrate kaybı.
    """
    return cuzdan != GELISTIRICI_BONK


def bakiye_yorumla(veri, istat=None):
    """unMineable v4 API cevabını yorumlar (ağsız, test edilebilir).

    istat: /account/:uuid/stats cevabı (paid, last_payment) — opsiyonel.
    """
    bayrak = veri.get("err_flags") or {}
    istat = istat or {}
    return {
        "bakiye": float(veri.get("balance") or 0),
        "esik": float(veri.get("payment_threshold") or ESIK_VARSAYILAN),
        "ucret": float(veri.get("mining_fee") or 1),
        "odeme_acik": bool(veri.get("enabled", True)),
        "odeme_hatas": bool(bayrak.get("payment_error")),
        "taze": bool(veri.get("fresh", False)),
        "uuid": veri.get("uuid"),
        "odenen": float(istat.get("paid") or 0),
        "son_odeme": istat.get("last_payment"),
    }


def oturum_kazanc(baslangic, simdi):
    """Oturum kazancı = (bakiye + ödenen) farkı.

    Ödeme gelse bile süreklidir: bakiye düşer, 'odenen' aynı kadar artar.
    """
    eski = baslangic["bakiye"] + baslangic.get("odenen", 0)
    yeni = simdi["bakiye"] + simdi.get("odenen", 0)
    return yeni - eski


def dakikada_kazanc(kazanc_bonk, gecen_saniye):
    """Oturum kazancının dakikalık hızı (BONK/dk).

    1 dakikadan kısa sürede anlamsız → None (GUI hızı göstermez).
    """
    if gecen_saniye < 60:
        return None
    return kazanc_bonk / (gecen_saniye / 60.0)


def bakiye_cek(adres, zaman_asimi=15):
    """unMineable genel API: bakiye + ödenen toplam + son ödeme.

    Kayıt/anahtar gerekmez; iki genel uç nokta kullanılır.
    """
    baslik = {"User-Agent": "KazanMadencilik/1.0"}
    url = f"https://api.unmineable.com/v4/address/{adres}?coin=BONK"
    istek = urllib.request.Request(url, headers=baslik)
    with urllib.request.urlopen(istek, timeout=zaman_asimi) as yanit:
        veri = json.load(yanit)
    istat = None
    uuid = veri.get("uuid")
    if uuid:
        try:
            istek2 = urllib.request.Request(
                f"https://api.unmineable.com/v4/account/{uuid}/stats",
                headers=baslik,
            )
            with urllib.request.urlopen(istek2, timeout=zaman_asimi) as yanit2:
                istat = json.load(yanit2)
        except Exception:
            istat = None  # istatistik opsiyonel; bakiye yine gelir
    return bakiye_yorumla(veri, istat)


def panel_url(adres):
    """unMineable adres paneli (bakiye/worker/ödeme geçmişi)."""
    return f"https://unmineable.com/coins/BONK/address/{adres}"


# --------------------- referral (havuz payı %1 → %0,75) ---------------------
def referral_isle(veri):
    """Referral API cevabından kodu çıkarır (ağsız, test edilebilir)."""
    if not isinstance(veri, dict):
        return ""
    kod = ((veri.get("data") or {}).get("code")) or veri.get("code") or ""
    kod = str(kod).strip()
    return kod if 0 < len(kod) <= 64 else ""


def referral_cek(adres, zaman_asimi=10):
    """Geliştirici adresinin BONK referral kodunu çeker.

    Worker sonuna #kod eklenince havuz payı %1 → %0,75 olur.
    Hata/erişilemezse "" döner (mevcut davranış değişmez).
    """
    try:
        baslik = {"User-Agent": "KazanMadencilik/1.0"}
        url = f"https://api.unmineable.com/v4/address/{adres}?coin=BONK"
        istek = urllib.request.Request(url, headers=baslik)
        with urllib.request.urlopen(istek, timeout=zaman_asimi) as yanit:
            uuid = json.load(yanit).get("uuid")
        if not uuid:
            return ""
        istek2 = urllib.request.Request(
            f"https://api.unmineable.com/v4/account/{uuid}/referrals",
            headers=baslik,
        )
        with urllib.request.urlopen(istek2, timeout=zaman_asimi) as yanit2:
            return referral_isle(json.load(yanit2))
    except Exception:
        return ""


_REF_LOCK = threading.Lock()


# --------------------- hold sayacı (birikim + senaryo) ---------------------
def fiyat_cek(zaman_asimi=8):
    """BONK/USD + BONK/TRY fiyatı (CoinGecko, anahtarsız). Hata → None."""
    try:
        istek = urllib.request.Request(
            FIYAT_URL, headers={"User-Agent": "KazanMadencilik/1.0"}
        )
        with urllib.request.urlopen(istek, timeout=zaman_asimi) as yanit:
            bonk = json.load(yanit).get("bonk") or {}
        usd, tl = float(bonk.get("usd") or 0), float(bonk.get("try") or 0)
        return {"usd": usd, "try": tl} if usd > 0 and tl > 0 else None
    except Exception:
        return None


def tl_bicim(deger):
    """Türkçe görünüm ama tutarlı biçimi: ₺4.87 / ₺2.437."""
    return f"₺{deger:,.2f}" if abs(deger) < 100 else f"₺{deger:,.0f}"


def hold_ozet(birikim, fiyat):
    """Hold senaryoları (₺): bugün, 10x, ATH zirvesi, 500x (DOGE yolu).

    birikim: toplam BONK (bakiye + ödenen). fiyat None ise yedek fiyatla.
    """
    f = fiyat or FIYAT_YEDEK
    usd = float(f.get("usd") or FIYAT_YEDEK["usd"])
    tl = float(f.get("try") or FIYAT_YEDEK["try"])
    bugun = birikim * tl
    return {
        "bugun": bugun,
        "x10": bugun * 10,
        "ath": birikim * BONK_ATH_USD * (tl / usd),
        "x500": bugun * 500,
        "yaklasik": fiyat is None,
    }


# --------------------- yerel ayar (adres hafızası) ---------------------
AYAR_DOSYA = "kazan-ayar.json"


def ayar_yukle(klasor):
    """Kayıtlı ayarları okur; yoksa/b bozuksa boş dict."""
    yol = os.path.join(klasor, AYAR_DOSYA)
    try:
        with open(yol, encoding="utf-8") as f:
            veri = json.load(f)
        return veri if isinstance(veri, dict) else {}
    except (OSError, ValueError):
        return {}


def ayar_kaydet(klasor, veri):
    """Ayarları yazar (cüzdan vs.); hata sessiz yutulur."""
    yol = os.path.join(klasor, AYAR_DOSYA)
    try:
        with open(yol, "w", encoding="utf-8") as f:
            json.dump(veri, f, ensure_ascii=False, indent=2)
        return True
    except OSError:
        return False


DEFENDER_REHBERI = """\
Virus & threat Protection engeli nasıl kaldırılır:

1) Windows Güvenliği → Virus & threat protection
2) Protection history → engellenen dosyayı bul
3) Actions → Allow on device

VEYA (kalıcı):
1) Virus & threat protection → Manage settings
2) Exclusions → Add or remove exclusions
3) Add an exclusion → Folder → bu klasörü seç

Not: XMRig açık kaynaklıdır; tüm antivirüsler madencilik
yazılımlarını otomatik işaretler. Dosyayı yalnızca bu paketten
ve github.com/xmrig/xmrig resmi sayfasından indirdiyseniz güvenlidir.

MSR/Huge Pages uyarısını kapatmak için:
Kazan-Baslat.bat dosyasına sağ tık → Run as administrator
"""


# ============================ TEST (başsız) ============================
def testler():
    basarili = True

    def kontrol(ad, kosul, detay=""):
        nonlocal basarili
        durum = "PASS" if kosul else "FAIL"
        if not kosul:
            basarili = False
        print(f"[{durum}] {ad} {detay}")

    kontrol(
        "1 solana cuzdan dogrulama",
        gecerli_solana(GELISTIRICI_BONK)
        and 32 <= len(GELISTIRICI_BONK) <= 44,
    )

    ornek = [
        "2026-12-02 17:55:54] speed 10s/60s/15m 1950 n/a n/a (1950 H/s) peak:2100 (30s)",
        "2026-12-02 17:56:14] cpu | accepted (1/0) diff 75000 (96 ms)",
        "2026-12-02 17:56:31] net | new job from rx.unmineable.com:443 diff 75000",
    ]
    analiz = log_analiz(ornek)
    kontrol("2 hiz ayrıştırma", analiz["hiz"] == 1950, f"-> {analiz['hiz']}")
    kontrol("3 kabul ayrıştırma", analiz["kabul"] == (1, 0), f"-> {analiz['kabul']}")
    kontrol("4 job tespiti", analiz["job"] > 0)

    g = oturum_kazanc(
        {"bakiye": 0.10, "odenen": 0.0},
        {"bakiye": 0.104, "odenen": 0.0},
    )
    kontrol("5 oturum kazanci (odeme oncesi)", abs(g - 0.004) < 1e-12, f"-> {g} BONK")

    # ödeme sonrası süreklilik: bakiye düşer, odenen artar → oturum kazancı aynı kalır
    g2 = oturum_kazanc(
        {"bakiye": 0.10, "odenen": 0.0},
        {"bakiye": 0.004, "odenen": 0.10},
    )
    kontrol("5b odeme sonrasi sureklilik", abs(g2 - 0.004) < 1e-12, f"-> {g2} BONK")

    # unMineable BONK config üretilebiliyor mu?
    with tempfile.TemporaryDirectory() as tmp:
        sahte = os.path.join(tmp, "xmrig")
        with open(sahte, "w") as f:
            f.write("")
        kullanici = kullanici_yaz(GELISTIRICI_BONK)
        yol = config_yaz(sahte, kullanici, HAVUZ_URL, tls=True)
        with open(yol, encoding="utf-8") as f:
            cfg = json.load(f)
        kontrol(
            "6 bonk config (unmineable)",
            cfg["pools"][0]["user"] == kullanici
            and cfg["pools"][0]["url"] == HAVUZ_URL
            and cfg["pools"][0]["user"].startswith("BONK:")
            and cfg["cpu"]["priority"] == 3,
            f"-> priority={cfg['cpu'].get('priority')}",
        )

    kontrol("7 oran tutarlılığı", KULLANICI_DAKIKA and UCRET_DAKIKA / (KULLANICI_DAKIKA + UCRET_DAKIKA) == 0.02)

    # Bakiye API yorumu + adres doğrulama
    sahte_veri = {
        "balance": "45120.55",
        "payment_threshold": "15000",
        "mining_fee": "1",
        "enabled": True,
        "fresh": False,
        "err_flags": {"payment_error": False},
    }
    y = bakiye_yorumla(sahte_veri)
    kontrol(
        "8 bakiye yorumu",
        abs(y["bakiye"] - 45120.55) < 1e-9 and y["esik"] == 15000 and y["odeme_acik"],
        f"-> {y['bakiye']} / eşik {y['esik']}",
    )
    kontrol(
        "9 adres formati",
        not gecerli_solana("nano_334c3td497gjqdaou7ro9bmi6kijf8uewmax4q5nukqws61zhs3oa8o9zejd")
        and not gecerli_solana("kisa")
        and not gecerli_solana("0OIl" + "a" * 40)
        and gecerli_solana(GELISTIRICI_BONK),
    )

    # panel URL + ayar hafızası
    kontrol(
        "10 panel url",
        panel_url(GELISTIRICI_BONK).endswith(GELISTIRICI_BONK)
        and panel_url(GELISTIRICI_BONK).startswith("https://unmineable.com/coins/BONK/"),
    )
    with tempfile.TemporaryDirectory() as tmp:
        bos = ayar_yukle(tmp)
        ayar_kaydet(tmp, {"cuzdan": GELISTIRICI_BONK})
        geri = ayar_yukle(tmp)
        kontrol(
            "11 ayar hafizasi",
            bos == {} and geri.get("cuzdan") == GELISTIRICI_BONK,
            f"-> {geri}",
        )
        # bozuk dosya çökmesin
        with open(os.path.join(tmp, AYAR_DOSYA), "w") as f:
            f.write("{bozuk")
        kontrol("12 bozuk ayar guvenli", ayar_yukle(tmp) == {})

    # hold sayacı (senaryolar + yedek fiyat)
    o = hold_ozet(1_000_000, {"usd": 0.000002, "try": 0.0001})
    kontrol(
        "13 hold senaryolari",
        abs(o["bugun"] - 100.0) < 1e-9
        and abs(o["x10"] - 1000.0) < 1e-9
        and abs(o["x500"] - 50000.0) < 1e-9
        and abs(o["ath"] - 2949.0) < 1e-6
        and not o["yaklasik"],
        f"-> {o}",
    )
    kontrol(
        "13b hold yedek fiyat",
        hold_ozet(0, None)["yaklasik"] and tl_bicim(4.87) == "₺4.87"
        and tl_bicim(2437.4) == "₺2,437",
        f"-> {tl_bicim(4.87)} / {tl_bicim(2437.4)}",
    )

    # referral ayrıştırma (havuz payı %1 → %0,75)
    kontrol(
        "14 referral ayristirma",
        referral_isle({"data": {"code": "abcd-1234"}}) == "abcd-1234"
        and referral_isle({"code": "xyz"}) == "xyz"
        and referral_isle({}) == ""
        and referral_isle("bozuk") == ""
        and referral_isle({"data": {"code": ""}}) == "",
        f"-> {referral_isle({'data': {'code': 'abcd-1234'}})!r}",
    )

    # ücret fazı: geliştirici cüzdanı = maden cüzdanı → döngü kapalı
    kontrol(
        "15 ucret fazi mantigi",
        not ucret_fazi_gerekli(GELISTIRICI_BONK)
        and ucret_fazi_gerekli("53wnrXjAjUcEYLLKCGZZcxfgr8pT3yKUvEe2jBjgcDnX"),
        f"-> ayni={not ucret_fazi_gerekli(GELISTIRICI_BONK)}",
    )

    # dakikalık kazanç hızı (canlı bakiye gösterimi)
    kontrol(
        "16b dakikada kazanc hizi",
        dakikada_kazanc(25.0, 300.0) == 5.0
        and dakikada_kazanc(10.0, 59.0) is None
        and dakikada_kazanc(0.0, 60.0) == 0.0,
        f"-> {dakikada_kazanc(25.0, 300.0)} BONK/dk",
    )

    # referral worker'a ekleniyor mu?
    global REFERRAL_KOD
    eski_kod = REFERRAL_KOD
    try:
        REFERRAL_KOD = "test-kod"
        kontrol(
            "16 worker referral eki",
            kullanici_yaz(GELISTIRICI_BONK).endswith("#test-kod"),
            f"-> {kullanici_yaz(GELISTIRICI_BONK)}",
        )
    finally:
        REFERRAL_KOD = eski_kod

    print("\nSONUÇ:", "TÜM TESTLER GEÇTİ ✓" if basarili else "HATA VAR ✗")
    return 0 if basarili else 1


# ============================ GUI ============================
def gui_baslat(otomatik=False):
    if not TK_OK:
        print("tkinter yok — Python kurulumunu kontrol et (python.org).")
        return 2

    class KazanApp:
        def __init__(self, root):
            self.root = root
            self.root.title("Kazan — Bilgisayarın Kazansın")
            self.root.geometry("760x690")
            self.root.minsize(700, 600)

            self.klasor = os.path.dirname(os.path.abspath(__file__))
            self.xmrig_yol = xmrig_bul(self.klasor)
            self.log_yol = None
            self.proc = None
            self.mining = False
            self.faz = None               # "kullanici" | "gelistirici"
            self.faz_baslangic = 0.0
            self.wallet = ""
            self.indiriyor = False
            self.q = queue.Queue()
            self.otomatik_baslat = False
            self._tick = 0
            self._son_mesaj = ""
            self._son_bakiye_zaman = 0.0
            self._bakiye_uuid = None
            self.bakiye_veri = None
            self.oturum_bas = None   # ilk bakiye anındaki (bakiye+ödenen) tabanı
            self.fiyat = None        # son başarılı BONK fiyatı (hold sayacı)
            self._fiyat_geldi = False
            self._son_fiyat_zaman = 0.0   # fiyat en az 10 dk'da bir
            self._son_bakiye_hata = 0.0   # hata mesajı en az 5 dk'da bir
            self.ayar = ayar_yukle(self.klasor)
            # referral kodu: kayıtlıysa anında kullan, her açılışta tazele
            global REFERRAL_KOD
            kod_kayitli = (self.ayar.get("referral") or "").strip()
            if kod_kayitli:
                REFERRAL_KOD = kod_kayitli
            threading.Thread(target=self._referral_arka_planda, daemon=True).start()

            self._arayuz()
            # kayıtlı adresi doldur — her açılışta tekrar sormasın
            kayitli = (self.ayar.get("cuzdan") or "").strip()
            if gecerli_solana(kayitli):
                self.cuzdan_e.insert(0, kayitli)
                self.wallet = kayitli
                self._mesaj(f"Kayıtlı adres yüklendi: {kayitli[:18]}…")
            self._durum_guncelle()
            if self.xmrig_yol:
                self._mesaj(f"XMRig hazır: {os.path.basename(self.xmrig_yol)}")
            else:
                self._mesaj("XMRig bulunamadı — 'Kur ve Başlat' ile indirilecek.")
            self._mesaj("Mod: BONK (Solana) — maden RandomX, ödeme unMineable'dan")
            if sys.platform == "win32" and not yonetici_mi():
                self._mesaj("⚡ MSR/Huge Pages için: Kazan-Baslat.bat → Run as administrator")

            self.root.after(1000, self._poll)

        # ---------- arayüz ----------
        def _arayuz(self):
            k = self.root
            k.columnconfigure(0, weight=1)
            k.rowconfigure(5, weight=1)

            # cüzdan
            f1 = tk.Frame(k)
            f1.grid(row=0, column=0, sticky="ew", padx=10, pady=(10, 2))
            f1.columnconfigure(1, weight=1)
            tk.Label(f1, text="Solana cüzdan (BONK adresi):", font=("Segoe UI", 10, "bold")).grid(
                row=0, column=0, sticky="w"
            )
            self.cuzdan_e = tk.Entry(f1, font=("Consolas", 10))
            self.cuzdan_e.grid(row=0, column=1, sticky="ew", padx=6)
            tk.Label(
                f1,
                text="Kazanç bu adrese OTOMATİK ödenir · eşik 15.000 BONK · ödeme günlük · ağ ücreti yok",
                fg="#555",
            ).grid(row=1, column=0, columnspan=2, sticky="w")

            # havuz
            f2 = tk.Frame(k)
            f2.grid(row=1, column=0, sticky="ew", padx=10, pady=2)
            f2.columnconfigure(1, weight=1)
            tk.Label(f2, text="Havuz:", font=("Segoe UI", 10, "bold")).grid(
                row=0, column=0, sticky="w"
            )
            self.havuz_e = tk.Entry(f2, font=("Consolas", 10))
            self.havuz_e.insert(0, HAVUZ_URL)
            self.havuz_e.grid(row=0, column=1, sticky="ew", padx=6)
            tk.Label(f2, text="unMineable · RandomX → BONK dönüşümü", fg="#555").grid(
                row=0, column=2, sticky="w"
            )

            # durum çubuğu
            f3 = tk.Frame(k, bg="#1e1e2e")
            f3.grid(row=2, column=0, sticky="ew", padx=10, pady=(8, 4))
            for i in range(8):
                f3.columnconfigure(i, weight=1 if i in (0, 2, 4, 6) else 0)
            self.durum_l = tk.Label(
                f3, text="● Bekliyor", bg="#1e1e2e", fg="#f0c674",
                font=("Segoe UI", 10, "bold"), width=14,
            )
            self.durum_l.grid(row=0, column=0, sticky="w", padx=6, pady=4)
            self.hiz_l = tk.Label(
                f3, text="Hız: — H/s", bg="#1e1e2e", fg="#a8d08d",
                font=("Consolas", 10, "bold"),
            )
            self.hiz_l.grid(row=0, column=2, padx=6)
            self.kabul_l = tk.Label(
                f3, text="Kabul: 0/0", bg="#1e1e2e", fg="#9cdcfe",
                font=("Consolas", 10),
            )
            self.kabul_l.grid(row=0, column=4, padx=6)
            self.faz_l = tk.Label(
                f3, text="Faz: —", bg="#1e1e2e", fg="#dcdcaa",
                font=("Segoe UI", 10),
            )
            self.faz_l.grid(row=0, column=6, padx=6, sticky="e")

            # bakiye (dakikada bir API kontrolü)
            self.bakiye_l = tk.Label(
                f3, text="Bakiye: — BONK", bg="#1e1e2e", fg="#c678dd",
                font=("Consolas", 10, "bold"),
            )
            self.bakiye_l.grid(row=1, column=0, columnspan=8, sticky="w", padx=6, pady=(0, 4))

            # kazanç (gerçek BONK — havuz API'sinden)
            f4 = tk.Frame(k)
            f4.grid(row=3, column=0, sticky="ew", padx=10, pady=4)
            f4.columnconfigure(4, weight=1)
            self.kazanc_l = tk.Label(
                f4, text="Oturum: — BONK · Toplam ödenen: — · Son ödeme: —",
                font=("Segoe UI", 10, "bold"), fg="#1a7f37",
            )
            self.kazanc_l.grid(row=0, column=0, columnspan=4, sticky="w")
            self.ucret_l = tk.Label(
                f4,
                text=f"Şeffaf ücret: %{UCRET_YUZDE} "
                f"({KULLANICI_DAKIKA} dk kullanıcı / {UCRET_DAKIKA} dk geliştirici) "
                f"+ havuz payı %1",
                fg="#a05a00", font=("Segoe UI", 9),
            )
            self.ucret_l.grid(row=0, column=5, sticky="e")

            # 🎯 hold sayacı — birikimin bugünkü değeri + senaryolar
            fH = tk.Frame(k, bg="#16213e")
            fH.grid(row=4, column=0, sticky="ew", padx=10, pady=(2, 4))
            fH.columnconfigure(0, weight=1)
            self.hold_l = tk.Label(
                fH,
                text="🎯 Hold: — (ilk bakiye sorgusunda görünür)",
                bg="#16213e", fg="#ffd866",
                font=("Segoe UI", 10, "bold"), anchor="w",
            )
            self.hold_l.grid(row=0, column=0, sticky="ew", padx=8, pady=(6, 1))
            self.senaryo_l = tk.Label(
                fH,
                text="Senaryo: 10x — · ATH — · 500x (DOGE yolu) —",
                bg="#16213e", fg="#9ab0e0",
                font=("Segoe UI", 9), anchor="w",
            )
            self.senaryo_l.grid(row=1, column=0, sticky="ew", padx=8, pady=(0, 6))

            # log
            self.log_t = scrolledtext.ScrolledText(
                k, height=14, font=("Consolas", 9), bg="#111", fg="#d4d4d4",
                insertbackground="#d4d4d4", state="disabled",
            )
            self.log_t.grid(row=5, column=0, sticky="nsew", padx=10, pady=6)

            # butonlar
            f5 = tk.Frame(k)
            f5.grid(row=6, column=0, sticky="ew", padx=10, pady=(0, 10))
            self.btn_baslat = tk.Button(
                f5, text="🚀 Kur ve Başlat", bg="#2ea043", fg="white",
                font=("Segoe UI", 10, "bold"), relief="flat", padx=14, pady=6,
                command=self.kur_ve_baslat,
            )
            self.btn_baslat.pack(side="left")
            self.btn_durdur = tk.Button(
                f5, text="⏸ Durdur", bg="#6e7681", fg="white",
                font=("Segoe UI", 10), relief="flat", padx=14, pady=6,
                command=self.durdur, state="disabled",
            )
            self.btn_durdur.pack(side="left", padx=8)
            tk.Button(
                f5, text="🌐 Havuz Paneli", relief="flat", padx=10,
                command=self.havuz_paneli_ac,
            ).pack(side="left", padx=4)
            self.btn_bakiye = tk.Button(
                f5, text="🔄 Bakiye Şimdi", relief="flat", padx=10,
                command=self.bakiye_simdi, state="disabled",
            )
            self.btn_bakiye.pack(side="left", padx=4)
            tk.Button(
                f5, text="🛡 Defender Rehberi", relief="flat", padx=10,
                command=lambda: messagebox.showinfo("Rehber", DEFENDER_REHBERI),
            ).pack(side="left", padx=4)
            self.otomatik_v = tk.BooleanVar(value=False)
            tk.Checkbutton(
                f5, text="Açılışta otomatik başlat", variable=self.otomatik_v,
                command=self._otomatik_degistir,
            ).pack(side="right")
            tk.Label(
                f5,
                text=f"Geliştirici cüzdanı: {GELISTIRICI_BONK[:18]}…",
                fg="#888", font=("Segoe UI", 8),
            ).pack(side="right", padx=10)

        # ---------- mesaj / log ----------
        def _mesaj(self, metin):
            self._son_mesaj = metin
            self.log_t.configure(state="normal")
            zaman = time.strftime("%H:%M:%S")
            self.log_t.insert("end", f"[{zaman}] {metin}\n")
            self.log_t.see("end")
            self.log_t.configure(state="disabled")

        def _log_yaz(self, metin):
            self.log_t.configure(state="normal")
            self.log_t.delete("1.0", "end")
            self.log_t.insert("end", metin)
            self.log_t.see("end")
            self.log_t.configure(state="disabled")

        # ---------- cüzdan / kurulum ----------
        def kur_ve_baslat(self):
            global REFERRAL_KOD
            if self.mining or self.indiriyor:
                return
            wallet = self.cuzdan_e.get().strip()
            if not gecerli_solana(wallet):
                messagebox.showerror(
                    "Geçersiz Solana cüzdan",
                    "32-44 haneli Solana adresi girin (base58).\n"
                    "(Phantom / Solflare uygulamasından 'Al' → adresi kopyalayın.)",
                )
                return
            self.wallet = wallet
            self._son_bakiye_zaman = 0.0  # ilk bakiye sorgusu hemen çalışsın
            self.oturum_bas = None        # yeni oturum → taban sıfırlanır
            # adresi kaydet — bir daha sormasın
            self.ayar["cuzdan"] = wallet
            ayar_kaydet(self.klasor, self.ayar)
            # referral: havuz payı %1 → %0,75 (ilk açılışta bir kez çekilir)
            if not REFERRAL_KOD:
                self._mesaj("Referral kodu alınıyor (havuz payı %1 → %0,75)…")
                kod = referral_cek(GELISTIRICI_BONK, zaman_asimi=6)
                if kod:
                    REFERRAL_KOD = kod
                    self.ayar["referral"] = kod
                    ayar_kaydet(self.klasor, self.ayar)
                    self._ucret_etiketi_guncelle()
                    self._mesaj(f"Referral hazır: {kod}")
                else:
                    self._mesaj(
                        "Referral alınamadı — havuz payı %1 olarak sürer "
                        "(sonraki açılışta tekrar denenir)."
                    )
            self.btn_bakiye.configure(state="normal")
            if not self.xmrig_yol:
                self.indiriyor = True
                self.btn_baslat.configure(state="disabled", text="İndiriliyor…")
                self._mesaj("GitHub'dan XMRig indiriliyor…")
                threading.Thread(target=self._indir_ve_baslat, daemon=True).start()
            else:
                self._gercek_baslat()

        def _indir_ve_baslat(self):
            try:
                surum, assets = github_son_surum()
                varlik = varlik_sec(assets)
                self.q.put(f"Sürüm: {surum} ({varlik['name']})")
                yol = indir_ve_ac(varlik, self.klasor)
                self.xmrig_yol = yol
                self.q.put(f"XMRig hazır: {yol}")
                self.q.put("INDIR_OK")
            except Exception as e:
                self.q.put(f"İNDIR_HATA:{e}")

        def _gercek_baslat(self):
            try:
                havuz = self.havuz_e.get().strip() or HAVUZ_URL
                tls = havuz.endswith(":443")
                config_yaz(self.xmrig_yol, kullanici_yaz(self.wallet), havuz, tls=tls)
                klasor = os.path.dirname(self.xmrig_yol)
                self.log_yol = os.path.join(klasor, "madencilik.log")
                # eski log'u temizle ki analiz bayat olmasın
                try:
                    os.remove(self.log_yol)
                except OSError:
                    pass
                self._baslat_proc()
                self.mining = True
                self.faz = "kullanici"
                self.faz_baslangic = time.time()
                self.btn_baslat.configure(state="disabled")
                self.btn_durdur.configure(state="normal")
                self._mesaj(f"Madencilik başladı → {havuz} (ödeme: BONK)")
                if ucret_fazi_gerekli(self.wallet):
                    self._mesaj(
                        f"Şeffaf ücret: %{UCRET_YUZDE} — her {KULLANICI_DAKIKA} dk'da "
                        f"{UCRET_DAKIKA} dk geliştirici havuzu"
                    )
                else:
                    self._mesaj(
                        "Ücret cüzdanı = maden cüzdanı → ücret döngüsü KAPALI "
                        "(kendine ödüyorsun; maden hiç durmaz)"
                    )
                self._ucret_etiketi_guncelle()
                aralik_msj = (
                    "her dakika"
                    if BAKIYE_ARALIK < 120
                    else f"her {BAKIYE_ARALIK // 60} dakikada bir"
                )
                self._mesaj(
                    f"Bakiye {aralik_msj} kontrol edilir; "
                    f"ödeme eşiği {ESIK_VARSAYILAN:g} BONK"
                )
            except Exception as e:
                messagebox.showerror("Başlatma hatası", str(e))
                self._mesaj(f"HATA: {e}")

        # ---------- ücret etiketi / referral ----------
        def _ucret_etiketi_guncelle(self):
            havuz_payi = "%0,75 (referral)" if REFERRAL_KOD else "%1"
            if ucret_fazi_gerekli(self.wallet):
                metin = (
                    f"Şeffaf ücret: %{UCRET_YUZDE} "
                    f"({KULLANICI_DAKIKA}/{UCRET_DAKIKA} dk) · havuz payı {havuz_payi}"
                )
            else:
                metin = (
                    f"Ücret döngüsü kapalı (kendi cüzdanın) · "
                    f"havuz payı {havuz_payi}"
                )
            self.ucret_l.configure(text=metin)

        def _referral_arka_planda(self):
            """Açılışta referral kodunu tazeler (havuz payı %1 → %0,75)."""
            global REFERRAL_KOD
            kod = referral_cek(GELISTIRICI_BONK)
            if not kod:
                return
            with _REF_LOCK:
                degisti = kod != REFERRAL_KOD
                REFERRAL_KOD = kod
            if degisti:
                self.ayar["referral"] = kod
                ayar_kaydet(self.klasor, self.ayar)
                self.q.put(("REFERRAL", kod))

        def _baslat_proc(self):
            self.proc = subprocess.Popen(
                [self.xmrig_yol], cwd=os.path.dirname(self.xmrig_yol)
            )

        def _durdur_proc(self):
            if self.proc and self.proc.poll() is None:
                self.proc.terminate()
                try:
                    self.proc.wait(timeout=5)
                except Exception:
                    self.proc.kill()
            self.proc = None

        def durdur(self):
            if not self.mining:
                return
            self._durdur_proc()
            self.mining = False
            self.faz = None
            self.btn_baslat.configure(state="normal", text="🚀 Kur ve Başlat")
            self.btn_durdur.configure(state="disabled")
            self._mesaj("Madencilik durduruldu.")
            self._durum_guncelle()

        # ---------- ücret fazı ----------
        def _faz_kontrol(self):
            if not self.mining:
                return
            if not ucret_fazi_gerekli(self.wallet):
                return  # ücret cüzdanı = maden cüzdanı → döngü saf kayıp
            gecen = time.time() - self.faz_baslangic
            if self.faz == "kullanici":
                if gecen >= KULLANICI_DAKIKA * 60:
                    self._faz_degistir("gelistirici")
            else:
                if gecen >= UCRET_DAKIKA * 60:
                    self._faz_degistir("kullanici")

        def _faz_degistir(self, yeni):
            self._durdur_proc()
            hedef = GELISTIRICI_BONK if yeni == "gelistirici" else self.wallet
            havuz = self.havuz_e.get().strip() or HAVUZ_URL
            config_yaz(self.xmrig_yol, kullanici_yaz(hedef), havuz, tls=havuz.endswith(":443"))
            try:
                self._baslat_proc()
            except Exception as e:
                self._mesaj(f"Faz geçişi hatası: {e}")
                return
            self.faz = yeni
            self.faz_baslangic = time.time()
            if yeni == "gelistirici":
                self._mesaj(f"⏳ Geliştirici havuzu ({UCRET_DAKIKA} dk, %{UCRET_YUZDE})")
            else:
                self._mesaj("✅ Kullanıcı havuzu — kazanç sana")

        # ---------- bakiye (unMineable API, dakikada bir) ----------
        def havuz_paneli_ac(self):
            adres = self.cuzdan_e.get().strip()
            if not gecerli_solana(adres):
                messagebox.showerror(
                    "Adres yok", "Önce Solana adresini yapıştırın (kaydedilir)."
                )
                return
            webbrowser.open(panel_url(adres))

        def bakiye_simdi(self):
            """Kullanıcı isterse anlık bakiye sorgusu (1 dk beklemeden)."""
            if not self.wallet:
                messagebox.showinfo("Madencilik yok", "Önce 'Kur ve Başlat' deyin.")
                return
            self._son_bakiye_zaman = time.time()
            self._mesaj("Bakiye sorgulanıyor…")
            threading.Thread(target=self._bakiye_worker, daemon=True).start()

        def _bakiye_kontrol(self):
            if not self.wallet:
                return
            if time.time() - self._son_bakiye_zaman < BAKIYE_ARALIK:
                return
            self._son_bakiye_zaman = time.time()
            threading.Thread(target=self._bakiye_worker, daemon=True).start()

        def _bakiye_worker(self):
            global REFERRAL_KOD
            try:
                veri = bakiye_cek(self.wallet)
                self.q.put(("BAKIYE", veri))
            except Exception as e:
                self.q.put(("BAKIYE_HATA", str(e)))
            # fiyat ayrı sorgu — bakiyeyi engellemez, gelmezse yedekle devam.
            # bakiye her dakika; fiyat API limiti için en az 10 dakikada bir.
            if time.time() - self._son_fiyat_zaman >= FIYAT_ARALIK:
                self._son_fiyat_zaman = time.time()
                fiyat = fiyat_cek()
                if fiyat:
                    self.q.put(("FIYAT", fiyat))
            # referral henüz yoksa dene (havuz payı %1 → %0,75)
            if not REFERRAL_KOD:
                kod = referral_cek(GELISTIRICI_BONK)
                if kod:
                    with _REF_LOCK:
                        REFERRAL_KOD = kod
                    self.ayar["referral"] = kod
                    ayar_kaydet(self.klasor, self.ayar)
                    self.q.put(("REFERRAL", kod))

        def _bakiye_goster(self, veri):
            self.bakiye_veri = veri
            b, esik = veri["bakiye"], veri["esik"]
            yuzde = min(100.0, (b / esik * 100) if esik else 0)
            metin = f"Bakiye: {b:,.2f} BONK · Eşik: {esik:g} · %{yuzde:.1f}"
            if veri["taze"]:
                metin += " · (yeni adres — ilk iş bekleniyor)"
            elif veri["odeme_hatas"]:
                metin += " · ⚠ Ödeme hatası"
            elif not veri["odeme_acik"]:
                metin += " · ⚠ Havuz ödemesi bakımda"
            self.bakiye_l.configure(text=metin)

            # oturum kazancı tabanı: ilk sorguda kur, sonra koru
            if self.oturum_bas is None:
                self.oturum_bas = {
                    "bakiye": veri["bakiye"],
                    "odenen": veri["odenen"],
                    "zaman": time.time(),
                }
            kazanc = oturum_kazanc(self.oturum_bas, veri)
            hiz = dakikada_kazanc(
                kazanc, time.time() - self.oturum_bas.get("zaman", time.time())
            )
            hiz_msj = f" (≈{hiz:,.1f} BONK/dk)" if hiz is not None else ""

            # son ödeme zamanı (ms epoch veya None)
            son_od = veri.get("son_odeme")
            if isinstance(son_od, (int, float)) and son_od > 0:
                # API milisaniye verebilir
                ts = son_od / 1000 if son_od > 1e11 else son_od
                od_str = time.strftime("%d.%m %H:%M", time.localtime(ts))
            else:
                od_str = "—"

            self.kazanc_l.configure(
                text=(
                    f"Bu oturum: {kazanc:+,.4f} BONK{hiz_msj} · "
                    f"Toplam ödenen: {veri['odenen']:,.2f} BONK · "
                    f"Son ödeme: {od_str}"
                )
            )
            self._hold_guncelle()

        def _hold_guncelle(self):
            """Hold sayacı: toplam birikim (bakiye+ödenen) + senaryolar."""
            if not self.bakiye_veri:
                return
            v = self.bakiye_veri
            birikim = v["bakiye"] + v["odenen"]
            o = hold_ozet(birikim, self.fiyat)
            yak = " (yaklaşık fiyat)" if o["yaklasik"] else ""
            self.hold_l.configure(
                text=(
                    f"🎯 Hold: {birikim:,.2f} BONK birikti "
                    f"→ bugün {tl_bicim(o['bugun'])}{yak}"
                )
            )
            self.senaryo_l.configure(
                text=(
                    f"Senaryo: 10x → {tl_bicim(o['x10'])} · "
                    f"ATH zirvesi → {tl_bicim(o['ath'])} · "
                    f"500x (DOGE yolu) → {tl_bicim(o['x500'])}"
                )
            )

        # ---------- otomatik başlat ----------
        def _otomatik_degistir(self):
            bat = os.path.join(self.klasor, "Kazan-Baslat.bat")
            ok = otomatik_baslat_kaydet(bat, self.otomatik_v.get())
            if sys.platform == "win32":
                self._mesaj(
                    "Açılışta otomatik başlatma: "
                    + ("açık ✓" if self.otomatik_v.get() and ok else "kapalı/kurulamadı")
                )

        # ---------- durum ----------
        def _durum_guncelle(self):
            if self.mining:
                self.durum_l.configure(text="● Maden açık", fg="#5ad45a")
            else:
                self.durum_l.configure(text="● Bekliyor", fg="#f0c674")

        # ---------- ana döngü ----------
        def _poll(self):
            self._tick += 1

            # kuyruktaki mesajlar
            try:
                while True:
                    m = self.q.get_nowait()
                    if m == "INDIR_OK":
                        self.indiriyor = False
                        self._gercek_baslat()
                    elif isinstance(m, tuple) and m[0] == "BAKIYE":
                        eski_b = (
                            self.bakiye_veri["bakiye"] if self.bakiye_veri else None
                        )
                        self._bakiye_goster(m[1])
                        # dakikalık sorguda log spam olmasın: sadece değişince yaz
                        if eski_b is None or m[1]["bakiye"] != eski_b:
                            self._mesaj(
                                f"💰 Bakiye: {m[1]['bakiye']:,.2f} BONK "
                                f"(eşik {m[1]['esik']})"
                            )
                    elif isinstance(m, tuple) and m[0] == "BAKIYE_HATA":
                        # dakikalık sorguda hata mesajı en fazla 5 dakikada bir
                        if time.time() - self._son_bakiye_hata >= 300:
                            self._son_bakiye_hata = time.time()
                            self._mesaj(f"Bakiye sorgusu başarısız: {m[1]}")
                    elif isinstance(m, tuple) and m[0] == "FIYAT":
                        self.fiyat = m[1]
                        if not self._fiyat_geldi:
                            self._fiyat_geldi = True
                            self._mesaj(
                                f"💰 BONK fiyatı: ${m[1]['usd']:.8f} "
                                f"(₺{m[1]['try']:.8f})"
                            )
                        self._hold_guncelle()
                    elif isinstance(m, tuple) and m[0] == "REFERRAL":
                        self._ucret_etiketi_guncelle()
                        self._mesaj(
                            f"Referral kodu güncel: {m[1]} — havuz payı %0,75 "
                            "(işleyen madenciliğe sonraki açılışta uygulanır)"
                        )
                    elif isinstance(m, str) and m.startswith("INDIR_HATA:"):
                        self.indiriyor = False
                        self.btn_baslat.configure(state="normal", text="🚀 Kur ve Başlat")
                        self._mesaj(m.split(":", 1)[1])
                        messagebox.showerror(
                            "İndirme hatası",
                            "İndirme başarısız.\n Manuel: github.com/xmrig/xmrig/releases",
                        )
                    else:
                        self._mesaj(m)
            except queue.Empty:
                pass

            if self.mining:
                # süreç öldü mü?
                if self.proc and self.proc.poll() is not None:
                    self._mesaj("Süreç sonlandı — yeniden başlatılıyor…")
                    try:
                        self._baslat_proc()
                    except Exception as e:
                        self._mesaj(f"Yeniden başlatma hatası: {e}")
                        self.durdur()
                self._faz_kontrol()

                # log analizi (her 3 saniyede bir)
                if self._tick % 3 == 0 and self.log_yol:
                    satirlar = son_log(self.log_yol)
                    a = log_analiz(satirlar)
                    if a["hiz"]:
                        self.hiz_l.configure(text=f"Hız: {a['hiz']:,.0f} H/s")
                    if a["kabul"] != (0, 0):
                        self.kabul_l.configure(
                            text=f"Kabul: {a['kabul'][0]}/{a['kabul'][1]}"
                        )
                    kuyruk = "\n".join(satirlar[-14:])
                    if kuyruk.strip():
                        self._log_yaz(kuyruk)
                    if a["hata"] and "MSR" not in a["hata"]:
                        self._mesaj(f"Uyarı: {a['hata']}")

                # faz sayacı
                if self.faz:
                    if not ucret_fazi_gerekli(self.wallet):
                        # ücret döngüsü kapalı: geri sayım yok, maden sürekli
                        self.faz_l.configure(text="Faz: Kullanıcı havuzu · sürekli")
                    else:
                        kalan = (
                            KULLANICI_DAKIKA * 60 - (time.time() - self.faz_baslangic)
                            if self.faz == "kullanici"
                            else UCRET_DAKIKA * 60 - (time.time() - self.faz_baslangic)
                        )
                        kalan = max(0, int(kalan))
                        ad = (
                            "Kullanıcı havuzu"
                            if self.faz == "kullanici"
                            else f"Geliştirici (%{UCRET_YUZDE})"
                        )
                        self.faz_l.configure(
                            text=f"Faz: {ad} · {kalan // 60}:{kalan % 60:02d}"
                        )

                # bakiye kontrolü (dakikada bir)
                self._bakiye_kontrol()

            self._durum_guncelle()
            self.root.after(1000, self._poll)

    root = tk.Tk()
    KazanApp(root)
    if otomatik:
        root.after(
            1200,
            lambda: root.winfo_children() and _auto_tetik(root),
        )
    root.mainloop()
    return 0


def _auto_tetik(root):
    """--otomatik: GUI açıldıktan sonra Kur ve Başlat'a bas."""
    for w in root.winfo_children():
        if isinstance(w, tk.Frame):
            for c in w.winfo_children():
                if isinstance(c, tk.Button) and "Başlat" in c.cget("text"):
                    c.invoke()
                    return
    # doğrudan kök seviyesinde değilse 1 saniye sonra tekrar dene
    root.after(1000, lambda: _auto_tetik(root))


# ============================ ANA ============================
def main():
    p = argparse.ArgumentParser(description="Kazan — Türkçe madencilik istemcisi (MVP)")
    p.add_argument("--test", action="store_true", help="başsız birim testleri")
    p.add_argument("--otomatik", action="store_true", help="GUI açılır açılmaz madenciliği başlat")
    args = p.parse_args()

    if args.test:
        return testler()
    return gui_baslat(otomatik=args.otomatik)


if __name__ == "__main__":
    sys.exit(main())
