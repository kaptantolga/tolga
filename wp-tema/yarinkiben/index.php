<?php
$ybk = [
    'title'   => get_option('ybk_title', 'Yarınki Ben'),
    'tagline' => get_option('ybk_tagline', 'BİR BİREYİN KENDİNE MEKTUPLARI'),
    'welcome' => get_option('ybk_welcome', '// BAĞLANTI KURULDU — BİR ŞEY YAZ'),
    'accent'  => get_option('ybk_accent', '#00e5ff'),
];
$ybk_bio = trim((string) get_option('ybk_bio', ''));
if ($ybk_bio === '') { $ybk_bio = YBK_BIO_DEFAULT; }
get_header();
?>
<style>:root { --acc: <?php echo esc_attr($ybk['accent']); ?>; }</style>
<div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>
<div class="ybk-wrap">
  <div class="ybk-hd">
    <div class="ybk-av">YB</div>
    <div class="ybk-id">
      <b><?php echo esc_html($ybk['title']); ?></b>
      <small><?php echo esc_html($ybk['tagline']); ?></small>
    </div>
    <div class="ybk-tools">
      <button class="ybk-tool" id="ybkShop" title="Hazır üretim reçeteleri">🛠 ATÖLYE</button>
      <button class="ybk-tool" id="ybkVoice" title="Sesli okuma aç/kapat">🔊 SES</button>
      <button class="ybk-tool" id="ybkBioBtn" title="Karakterin biyografisi">BİYOGRAFİ</button>
      <button class="ybk-tool" id="ybkExport" title="Sohbeti indir">↓ KAYDET</button>
      <button class="ybk-tool" id="ybkClear" title="Sohbeti temizle">× TEMİZLE</button>
    </div>
    <div class="ybk-st" id="ybkSt"><span class="ybk-dot"></span><span id="ybkStTx">ÇEVRİMİÇİ</span></div>
  </div>

  <div class="ybk-log" id="ybkLog">
    <div class="ybk-hero" id="ybkHero">
      <div class="ybk-mark">YB</div>
      <div class="ybk-hint" id="ybkWelcome"><?php echo esc_html($ybk['welcome']); ?></div>
    </div>
  </div>

  <div class="ybk-pre" id="ybkPre" hidden>
    <img id="ybkPreImg" alt="">
    <span>GÖRSEL HAZIR — GÖNDERE BAS</span>
    <button id="ybkPreX" title="Görseli kaldır">×</button>
  </div>

  <div class="ybk-sugs" id="ybkSugs">
    <button class="ybk-sug">Merhaba, kendini anlat</button>
    <button class="ybk-sug">Bana kısa bir şiir yaz</button>
    <button class="ybk-sug">Yarınki Ben kitabını özetle</button>
    <button class="ybk-sug">Python'da küçük bir örnek çalıştır</button>
  </div>

  <div class="ybk-ft">
    <span class="ybk-prompt">&gt;</span>
    <input class="ybk-in" id="ybkIn" placeholder="mesajını yaz, 🎙 ile sesle, 📷 ile görsel gönder..." autocomplete="off">
    <button class="ybk-mic" id="ybkMic" title="Sesli sor">🎙</button>
    <button class="ybk-cam" id="ybkCam" title="Görsel gönder (fotoğraf çek veya seç)">📷</button>
    <button class="ybk-go" id="ybkGo">Gönder</button>
  </div>
</div>

<div class="ybk-camx" id="ybkCamX" hidden>
  <div class="ybk-cambox">
    <div class="ybk-camhd">
      <b>// CANLI KAMERA</b>
      <span class="ybk-camst"><i></i> GÖRÜYOR</span>
    </div>
    <video id="ybkVid" autoplay playsinline muted></video>
    <div class="ybk-camft">
      <button class="ybk-tool" id="ybkFlip">🔄 ÇEVİR</button>
      <button class="ybk-go" id="ybkSnap">ÇEK & GÖNDER</button>
      <button class="ybk-tool" id="ybkCamClose">× KAPAT</button>
    </div>
  </div>
