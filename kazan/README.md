# KAZAN — Bilgisayarın Kazansın 🐸 (BONK modu)

Türkçe madencilik istemcisi (MVP). Bilgisayarın boştayken **RandomX madenciliği**
yapar; kazanç havuz tarafından otomatik olarak **BONK**'a çevrilip **Solana**
cüzdanına ödenir.

## Akış

```
XMRig (RandomX) → unMineable havuz → BONK'a otomatik dönüşüm → Solana cüzdanın
```

| Özellik | Değer |
|---------|-------|
| Maden | RandomX (CPU) — XMRig |
| Havuz | `rx.unmineable.com:443` |
| Ödeme coini | **BONK** (Solana ağı) |
| Min. ödeme eşiği | **15.000 BONK** |
| Ödeme sıklığı | Havuz günlük otomatik (eşik dolunca) |
| Ağ ücreti | **Yok** (havuz ödemeleri ağa ücretsiz gönderiyor) |
| Bakiye + kazanç takibi | Program her **10 dakikada bir** API'den çeker |
| Fiyat kaygısı | **Yok** — havuz BTC yerine doğrudan BONK ödüyor |
| Hold sayacı | Toplam birikimin bugünkü değeri + **10x / ATH / 500x** senaryoları (canlı fiyat) |

> Eşik 15.000 BONK olduğu için madene başladıktan bir süre sonra ilk ödeme gelir;
> havuz her gün ödeme turu yapar, elle tetiklemeye gerek yok.

## Ücret (şeffaf — %2)

`kazan.py` içindeki `UCRET_YUZDE = 2`. Kullanıcı her **49 dakika** kazanır,
**1 dakika** geliştirici havuzunda çalışır: `49 / (49 + 1) = %98`. Ücret
kullanıcı arayüzünde (GUI'de) görünür; gizli ücret yok. Havuz ödeme adresi
`GELISTIRICI_BONK` (Solana).

## Dosyalar

| Dosya | Ne işe yarar |
|-------|----------------|
| `kazan.py` | Tkinter GUI: indirir, kurar, başlatır, bakiyeyi gösterir |
| `Kazan-Baslat.bat` | Tek tıkla başlatıcı (Windows, yönetici ayrıcalığı isteyince otomatik onaylar) |
| `kur.py` | Terminal kurulumu + otomatik test altyapısı |
| `README.md` | Bu dosya |

## Kurulum (Windows, GUI)

1. `Kazan-Baslat.bat`'a **çift tıkla** → `kazan.exe` otomatik iner.
2. Solana adresini yapıştır (`Phantom` / `Solflare` — `Al` → adresi kopyala).
3. **Kur ve Başlat** de → maden başlar, bakiye sağ üstte görünür.

## Test

```
python3 kazan.py --test
```

## Yasal not

Bu program sadece **senin bilgisayarında** çalışır; sadece **public Solana
adresi** (base58) ister. Özel anahtar, cüzdan dosyası veya şifre istenmez.
Madencilik yalnızca açıkça başlattığında çalışır; arka planda gizli maden yok.
