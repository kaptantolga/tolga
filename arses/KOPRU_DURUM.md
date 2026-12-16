# arses KÖPRÜSÜ - Oturumlar arası durum notu (10.12.2026)

## Ne kuruldu
Kullanıcı makinesinde `kopru.ps1` + `baslat.bat` (zip: `arses-kopru.zip`, Drive:
`1blcTKmdnmfIeYy1vce-pAs6H4mF_foWX`) — IRC `#sohbet` (nick `arses`) ↔ sandbox HTTP relay.

## Kırık olan (bu oturumun sonu)
- e2b proxy sandbox kaydını kaybetti: HER port (5000/8080/8081), HER an →
  `502 Sandbox not found (ipeuu7v7vm6ba9tdsxifx)`.
- İçeride her şey çalışıyor: `python3 arses/kopru_server.py` (port 8080 + test 8081),
  state `arses/kopru_state.json`. Log'da DIŞARIDAN hiç istek yok (bat hiç bağlanamadı).
- Sebep: lifecycle pause/kill sonrası proxy kaydı geri gelmemiş. İçeriden
  tamir YOK (e2b kontrol düzlemine erişim yok). Tek sağlam yol: YENİ OTURUM
  = yeni sandbox = taze proxy kaydı.

## Yeni oturumda yapılacaklar (sırayla)
1. `echo $E2B_SANDBOX_ID` (yeni id) + `ss -tln | grep 8080` (eski süreçler ölü olabilir).
2. `python3 arses/kopru_server.py` başlat (start_process, port8080).
3. Lokal test: `curl127.0.0.1:8080/k7m2q9x4/durum` → JSON.
4. `arses/kopru.ps1` içinde `$Relay` satırını güncelle:
   `https://8080-<YENI_ID>.e2b.app/k7m2q9x4`
5. Zip tazele (`kopru.ps1`, `baslat.bat`, `OKUYO.txt`) → Drive'a yükle → link ver.
6. Kullanıcı indirir/açar; test akışı:
   - kanal mesajı → bat `POST /gelen` → ben `GET /gelen` okurum.
   - ben `POST /cevap {text,hedef:"#sohbet"}` → bat5sn'de `GET /cevap` → kanala basar
     → `POST /cevap/ack {id}` (ack ZORUNLU, yoksa tekrarlar).
7. Canlı sayfa: `PREFIX+/sayfa` (5sn refresh).

## Uçlar (hepsi `PREFIX=/k7m2q9x4`)
`POST /gelen {nick,text,tur=msg|pm|bot}` · `GET /gelen` · `GET /cevap` (sent:false) ·
`POST /cevap {text,hedef}` · `POST /cevap/ack {id}` · `POST /cevap/tekrar {id}` · `GET /durum`

## Notlar
- Bat'ta gelen kuyruğu YOK: relay kopukken kanal mesajları düşer (UYARI normal).
  İstenirse bat'a kuyruk ekle — tek dosya değişikliği.
- Eski oturumdaki kuyrukta kalan mesajlar (id2/id1) HİÇ GİDEMEYECEK — yeniden yaz.
- Kullanıcı = VorteX (kanal admin'i). Kanal: #sohbet, sunucu irc.dostdivanisohbet.com:6667.
- Yanıt dili: kanka / samimi / kısa.
