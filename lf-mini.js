/* Mini player LearningFun Zone: player dibuka di dalam index, tombol minimize = mengecil.
   Saat kecil: isi player tetap bisa diketuk/digulir, bisa digeser, diubah ukurannya, dan diperbesar penuh lagi. */
(function () {
  // ANAK = halaman yang dibuka tanpa muat ulang di dalam bingkai #lfp: tombol kecilkan tetap dipasang
  var ANAK = false;
  if (window.top !== window) {
    try { ANAK = !!window.frameElement && window.frameElement.id === 'lfp'; } catch (e) {}
    if (!ANAK) return;
  }
  // jendela kecil milik halaman induk (kalau ada, jangan buat jendela kedua)
  function indukSibuk() {
    try { return ANAK && !!window.parent.document.getElementById('lfm'); } catch (e) { return false; }
  }
  if (window.lfMiniAda) return;   // jangan jalan dua kali
  window.lfMiniAda = 1;
  var PLAYER = /^(\.\/)?(player-(video|audio|reading)|podcast)(\.html)?\?/;
  // halaman yang juga bisa dikecilkan (tambahkan nama halaman latihan di sini)
  var HALAMAN = /\/(playphrase|latihan-bunyi|sesi|salah)(\.html)?$/;
  function halaman(url) { return HALAMAN.test(new URL(url, location.href).pathname); }
  var KEY = 'lf:mini';
  var BAR = 34, EDGE = 14, BORDER = 1, BASE = 360;   // BASE = lebar "layar" player saat diperkecil
  var MIN_W = 180, MIN_H = 180, GAP = 6;
  var box, frame, page;
  var alamat = '', dasar = '';   // alamat player, dan alamat halaman di bawahnya
  var LAST = 'lf:mini:url';   // player yang sedang terbuka, untuk dipulihkan

  // w,h = ukuran; r,b = jarak dari tepi kanan dan bawah
  var pos = { w: 230, h: 360, r: 10, b: 10 };
  try {
    var s = JSON.parse(localStorage.getItem(KEY));
    if (s) for (var k in pos) if (isFinite(s[k])) pos[k] = +s[k];
  } catch (e) {}

  var css = document.createElement('style');
  css.textContent =
    '#lfm{position:fixed;inset:0;z-index:2147483000;background:#fff;overflow:hidden}' +
    '#lfm iframe{position:absolute;left:0;top:0;width:100%;height:100%;border:0;display:block}' +
    '#lfm>.bar{display:none}' +
    // tombol kecilkan: hanya garis tipis di tepi kanan, muncul penuh saat disorot
    // tombol kecilkan di tepi kanan: tab ungu dengan ikon, selalu terlihat
    '#lfm>.m{position:absolute;right:0;top:50%;translate:0 -50%;width:24px;height:60px;padding:0;border:0;border-radius:14px 0 0 14px;background:#6C3BF5;color:#fff;box-shadow:0 3px 10px #0004;cursor:pointer;display:grid;place-items:center}' +
    '#lfm.mini>.m{display:none}' +
    '#lfm.mini{box-sizing:border-box;inset:auto;border:1px solid #8884;border-radius:14px;box-shadow:0 8px 26px #0003;background:#F1EFFB}' +
    '#lfm.mini iframe{left:' + EDGE + 'px;top:' + BAR + 'px;border-radius:8px;transform-origin:0 0}' +
    '#lfm.mini>.bar{display:flex;align-items:center;justify-content:flex-end;position:absolute;left:0;right:0;top:0;height:' + BAR + 'px;padding:0 10px;background:#F1EFFB;color:#6B6890;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none}' +
    '#lfm>.bar::before{content:"";position:absolute;left:50%;top:11px;width:36px;height:4px;margin-left:-18px;border-radius:4px;background:#8886}' +
    '#lfm>.bar button{position:relative;z-index:3;width:28px;height:24px;padding:0;border:0;background:transparent;color:inherit;font:700 16px/1 sans-serif;cursor:pointer}' +
    // pegangan ubah ukuran di keempat sisi dan sudut (tidak terlihat)
    '#lfm>.h{display:none;position:absolute;z-index:2;touch-action:none}' +
    '#lfm.mini>.h{display:block}' +
    '#lfm>.h[data-d=n]{left:18px;right:18px;top:0;height:7px;cursor:ns-resize}' +
    '#lfm>.h[data-d=s]{left:18px;right:18px;bottom:0;height:14px;cursor:ns-resize}' +
    '#lfm>.h[data-d=w]{top:18px;bottom:18px;left:0;width:14px;cursor:ew-resize}' +
    '#lfm>.h[data-d=e]{top:18px;bottom:18px;right:0;width:14px;cursor:ew-resize}' +
    '#lfm>.h[data-d=nw]{left:0;top:0;width:18px;height:18px;cursor:nwse-resize}' +
    '#lfm>.h[data-d=se]{right:0;bottom:0;width:18px;height:18px;cursor:nwse-resize}' +
    '#lfm>.h[data-d=ne]{right:0;top:0;width:10px;height:18px;cursor:nesw-resize}' +
    '#lfm>.h[data-d=sw]{left:0;bottom:0;width:18px;height:18px;cursor:nesw-resize}' +
    // simbol tarik di sisi dan sudut
    '#lfm>.h[data-d=w]::after,#lfm>.h[data-d=e]::after{content:"";position:absolute;left:5px;top:50%;width:4px;height:36px;margin-top:-18px;border-radius:4px;background:#6B6890aa}' +
    '#lfm>.h[data-d=s]::after{content:"";position:absolute;top:5px;left:50%;width:36px;height:4px;margin-left:-18px;border-radius:4px;background:#6B6890aa}' +
    '#lfm>.h[data-d=sw]::after,#lfm>.h[data-d=se]::after{content:"";position:absolute;bottom:3px;width:8px;height:8px;border-bottom:3px solid #6B6890}' +
    '#lfm>.h[data-d=sw]::after{left:3px;border-left:3px solid #6B6890;border-radius:0 0 0 6px}' +
    '#lfm>.h[data-d=se]::after{right:3px;border-right:3px solid #6B6890;border-radius:0 0 6px 0}' +
    '#lfm.drag iframe{pointer-events:none}' +
    // halaman lain dibuka di bawah mini player supaya player tidak dimuat ulang
    '#lfp{position:fixed;left:0;top:0;width:100%;height:100%;border:0;background:#fff;z-index:2147482000}';
  css.textContent += 'body:has(#lfm) #lfm-go{display:none!important}';
  // bilah atas: tidak ikut gaya .bar / button milik halaman, dan kedua tombol sejajar
  css.textContent +=
    '#lfm.mini>.bar{box-sizing:border-box;margin:0;border:0;outline:0;box-shadow:none;border-radius:0;overflow:visible;height:' + BAR + 'px;gap:4px;padding:0 6px}' +
    '#lfm.mini>.bar::before{top:' + (BAR / 2 - 2) + 'px}' +
    '#lfm.mini>.bar>button{display:grid;place-items:center;flex:none;width:34px;min-width:0;height:30px;min-height:0;margin:0;padding:0;border:0;border-radius:8px;box-shadow:none;background:transparent;color:inherit}' +
    '#lfm>.bar>button svg{display:block;width:18px;height:18px;pointer-events:none}';
  document.head.appendChild(css);

  var IKON = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var BESAR = IKON('M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7'), TUTUP = IKON('M6 6l12 12M18 6L6 18');

  // Latihan soal, flashcard (#quiz) dan catatan (#notes) di Kosa Kata dikecilkan
  // tanpa dimuat ulang: elemennya dipindah ke jendela kecil, lalu dikembalikan.
  var view = null;
  css.textContent +=
    '#lfm .isi{position:absolute;overflow:auto;background:var(--bg,#fff)}' +
    '#lfm.mini .isi{left:0;top:' + BAR + 'px;transform-origin:0 0}' +
    // isi penuh: pegangan sisi dibuat tipis dan tanpa garis supaya tidak menutupi tombol
    '#lfm.view>.h[data-d=w],#lfm.view>.h[data-d=e]{width:8px}' +
    '#lfm.view>.h[data-d=s]{height:8px}' +
    '#lfm.view>.h[data-d=w]::after,#lfm.view>.h[data-d=e]::after,#lfm.view>.h[data-d=s]::after{display:none}' +
    '#lfm.drag .isi{pointer-events:none}';

  function viewAktif() {
    var n = document.getElementById('notes'), q = document.getElementById('quiz');
    return n && !n.hidden ? n : q && !q.hidden ? q : null;
  }

  function kecilkanView() {
    var el = viewAktif();
    if (!el || box || indukSibuk()) return;
    var v = view = { el: el, induk: el.parentNode, sesudah: el.nextSibling, url: location.href, state: history.state };
    // saat catatan terbuka, bagian lain halaman dikunci (inert): buka dulu
    v.kunci = [].filter.call(document.body.children, function (x) { return x.inert; });
    v.kunci.forEach(function (x) { x.inert = false; });

    box = document.createElement('div');
    box.id = 'lfm';
    box.className = 'mini view';
    box.innerHTML = '<div class="isi"></div><div class="bar">' +
      '<button type="button" class="t" aria-label="Perbesar penuh" title="Perbesar penuh">' + BESAR + '</button>' +
      '<button type="button" class="x" aria-label="Tutup" title="Tutup">' + TUTUP + '</button></div>' +
      ['n', 's', 'w', 'e', 'nw', 'ne', 'sw', 'se'].map(function (d) { return '<div class="h" data-d="' + d + '"></div>'; }).join('');
    frame = box.querySelector('.isi');
    frame.style.setProperty('--lfb', '0px');
    frame.appendChild(el);
    document.body.appendChild(box);
    box.querySelector(':scope>.bar>.t').onclick = perbesarView;
    box.querySelector(':scope>.bar>.x').onclick = function () {
      putBack();
      var tombol = el.querySelector(el.id === 'notes' ? '#n-close' : '#x');
      if (tombol) tombol.click();
      // kalau tombol tutup bawaan tidak menutupnya, tutup paksa
      if (!el.hidden) { el.hidden = true; v.kunci.forEach(function (x) { x.inert = false; }); }
    };
    pegang();
    layout();
    openPage('./');

    // kalau latihan ditutup dari dalam jendela kecil, jendelanya ikut hilang
    v.pantau = new MutationObserver(function () { if (el.hidden) putBack(); });
    v.pantau.observe(el, { attributes: true, attributeFilter: ['hidden'] });
  }

  // kembalikan elemen ke tempat asalnya dan buang jendela kecil
  function putBack() {
    var v = view;
    if (!v) return;
    view = null;
    if (v.pantau) v.pantau.disconnect();
    v.induk.insertBefore(v.el, v.sesudah && v.sesudah.parentNode === v.induk ? v.sesudah : null);
    if (!v.el.hidden) v.kunci.forEach(function (x) { x.inert = true; });
    box.remove(); box = null;
  }

  function perbesarView() {
    var v = view;
    putBack();
    if (page) { page.remove(); page = null; }
    history.replaceState(v.state, '', v.url);
  }

  // tombol kecilkan hanya muncul saat latihan, flashcard, atau catatan terbuka
  function pasangTombolView() {
    var els = ['quiz', 'notes'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (!els.length) return;
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = '⌄';
    b.title = 'Kecilkan (Shift + M)'; b.setAttribute('aria-label', 'Kecilkan tampilan');
    b.style.cssText = 'position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:2147481000;width:24px;height:60px;padding:0;border:0;border-radius:14px 0 0 14px;background:#6C3BF5;color:#fff;font:700 18px/1 sans-serif;cursor:pointer';
    b.onclick = kecilkanView;
    // dipasang di luar body supaya tidak ikut terkunci saat catatan terbuka
    document.documentElement.appendChild(b);
    function atur() { b.hidden = !!box || indukSibuk() || !viewAktif(); }
    var mo = new MutationObserver(atur);
    els.forEach(function (el) { mo.observe(el, { attributes: true, attributeFilter: ['hidden'] }); });
    new MutationObserver(atur).observe(document.body, { childList: true });
    if (ANAK) {
      var luar = new MutationObserver(atur);
      luar.observe(window.parent.document.body, { childList: true });
      window.addEventListener('pagehide', function () { luar.disconnect(); });
    }
    atur();
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(v, hi)); }
  function remember(url) {
    try {
      if (url) sessionStorage.setItem(LAST, url); else sessionStorage.removeItem(LAST);
    } catch (e) {}
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(pos)); } catch (e) {} }

  // terapkan ukuran dan posisi player kecil, selalu di dalam layar
  function layout() {
    if (!box || !box.classList.contains('mini')) return;
    var vw = document.documentElement.clientWidth, vh = window.innerHeight;
    pos.w = clamp(pos.w, MIN_W, Math.max(MIN_W, vw - 2 * GAP));
    pos.h = clamp(pos.h, MIN_H, Math.max(MIN_H, vh - 2 * GAP));
    pos.r = clamp(pos.r, GAP, Math.max(GAP, vw - pos.w - GAP));
    // sisakan tempat untuk menu bawah (navbar.js mengisi --lfb; 0 di desktop)
    var bawah = GAP + (parseFloat(document.documentElement.style.getPropertyValue('--lfb')) || 0);
    pos.h = Math.min(pos.h, Math.max(MIN_H, vh - bawah - GAP));
    pos.b = clamp(pos.b, bawah, Math.max(bawah, vh - pos.h - GAP));
    box.style.width = pos.w + 'px';
    box.style.height = pos.h + 'px';
    box.style.right = pos.r + 'px';
    box.style.bottom = 'calc(' + pos.b + 'px + env(safe-area-inset-bottom,0px))';
    var tepi = view ? 0 : EDGE;   // latihan / flashcard / catatan memenuhi jendela
    var w = pos.w - 2 * (BORDER + tepi), h = pos.h - 2 * BORDER - BAR - tepi;
    var scale = Math.min(1, w / BASE);
    frame.style.width = (w / scale) + 'px';
    frame.style.height = (h / scale) + 'px';
    frame.style.transform = 'scale(' + scale + ')';
  }

  // geser (bilah atas) atau ubah ukuran (sisi dan sudut), untuk sentuh dan mouse
  function draggable(el, move) {
    el.addEventListener('pointerdown', function (e) {
      if (e.button || (e.target !== el && e.target.tagName === 'BUTTON')) return;
      e.preventDefault(); e.stopPropagation();
      var x = e.clientX, y = e.clientY, start = { w: pos.w, h: pos.h, r: pos.r, b: pos.b };
      el.setPointerCapture(e.pointerId);
      box.classList.add('drag');
      function onMove(ev) { move(start, ev.clientX - x, ev.clientY - y); layout(); }
      function onUp() {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerup', onUp);
        el.removeEventListener('pointercancel', onUp);
        if (box) box.classList.remove('drag');
        save();
      }
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onUp);
    });
  }

  // tarik sisi d (n, s, w, e); sisi seberangnya tetap di tempat
  function resize(d, a, dx, dy) {
    var vw = document.documentElement.clientWidth, vh = window.innerHeight;
    if (d.indexOf('w') > -1) pos.w = clamp(a.w - dx, MIN_W, vw - a.r - GAP);
    if (d.indexOf('e') > -1) { pos.w = clamp(a.w + dx, MIN_W, a.w + a.r - GAP); pos.r = a.r - (pos.w - a.w); }
    if (d.indexOf('n') > -1) pos.h = clamp(a.h - dy, MIN_H, vh - a.b - GAP);
    if (d.indexOf('s') > -1) { pos.h = clamp(a.h + dy, MIN_H, a.h + a.b - GAP); pos.b = a.b - (pos.h - a.h); }
  }

  function full() {
    box.classList.remove('mini', 'drag');
    box.removeAttribute('style');
    frame.removeAttribute('style');
    document.documentElement.style.overflow = 'hidden';
    var st = history.state || {};
    // address bar ikut alamat player, supaya bisa disalin, dibagikan, dan dimuat ulang
    if (!st.lfMini) { dasar = location.href; history.pushState({ lfMini: 1, lfPage: st.lfPage }, '', alamat); }
    else {
      if (!PLAYER.test(location.href.split('/').pop())) dasar = location.href;
      history.replaceState(st, '', alamat);
    }
  }
  function mini() {
    box.classList.add('mini');
    document.documentElement.style.overflow = '';
    // diperkecil: alamat kembali ke halaman di bawahnya
    if (dasar && history.state && history.state.lfMini) history.replaceState(history.state, '', dasar);
    layout();
  }
  function close() {
    box.remove(); box = null;
    remember(null);
    document.documentElement.style.overflow = '';
  }
  function back() {
    var pushed = history.state && history.state.lfMini;
    close();
    if (pushed) history.back();
  }

  // Shift + M: kecilkan, tekan lagi untuk memperbesar
  function onKey(e) {
    if (indukSibuk()) return;   // ditangani halaman induk
    if ((!box && !viewAktif() && !halaman(location.href)) || e.repeat || !e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || String(e.key).toLowerCase() !== 'm') return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;   // sedang mengetik
    e.preventDefault(); e.stopPropagation();
    if (view) perbesarView();
    else if (!box && viewAktif()) kecilkanView();
    else if (!box) kecilkanHalaman();
    else if (box.classList.contains('mini')) full(); else mini();
  }
  // pindah ke Beranda; halaman ini muncul lagi sebagai jendela kecil
  function kecilkanHalaman() {
    remember(location.href);
    location.href = './';
  }
  window.addEventListener('keydown', onKey, true);

  function pegang() {
    // geser lewat bilah atas
    draggable(box.querySelector(':scope>.bar'), function (a, dx, dy) { pos.r = a.r - dx; pos.b = a.b - dy; });
    // ubah ukuran lewat sisi dan sudut
    [].forEach.call(box.querySelectorAll(':scope>.h'), function (el) {
      var d = el.getAttribute('data-d');
      draggable(el, function (a, dx, dy) { resize(d, a, dx, dy); });
    });
  }

  window.lfOpen = function (url, kecil) {
    if (!PLAYER.test(url) && !halaman(url)) { location.href = url; return; }
    putBack();
    if (box) box.remove();
    box = document.createElement('div');
    box.id = 'lfm';
    box.innerHTML = '<iframe allow="autoplay; fullscreen; microphone; picture-in-picture; clipboard-write; screen-wake-lock" allowfullscreen></iframe>' +
      '<button type="button" class="m" aria-label="Kecilkan" title="Kecilkan"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>' +
      '<div class="bar">' +
      '<button type="button" class="t" aria-label="Perbesar penuh" title="Perbesar penuh">' + BESAR + '</button>' +
      '<button type="button" class="x" aria-label="Tutup" title="Tutup">' + TUTUP + '</button>' +
      '</div>' +
      ['n', 's', 'w', 'e', 'nw', 'ne', 'sw', 'se'].map(function (d) { return '<div class="h" data-d="' + d + '"></div>'; }).join('');
    frame = box.querySelector('iframe');
    box.querySelector(':scope>.m').onclick = mini;
    box.querySelector(':scope>.bar>.t').onclick = full;
    box.querySelector(':scope>.bar>.x').onclick = close;

    pegang();

    alamat = new URL(url, location.href).href;
    frame.onload = function () {
      // ikuti alamat di dalam bingkai (mis. ?film=ID setelah film disimpan)
      try {
        alamat = frame.contentWindow.location.href;
        if (!box.classList.contains('mini')) history.replaceState(history.state, '', alamat);
      } catch (err) {}
      try { frame.contentWindow.addEventListener('keydown', onKey, true); } catch (err) {}
      // di dalam jendela kecil, menu bawah halaman disembunyikan
      try {
        var gaya = frame.contentDocument.createElement('style');
        gaya.textContent = '#lfnav{display:none!important}body{padding-bottom:0!important}';
        frame.contentDocument.head.appendChild(gaya);
        // jarak kiri disamakan dengan kanan: ruang menu samping hilang, teks tidak mepet
        var badan = frame.contentDocument.body;
        badan.style.setProperty('padding-left', frame.contentWindow.getComputedStyle(badan).paddingRight, 'important');
      } catch (err) {}
      // tombol kembali di dalam player menutup player
      try {
        frame.contentDocument.addEventListener('click', function (e) {
          var a = e.target.closest && e.target.closest('a[href]');
          if (!a) return;
          var h = a.getAttribute('href');
          if (h === './' || /^(\.\/)?index(\.html)?$/.test(h) || a.id === 'back' || a.id === 'hback') {
            e.preventDefault(); e.stopImmediatePropagation(); back();
          }
        }, true);
      } catch (err) {}
    };
    frame.src = url;
    document.body.appendChild(box);
    remember(url);
    if (kecil) mini(); else full();
  };

  // buka halaman biasa di bawah mini player
  function openPage(url) {
    history.pushState({ lfPage: 1 }, '', url);
    if (page) page.remove();
    page = document.createElement('iframe');
    page.id = 'lfp';
    page.allow = 'autoplay; fullscreen; microphone; clipboard-write';
    page.onload = function () {
      try {
        var w = page.contentWindow, d = page.contentDocument;
        w.lfOpen = window.lfOpen;
        w.addEventListener('keydown', onKey, true);
        d.addEventListener('click', function (e) { onClick(e, true); });
        document.title = d.title;
        history.replaceState(history.state, '', w.location.href);
      } catch (e) {}
    };
    page.src = url;
    document.body.appendChild(page);
  }

  // dipakai perintah suara
  if (!ANAK) window.lfPindah = function (url) {
    if (box && !box.classList.contains('mini')) mini();
    openPage(new URL(url, location.href).href);
  };

  function onClick(e, dalamHalaman) {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href');
    if (PLAYER.test(h)) { e.preventDefault(); window.lfOpen(h); return; }
    // di dalam iframe halaman, link biasa berjalan normal
    // saat suara aktif, pindah halaman tanpa memuat ulang supaya mikrofon tetap menyala
    if (ANAK || dalamHalaman || (box ? !box.classList.contains('mini') : !window.lfSuaraNyala)) return;
    if (h.charAt(0) === '#' || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
    if (a.origin !== location.origin) return;
    e.preventDefault();
    openPage(a.href);
  }
  document.addEventListener('click', function (e) { onClick(e, false); });
  window.addEventListener('popstate', function (e) {
    // kembali ke halaman awal: tutup halaman yang menumpuk
    if (page && !(e.state && e.state.lfPage)) { page.remove(); page = null; }
    if (!box) return;
    // Back menutup player yang sedang penuh; player kecil tetap jalan
    if (!box.classList.contains('mini') && !(e.state && e.state.lfMini)) close();
  });
  window.addEventListener('resize', layout);

  // kalau halaman benar-benar berpindah atau dimuat ulang, munculkan lagi dalam ukuran kecil
  function restore() {
    var url;
    try { url = sessionStorage.getItem(LAST); } catch (e) {}
    if (url && (PLAYER.test(url) || halaman(url)) && !box) window.lfOpen(url, true);
    // tombol kecilkan di halaman latihan, hanya bila belum ada jendela kecil
    if (!box && halaman(location.href)) {
      var b = document.createElement('button');
      b.type = 'button'; b.id = 'lfm-go'; b.textContent = '⌄';
      b.title = 'Kecilkan (Shift + M)'; b.setAttribute('aria-label', 'Kecilkan halaman');
      b.style.cssText = 'position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:2147481000;width:24px;height:60px;padding:0;border:0;border-radius:14px 0 0 14px;background:#6C3BF5;color:#fff;font:700 18px/1 sans-serif;cursor:pointer';
      b.onclick = kecilkanHalaman;
      document.body.appendChild(b);
    }
  }
  function mulai() { if (!ANAK) restore(); pasangTombolView(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai);
  else mulai();
})();
