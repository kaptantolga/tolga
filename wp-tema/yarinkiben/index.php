<?php get_header(); ?>
<div class="ybk-wrap">
  <div class="ybk-hd">
    <div class="ybk-av">YB</div>
    <div class="ybk-id">
      <b>Yarınki Ben</b>
      <small>BİR BİREYİN KENDİNE MEKTUPLARI</small>
    </div>
    <div class="ybk-st" id="ybkSt"><span class="ybk-dot"></span><span id="ybkStTx">ÇEVRİMİÇİ</span></div>
  </div>

  <div class="ybk-log" id="ybkLog">
    <div class="ybk-hint">// BAĞLANTI KURULDU — BİR ŞEY YAZ</div>
  </div>

  <div class="ybk-ft">
    <span class="ybk-prompt">&gt;</span>
    <input class="ybk-in" id="ybkIn" placeholder="mesajını yaz..." autocomplete="off">
    <button class="ybk-go" id="ybkGo">Gönder</button>
  </div>
</div>
<script>
(function () {
  var log = document.getElementById('ybkLog');
  var inp = document.getElementById('ybkIn');
  var go  = document.getElementById('ybkGo');
  var st  = document.getElementById('ybkSt');
  var stx = document.getElementById('ybkStTx');
  var busy = false;
  var history = [];

  function now() {
    var d = new Date();
    return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }

  function add(cls, text) {
    var d = document.createElement('div');
    d.className = 'ybk-msg ' + cls;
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

  function setState(on) {
    if (on) { st.classList.add('busy'); stx.textContent = 'YAYINDA'; go.textContent = '···'; }
    else    { st.classList.remove('busy'); stx.textContent = 'ÇEVRİMİÇİ'; go.textContent = 'Gönder'; }
  }

  function send() {
    var text = inp.value.trim();
    if (!text || busy) return;
    inp.value = '';
    busy = true; go.disabled = true; setState(true);
    add('ybk-me', text);
    history.push({role: 'user', content: text});
    var aiDiv = add('ybk-ai', '');
    var tag = document.createElement('span');
    tag.className = 'ybk-tag';
    tag.textContent = 'YARINKİ BEN //';
    aiDiv.insertBefore(tag, aiDiv.firstChild);
    var ai = aiDiv.querySelector('.ybk-body');
    var full = '';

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
      history.push({role: 'assistant', content: full});
      busy = false; go.disabled = false; setState(false);
      inp.focus();
    }).catch(function (e) {
      ai.textContent = '[bağlantı hatası: ' + e + ']';
      busy = false; go.disabled = false; setState(false);
    });
  }

  go.onclick = send;
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
})();
</script>
<?php get_footer(); ?>
