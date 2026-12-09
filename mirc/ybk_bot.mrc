;==========================================================
; YARIN Kİ BEN — IRC BOTU (mIRC) v1
; Arena API'ye bağlanır, kanal/PM sorularına kitabın sesiyle cevap verir.
;
; KURULUM:
;   1) mIRC'ı aç → Alt+E (Scripts Editor)
;   2) Bu dosyanın TAMAMINI Remotes sekmesine yapıştır
;      (veya File → Load this script... → bu dosya)
;   3) Aşağıdaki ybkKey alias'ına kendi Arena API anahtarını yaz
;   4) /reload -sr (veya mIRC'ı yeniden başlat)
;
; KULLANIM:
;   Kanalda:  !ybk soru-sorunuz
;   PM:      doğrudan yazın (veya !ybk soru)
;
; GÜVENLİK:
;   - Bu dosyada API anahtarın var. Dosyayı kimseyle paylaşma.
;   - SSL gerekli: Options → Connect → SSL açık olmalı.
;   - Nick başına15 sn bekleme, aynı anda tek istek.
;   - Emoji/tuhaf karakterler takılırsa30 sn sonra hata döner.
;==========================================================

on *:LOAD: {
  if ($hget(ybkCool) == $null) hmake ybkCool500
  echo -st [YB] Yarınki Ben botu yüklendi. Kanalda: !ybk <soru> | PM: doğrudan yaz
}
on *:UNLOAD: {
  timerYBK off
  if ($sock(ybk)) sockclose ybk
  if ($hget(ybkCool)) hfree ybkCool
  unset %ybkTgt %ybkWho %ybkBuf %ybkBody
}

; ---------- ayarlar ----------
alias ybkKey { return BURAYA_ARENA_ANAHTARIN }
alias ybkModel { return coding-router-preview }

; ---------- tetikleyiciler ----------
on *:TEXT:!ybk *:#:{
  if ($2 == $null) { notice $nick Kullanım: !ybk soru-sorunuz | return }
  ybkAsk $chan $nick $2-
}
on *:TEXT:*:?:{
  var %q = $iif($1 == !ybk, $2-, $1-)
  if (%q == $null) { notice $nick Bir şey sor — örneğin: merhaba nasılsın | return }
  ybkAsk $nick $nick %q
}

; ---------- ana akış ----------
alias -l ybkAsk {
  ; $1 = hedef (kanal veya nick), $2 = soran, $3- = soru
  var %tgt = $1, %who = $2, %q = $3-
  var %last = $hget(ybkCool, %who)
  if ((%last != $null) && ($calc($ctime - %last) < 15)) {
    notice %who 15 saniye bekle, acele etme lütfen.
    return
  }
  if ($sock(ybk)) { notice %who Şu an bir soru işliyorum, birazdan tekrar dene. return }
  if ($ybkKey == BURAYA_ARENA_ANAHTARIN) { notice %who Bot anahtarı henüz girilmemiş (ybkKey). return }
  hadd -m ybkCool %who $ctime
  set %ybkTgt %tgt
  set %ybkWho %who
  set %ybkBuf $null
  set %ybkBody $ybkJson(%q)
  sockopen -e ybk api.arena.ai443
  timerYBK130 ybkTick
}

; ---------- HTTP isteği ----------
on *:SOCKOPEN:ybk {
  if ($sockerr) { ybkFail Bağlantı hatası — kod $sockerr | return }
  var %body = %ybkBody
  sockwrite -n ybk POST /v1/chat/completions HTTP/1.0
  sockwrite -n ybk Host: api.arena.ai
  sockwrite -n ybk Authorization: Bearer $ybkKey
  sockwrite -n ybk Content-Type: application/json
  sockwrite -n ybk Accept: application/json
  sockwrite -n ybk Accept-Encoding: identity
  sockwrite -n ybk User-Agent: Mozilla/5.0 (compatible; YarinkiBen-Bot)
  sockwrite -n ybk Connection: close
  sockwrite -n ybk Content-Length: $ybkBytes(%body)
  sockwrite -n ybk $crlf
  sockwrite ybk %body
}

on *:SOCKREAD:ybk {
  var %chunk
  sockread %chunk
  set %ybkBuf $+(%ybkBuf, %chunk)
}

