/* Learning Fun: bagikan laporan mingguan (sebagai gambar) dan kirim masukan. */
(function () {
  'use strict';
  /* ISI SALAH SATU supaya masukan sampai ke kamu. Nomor WhatsApp format 62812..., tanpa + atau spasi. */
  var WA = '', EMAIL = '';
  var dash = document.getElementById('dash');
  if (!dash) return;
  function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function week() {
    var s = {}; try { s = JSON.parse(localStorage.getItem('lf:stats')).days || {}; } catch (e) {}
    var t = { listen: 0, reads: 0, words: 0, active: 0, bars: [], from: null, to: null };
    for (var i = 6; i >= 0; i--) {
      var d = new Date(); d.setDate(d.getDate() - i);
      var x = s[d.toLocaleDateString('sv')] || {}, l = x.listen || 0;
      t.listen += l; t.reads += x.reads || 0; t.words += x.words || 0; if (l || x.reads || x.words) t.active++;
      t.bars.push({ v: l, n: d.toLocaleDateString('id-ID', { weekday: 'short' }) });
      if (i === 6) t.from = d; if (i === 0) t.to = d;
    }
    return t;
  }
  function draw() {
    var w = week(), c = make('canvas'), g; c.width = 1080; c.height = 1350; g = c.getContext('2d');
    function text(v, x, y, size, color, weight) { g.fillStyle = color || '#fff'; g.font = (weight || 700) + ' ' + size + 'px system-ui, sans-serif'; g.fillText(v, x, y); }
    function box(x, y, bw, bh, color) { g.fillStyle = color; g.beginPath(); if (g.roundRect) g.roundRect(x, y, bw, bh, 28); else g.rect(x, y, bw, bh); g.fill(); }
    function date(d) { return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }); }
    box(0, 0, 1080, 1350, '#5B34E6'); g.textAlign = 'center';
    text('Minggu belajarku', 540, 140, 76); text(date(w.from) + ' – ' + date(w.to), 540, 205, 38, '#D9CEFF', 500);
    [[Math.round(w.listen / 60), 'menit mendengarkan'], [w.active + '/7', 'hari aktif'], [w.words, 'kata baru'], [w.reads, 'bacaan selesai']].forEach(function (s, i) {
      var x = 70 + (i % 2) * 480, y = 270 + Math.floor(i / 2) * 250;
      box(x, y, 460, 220, '#fff'); text(String(s[0]), x + 230, y + 120, 96, '#2A1670'); text(s[1], x + 230, y + 178, 32, '#6B6690', 500);
    });
    var max = Math.max.apply(null, w.bars.map(function (b) { return b.v; }).concat(1));
    w.bars.forEach(function (b, i) {
      var x = 95 + i * 132, h = Math.max(10, b.v / max * 300);
      box(x, 1150 - h, 96, h, b.v ? '#FFD23F' : '#7C5CF0'); text(b.n, x + 48, 1200, 32, '#D9CEFF', 500);
    });
    text('Learning Fun · ' + location.hostname, 540, 1290, 36, '#fff', 600);
    return c;
  }
  var weekly = document.getElementById('weekly');
  if (weekly) {
    var bSend = make('button', 'btn pri', '📤 Bagikan laporan mingguan'), msg = make('p');
    bSend.type = 'button'; bSend.id = 'bWeekShare'; msg.setAttribute('role', 'status');
    bSend.onclick = function () {
      /* gambar dibuat langsung saat diketuk supaya navigator.share tetap dianggap aksi pengguna */
      var url = draw().toDataURL('image/png'), bin = atob(url.split(',')[1]), u = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      var file = new File([u], 'minggu-belajarku.png', { type: 'image/png' });
      function save() { var a = make('a'); a.href = url; a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); msg.textContent = 'Gambar laporan diunduh.'; }
      msg.textContent = '';
      if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file] }).catch(function (e) { if (e.name !== 'AbortError') save(); });
      else save();
    };
    weekly.append(bSend, msg);
  }

  var fb = make('section', 'card'); fb.id = 'feedback';
  var area = make('textarea'); area.rows = 4; area.maxLength = 1000; area.placeholder = 'Apa yang membingungkan, rusak, atau ingin ditambah?'; area.setAttribute('aria-label', 'Masukanmu');
  area.style.cssText = 'width:100%;box-sizing:border-box;font:inherit;padding:10px;border-radius:12px;margin-bottom:8px';
  var send = make('button', 'btn pri', 'Kirim masukan'), note = make('p'); send.type = 'button';
  send.onclick = function () {
    var v = area.value.trim(); if (!v) { note.textContent = 'Tulis masukanmu dulu.'; return; }
    var body = 'Masukan Learning Fun:\n' + v;
    if (WA) window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(body), '_blank', 'noopener');
    else if (EMAIL) location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Masukan Learning Fun') + '&body=' + encodeURIComponent(body);
    else if (navigator.share) navigator.share({ text: body }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(body).then(function () { note.textContent = 'Disalin. Tempel dan kirim ke pembuat aplikasi.'; });
  };
  fb.append(make('h2', null, 'Kirim masukan'), area, send, note);
  dash.after(fb);
})();