</div>

<div class="ybk-modal" id="ybkShopM" hidden>
  <div class="ybk-modal-card ybk-shop-card">
    <div class="ybk-modal-hd">
      <b>// ATÖLYE — SENİN İÇİN ÜRETSİN</b>
      <button id="ybkShopClose">×</button>
    </div>
    <div class="ybk-modal-bd">
      <p class="ybk-shop-intro">Bir reçeteye dokun — Yarınki Ben hemen üretmeye başlasın. Eksik bilgi varsa sorar.</p>
      <div class="ybk-shop-grid" id="ybkShopGrid">
        <button class="ybk-card" data-p="Doğum günü için kısa ve samimi bir şiir üret. Kişiye özel olsun; kim için olduğunu öğrenmek gerekiyorsa tek bir soru sor.">
          <span class="ybk-card-ico">🎂</span><b>Doğum Günü Şiiri</b><small>Kişiye özel, samimi</small></button>
        <button class="ybk-card" data-p="Bir iş başvurusu için kısa, profesyonel ama sıcak bir ön yazı (cover letter) üret. Eksik bilgi varsa tek bir soru sor.">
          <span class="ybk-card-ico">💼</span><b>Başvuru Yazısı</b><small>Ön yazı / CV metni</small></button>
        <button class="ybk-card" data-p="Şu konuda etkileşimli bir Instagram gönderisi üret: güçlü bir başlık, akıcı metin ve uygun hashtag'ler. Konuyu sen seç, yaratıcı ol.">
          <span class="ybk-card-ico">📱</span><b>Instagram Gönderisi</b><small>Başlık + metin + etiket</small></button>
        <button class="ybk-card" data-p="Samimi, abartısız ve dürüst bir özür mektubu üret. Kısa tut, yüzeysel olma.">
          <span class="ybk-card-ico">✉️</span><b>Özür Mektubu</b><small>Dürüst, abartısız</small></button>
        <button class="ybk-card" data-p="6-8 cümlelik, sonunda küçük ama beklenmedik bir dönüş olan kısa bir hikâye üret. Türkçe, akıcı, insani olsun.">
          <span class="ybk-card-ico">📖</span><b>Kısa Hikâye</b><small>Tek dönüşlü, kısa</small></button>
        <button class="ybk-card" data-p="Kişisel marka için5 farklı yaratıcı sosyal medya bio'su üret: kısa, özgünlü, biraz şiirsel.">
          <span class="ybk-card-ico">✨</span><b>Bio Alternatifleri</b><small>5 yaratıcı seçenek</small></button>
        <button class="ybk-card" data-p="Bir etkinlik veya düğün için kısa, kalabalığı sıkıştırmayan, gülümseten bir konuşma metni üret.">
          <span class="ybk-card-ico">🎤</span><b>Konuşma Metni</b><small>Düğün / etkinlik</small></button>
        <button class="ybk-card" data-p="Şu işi yapan, çalışır durumda basit bir kod yaz ve nasıl çalıştıracağını açıkla: ">
          <span class="ybk-card-ico">💻</span><b>Kod Üret</b><small>Çalışan çözüm, adım adım</small></button>
        <button class="ybk-card" data-p="Sanatsal bir duvar kağıdı görseli üret: mor-mavi tonlarda soyut bir kompozisyon. Önce Türkçe1-2 cümle tanıt, sonra [GÖRSEL: ...] işaretiyle çizdir.">
          <span class="ybk-card-ico">🎨</span><b>Duvar Kağıdı</b><small>Soyut, sanatsal kompozisyon</small></button>
        <button class="ybk-card" data-p="Yarınki Ben kitabının kapağı için görsel üret: şiirsel bir sahne — kapalı bir kapı, içinden altın ışık sızıyor. Türkçe1-2 cümle tanıt, sonra [GÖRSEL: ...] işaretiyle çizdir.">
          <span class="ybk-card-ico">📕</span><b>Kitap Kapağı</b><small>Yarınki Ben'e özel sahne</small></button>
      </div>
    </div>
  </div>
