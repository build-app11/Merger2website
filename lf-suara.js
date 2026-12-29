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
    '#lfst:empty{display:none}' +
    // di atas navbar (termasuk lingkaran tab aktif); di layar lebar navbar ada di kiri
    ':root:has(#lfnav) #lfs{bottom:calc(108px + env(safe-area-inset-bottom,0px))}' +
    ':root:has(#lfnav) #lfst{bottom:calc(116px + env(safe-area-inset-bottom,0px))}' +
    '@media(min-width:900px){:root:has(#lfnav) #lfs{left:100px;bottom:12px}:root:has(#lfnav) #lfst{left:152px;bottom:20px}}';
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

  // angka 0-99 dalam ucapan bahasa Inggris
  function sebut(n) {
    var satuan = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
    var puluhan = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    return n < 20 ? satuan[n] : (puluhan[Math.floor(n / 10)] + ' ' + satuan[n % 10]).trim();
  }

  // ===== player video: panel dan kontrol memakai tombol asli player-video.html =====
  var panel = null; // { akar: elemen panel, el: pilihan yang disorot, i, pilih: <select>/slider yang sedang diubah }

  function dok(sel) { return [isiPlayer(), dokumen()].find(function (d) { return d && d.querySelector(sel); }) || null; }
  function P() { return dok('#ytov'); } // player video
  function R() { return dok('#bPP'); }  // player reading
  function $p(sel) { var d = dok(sel); return d && d.querySelector(sel); }
  function tampak(x) { return x.isConnected && x.getClientRects().length > 0 && !x.disabled && (!x.checkVisibility || x.checkVisibility()); }
  function tekanP(sel) { var x = $p(sel); if (!x || x.disabled) return false; x.click(); return true; }
  function nama(x) {
    var t = x.type === 'number' ? (x.getAttribute('aria-label') || '') + ': ' + x.value : x.type === 'range' ? 'Ukuran font ' + x.value + '%' : x.tagName === 'SELECT' ? (x.getAttribute('aria-label') || '') + ': ' + (x.options[x.selectedIndex] || {}).text : '';
    if (!t) { var c = (x.type === 'checkbox' && x.closest('label') || x).cloneNode(true); [].forEach.call(c.querySelectorAll('.g,.nun,small,[aria-hidden]'), function (g) { g.remove(); }); t = c.textContent.trim() || x.getAttribute('aria-label') || ''; }
    return t.replace(/\s+/g, ' ') + (x.getAttribute('aria-pressed') === 'true' || x.getAttribute('aria-selected') === 'true' || x.checked === true ? ' ✓' : '');
  }
  function isi() {
    if (!panel || !tampak(panel.akar)) { akhiri(); return []; }
    return [].filter.call(panel.akar.querySelectorAll('button,select,input[type=range],input[type=number],input[type=checkbox],input[type=text],summary,a[href],[role=button]'), function (x) {
      // slider yang punya kotak angka cukup dihitung sekali
      var kembar = x.type === 'range' && x.dataset.r && panel.akar.querySelector('input[type=number][data-r="' + x.dataset.r + '"]');
      return tampak(x) && !kembar && (!panel.saring || x.closest(panel.saring));
    });
  }
  function lepas() { if (panel && panel.el) panel.el.style.outline = panel.lama; if (panel) panel.el = null; }
  function akhiri() { lepas(); panel = null; }
  function sorot(i) {
    var el = isi();
    if (!el.length) return false;
    lepas();
    panel.i = (i + el.length) % el.length;
    var x = el[panel.i];
    x = panel.el = x.type === 'checkbox' && x.closest('label') || x;
    panel.lama = x.style.outline;
    x.style.setProperty('outline', '3px solid #6C3BF5');
    x.scrollIntoView({ block: 'nearest' });
    pesan((panel.i + 1) + '/' + el.length + '  ' + nama(x), true);
    return true;
  }
  // buka panel (kalau belum terbuka) lalu sorot pilihan pertama
  function buka(tombol, akar, awal) {
    var d = dok(akar), a = d && d.querySelector(akar);
    if (!a) return false;
    akhiri();
    if (a.hidden) tekanP(tombol);
    if (a.hidden) return false;
    panel = { akar: a, i: 0 };
    var x = awal && d.querySelector(awal);
    return sorot(x ? Math.max(0, isi().indexOf(x)) : 0);
  }
  function geser(arah) {
    return function () {
      if (!panel) return false;
      var x = panel.pilih;
      if (!x) return sorot(panel.i + arah);
      if (x.classList.contains('grip')) {
        x.dispatchEvent(new KeyboardEvent('keydown', { key: arah > 0 ? 'ArrowDown' : 'ArrowUp', bubbles: true }));
        var aktif = x.ownerDocument.activeElement;
        if (aktif && aktif.classList.contains('grip')) { lepas(); panel.pilih = panel.el = aktif; panel.i = isi().indexOf(aktif); panel.lama = ''; aktif.style.setProperty('outline', '3px solid #6C3BF5'); }
        pesan(nama(panel.pilih), true);
        return true;
      }
      if (x.tagName === 'SELECT') {
        x.selectedIndex = Math.max(0, Math.min(x.options.length - 1, x.selectedIndex + arah));
      } else {
        if (arah > 0) x.stepDown(); else x.stepUp();
        x.dispatchEvent(new Event('input', { bubbles: true }));
      }
      pesan(nama(x), true);
      return true;
    };
  }
  function pilih(masukSub) {
    return function () {
      if (!panel) return false;
      var v = panel.pilih;
      if (v) { // selesai mengubah select / slider / urutan paragraf
        panel.pilih = null;
        if (v.tagName === 'SELECT') v.dispatchEvent(new Event('input', { bubbles: true }));
        v.dispatchEvent(new Event('change', { bubbles: true }));
        return sorot(panel.i);
      }
      var x = isi()[panel ? panel.i : 0];
      if (!x) return false;
      if (panel.sesudah) { var lanjut = panel.sesudah; x.click(); akhiri(); lanjut(x); return true; }
      if (x.tagName === 'SELECT' || x.type === 'range' || x.type === 'number' || x.classList.contains('grip')) {
        panel.pilih = x;
        pesan('down / up, lalu enter · ' + nama(x), true);
        return true;
      }
      var anak = x.getAttribute('aria-controls'); // Shadowing dan Koreksi transkrip punya sub
      if (anak) {
        var sub = x.ownerDocument.getElementById(anak);
        if (sub.hidden) x.click();
        var pertama = [].find.call(sub.querySelectorAll('button'), tampak);
        return sorot(pertama ? isi().indexOf(pertama) : panel.i);
      }
      if (masukSub) { pesan('Tidak ada sub di sini', true); return true; }
      if (x.tagName === 'INPUT' && x.type === 'text') { x.focus(); return true; }
      x.click();
      // "Mulai practice" membuka layar latihan: lanjutkan down / up di sana
      var latih = x.id === 'spGo' && $p('#rotray');
      if (latih && !latih.hidden) { akhiri(); panel = { akar: latih, i: 0 }; return sorot(Math.max(0, isi().findIndex(function (e) { return !e.closest('.roh, .rotabs'); }))); }
      if (x.getAttribute('data-a') === 'pstart') return mulaiLatihan();
      // panel tertutup oleh pilihan itu: isi() akan mengakhirinya
      var masih = isi().indexOf(x);
      if (masih > -1) sorot(masih); else if (!panel) pesan('✓ ' + nama(x)); else sorot(panel.i);
      return true;
    };
  }
  function A() { return dok('[data-a=pmenu]'); } // player audio
  function tekanA(a) { return function () { return tekanP('[data-a=' + a + ']'); }; }
  function tabAudio(tab) {
    var d = A(), a = d && d.querySelector('.rpanel');
    if (!a) return false;
    akhiri();
    if (a.hidden) tekanP('[data-a=pmenu]');
    tekanP('.ptab[data-v=' + tab + ']');
    panel = { akar: a, i: 0 };
    var pertama = isi().filter(function (x) { return !x.classList.contains('ptab'); })[0];
    return sorot(Math.max(0, isi().indexOf(pertama)));
  }
  // setelah "Mulai latihan": down / up di layar latihan
  function mulaiLatihan() {
    akhiri();
    var d = A(), dq = d.querySelector('.dq:not([hidden])'); // susun / pilih kalimat punya layar sendiri (.dq.qz)
    panel = dq ? { akar: dq, i: 0 } : { akar: d.querySelector('.rd'), saring: '.pbar,.rtxt', i: 0 };
    return sorot(0);
  }
  function tutupAudio() {
    var d = A(), x = d.querySelector('.dp:not([hidden]) [data-d=x]');
    akhiri();
    if (!x && !d.querySelector('.rpanel').hidden) x = d.querySelector('[data-a=pmenu]');
    if (!x) x = d.querySelector('.dq:not([hidden]) [data-a=dq-x]');
    if (!x && !d.querySelector('.pbar').hidden) x = d.querySelector('[data-a=pexit]');
    if (!x) return klik('#lfm .x');
    x.click();
    return true;
  }
  // isi kotak angka / select seperti diketik
  function isiNilai(x, v) {
    if (x.tagName === 'SELECT') {
      var i = [].findIndex.call(x.options, function (o) { return +o.value === v; });
      if (i < 0) return false;
      x.selectedIndex = i;
    } else {
      x.value = Math.min(+x.max || v, Math.max(+x.min || 0, v));
    }
    x.dispatchEvent(new Event('input', { bubbles: true }));
    x.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }
  function aturAudio(r, v) {
    var x = A() && $p('input[type=number][data-r="' + r + '"]');
    if (!x || !isiNilai(x, v)) return false;
    pesan(x.getAttribute('aria-label') + ': ' + x.value);
    return true;
  }
  // angka saja: hanya berlaku kalau pilihan yang disorot memang berupa angka
  function angka(v) {
    return function () {
      var x = panel && (panel.pilih || isi()[panel.i]);
      if (x && x.tagName === 'LABEL') x = x.control;
      if (!x || !/^(number|range|select-one)$/.test(x.type) || !isiNilai(x, v)) { diam = true; return true; }
      panel.pilih = null;
      return sorot(panel.i);
    };
  }
  var diam = false;
  function ulangAudio(n) {
    var s = $p('select[data-r=rep]');
    if (!s) return false;
    s.value = n === null ? 'off' : 'sentence';
    s.dispatchEvent(new Event('input', { bubbles: true }));
    return n === null || aturAudio('cnt', n);
  }
  function pilihAngka(r) { // "font" / "speed": sorot kotaknya, lalu sebut angkanya
    return function () {
      if (!A() || !tabAudio('pset')) return false;
      sorot(isi().indexOf($p('input[type=number][data-r="' + r + '"]')));
      return pilih()();
    };
  }

  // "close": dialog, panel, popup kamus, shadowing, dictation, baru player
  function tutup() {
    if (A()) return tutupAudio();
    var d = P() || R();
    if (!d) return klik('#lfm .x');
    var latih = d.querySelector('#rotray:not([hidden]) #roX') || d.querySelector('#atray:not([hidden]) #atx');
    if (latih) { akhiri(); latih.click(); return true; }
    var dlg = d.querySelector('dialog[open]');
    if (dlg) { dlg.close(); return true; }
    var terbuka = [].some.call(d.querySelectorAll('#vpop,#pmenu,#pop,#lpop,#dp,#setp'), function (x) { return !x.hidden; });
    if (terbuka) { akhiri(); d.body.click(); return true; } // klik di luar menutup semuanya
    akhiri();
    if (d.querySelector('#bPractice.shon')) return tekanP('.psub[aria-pressed=true]');
    if (d.querySelector('.app.dictation')) return tekanP('#bDict');
    return klik('#lfm .x');
  }
  function pengaturan() { return A() ? tabAudio('pset') : R() ? tabReading('set') : P() ? buka('#bView', '#vpop') : menu('akun')(); }
  function latihan() { return A() ? tabAudio('pprac') : R() ? tabReading('prac') : P() ? buka('#bPractice', '#pmenu') : practice(); }
  // player reading: satu panel dengan tab Pengaturan dan Practice
  function tabReading(tab) {
    if (!buka('#bSet', '#setp')) return false;
    tekanP('.sptab[data-sp=' + tab + ']');
    var isiTab = isi().filter(function (x) { return !x.classList.contains('sptab'); });
    return sorot(Math.max(0, isi().indexOf(isiTab[0])));
  }
  // maju / mundur kalimat dan bagian; di luar player reading pakai perilaku lama
  function baca(id, lain) {
    return function () {
      if (A()) { var maju = id === '#bN' || id === '#bNN'; return tekanP(maju ? '[data-a=nexts]' : '[data-a=prevs]'); }
      return R() ? tekanP(id) : lain ? lain() : false;
    };
  }
  function bagian(n) {
    return function () {
      var s = R() && $p('#part');
      if (!s || n > s.options.length) return false;
      s.selectedIndex = n - 1;
      s.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    };
  }
  function geserPilihan(id, arah) {
    var s = $p(id);
    if (!s) return false;
    var i = typeof arah === 'number' ? s.selectedIndex + arah : [].findIndex.call(s.options, function (o) { return +o.value === +arah.nilai; });
    if (i < 0 || i >= s.options.length) return false;
    s.selectedIndex = i;
    s.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }
  function bayang() {
    if (!P()) return shadowing();
    if (!buka('#bPractice', '#pmenu')) return false;
    var o = $p('#shOpts');
    if (o.hidden && !tekanP('#bShadow')) { pesan('Shadowing belum siap (tunggu video dimuat)'); return true; }
    return sorot(isi().indexOf($p('#bShScore')));
  }
  function diPlayer(sel) { return function () { return tekanP(sel); }; }
  function ulang(n) {
    return function () { akhiri(); return A() ? ulangAudio(n) : tekanP('#lpop [data-n="' + n + '"]'); };
  }
  function ulangOff() { if (A()) return ulangAudio(null);
    var b = $p('#bLoop'); if (!b) return false; if (b.getAttribute('aria-pressed') === 'true') b.click(); return true; }
  // play / stop mengikuti tombol play player (video YouTube tidak punya elemen <video>)
  function jalankan(jalan) {
    return function () {
      var b = $p('#bPlay') || $p('[data-a=play]');
      if (!b) return putar(jalan);
      if (b.disabled) return false;
      var sedang = /^(jeda|jeda shadowing|stop rekam)$/i.test(b.getAttribute('aria-label') || '');
      if (sedang !== jalan) b.click();
      return true;
    };
  }
  // PhraseClip (tab Cari): tekan tombol mode Video / Baca / Jaring bila halaman itu sedang tampil
  function modeCari(id) {
    if (document.querySelector('#lfm:not(.mini)')) return false;
    var d = dokumen(), b = d.getElementById('mWeb') && d.getElementById(id);
    if (b) b.click();
    return !!b;
  }
  function jaring() {
    if (modeCari('mWeb')) return true;
    try { localStorage.setItem('lf:pc-mode', 'web'); } catch (e) {}
    return menu('playphrase')();
  }
  function mode(jenis) {
    var diBeranda = tag(jenis);
    return function () {
      if (modeCari(jenis === 'video' ? 'mVideo' : 'mRead')) return true;
      // player diperkecil: yang dimaksud adalah tag di Beranda
      if (document.querySelector('#lfm.mini') || !P()) return diBeranda();
      return tekanP(jenis === 'video' ? '#mVideo' : '#mAudio');
    };
  }
  function blur() {
    var d = P();
    if (!d) return false;
    var x = d.querySelector('.line.drilled .drb') || d.querySelector('.line.active .drb') || d.querySelector('.line .drb');
    if (x) x.click();
    return !!x;
  }
  function huruf(ubah, sel) {
    var biasa = besar(ubah);
    return function () { if (A()) { var f = $p('input[type=number][data-r=fs]'); return aturAudio('fs', ubah ? +f.value + (ubah > 0 ? 2 : -2) : 22); }
      return R() ? (ubah ? geserPilihan('#fs', ubah > 0 ? 1 : -1) : geserPilihan('#fs', { nilai: 1.2 })) : P() ? tekanP(sel) : biasa(); };
  }
  function gantiTema() {
    var t = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    return tema(t === 'dark' ? 'light' : 'dark')();
  }
  // tombol yang sama tulisannya di Anki dan di player
  function atau(sel, lain) { return function () { var x = $p(sel); if (x && tampak(x)) { x.click(); return true; } return lain ? lain() : false; }; }

  // nomor pada kartu yang sedang terlihat: "open two", "like two"
  var ANGKA = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  // 10 pelajaran dinomori 1-10. Nomor tetap selama kartu di layar masih termasuk di dalamnya;
  // begitu scroll melewatinya, muncul 1-10 baru dan nomor yang lama hilang
  var awal = 0;
  function nomori() {
    var d = dokumen(), tinggi = d.defaultView.innerHeight, lebar = d.defaultView.innerWidth, jml = ANGKA.length;
    var semua = [].filter.call(d.querySelectorAll('a.card[data-path]'), function (k) { return k.getClientRects().length; });
    var di = [];
    semua.forEach(function (k, i) {
      var r = k.getBoundingClientRect();
      if (r.bottom > 40 && r.top < tinggi - 40 && r.right > 40 && r.left < lebar - 40) di.push(i);
    });
    if (di.length) {
      var atas = di[0], bawah = di[di.length - 1];
      if (atas < awal) awal = Math.max(0, bawah - jml + 1); // scroll ke atas
      else if (bawah >= awal + jml) awal = atas;            // scroll ke bawah
    }
    awal = Math.min(awal, Math.max(0, semua.length - 1));
    d.querySelectorAll('.lfn').forEach(function (cap) {
      var i = semua.indexOf(cap.parentNode);
      if (!nyala || i < awal || i >= awal + jml) cap.remove();
    });
    if (!nyala) return;
    semua.slice(awal, awal + jml).forEach(function (k, i) {
      var cap = k.querySelector('.lfn');
      if (!cap) {
        cap = d.createElement('span');
        cap.className = 'lfn';
        cap.style.cssText = 'position:absolute;left:8px;top:8px;z-index:5;min-width:28px;padding:4px 8px;border-radius:14px;background:var(--lf-pri,#6C3BF5);color:var(--lf-onp,#fff);font:700 15px/1.3 sans-serif;text-align:center;pointer-events:none';
        if (d.defaultView.getComputedStyle(k).position === 'static') k.style.position = 'relative';
        k.appendChild(cap);
      }
      if (cap.textContent !== String(i + 1)) cap.textContent = i + 1;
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

  // ===== Kosa Kata (kosakata.html): flashcard, latihan soal, cocokkan, terjemah, pilih pelajaran =====
  function K() { return dok('#c-mode'); }
  function diKuis(d) { var q = d && d.getElementById('quiz'); return !!q && !q.hidden; }
  function tunggu(fn, gagal) {
    var n = 0;
    (function ulang() { if (fn()) return; if (++n < 25) setTimeout(ulang, 300); else pesan(gagal); })();
  }
  // buka halaman Kosa Kata bila perlu, keluar dari latihan yang sedang jalan, lalu pilih modenya
  function keMode(v, lanjut) {
    if (!K()) menu('kosakata')();
    tunggu(function () {
      var d = K(); if (!d) return false;
      akhiri();
      if (diKuis(d)) d.getElementById('x').click();
      if (v) d.querySelector('#c-mode [data-v="' + v + '"]').click();
      lanjut(d);
      return true;
    }, 'Halaman Kosa Kata belum siap');
    return true;
  }
  function mulai(d) {
    tunggu(function () { var g = d.getElementById('go'); if (g.disabled) return false; akhiri(); g.click(); return true; }, 'Belum bisa dimulai, pilih pelajaran dulu');
  }
  function panelPilih(d) {
    var anki = !d.getElementById('g-anki').hidden, akar = anki ? '#als' : '#ls';
    tunggu(function () {
      if (!d.querySelector(akar + ' input[type=checkbox]')) return false;
      var a = d.querySelector(akar);
      akhiri();
      if (a.hidden) d.getElementById(anki ? 'adb' : 'ddb').click();
      panel = { akar: a, saring: 'label', i: 0 };
      return sorot(0);
    }, anki ? 'Belum ada deck' : 'Daftar pelajaran belum termuat');
  }
  function flashcard() {
    return keMode('srs', function (d) {
      tunggu(function () {
        var semua = d.querySelectorAll('#als input[type=checkbox]');
        if (!semua.length) return false;
        // deck yang sudah dicentang dipakai; kalau belum ada, semua deck
        if (!d.querySelector('#als input:checked')) [].forEach.call(semua, function (c) { c.click(); });
        mulai(d);
        return true;
      }, 'Belum ada deck. Impor dulu.');
    });
  }
  function soal() {
    return keMode('soal', function (d) {
      tunggu(function () { var g = d.getElementById('go'); if (g.disabled) return false; g.click(); return true; }, 'Belum ada latihan soal');
    });
  }
  function main(v) {
    return function () { return keMode(v, function (d) { sesudahMode(d, v); }); };
  }
  function sesudahMode(d, v) {
    if (v === 'srs') return flashcard();
    if (v === 'soal') return soal();
    if (v !== 'match' && v !== 'tr') return;
    if (d.getElementById('go').disabled) panelPilih(d); else mulai(d);
  }
  function pilihMode() {
    return keMode(null, function (d) {
      panel = { akar: d.getElementById('c-mode'), i: 0, sesudah: function (x) { setTimeout(function () { sesudahMode(d, x.dataset.v); }, 100); } };
      sorot(0);
    });
  }
  function pelajaran() {
    return keMode(null, function (d) {
      var v = d.querySelector('#c-mode [aria-pressed=true]');
      if (!v || ['match', 'tr', 'srs'].indexOf(v.dataset.v) < 0) d.querySelector('#c-mode [data-v="match"]').click();
      panelPilih(d);
    });
  }
  // up / down di layar latihan: sorot pilihan jawaban
  function geserK(arah) {
    var lama = geser(arah);
    return function () {
      var d = K();
      if (!diKuis(d)) return lama();
      var a = d.getElementById('body');
      if (!panel || panel.akar !== a) { akhiri(); panel = { akar: a, saring: '.qzo,.mmc', i: 0 }; return sorot(arah > 0 ? 0 : -1); }
      return sorot(panel.el && panel.el.isConnected ? panel.i + arah : 0);
    };
  }
  function enterK() {
    var d = K();
    if (!d) return pilih(false)();
    if (diKuis(d)) {
      var ok = d.getElementById('ok');
      if (tampak(ok)) { akhiri(); ok.click(); return true; }   // tampilkan jawaban / lanjut
      var x = panel && panel.el;
      if (!x || !x.isConnected || x.disabled) return false;
      x.click();
      return true;
    }
    if (panel) return pilih(false)();
    var g = d.getElementById('go');
    if (g.disabled) return false;
    g.click();
    return true;
  }
  function nilai(r, kata) {
    var lain = tombol(kata);
    return function () {
      var d = K(), b = d && d.querySelector('#rate [data-r="' + r + '"]');
      if (b && tampak(b)) { b.click(); return true; }
      return lain();
    };
  }
  function jawab() {
    var d = K(), ok = d && d.getElementById('ok');
    if (ok && tampak(ok)) { ok.click(); return true; }
    return tombol(['tampilkan jawaban', 'sembunyikan jawaban'])();
  }

  // ===== Pomodoro: "pomodoro" langsung menyalakan timer di halaman mana pun =====
  function pomo(aksi) {
    return function () {
      var coba = 0;
      function jalan() {
        var P = window.LFPomo || dokumen().defaultView.LFPomo;
        if (!P) return false;
        var aktif = P.state().running;
        if (aksi === 'start') { if (!aktif) P.start(); pesan('🍅 Pomodoro jalan'); }
        else if (aksi === 'pause') { if (aktif) P.pause(); pesan('🍅 Pomodoro dijeda'); }
        else { P.reset(); pesan('🍅 Pomodoro dihentikan'); }
        return true;
      }
      if (jalan()) return true;
      menu('pomodoro')();   // halaman ini belum memuat timer: buka halamannya dulu
      (function ulang() { if (!jalan()) { if (++coba < 25) setTimeout(ulang, 300); else pesan('Timer Pomodoro tidak termuat'); } })();
      return true;
    };
  }

  // ===== Pilih tema dengan suara: up / down lalu enter =====
  // di Beranda lalu jalankan fn; dari halaman lain, buka Beranda dulu
  function diBeranda(sel, fn) {
    var coba = 0;
    if (!dokumen().querySelector(sel)) menu('./')();
    (function ulang() {
      var d = dokumen();
      if (d.querySelector(sel)) fn(d);
      else if (++coba < 25) setTimeout(ulang, 300);
      else pesan('Pilihan tema tidak ditemukan');
    })();
    return true;
  }
  function temaLayout() {
    return diBeranda('#layoutPick', function () { buka('#layoutBtn', '#layoutPick', '#layoutPick [aria-pressed=true]'); });
  }
  // panel warna dibuat oleh theme.js: pilihannya = tombol yang baru muncul setelah tombol palet diketuk
  function temaWarna() {
    return diBeranda('[data-skin-open]', function (d) {
      var semua = function () { return [].filter.call(d.querySelectorAll('button,input[type=radio],[role=button],[role=radio],[role=option]'), tampak); };
      var lama = semua();
      akhiri();
      d.querySelector('[data-skin-open]').click();
      setTimeout(function () {
        var baru = semua().filter(function (x) { return lama.indexOf(x) < 0; });
        if (!baru.length) return pesan('Pilihan warna tidak terbaca');
        var akar = baru[0].parentElement;
        while (akar && !baru.every(function (x) { return akar.contains(x); })) akar = akar.parentElement;
        panel = { akar: akar, i: 0 };
        sorot(Math.max(0, isi().indexOf(baru[0])));
      }, 400);
    });
  }

  var PERINTAH = {
    layout: temaLayout,
    pomodoro: pomo('start'),
    timer: pomo('start'),
    'pause pomodoro': pomo('pause'),
    'pause timer': pomo('pause'),
    'stop pomodoro': pomo('reset'),
    'stop timer': pomo('reset'),
    find: find,
    'clear search': function () { isiCari(''); return true; },
    'normal size': huruf(0, '#fsVal'),
    settings: pengaturan,
    setting: pengaturan,
    audio: mode('audio'),
    video: mode('video'),
    read: function () { return modeCari('mRead') || tag('read')(); },
    network: jaring,
    web: jaring,
    music: tag('music'),
    podcast: tag('podcast'),
    dark: tema('dark'),
    light: tema('light'),
    color: temaWarna,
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
    answer: jawab,
    'show answer': jawab,
    flashcard: flashcard,
    'flash card': flashcard,
    quiz: soal,
    exercise: soal,
    match: main('match'),
    translate: main('tr'),
    lesson: pelajaran,
    lessons: pelajaran,
    deck: pelajaran,
    okay: tombol(['ok', 'lanjut']),
    next: baca('#bN', atau('.app.dictation #dGo', tombol(['berikutnya', 'lanjut', 'next']))),
    previous: baca('#bP', tombol(['sebelumnya', 'previous'])),
    after: baca('#bN'),
    before: baca('#bP'),
    forward: baca('#bN'),
    backward: baca('#bP'),
    'next part': baca('#bNN'),
    'part next': baca('#bNN'),
    'part after': baca('#bNN'),
    'after part': baca('#bNN'),
    'previous part': baca('#bPP'),
    'part previous': baca('#bPP'),
    'part before': baca('#bPP'),
    'before part': baca('#bPP'),
    again: atau('.app.dictation #dAgain', nilai(1, 'again')),
    hard: nilai(2, 'hard'),
    good: nilai(3, 'good'),
    easy: nilai(4, 'easy'),
    notes: tombol('notion'),
    'scroll down': function () { dokumen().defaultView.scrollBy({ top: 400, behavior: 'smooth' }); return true; },
    'scroll up': function () { dokumen().defaultView.scrollBy({ top: -400, behavior: 'smooth' }); return true; },
    minimize: function () { return klik('#lfm:not(.mini) .m') || klik('#lfm-go') || klik('[aria-label="Kecilkan tampilan"]:not([hidden])'); },
    maximize: function () { return klik('#lfm.mini .t'); },
    close: function () { var d = K(); if (diKuis(d)) { akhiri(); d.getElementById('x').click(); return true; } return tutup(); },
    practice: function () { return K() && !A() && !R() && !P() ? pilihMode() : latihan(); },
    shadowing: bayang,
    play: jalankan(true),
    pause: jalankan(false),
    stop: jalankan(false),
    down: geserK(1),
    up: geserK(-1),
    sub: pilih(true),
    enter: enterK,
    text: function () { return buka('#bView', '#vpop'); },
    theme: function () { return dokumen().querySelector('#layoutPick') ? temaLayout() : gantiTema(); },
    score: diPlayer('#bShScore'),
    scoring: diPlayer('#bShScore'),
    'shadowing score': diPlayer('#bShScore'),
    repeated: diPlayer('#bShRepeat'),
    'shadowing repeat': diPlayer('#bShRepeat'),
    dictation: diPlayer('#bDict'),
    check: atau('.app.dictation #dGo'),
    hint: atau('.app.dictation #dHint'),
    blur: blur,
    'blur text': blur,
    pin: diPlayer('#bPin'),
    pins: diPlayer('#bOnlyPins'),
    repeat: function () { var b = $p('#bLoop'); if (b && b.getAttribute('aria-pressed') === 'true') { b.click(); return true; } return buka('#bLoop', '#lpop'); },
    'repeat one': ulang(1),
    'repeat two': ulang(2),
    'repeat three': ulang(3),
    'repeat forever': ulang(0),
    'repeat off': ulangOff,
    speed: function () {
      if (A()) return pilihAngka('speed')();
      if (!R()) return buka('#bSpeed', '#pop');
      if (!tabReading('set')) return false;
      sorot(isi().indexOf($p('#rate')));
      return pilih()();
    }
  };

  [['point five', 0.5], ['zero point five', 0.5], ['point seven five', 0.75], ['zero point seven five', 0.75], ['one', 1], ['normal', 1],
    ['one point two five', 1.25], ['one point five', 1.5]].forEach(function (s) {
    PERINTAH['speed ' + s[0]] = kecepatan(s[1]);
  });
  [['point seven', 0.7], ['point eight five', 0.85], ['one point one five', 1.15], ['one point three', 1.3]].forEach(function (s) {
    PERINTAH['speed ' + s[0]] = kecepatan(s[1]);
  });
  function kecepatan(v) {
    return function () {
      akhiri();
      if (A()) return aturAudio('speed', v);
      return R() ? geserPilihan('#rate', { nilai: v }) : tekanP('#pop [data-r="' + v + '"]');
    };
  }

  ANGKA.forEach(function (kata, i) { PERINTAH['part ' + kata] = bagian(i + 1); });

  // player audio
  PERINTAH['plus ten'] = tekanA('fwd');
  PERINTAH['minus ten'] = tekanA('back');
  PERINTAH.sentence = PERINTAH['next sentence'] = baca('#bN');
  PERINTAH['previous sentence'] = baca('#bP');
  PERINTAH.font = PERINTAH['font size'] = pilihAngka('fs');
  // angka: "font twenty four", "speed one point two five", atau angkanya saja di dalam panel
  var satuan = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  function ucapDesimal(v) { // 1.25 -> ["one point two five", "one point twenty five"]
    var p = v.toFixed(2).replace(/0+$/, '').replace(/\.$/, '').split('.');
    if (!p[1]) return [satuan[+p[0]]];
    var digit = p[1].split('').map(function (c) { return satuan[+c]; }).join(' ');
    var depan = +p[0] ? [satuan[+p[0]] + ' '] : ['', 'zero '];
    var hasil = [];
    depan.forEach(function (d) {
      hasil.push(d + 'point ' + digit);
      if (p[1].length === 2 && +p[1] >= 20) hasil.push(d + 'point ' + sebut(+p[1]));
    });
    return hasil;
  }
  for (var k = 10; k <= 40; k++) {
    var v = k / 20; // 0.5 sampai 2, selang 0.05
    ucapDesimal(v).forEach(function (kata) {
      PERINTAH['speed ' + kata] = kecepatan(v);
      if (v % 1) PERINTAH[kata] = angka(v);
    });
  }
  for (var n = 0; n <= 99; n++) {
    var kata = n ? sebut(n) : 'zero';
    PERINTAH[kata] = angka(n);
    if (n >= 14 && n <= 44) {
      PERINTAH['font ' + kata] = PERINTAH['font size ' + kata] = PERINTAH['size ' + kata] =
        (function (px) { return function () { akhiri(); return aturAudio('fs', px); }; })(n);
    }
  }

  ANGKA.forEach(function (kata, i) {
    PERINTAH['open ' + kata] = kartu(i + 1);
    PERINTAH['like ' + kata] = kartu(i + 1, true);
  });
    setInterval(function () { if (nyala) nomori(); }, 700);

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
    if (!kata) return;
    // saat shadowing merekam suaramu, kalimat yang diucapkan jangan dianggap perintah
    var main = $p('#bPlay');
    if (main && main.getAttribute('aria-label') === 'Stop rekam' && kata !== 'stop') return;
    var lama = info.textContent;
    pesan('✓ ' + kata);
    diam = false;
    var ok = PERINTAH[kata]();
    if (diam) { pesan(lama, !!panel); return; }
    if (!ok) pesan(kata + ': tidak bisa dipakai di sini');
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
    akhiri();
    nomori();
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

  // diatur dari halaman Akun: sembunyikan / tampilkan tombol 🎤, dan nyalakan / matikan
  function ikonTampil() { try { return localStorage.getItem('lf:suara-ikon') === 'on'; } catch (e) { return false; } }
  function aturIkon(on) {
    // hanya tombolnya yang disembunyikan; suara dan pesan statusnya tetap jalan
    btn.style.display = on ? '' : 'none';
  }
  window.lfSuaraIkon = aturIkon;
  window.lfSuaraAlih = function () { btn.click(); };
  addEventListener('storage', function (e) { if (e.key === 'lf:suara-ikon') aturIkon(ikonTampil()); });
  aturIkon(ikonTampil());

  // setelah halaman dimuat ulang, nyalakan lagi pada ketukan pertama (syarat browser)
  try {
    if (sessionStorage.getItem('lf:mic')) {
      pesan('Ketuk layar untuk menyalakan suara lagi', true);
      document.addEventListener('click', function (e) {
        info.textContent = '';
        if (e.target !== btn && e.target.id !== 'vAlih' && !nyala) btn.click();
      }, { once: true, capture: true });
    }
  } catch (e) {}
})();