/* kredit: link di bagian paling bawah halaman Akun, daftar pendukung di popup */
(function () {
  var last = document.getElementById('dash');
  if (!last) return;
  var el = function (t, x) { var e = document.createElement(t); if (x) e.textContent = x; return e; };
  var link = el('a', 'Powered by open source');
  link.id = 'credits'; link.setAttribute('data-no-i18n', ''); link.href = '#'; link.setAttribute('aria-haspopup', 'dialog');
  link.style.cssText = 'display:block;width:fit-content;margin:0 auto;padding:8px;color:#1a73e8;text-decoration:underline;font-weight:600';

  var dlg = el('dialog'); dlg.setAttribute('aria-labelledby', 'crT');
  dlg.style.cssText = 'width:min(440px,calc(100vw - 32px));max-height:80vh;overflow:auto;box-sizing:border-box;border:1px solid #8886;border-radius:16px;padding:18px;background:Canvas;color:CanvasText;font:14px/1.5 system-ui,sans-serif';
  var h = el('h2', 'Didukung oleh'); h.id = 'crT'; h.tabIndex = -1; h.autofocus = true; h.style.cssText = 'margin:0 0 8px;font-size:18px';
  dlg.append(h, el('p', 'Terima kasih kepada layanan dan proyek terbuka yang membantu membentuk aplikasi ini.'));
  var add = function (judul, isi) {
    var t = el('h3', judul); t.style.cssText = 'margin:14px 0 4px;font-size:14px';
    var ul = el('ul'); ul.style.cssText = 'margin:0;padding-left:20px';
    isi.split(', ').forEach(function (n) { ul.appendChild(el('li', n)); });
    dlg.append(t, ul);
  };
  add('Grammar', 'Harper, LanguageTool, LingoTweaker');
  add('Kamus dan terjemahan', 'Free Dictionary API, Wiktionary, Datamuse, KanjiAPI, EDRDG, KanjiVG, Hanzi Writer, Google Translate, Google Input Tools, MyMemory');
  add('Suara dan teks', 'Piper, Supertonic, Pocket TTS, Whisper, Vosk, eSpeak, Tesseract.js, ONNX Runtime, Transformers.js, Hugging Face, compromise, kuromoji');
  add('Video, musik, dan berita', 'YouTube, Piped, Invidious, noembed, LRCLIB, LrcMux, Apple iTunes, rss2json, AllOrigins, corsproxy.io');
  add('Dokumen dan tampilan', 'PDF.js, Mammoth, docx-preview, @silurus/ooxml, SheetJS, JSZip, KaTeX, Mermaid, GSAP, Lenis, tsParticles, Leaflet, OpenStreetMap, Nominatim, jsQR, Google Fonts');
  add('Server dan hosting berkas', 'Express, jsdom, Readability, Multer, adm-zip, pdf-parse, jsDelivr, cdnjs, unpkg, GitHub, Cloudflare Workers');
  var close = el('button', 'Tutup'); close.type = 'button'; close.className = 'btn pri';
  close.style.cssText = 'width:100%;margin-top:16px'; close.onclick = function () { dlg.close(); };
  dlg.appendChild(close);
  dlg.addEventListener('click', function (e) { if (e.target !== dlg) return; var r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close(); });
  link.onclick = function (e) { e.preventDefault(); dlg.showModal(); };
  var foot = el('footer'); foot.style.cssText = 'text-align:center;padding:16px 16px 24px;font-size:13px';
  foot.appendChild(link); document.body.appendChild(foot);
  document.body.appendChild(dlg);
})();