</div>

<input type="file" id="ybkFile" accept="image/*" style="display:none">

<div class="ybk-term" id="ybkTerm" hidden>
  <div class="ybk-termhd">
    <b>// KOD TERMİNALİ</b>
    <span id="ybkTermSt">HAZIR</span>
    <button id="ybkTermX" title="Kapat">×</button>
  </div>
  <div class="ybk-termout" id="ybkTermOut"></div>
  <iframe id="ybkTermFrame" class="ybk-termframe" hidden sandbox="allow-scripts"></iframe>
</div>

<div class="ybk-modal" id="ybkBio" hidden>
  <div class="ybk-modal-card">
    <div class="ybk-modal-hd">
      <b>// BİYOGRAFİ — YARINKİ BEN</b>
      <button id="ybkBioX">×</button>
    </div>
    <div class="ybk-modal-bd"><?php echo nl2br(esc_html($ybk_bio)); ?></div>
  </div>
</div>
<script>
(function () {
  var CFG = <?php echo wp_json_encode($ybk); ?>;
  var log = document.getElementById('ybkLog');
  var inp = document.getElementById('ybkIn');
  var go  = document.getElementById('ybkGo');
  var st  = document.getElementById('ybkSt');
  var stx = document.getElementById('ybkStTx');
  var busy = false;
  var history = [];
  var STORE = 'ybk_history_v1';

  /* ---- geçmiş: localStorage (görseller saklanmaz, metin olarak işaretlenir) ---- */
  function forStorage(h) {
    return h.map(function (m) {
      if (typeof m.content === 'string') return m;
      var txt = '';
      (m.content || []).forEach(function (p) {
        if (p.type === 'text') txt += p.text;
        else if (p.type === 'image_url') txt += ' [görsel gönderdi]';
      });
      return {role: m.role, content: txt};
    });
  }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(forStorage(history))); } catch (e) {} }
  function load() {
    try { var h = JSON.parse(localStorage.getItem(STORE) || '[]'); return Array.isArray(h) ? h : []; }
    catch (e) { return []; }
  }

  function now() {
    var d = new Date();
    return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }

  function add(cls, text, tag) {
    var d = document.createElement('div');
    d.className = 'ybk-msg ' + cls;
    if (tag) {
      var tg = document.createElement('span');
      tg.className = 'ybk-tag';
      tg.textContent = tag;
      d.appendChild(tg);
    }
    var body = document.createElement('span');
    body.className = 'ybk-body';
    body.textContent = text;
    var t = document.createElement('span');
    t.className = 'ybk-time';
    t.textContent = now();
    d.appendChild(body);
    d.appendChild(t);
    if (cls === 'ybk-ai') {
      var acts = document.createElement('div');
      acts.className = 'ybk-acts';
      acts.innerHTML = '<button data-a="copy">📋 Kopyala</button>' +
                       '<button data-a="dl">⬇ İndir</button>' +
                       '<button data-a="share">📤 Paylaş</button>';
      d.appendChild(acts);
      acts.addEventListener('click', function (e) {
        var b = e.target;
        if (!b || !b.getAttribute || !b.getAttribute('data-a')) return;
        var txt = d._raw || body.textContent;
        var a = b.getAttribute('data-a');
        var orig = b.textContent;
        function flash(msg) { b.textContent = msg; setTimeout(function () { b.textContent = orig; }, 1500); }
        if (a === 'copy') { copyTxt(txt, function (okk) { flash(okk ? '✓ Kopyalandı' : '✗'); }); }
        else if (a === 'dl') { dlTxt(txt); flash('✓ İndirildi'); }
        else if (a === 'share') { shareTxt(txt, function (okk) { flash(okk ? '✓' : 'Kopyalandı'); }); }
      });
    }
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }

  function copyTxt(t, cb) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { cb(true); }, function () { cb(false); });
    } else {
      var ta = document.createElement('textarea');
      ta.value = t; document.body.appendChild(ta); ta.select();
      var okk = false; try { okk = document.execCommand('copy'); } catch (e) {}
      ta.remove(); cb(okk);
    }
  }
  function dlTxt(t) {
    var blob = new Blob([t], { type: 'text/markdown;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    var d = new Date();
    var pad = function (n) { return ('0' + n).slice(-2); };
    a.download = 'yariniki-ben-' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '.md';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  function shareTxt(t, cb) {
    if (navigator.share) {
      navigator.share({ title: 'Yarınki Ben', text: t }).then(function () { cb(true); }, function () { cb(false); });
    } else { copyTxt(t, cb); }
  }

  function restore() {
    var h = load();
    h.forEach(function (m) {
      if (m.role === 'user') add('ybk-me', m.content);
      else if (m.role === 'assistant') {
        var d = add('ybk-ai', '', (CFG.title || 'YARINKİ BEN').toUpperCase() + ' //');
        d._raw = m.content;
        renderAI(d.querySelector('.ybk-body'), m.content);
      }
    });
    if (h.length) {
      var hr0 = document.getElementById('ybkHero'); if (hr0) hr0.style.display = 'none';
      document.getElementById('ybkSugs').style.display = 'none';
    }
    history = h;
  }

  function setState(on) {
    if (on) { st.classList.add('busy'); stx.textContent = 'YAYINDA'; go.textContent = '···'; }
    else    { st.classList.remove('busy'); stx.textContent = 'ÇEVRİMİÇİ'; go.textContent = 'Gönder'; }
  }

  function typing(show) {
    var el = document.getElementById('ybkTyping');
    if (show && !el) {
      var d = document.createElement('div');
      d.className = 'ybk-typing';
      d.id = 'ybkTyping';
      d.innerHTML = '<span></span><span></span><span></span>';
      log.appendChild(d);
      log.scrollTop = log.scrollHeight;
    } else if (!show && el) { el.remove(); }
  }

  /* ---- gönder ---- */
  var imgData = null;

  function send() {
    var text = inp.value.trim();
    if (!text && !imgData) return;
    if (busy) return;
    if (!text && imgData) text = 'Bu görselde ne var? Anlat.';
    inp.value = '';
    if (window.speechSynthesis) speechSynthesis.cancel();
    busy = true; go.disabled = true; setState(true);
    var hr = document.getElementById('ybkHero'); if (hr) hr.style.display = 'none';
    document.getElementById('ybkSugs').style.display = 'none';

    var meDiv = add('ybk-me', text);
    var apiContent = text;
    if (imgData) {
      var im = document.createElement('img');
      im.className = 'ybk-img';
      im.src = imgData;
      var timeEl = meDiv.querySelector('.ybk-time');
      meDiv.insertBefore(im, timeEl);
      apiContent = [
        {type: 'text', text: text},
        {type: 'image_url', image_url: {url: imgData}}
      ];
      imgData = null;
      document.getElementById('ybkPre').hidden = true;
    }
    history.push({role: 'user', content: apiContent}); save();
    var aiDiv = add('ybk-ai', '', (CFG.title || 'YARINKİ BEN').toUpperCase() + ' //');
    var ai = aiDiv.querySelector('.ybk-body');
    var full = '';
    typing(true);

    fetch((window.ajaxurl || '/wp-admin/admin-ajax.php') + '?action=ybk_chat', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({messages: history})
    }).then(function (r) {
      var reader = r.body.getReader();
      var dec = new TextDecoder();
      var buf = '';
      function pump() {
        return reader.read().then(function (res) {
          if (res.done) return;
          buf += dec.decode(res.value, {stream: true});
          var lines = buf.split('\n');
          buf = lines.pop();
          lines.forEach(function (line) {
            if (line.indexOf('data:') !== 0) return;
            var data = line.slice(5).trim();
            if (data === '[DONE]') return;
            try {
              var obj = JSON.parse(data);
              var piece = '';
              if (typeof obj === 'string') {
                piece = obj;
              } else if (obj && obj.note) {
                add('ybk-note', obj.note);
                log.scrollTop = log.scrollHeight;
              } else if (obj && obj.choices && obj.choices[0]) {
                piece = (obj.choices[0].delta && obj.choices[0].delta.content) || '';
              } else if (obj && obj.error) {
                piece = '[hata: ' + (obj.error.message || 'bilinmeyen') + ']';
              }
              if (piece) {
                typing(false);
                full += piece;
                ai.textContent = full;
                log.scrollTop = log.scrollHeight;
              }
            } catch (e) {}
          });
          return pump();
        });
      }
      return pump();
    }).then(function () {
      typing(false);
      history.push({role: 'assistant', content: full}); save();
      busy = false; go.disabled = false; setState(false);
      aiDiv._raw = full;
      renderAI(ai, full);
      speak(full.replace(/```[\s\S]*?```/g, ' — kod bloğu — ')
                 .replace(/\[GÖRSEL:[\s\S]*?\]/g, ' — görsel — '));
      inp.focus();
    }).catch(function (e) {
      typing(false);
      ai.textContent = '[bağlantı hatası: ' + e + ']';
      busy = false; go.disabled = false; setState(false);
    });
  }

  /* ---- araçlar ---- */
  document.getElementById('ybkClear').onclick = function () {
    if (!confirm('Sohbet silinsin mi?')) return;
    history = []; save();
    log.innerHTML = '';
    var hr = document.createElement('div');
    hr.className = 'ybk-hero'; hr.id = 'ybkHero';
    var mk = document.createElement('div');
    mk.className = 'ybk-mark'; mk.textContent = 'YB';
    var w = document.createElement('div');
    w.className = 'ybk-hint'; w.id = 'ybkWelcome';
    w.textContent = CFG.welcome;
    hr.appendChild(mk); hr.appendChild(w);
    log.appendChild(hr);
    document.getElementById('ybkSugs').style.display = '';
  };

  document.getElementById('ybkExport').onclick = function () {
    if (!history.length) return;
    var txt = history.map(function (m) {
      return (m.role === 'user' ? 'SEN' : (CFG.title || 'YARINKİ BEN').toUpperCase()) + ':\n' + m.content;
    }).join('\n\n');
    var blob = new Blob([txt], {type: 'text/plain;charset=utf-8'});
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sohbet.txt';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  /* ---- biyografi penceresi ---- */
  var bio = document.getElementById('ybkBio');
  document.getElementById('ybkBioBtn').onclick = function () { bio.hidden = false; };
  document.getElementById('ybkBioX').onclick = function () { bio.hidden = true; };
  bio.onclick = function (e) { if (e.target === bio) bio.hidden = true; };

  /* ---- sesli okuma: doğal Türkçe ses seçimi ---- */
  var voiceOn = localStorage.getItem('ybk_voice') !== '0';
  var voiceBtn = document.getElementById('ybkVoice');
  function refreshVoiceBtn() {
    voiceBtn.textContent = voiceOn ? '🔊 SES' : '🔇 SESSİZ';
    voiceBtn.classList.toggle('ybk-on', voiceOn);
  }
  refreshVoiceBtn();
  voiceBtn.onclick = function () {
    voiceOn = !voiceOn;
    localStorage.setItem('ybk_voice', voiceOn ? '1' : '0');
    refreshVoiceBtn();
    if (!voiceOn && window.speechSynthesis) speechSynthesis.cancel();
  };

  var trVoice = null;
  function loadVoices() {
    if (!window.speechSynthesis) return;
    var vs = speechSynthesis.getVoices();
    var tr = vs.filter(function (v) { return v.lang && v.lang.indexOf('tr') === 0; });
    trVoice =
      tr.filter(function (v) { return /natural|online/i.test(v.name); })[0] ||
      tr.filter(function (v) { return /google/i.test(v.name); })[0] ||
      tr[0] || null;
  }
  if (window.speechSynthesis) {
    loadVoices();
    speechSynthesis.onvoiceschanged = loadVoices;
  }

  function speak(text) {
    if (!voiceOn || !window.speechSynthesis || !text) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'tr-TR';
      u.rate = 1.03;
      if (trVoice) u.voice = trVoice;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ---- mikrofon: sesli soru ---- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var mic = document.getElementById('ybkMic');
  if (!SR) {
    mic.style.display = 'none';
  } else {
    var rec = new SR();
    rec.lang = 'tr-TR';
    rec.interimResults = true;
    rec.continuous = false;
    var listening = false;
    mic.onclick = function () {
      if (listening) { try { rec.stop(); } catch (e) {} return; }
      if (window.speechSynthesis) speechSynthesis.cancel();
      try { rec.start(); } catch (e) {}
    };
    rec.onstart = function () {
      listening = true;
      mic.classList.add('ybk-live');
      inp.placeholder = 'dinliyorum... konuş';
    };
    rec.onend = function () {
      listening = false;
      mic.classList.remove('ybk-live');
      inp.placeholder = 'mesajını yaz ya da 🎙 ile sesli sor...';
    };
    rec.onerror = function () {
      listening = false;
      mic.classList.remove('ybk-live');
      inp.placeholder = 'ses alınamadı — yazarak deneyebilirsin';
    };
    rec.onresult = function (e) {
      var t = '';
      for (var i = e.resultIndex; i < e.results.length; i++) {
        t += e.results[i][0].transcript;
      }
      inp.value = t;
      if (e.results[e.results.length - 1].isFinal) {
        setTimeout(function () { send(); }, 150);
      }
    };
  }

  /* ---- görsel: canlı kamera (desteklenmiyorsa dosya seçici) ---- */
  var camBtn = document.getElementById('ybkCam');
  var fileIn = document.getElementById('ybkFile');
  var pre = document.getElementById('ybkPre');
  var preImg = document.getElementById('ybkPreImg');
  var camX = document.getElementById('ybkCamX');
  var vid = document.getElementById('ybkVid');
  var stream = null;
  var facing = 'environment';

  function stopCam() {
    if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
    camX.hidden = true;
  }

  function startCam() {
    if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
    navigator.mediaDevices.getUserMedia({video: {facingMode: facing}, audio: false})
      .then(function (s) { stream = s; vid.srcObject = s; })
      .catch(function () { stopCam(); fileIn.click(); });
  }

  camBtn.onclick = function () {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { fileIn.click(); return; }
    camX.hidden = false;
    startCam();
  };
  document.getElementById('ybkCamClose').onclick = stopCam;
  document.getElementById('ybkFlip').onclick = function () {
    facing = (facing === 'environment') ? 'user' : 'environment';
    startCam();
  };
  document.getElementById('ybkSnap').onclick = function () {
    if (!vid.videoWidth) return;
    var max = 1024;
    var s = Math.min(1, max / Math.max(vid.videoWidth, vid.videoHeight));
    var w = Math.round(vid.videoWidth * s), h = Math.round(vid.videoHeight * s);
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(vid, 0, 0, w, h);
    imgData = c.toDataURL('image/jpeg', 0.85);
    stopCam();
    send();
  };

  document.getElementById('ybkPreX').onclick = function () {
    imgData = null; pre.hidden = true; fileIn.value = '';
  };

  function shrink(file, cb) {
    var r = new FileReader();
    r.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 1024;
        var s = Math.min(1, max / Math.max(img.width, img.height));
        var w = Math.round(img.width * s), h = Math.round(img.height * s);
        var c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        cb(c.toDataURL('image/jpeg', 0.85));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  }

  fileIn.onchange = function () {
    var f = fileIn.files && fileIn.files[0];
    if (!f) return;
    shrink(f, function (dataUrl) {
      imgData = dataUrl;
      preImg.src = dataUrl;
      pre.hidden = false;
    });
  };

  /* ---- kod terminali ---- */
  var term = document.getElementById('ybkTerm');
  var termOut = document.getElementById('ybkTermOut');
  var termSt = document.getElementById('ybkTermSt');
  var termFr = document.getElementById('ybkTermFrame');

  function termLine(txt, cls) {
    var d = document.createElement('div');
    d.className = 'ybk-termline ' + (cls || '');
    d.textContent = String(txt);
    termOut.appendChild(d);
    termOut.scrollTop = termOut.scrollHeight;
  }
  document.getElementById('ybkTermX').onclick = function () {
    term.hidden = true;
    try { termFr.srcdoc = ''; } catch (e) {}
  };
  window.addEventListener('message', function (e) {
    if (e.data && e.data.ybkOut !== undefined) termLine(e.data.ybkOut, '');
  });

  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = res;
      s.onerror = function () { rej(new Error('yüklenemedi: ' + src)); };
      document.head.appendChild(s);
    });
  }

  function sandboxDoc(code) {
    code = String(code).replace(/<\/script/gi, '<\\/script');
    return '<!doctype html><meta charset="utf-8">' +
      '<style>body{background:#05070d;color:#d7e0ee;font:13px Consolas,monospace;margin:0;padding:10px}</style>' +
      '<script>' +
      'function send(t){parent.postMessage({ybkOut:String(t)}, "*");}' +
      'console.log=function(){send(Array.prototype.slice.call(arguments).map(String).join(" "));};' +
      'console.info=console.warn=console.error=console.log;' +
      'window.onerror=function(m){send("HATA: "+m);};' +
      'try{' + code + '}catch(e){send("HATA: "+e.message);}' +
      '<\/script>';
  }

  function runPy(code) {
    termLine('$ python', 'sys');
    termSt.textContent = 'PYTHON YÜKLENİYOR…';
    termFr.hidden = true;
    try { termFr.srcdoc = ''; } catch (e) {}
    loadScript('https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js')
      .then(function () { return window.loadPyodide(); })
      .then(function (py) {
        termSt.textContent = 'ÇALIŞIYOR';
        py.setStdout({batched: function (s) { termLine(s, ''); }});
        py.setStderr({batched: function (s) { termLine(s, 'err'); }});
        return py.runPythonAsync(code);
      })
      .then(function (r) {
        if (typeof r === 'string' || typeof r === 'number' || typeof r === 'boolean') {
          termLine(String(r), '');
        } else if (r && r.toString && r.toString() !== '[object Object]') {
          termLine(r.toString(), '');
          if (r.destroy) r.destroy();
        }
        termLine('$ bitti', 'sys');
        termSt.textContent = 'HAZIR';
      })
      .catch(function (e) {
        termLine('HATA: ' + (e.message || e), 'err');
        termSt.textContent = 'HATA';
      });
  }

  function runCode(lang, code) {
    term.hidden = false;
    termOut.innerHTML = '';
    lang = (lang || '').toLowerCase();
    if (lang === 'python' || lang === 'py') {
      runPy(code);
    } else if (lang === 'html') {
      termLine('$ html', 'sys');
      termSt.textContent = 'ÇALIŞIYOR';
      termFr.hidden = false;
      termFr.srcdoc = code;
      setTimeout(function () { termSt.textContent = 'HAZIR'; }, 500);
    } else {
      termLine('$ node', 'sys');
      termSt.textContent = 'ÇALIŞIYOR';
      termFr.hidden = false;
      termFr.srcdoc = sandboxDoc(code);
      setTimeout(function () { termSt.textContent = 'HAZIR'; }, 700);
    }
  }

  function makeCodeBlock(lang, code) {
    var wrap = document.createElement('div');
    wrap.className = 'ybk-cb';
    var hd = document.createElement('div');
    hd.className = 'ybk-cbhd';
    var lg = document.createElement('span');
    lg.textContent = (lang || 'kod').toUpperCase();
    var btn = document.createElement('button');
    btn.className = 'ybk-run';
    btn.textContent = '▶ ÇALIŞTIR';
    btn.onclick = function () { runCode(lang, code); };
    hd.appendChild(lg);
    hd.appendChild(btn);
    var pre = document.createElement('pre');
    var cd = document.createElement('code');
    cd.textContent = code;
    pre.appendChild(cd);
    wrap.appendChild(hd);
    wrap.appendChild(pre);
    return wrap;
  }

  function makeImage(desc) {
    var fig = document.createElement('figure');
    fig.className = 'ybk-gen';
    var box = document.createElement('div');
    box.className = 'ybk-genbox';
    box.textContent = '🎨 görsel çiziliyor…';
    var img = document.createElement('img');
    img.alt = desc;
    img.style.display = 'none';
    var cap = document.createElement('figcaption');
    cap.className = 'ybk-gencap';
    cap.textContent = desc;
    var again = document.createElement('button');
    again.className = 'ybk-genagain';
    again.textContent = '🔄 Yeniden üret';
    again.style.display = 'none';
    var tries = 0;
    function load() {
      tries++;
      img.style.display = 'none';
      again.style.display = 'none';
      box.style.display = '';
      box.classList.remove('err');
      box.textContent = '🎨 görsel çiziliyor…';
      var seed = Math.floor(Math.random() * 9999999);
      img.src = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(desc) +
        '?width=768&height=768&nologo=true&seed=' + seed;
    }
    img.onload = function () {
      box.style.display = 'none';
      img.style.display = '';
      again.style.display = '';
    };
    img.onerror = function () {
      if (tries < 3) { load(); return; }
      box.classList.add('err');
      box.textContent = '⚠ görsel alınamadı — tekrar dene';
      again.style.display = '';
    };
    again.onclick = function () { tries = 0; load(); };
    fig.appendChild(box);
    fig.appendChild(img);
    fig.appendChild(cap);
    fig.appendChild(again);
    load();
    return fig;
  }

  function renderAI(el, text) {
    if (!el) return;
    el.innerHTML = '';
    var re = /```(\w*)\n([\s\S]*?)```|\[GÖRSEL:\s*([\s\S]*?)\]/g;
    var last = 0, m;
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) el.appendChild(document.createTextNode(text.slice(last, m.index)));
      if (m[3] === undefined) {
        el.appendChild(makeCodeBlock(m[1] || 'kod', m[2]));
      } else {
        el.appendChild(makeImage(m[3].trim()));
      }
      last = m.index + m[0].length;
    }
    if (last < text.length) el.appendChild(document.createTextNode(text.slice(last)));
  }

  /* ---- atölye: tek dokunuş üretim ---- */
  var shopM = document.getElementById('ybkShopM');
  document.getElementById('ybkShop').onclick = function () { shopM.hidden = false; };
  document.getElementById('ybkShopClose').onclick = function () { shopM.hidden = true; };
  shopM.addEventListener('click', function (e) { if (e.target === shopM) shopM.hidden = true; });
  document.getElementById('ybkShopGrid').addEventListener('click', function (e) {
    var b = e.target;
    while (b && b !== this && String(b.className).indexOf('ybk-card') === -1) b = b.parentNode;
    if (!b || b === this) return;
    var p = b.getAttribute('data-p') || '';
    if (!p) return;
    shopM.hidden = true;
    inp.value = p;
    send();
  });

  document.getElementById('ybkSugs').addEventListener('click', function (e) {
    var b = e.target;
    while (b && b !== this && String(b.className).indexOf('ybk-sug') === -1) b = b.parentNode;
    if (!b || b === this) return;
    inp.value = b.textContent.trim();
    send();
  });

  go.onclick = send;
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
  restore();
})();
</script>
<?php get_footer(); ?>
