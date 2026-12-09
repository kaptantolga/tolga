<?php get_header(); ?>
<div class="ybk-wrap">
  <div class="ybk-hd">
    <div class="ybk-av">Y</div>
    <div><b>Yarınki Ben</b><small>bir bireyin kendine mektupları · sesli sohbet</small></div>
  </div>
  <div class="ybk-log" id="ybkLog">
    <div class="ybk-hint">Bir şey yaz — cevap kelime kelime gelsin, sonra seslensin.</div>
  </div>
  <div class="ybk-ft">
    <input class="ybk-in" id="ybkIn" placeholder="kanka, bir şey yaz..." autocomplete="off">
    <button class="ybk-go" id="ybkGo">Gönder</button>
  </div>
</div>
<script>
(function () {
  var log = document.getElementById('ybkLog');
  var inp = document.getElementById('ybkIn');
  var go  = document.getElementById('ybkGo');
  var busy = false;
  var history = [];

  function add(cls, text) {
    var d = document.createElement('div');
    d.className = 'ybk-msg ' + cls;
    d.textContent = text;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }

  function speak(text) {
    try {
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'tr-TR';
      u.rate = 1.05;
      var vs = speechSynthesis.getVoices();
      for (var i = 0; i < vs.length; i++) {
        if (vs[i].lang && vs[i].lang.indexOf('tr') === 0) { u.voice = vs[i]; break; }
      }
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  function send() {
    var text = inp.value.trim();
    if (!text || busy) return;
    inp.value = '';
    busy = true; go.disabled = true;
    add('ybk-me', text);
    history.push({role: 'user', content: text});
    var ai = add('ybk-ai', '');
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
      if (full.trim()) speak(full);
      busy = false; go.disabled = false;
      inp.focus();
    }).catch(function (e) {
      ai.textContent = '[bağlantı hatası: ' + e + ']';
      busy = false; go.disabled = false;
    });
  }

  go.onclick = send;
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
  if (window.speechSynthesis) speechSynthesis.getVoices();
})();
</script>
<?php get_footer(); ?>
