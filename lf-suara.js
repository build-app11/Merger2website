/* Perintah suara LearningFun: ketuk 🎤 untuk menyalakan, lalu ucapkan:
   "minimize", "maximize", "close", "practice", "play", "pause".
   Pengenalan suara memakai Vosk, diproses di perangkat. Dipasang bersama lf-mini.js. */
(function () {
  // ukuran huruf tersimpan diterapkan di semua halaman, termasuk yang tampil di dalam jendela
  function ukuran(d) {
    var z = 1;
    try { z = +localStorage.getItem('lf:zoom') || 1; } catch (e) {}
    var s = d.getElementById('lfz');
    if (!s) { s = d.createElement('style'); s.id = 'lfz'; d.head.appendChild(s); }
    s.textContent = 'main,#notes{zoom:' + z + '}';
  }
  ukuran(document);
  if (window.top !== window) return;
  var LIB = 'https://cdn.jsdelivr.net/npm/vosk-browser@0.0.8/dist/vosk.js';
  var NAMA = 'vosk-model-small-en-us-0.15.tar.gz';
  var model, ctx, aliran, sumber, proses, rec, nyala = false, sibuk = false, timer;

  var css = document.createElement('style');
  css.textContent =
    '#lfs{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:2147483600;width:44px;height:44px;border:0;border-radius:50%;background:#fff;box-shadow:0 3px 12px #0004;font-size:20px;cursor:pointer;opacity:.6}' +
    '#lfs[aria-pressed=true]{background:#6C3BF5;opacity:1}' +
    '#lfst{position:fixed;left:64px;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:2147483600;max-width:70vw;padding:6px 12px;border-radius:10px;background:#1E1B3A;color:#fff;font:14px sans-serif}' +
    '#lfst:empty{display:none}';
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.id = 'lfs'; btn.type = 'button'; btn.textContent = '🎤';
  btn.title = 'Perintah suara';
  btn.setAttribute('aria-label', 'Perintah suara');
  btn.setAttribute('aria-pressed', 'false');
  var info = document.createElement('div');
  info.id = 'lfst'; info.setAttribute('role', 'status');
  document.body.append(btn, info);

  function pesan(t, tetap) {
    info.textContent = t;
    clearTimeout(timer);
    if (!tetap) timer = setTimeout(function () { info.textContent = ''; }, 2500);
  }

  function klik(sel) { var el = document.querySelector(sel); if (el) el.click(); return !!el; }
  function isiPlayer() {
    var f = document.querySelector('#lfm iframe');
    try { return f && f.contentDocument; } catch (e) { return null; }
  }
  function practice() {
    var d = isiPlayer() || document;
    var el = [].find.call(d.querySelectorAll('button, summary, a, [role=button]'), function (x) {
      return /^\s*(practice|latihan)\b/i.test(x.textContent) && x.getClientRects().length;
    });
    if (el) el.click();
    return !!el;
  }
  // buka Shadowing di player; kalau belum terlihat, buka Practice dulu
  function shadowing() {
    var coba = 0, d = isiPlayer() || document;
    function cari() {
      return [].find.call(d.querySelectorAll('button, summary, a, label, [role=button], [role=tab]'), function (x) {
        return /shadow/i.test(x.textContent + ' ' + (x.getAttribute('aria-label') || '')) && x.getClientRects().length;
      });
    }
    var el = cari();
    if (el) { el.click(); return true; }
    if (!practice()) return false;
    (function ulang() {
      var el = cari();
      if (el) el.click();
      else if (++coba < 10) setTimeout(ulang, 300);
      else pesan('Tombol Shadowing tidak ditemukan');
    })();
    return true;
  }
  function putar(jalan) {
    var d = isiPlayer();
    var m = d && d.querySelector('audio[src], video');
    if (!m) return false;
    if (jalan) m.play().catch(function () {}); else m.pause();
    return true;
  }

  // dokumen yang sedang terlihat: player penuh, halaman di bawah jendela kecil, atau halaman ini
  function dokumen() {
    var penuh = document.querySelector('#lfm:not(.mini) iframe'), hal = document.getElementById('lfp');
    try { return (penuh && penuh.contentDocument) || (hal && hal.contentDocument) || document; } catch (e) { return document; }
  }
  var bersih = function (t) { return String(t || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); };
  // tekan tombol/tautan berdasarkan tulisannya (yang terlihat saja)
  function tekan(label) {
    var cari = [].concat(label).map(bersih);
    var docs = [dokumen()], kecil = document.querySelector('#lfm.mini .isi');
    if (kecil) docs.push(kecil);
    for (var i = 0; i < docs.length; i++) {
      var el = [].filter.call(docs[i].querySelectorAll('button,a[href],summary,label,[role=button],[role=tab]'), function (x) {
        return x.getClientRects().length && !x.disabled && x.id !== 'lfs';
      });
      for (var j = 0; j < cari.length; j++) {
        var q = cari[j];
        var t = el.find(function (x) { return [x.textContent, x.getAttribute('aria-label'), x.title].some(function (n) { return bersih(n) === q; }); }) ||
          el.find(function (x) { return (' ' + bersih(x.textContent) + ' ').indexOf(' ' + q + ' ') > -1; });
        if (t) { t.click(); return true; }
      }
    }
    return false;
  }
  function tombol(label) { return function () { return tekan(label); }; }
  function menu(url) {
    return function () {
      if (window.lfPindah) window.lfPindah(url); else location.href = url;
      return true;
    };
  }

  // tag di Beranda (audio, video, read, music, podcast); pindah ke Beranda dulu bila perlu
  function cariTag(nama) {
    var d = dokumen();
    if (nama === 'podcast') return [].find.call(d.querySelectorAll('.tagchip'), function (x) { return /^\s*podcast/i.test(x.textContent); });
    if (nama === 'music') return d.querySelector('.tagchip[data-tag=music], .tagchip[data-tag=musik]');
    return d.querySelector('.tagchip[data-type=' + nama + ']');
  }
  function tag(nama) {
    return function () {
      var coba = 0;
      if (!dokumen().querySelector('.tagchip')) menu('./')();
      (function ulang() {
        var el = cariTag(nama);
        if (el) {
          if (el.getAttribute('aria-pressed') !== 'true') el.click();
          el.scrollIntoView({ block: 'center', inline: 'center' });
        } else if (++coba < 20) setTimeout(ulang, 300);
        else pesan(nama + ': tag tidak ditemukan');
      })();
      return true;
    };
  }
  // gelap / terang: diterapkan ke semua halaman yang sedang tampil dan disimpan
  function tema(t) {
    return function () {
      try { localStorage.setItem('lf:theme', JSON.stringify(t)); } catch (e) {}
      var docs = [document];
      [].forEach.call(document.querySelectorAll('#lfp, #lfm iframe'), function (f) {
        try { if (f.contentDocument) docs.push(f.contentDocument); } catch (e) {}
      });
      docs.forEach(function (d) { d.documentElement.dataset.theme = t; });
      return true;
    };
  }
  // bahasa tampilan / bahasa yang dipelajari: disimpan lalu halaman dimuat ulang
  function bahasa(kunci, nilai) {
    return function () {
      try { localStorage.setItem(kunci, kunci === 'lf:learn' ? JSON.stringify(nilai) : nilai); } catch (e) { return false; }
      setTimeout(function () { location.reload(); }, 600);
      return true;
    };
  }

  function besar(ubah) {
    return function () {
      var z = 1;
      try {
        z = +localStorage.getItem('lf:zoom') || 1;
        z = ubah ? Math.min(1.6, Math.max(0.8, Math.round((z + ubah) * 10) / 10)) : 1;
        localStorage.setItem('lf:zoom', z);
      } catch (e) { return false; }
      ukuran(document);
      var d = dokumen();
      if (d !== document) ukuran(d);
      return true;
    };
  }

  // nomor pada kartu yang sedang terlihat: "open two", "like two"
  var ANGKA = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  function nomori() {
    var d = dokumen(), tinggi = d.defaultView.innerHeight, lebar = d.defaultView.innerWidth, n = 0;
    d.querySelectorAll('a.card[data-path]').forEach(function (k) {
      var r = k.getBoundingClientRect(), tengah = r.top + r.height / 2;
      var tampak = nyala && !nomorSemua && r.width && tengah > 0 && tengah < tinggi && r.right > 40 && r.left < lebar - 40 && n < ANGKA.length;
      var cap = k.querySelector('.lfn');
      if (!tampak) { if (cap) cap.remove(); return; }
      if (!cap) {
        cap = d.createElement('span');
        cap.className = 'lfn';
        cap.style.cssText = 'position:absolute;left:8px;top:8px;z-index:5;min-width:28px;padding:4px 8px;border-radius:14px;background:#6C3BF5;color:#fff;font:700 15px/1.3 sans-serif;text-align:center;pointer-events:none';
        if (d.defaultView.getComputedStyle(k).position === 'static') k.style.position = 'relative';
        k.appendChild(cap);
      }
      n++;
      if (cap.textContent !== String(n)) cap.textContent = n;
    });
  }
  function kartu(n, suka) {
    return function () {
      var cap = [].find.call(dokumen().querySelectorAll('.lfn'), function (x) { return x.textContent === String(n); });
      var el = cap && cap.parentNode;
      if (el && suka) el = el.querySelector('[data-qa=like]');
      if (el) el.click();
      return !!el;
    };
  }

  // "numbers": semua tombol yang terlihat diberi nomor, lalu "tap five"
  var daftar = [], nomorSemua = false;
  function sebut(n) {
    var satuan = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
    var puluhan = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    return n < 20 ? satuan[n] : (puluhan[Math.floor(n / 10)] + ' ' + satuan[n % 10]).trim();
  }
  function tandai() {
    daftar = [];
    var d = dokumen();
    var lama = d.getElementById('lfa');
    if (lama) lama.remove();
    if (!nyala || !nomorSemua) return;
    var w = d.defaultView, lapis = d.createElement('div');
    lapis.id = 'lfa';
    var semua = d.querySelectorAll('a[href],button,summary,input,select,textarea,label,[role=button],[role=tab],[onclick]');
    [].forEach.call(semua, function (x) {
      if (daftar.length >= 99 || x.disabled || x.id === 'lfs') return;
      var r = x.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (!r.width || !r.height || cx < 0 || cy < 0 || cx > w.innerWidth || cy > w.innerHeight) return;
      var atas = d.elementFromPoint(cx, cy);   // lewati yang tertutup lapisan lain
      if (!atas || !(x === atas || x.contains(atas))) return;
      daftar.push(x);
      var cap = d.createElement('span');
      cap.textContent = daftar.length;
      cap.style.cssText = 'position:fixed;left:' + Math.max(0, r.left) + 'px;top:' + Math.max(0, r.top) + 'px;z-index:2147483647;padding:1px 5px;border-radius:8px;background:#6C3BF5;color:#fff;font:700 12px/1.4 sans-serif;pointer-events:none';
      lapis.appendChild(cap);
    });
    (d.querySelector('dialog[open]') || d.documentElement).appendChild(lapis);
  }
  function tap(n) {
    return function () {
      var el = daftar[n - 1];
      if (!el || !el.isConnected) return false;
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) el.focus();
      el.click();
      return true;
    };
  }

  // cari pelajaran: setelah "find", ucapan berikutnya ditulis ke kotak pencarian
  var bebas = null, batas;
  function selesaiCari() {
    clearTimeout(batas);
    if (bebas) bebas.remove();
    bebas = null;
  }
  function isiCari(teks) {
    var coba = 0;
    (function ulang() {
      var q = dokumen().getElementById('q');
      if (!q) { if (++coba < 20) setTimeout(ulang, 300); return; }
      q.value = teks;
      q.dispatchEvent(new Event('input', { bubbles: true }));
      q.scrollIntoView({ block: 'start' });
    })();
  }
  function find() {
    if (!dokumen().getElementById('q')) menu('./')();
    bebas = new model.KaldiRecognizer(ctx.sampleRate);
    bebas.on('result', function (m) {
      var t = m.result.text;
      if (!bebas || !t || t === 'find') return;
      selesaiCari();
      isiCari(t);
      pesan('Mencari: ' + t);
    });
    batas = setTimeout(function () { selesaiCari(); pesan('Pencarian dibatalkan'); }, 8000);
    setTimeout(function () { pesan('Sebutkan judulnya (bahasa Inggris)…', true); }, 0);
    return true;
  }

  var PERINTAH = {
    numbers: function () { nomorSemua = true; setTimeout(function () { nomori(); tandai(); }, 0); return true; },
    'hide numbers': function () { nomorSemua = false; tandai(); return true; },
    find: find,
    'clear search': function () { isiCari(''); return true; },
    bigger: besar(0.1),
    smaller: besar(-0.1),
    'normal size': besar(0),
    settings: menu('akun'),
    audio: tag('audio'),
    video: tag('video'),
    read: tag('read'),
    music: tag('music'),
    podcast: tag('podcast'),
    dark: tema('dark'),
    light: tema('light'),
    color: function () { var b = dokumen().querySelector('[data-skin-open]'); if (b) b.click(); return !!b; },
    language: function () { var b = dokumen().querySelector('[data-lang-menu] button, [data-lang-menu] summary, [data-lang-menu] select'); if (b) { b.focus(); b.click(); } return !!b; },
    'use english': bahasa('lf:lang', 'en'),
    'use indonesian': bahasa('lf:lang', 'id'),
    'learn english': bahasa('lf:learn', 'en'),
    'learn japanese': bahasa('lf:learn', 'ja'),
    'learn korean': bahasa('lf:learn', 'ko'),
    'learn chinese': bahasa('lf:learn', 'zh'),
    'learn french': bahasa('lf:learn', 'fr'),
    'learn german': bahasa('lf:learn', 'de'),
    'learn spanish': bahasa('lf:learn', 'es'),
    home: menu('./'),
    search: menu('playphrase'),
    path: menu('path'),
    vocabulary: menu('kosakata'),
    account: menu('akun'),
    back: function () { history.back(); return true; },
    start: tombol(['mulai', 'start']),
    answer: tombol(['tampilkan jawaban', 'sembunyikan jawaban']),
    okay: tombol(['ok', 'lanjut']),
    next: tombol(['berikutnya', 'lanjut', 'next']),
    previous: tombol(['sebelumnya', 'previous']),
    again: tombol('again'),
    hard: tombol('hard'),
    good: tombol('good'),
    easy: tombol('easy'),
    notes: tombol('notion'),
    'scroll down': function () { dokumen().defaultView.scrollBy({ top: 400, behavior: 'smooth' }); return true; },
    'scroll up': function () { dokumen().defaultView.scrollBy({ top: -400, behavior: 'smooth' }); return true; },
    minimize: function () { return klik('#lfm:not(.mini) .m') || klik('#lfm-go') || klik('[aria-label="Kecilkan tampilan"]:not([hidden])'); },
    maximize: function () { return klik('#lfm.mini .t'); },
    close: function () { return klik('#lfm .x'); },
    practice: practice,
    shadowing: shadowing,
    play: function () { return putar(true); },
    pause: function () { return putar(false); }
  };

  ANGKA.forEach(function (kata, i) {
    PERINTAH['open ' + kata] = kartu(i + 1);
    PERINTAH['like ' + kata] = kartu(i + 1, true);
  });
  for (var i = 1; i <= 99; i++) PERINTAH['tap ' + sebut(i)] = tap(i);
  setInterval(function () { if (nyala) { nomori(); tandai(); } }, 700);

  // pintasan suara buatan sendiri (diatur di halaman Akun)
  function muatBuatan() {
    try {
      JSON.parse(localStorage.getItem('lf:suara') || '[]').forEach(function (c) {
        if (c.kata && c.label && !PERINTAH.hasOwnProperty(c.kata)) PERINTAH[c.kata] = tombol(c.label);
      });
    } catch (e) {}
  }

  function dengar(teks) {
    var ucap = ' ' + String(teks || '') + ' ', kata = '', posisi = -1;
    Object.keys(PERINTAH).forEach(function (k) {
      var i = ucap.lastIndexOf(' ' + k + ' ');
      var akhir = i + k.length;
      if (i > -1 && (akhir > posisi || (akhir === posisi && k.length > kata.length))) { posisi = akhir; kata = k; }
    });
    if (kata) pesan(PERINTAH[kata]() ? '✓ ' + kata : kata + ': tidak bisa dipakai di sini');
  }

  function muatLib() {
    if (window.Vosk) return Promise.resolve();
    return new Promise(function (ok, gagal) {
      var s = document.createElement('script');
      s.src = LIB; s.onload = ok;
      s.onerror = function () { s.remove(); gagal(new Error('Pustaka Vosk gagal dimuat.')); };
      document.head.appendChild(s);
    });
  }

  function mati() {
    nyala = false;
    window.lfSuaraNyala = false;
    selesaiCari();
    nomori();
    tandai();
    if (proses) proses.disconnect();
    if (sumber) sumber.disconnect();
    if (aliran) aliran.getTracks().forEach(function (t) { t.stop(); });
    if (rec) rec.remove();
    if (ctx) ctx.close();
    proses = sumber = aliran = rec = ctx = null;
    btn.setAttribute('aria-pressed', 'false');
  }

  async function hidup() {
    pesan('Menyiapkan (pertama kali unduh sekitar 40 MB)…', true);
    try {
      aliran = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      await muatLib();
      if (!model) {
        var lokal = new URL(NAMA, location.href).href;
        var ada = await fetch(lokal, { method: 'HEAD' }).then(function (r) { return r.ok; }, function () { return false; });
        model = await window.Vosk.createModel(ada ? lokal : 'https://ccoreilly.github.io/vosk-browser/models/' + NAMA);
      }
      muatBuatan();
      ctx = new AudioContext();
      // daftar kata dibatasi supaya lebih akurat; [unk] menampung ucapan lain
      rec = new model.KaldiRecognizer(ctx.sampleRate, JSON.stringify(Object.keys(PERINTAH).concat('[unk]')));
      rec.on('result', function (m) { if (nyala) dengar(m.result.text); });
      sumber = ctx.createMediaStreamSource(aliran);
      proses = ctx.createScriptProcessor(4096, 1, 1);
      proses.onaudioprocess = function (e) { if (nyala) try { (bebas || rec).acceptWaveform(e.inputBuffer); } catch (err) {} };
      sumber.connect(proses); proses.connect(ctx.destination);
      await ctx.resume();
      nyala = true;
      window.lfSuaraNyala = true;
      try { sessionStorage.setItem('lf:mic', '1'); } catch (e) {}
      btn.setAttribute('aria-pressed', 'true');
      pesan('Bilang: home, search, path, vocabulary, account, minimize, play…');
    } catch (e) {
      mati();
      pesan(e && e.name === 'NotAllowedError' ? 'Izin mikrofon ditolak.' : 'Perintah suara gagal dinyalakan.');
    }
  }

  btn.onclick = async function () {
    if (sibuk) return;
    if (nyala) {
      mati(); pesan('Perintah suara mati');
      try { sessionStorage.removeItem('lf:mic'); } catch (e) {}
      return;
    }
    sibuk = true;
    await hidup();
    sibuk = false;
  };

  // setelah halaman dimuat ulang, nyalakan lagi pada ketukan pertama (syarat browser)
  try {
    if (sessionStorage.getItem('lf:mic')) {
      pesan('Ketuk layar untuk menyalakan suara lagi', true);
      document.addEventListener('click', function (e) {
        info.textContent = '';
        if (e.target !== btn && !nyala) btn.click();
      }, { once: true, capture: true });
    }
  } catch (e) {}
})();