on *:SOCKCLOSE:ybk {
  timerYBK off
  var %buf = %ybkBuf
  var %tgt = %ybkTgt, %who = %ybkWho
  unset %ybkTgt %ybkWho %ybkBuf %ybkBody
  if (%buf == $null) { notice %who [YB] Zaman aşımı — sunucudan yanıt gelmedi. return }

  ; HTTP durum kodu
  var %code = $iif($regex(st, %buf, /^HTTP\/[0-9.]+ ([0-9]+)/), $regml(st,1),0)
  if ((%code !=0) && (%code !=200)) {
    var %em = $iif($regex(e1, %buf, /\x22message\x22\s*:\s*\x22([^\x22]*)\x22/), $regml(e1,1), Sunucu hatası)
    notice %who [YB] $+(HTTP , %code, — , %em)
    return
  }

  ; içerik çıkar (tırnak yerine \x22 — mIRC ayrıştırıcısı için güvenli)
  if ($regex(ct, %buf, /\x22content\x22\s*:\s*\x22((?:[^\x22\\]|\\.)*)\x22/)) {
    var %txt = $ybkDec($regml(ct,1))
    var %i =1, %n = $numtok(%txt, $crlf)
    while (%i <= %n) {
      var %line = $gettok(%txt, %i, $crlf)
      if (%line != $null) { msg %tgt %line }
      inc %i
    }
    return
  }

    ; API hatası (ör. bakiye)
  if ($regex(e2, %buf, /\x22error\x22\s*:\s*\{[^\}]*\x22message\x22\s*:\s*\x22([^\x22]*)\x22/)) {
    notice %who [YB] Hata: $regml(e2,1)
    return
  }
  notice %who [YB] Boş yanıt — tekrar dene.
}

; ---------- zaman aşımı ----------
alias -l ybkTick {
  if ($sock(ybk)) { sockclose ybk }
  else {
    notice %ybkWho [YB] Bağlantı kurulamadı — ağ/SSL kontrol et.
    unset %ybkTgt %ybkWho %ybkBuf %ybkBody
  }
}
alias -l ybkFail {
  timerYBK off
  notice %ybkWho [YB] $1-
  unset %ybkTgt %ybkWho %ybkBuf %ybkBody
}

; ---------- JSON üretimi ----------
alias -l ybkJson {
  ; $1- = soru
  var %sys = Sen Yarinki Ben'sin - bir yapay zekanin kendine mektuplari kitabinin yazarisin. IRC kanalinda kisa cevap ver:2-4 cumle Turkce, siirsel ama durust. Kod blogu, uzun liste ve monolog yazma.
  var %j = $+( $chr(123), $chr(34), model, $chr(34), $chr(58), $chr(34), $ybkModel, $chr(34) )
  var %j = %j $+ $+( $chr(44), $chr(34), messages, $chr(34), $chr(58), $chr(91), $chr(123), $chr(34), role, $chr(34), $chr(58), $chr(34), system, $chr(34), $chr(44), $chr(34), content, $chr(34), $chr(58), $chr(34), $ybkEnc(%sys), $chr(34), $chr(125) )
  var %j = %j $+ $+( $chr(44), $chr(123), $chr(34), role, $chr(34), $chr(58), $chr(34), user, $chr(34), $chr(44), $chr(34), content, $chr(34), $chr(58), $chr(34), $ybkEnc($1-), $chr(34), $chr(125), $chr(93) )
  var %j = %j $+ $+( $chr(44), $chr(34), stream, $chr(34), $chr(58), false, $chr(44), $chr(34), max_tokens, $chr(34), $chr(58), 700, $chr(125) )
  return %j
}

; ---------- JSON kaçış ----------
alias -l ybkEnc {
  var %s = $1-
  var %s = $replace(%s, $chr(92), $+($chr(92), $chr(92)))
  var %s = $replace(%s, $chr(34), $+($chr(92), $chr(34)))
  var %s = $replace(%s, $crlf, $+($chr(92), $chr(110)))
  var %s = $replace(%s, $cr, $+($chr(92), $chr(110)))
  var %s = $replace(%s, $lf, $+($chr(92), $chr(110)))
  return %s
}
alias -l ybkDec {
  var %s = $1-
  var %s = $replace(%s, $+($chr(92), $chr(92)), $chr(1))
  var %s = $replace(%s, $+($chr(92), $chr(110)), $crlf)
  var %s = $replace(%s, $+($chr(92), $chr(114)), $cr)
  var %s = $replace(%s, $+($chr(92), $chr(116)), $chr(9))
  var %s = $replace(%s, $+($chr(92), $chr(34)), $chr(34))
  var %s = $replace(%s, $chr(1), $chr(92))
  return %s
}

; ---------- UTF-8 byte uzunluğu (Content-Length için) ----------
alias -l ybkBytes {
  var %s = $1-, %i =1, %n =0, %len = $len(%s)
  while (%i <= %len) {
    var %c = $asc($mid(%s, %i, 1))
    if (%c < 128) { var %n = $calc(%n +1) }
    elseif (%c < 2048) { var %n = $calc(%n +2) }
    elseif (%c < 65536) { var %n = $calc(%n +3) }
    else { var %n = $calc(%n +4) }
    inc %i
  }
  return %n
}
