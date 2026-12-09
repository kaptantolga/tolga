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
<div class="ybk-wrap">
  <div class="ybk-hd">
    <div class="ybk-av">YB</div>
    <div class="ybk-id">
      <b><?php echo esc_html($ybk['title']); ?></b>
      <small><?php echo esc_html($ybk['tagline']); ?></small>
    </div>
    <div class="ybk-tools">
      <button class="ybk-tool" id="ybkBioBtn" title="Karakterin biyografisi">BİYOGRAFİ</button>
      <button class="ybk-tool" id="ybkExport" title="Sohbeti indir">↓ KAYDET</button>
      <button class="ybk-tool" id="ybkClear" title="Sohbeti temizle">× TEMİZLE</button>
    </div>
    <div class="ybk-st" id="ybkSt"><span class="ybk-dot"></span><span id="ybkStTx">ÇEVRİMİÇİ</span></div>
  </div>

  <div class="ybk-log" id="ybkLog">
    <div class="ybk-hint" id="ybkWelcome"><?php echo esc_html($ybk['welcome']); ?></div>
  </div>

  <div class="ybk-ft">
    <span class="ybk-prompt">&gt;</span>
    <input class="ybk-in" id="ybkIn" placeholder="mesajını yaz..." autocomplete="off">
    <button class="ybk-go" id="ybkGo">Gönder</button>
  </div>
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

  /* ---- geçmiş: localStorage ---- */
  function save() { try { localStorage.setItem(STORE, JSON.stringify(history)); } catch (e) {} }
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
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }

  function restore() {
    var h = load();
    h.forEach(function (m) {
      if (m.role === 'user') add('ybk-me', m.content);
      else if (m.role === 'assistant') add('ybk-ai', m.content, (CFG.title || 'YARINKİ BEN').toUpperCase() + ' //');
    });
    if (h.length) document.getElementById('ybkWelcome').style.display = 'none';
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
  function send() {
    var text = inp.value.trim();
    if (!text || busy) return;
    inp.value = '';
    busy = true; go.disabled = true; setState(true);
    document.getElementById('ybkWelcome').style.display = 'none';
    add('ybk-me', text);
    history.push({role: 'user', content: text}); save();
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
    var w = document.createElement('div');
    w.className = 'ybk-hint';
    w.id = 'ybkWelcome';
    w.textContent = CFG.welcome;
    log.appendChild(w);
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

  go.onclick = send;
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
  restore();
})();
</script>
<?php get_footer(); ?>
