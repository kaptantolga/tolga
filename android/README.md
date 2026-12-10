# Kazan — BONK Madenciliği (Android)

PC'deki Kazan programının telefon sürümü: aynı unMineable havuzu, aynı
`BONK:{adres}.{worker}#{referral}` kullanıcı adı, canlı hız/kabul/job
görüntüsü ve bakiye takibi.

## Özellikler

- **arm64 (64-bit) Android** telefon/tablet — minSdk 26 (Android 8.0+)
- Havuz: `rx.unmineable.com:3333` (TCP; PC'deki 443/TLS ile aynı havuz,
  telefondaki derleme TLS içermez)
- Worker adı: `Kazan-{cihaz modeli}` (PC'deki `Kazan-{hostname}` ile aynı kural)
- Referans kodu otomatik getirilir (havuz payı %1 → %0,75)
- unMineable bakiyesi 60 saniyede bir tazelenir (bakiye · eşik · ödenen · ücret)
- Öne plan servisi + görünür bildirim: ekran kapalıyken de madencilik sürer
  (PARTIAL_WAKE_LOCK)
- Günlük: xmrig çıktısı uygulama içinde + `madencilik.log` dosyasında

## Kurulum

1. APK'yı indir (her yeni derlemede aynı bağlantı güncellenir):

   **https://github.com/kaptantolga/tolga/releases/download/android-latest/Kazan-BONK-arm64.apk**

   (Alternatif: GitHub → **Actions → Android APK** → son koşunun
   **Kazan-BONK-APK** artifact'ı; yanında `sha256` dosyası da vardır.)
2. Telefonda APK açılır → "Bilinmeyen kaynaklara izin ver" → Yükle.
3. Cüzdan adresi gir → **Madenciliği Başlat**.

## Güncelleme

İmza anahtarı her derlemede yeniden üretilir (repo herkese açık; anahtar
depoya girmez). Bu yüzden güncellemede **önce eski uygulamayı kaldırın**,
yeni APK'yı kurun. Cüzdan/worker'ı yeniden girmeniz gerekmez (not: kaldırma
sonrası alanlar sıfırlanır — adresi bir yere not edin).

## Sınırlar

- Sadece **arm64** — 32-bit eski cihazlarda çalışmaz.
- Telefonda **ücret döngüsü yok** (PC'deki 49/1 dakikalık kesme döngüsü):
  kesintisiz madencilik, havuz ücreti (%1-2) normal şekilde uygulanır.
- Isınma/şarj: uzun süreli madencilik cihazı ısıtır, pil harcar.
  Şarjda ve serin ortamda kullanın.
- Uygulama gizli değildir: bildirim çubuğunda sürekli "Kazan · BONK
  madenciliği" bildirimi görünür (bilinçli — sessiz madencilik yoktur).

## Kaynak kod / derleme

- Uygulama: `android/` (saf Java, androidx yok, AGP 8.5.2)
- Derleme: `.github/workflows/apk.yml`
  - libuv v1.51.0 → statik `libuv.a` (arm64)
  - XM-Rig **v6.26.0** → `libxmrig.so` (arm64, TLS/hwloc/ASM yok)
  - Gradle 8.9 + JDK 17 ile `assembleRelease`
  - Geçici imza anahtarı CI'da üretilir; `kazan/*` dosyalarına dokunulmaz
  - Her koşuda PC testleri (19/19) önce yeşil olmak zorundadır
