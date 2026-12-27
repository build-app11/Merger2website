/* Learning Fun — tema warna.
   Pilihan disimpan di localStorage 'lf:skin'; mode terang/gelap tetap memakai 'lf:theme'.
   Menambah tema: salin satu baris di SKINS, ganti nama dan warnanya.
   Halaman yang memakai --fg untuk teks (dan --ink untuk garis tepi) diberi data-lf="fg" pada <html>. */
(function () {
  /* sw: warna contoh di pemilih
     warna: [kuning, koral, biru, mint, ungu]  — latar kartu/tombol, jadi harus cukup terang untuk teks gelap
     terang: [bg, teks, teks redup, garis tipis, latar lembut, teks tautan]
     gelap:  [bg, permukaan, teks, teks redup, garis tipis, garis tepi, bayangan, latar lembut, teks tautan, sorotan] */
  var SKINS = [
    { id: 'asli', nama: 'Asli', sw: ['#EEF2FF', '#FFD23F', '#4C84FF'] },
    { id: 'laut', nama: 'Laut', sw: ['#E5F6F8', '#52D6E8', '#4B93F5'],
      warna: ['#52D6E8', '#FF8A72', '#6AA6FF', '#4FDDB5', '#9C9CF5'],
      terang: ['#E5F6F8', '#08293A', '#3E5F6E', '#C2E2E8', '#C9F1F6', '#0A6280'],
      gelap: ['#071C26', '#0E2C39', '#E8FAFD', '#9CC3CE', '#1B4252', '#5C97A8', '#01090D', '#12414E', '#7FE0F0', '#155E6E'] },
    { id: 'hutan', nama: 'Hutan', sw: ['#EEF5E6', '#B7DC55', '#3FA66B'],
      warna: ['#B7DC55', '#F58F6C', '#6FB6D9', '#5FD39A', '#C0A5E8'],
      terang: ['#EEF5E6', '#17281A', '#4A5F4C', '#D3E2C6', '#E1F0BC', '#2B6A3C'],
      gelap: ['#0F1B12', '#19291D', '#EFF8EA', '#AAC2A9', '#2A402F', '#6F9874', '#040A05', '#35441A', '#A8DC8C', '#4D611B'] },
    { id: 'senja', nama: 'Senja', sw: ['#FFF0E6', '#FFAE45', '#F0607A'],
      warna: ['#FFAE45', '#FF7A7F', '#8AA4FF', '#63D6B0', '#D79AF0'],
      terang: ['#FFF0E6', '#33161F', '#704B55', '#F2D6C8', '#FFE0C2', '#A33A2A'],
      gelap: ['#211019', '#331A27', '#FFF1EA', '#D4AEB4', '#4C2939', '#B06C80', '#0C0409', '#4F2E17', '#FFB38A', '#74401A'] },
    { id: 'sakura', nama: 'Sakura', sw: ['#FFF0F5', '#FF9FC6', '#B58CF0'],
      warna: ['#FF9FC6', '#FF8C8C', '#8FB4FF', '#79DCC0', '#C8A2F5'],
      terang: ['#FFF0F5', '#38142B', '#744A63', '#F4D3E1', '#FFDCEA', '#A3246A'],
      gelap: ['#22101D', '#35192D', '#FFEFF7', '#D6ACC4', '#4E2842', '#B0699A', '#0D040B', '#4F1F3B', '#FF9FCB', '#74284F'] },
    { id: 'lavender', nama: 'Lavender', sw: ['#F3EEFF', '#C6A8FF', '#7C6CF0'],
      warna: ['#C6A8FF', '#FF8FA3', '#86A8FF', '#6BDCC4', '#F0A6E6'],
      terang: ['#F3EEFF', '#23143F', '#574A75', '#DFD3F7', '#E7DAFF', '#5B34B8'],
      gelap: ['#170F29', '#251A40', '#F4EFFF', '#B9ACD8', '#382A5C', '#8F76C8', '#07040F', '#3A2766', '#C4A8FF', '#503594'] },
    { id: 'kopi', nama: 'Kopi', sw: ['#F6EFE4', '#E8B866', '#A9744F'],
      warna: ['#E8B866', '#EE8B6B', '#8FB3C9', '#A8CC8C', '#C9A7C7'],
      terang: ['#F6EFE4', '#2E1F13', '#6A5442', '#E6D8C3', '#F3E0BB', '#85491F'],
      gelap: ['#1C140E', '#2C2118', '#F8EFE2', '#C7B29C', '#433327', '#9C7C60', '#0A0604', '#4A3718', '#F0BE85', '#6B4C17'] }
  ];

  function vars(o) { return Object.keys(o).map(function (k) { return '--' + k + ':' + o[k]; }).join(';'); }

  function css(s) {
    var w = s.warna, t = s.terang, g = s.gelap, base = 'html:root[data-skin="' + s.id + '"]';
    var accents = { yellow: w[0], coral: w[1], blue: w[2], mint: w[3], purple: w[4], accent: w[0] };
    function light(fg) {
      var v = { bg: t[0], muted: t[2], shadow: t[1], on: t[1], 'accent-soft': t[4], tint: t[4], 'on-bg': t[4], hl: t[4], ipa: t[5], 'accent-text': t[5] };
      if (fg) { v.fg = t[1]; v.head = t[1]; v.ink = t[1]; v.line = t[3]; }
      else { v.ink = t[1]; v.line = t[1]; v.rule = t[3]; v['accent-ink'] = t[1]; }
      return vars(accents) + ';' + vars(v);
    }
    function dark(fg) {
      var v = { bg: g[0], muted: g[3], shadow: g[6], on: t[1], 'accent-soft': g[7], tint: g[7], 'on-bg': g[7], hl: g[9], ipa: g[8], 'accent-text': g[8], paper: g[4], soft: g[4] };
      if (fg) { v.fg = g[2]; v.head = g[2]; v.field = g[1]; v.bar = g[1]; v.surface = g[1]; v.line = g[4]; v.ink = g[5]; }
      else { v.ink = g[2]; v.surface = g[1]; v.field = g[1]; v.bar = g[1]; v.rule = g[4]; v.line = g[5]; v['accent-ink'] = t[1]; }
      return vars(accents) + ';' + vars(v);
    }
    return [['', false], ['[data-lf="fg"]', true]].map(function (f) {
      var sel = base + f[0];
      return sel + '{' + light(f[1]) + '}' +
        '@media (prefers-color-scheme:dark){' + sel + ':not([data-theme="light"]){' + dark(f[1]) + '}}' +
        sel + '[data-theme="dark"]{' + dark(f[1]) + '}';
    }).join('');
  }

  var root = document.documentElement, KEY = 'lf:skin';
  var style = document.createElement('style');
  style.textContent = SKINS.slice(1).map(css).join('') +
    /* menu bawah di HP: halaman aktif ikut warna tema */
    '@media(max-width:899px){html:root[data-skin] #lfnav a[aria-current=page]{color:var(--ipa)}}' +
    '.lf-skins{border:3px solid #14162B;border-radius:18px;padding:16px;width:min(22rem,calc(100vw - 32px));background:var(--surface,var(--field,#fff));color:var(--fg,var(--ink,#14162B));font:600 1rem var(--font,var(--font-ui,system-ui))}' +
    '.lf-skins::backdrop{background:rgba(4,5,14,.55)}' +
    '.lf-skins h2{margin:0 0 12px;font-size:1.25rem}' +
    '.lf-skins .g{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
    '.lf-skins button{display:flex;align-items:center;gap:8px;min-height:44px;padding:8px 10px;border:2px solid var(--muted,#4F5575);border-radius:12px;background:none;color:inherit;font:inherit;cursor:pointer}' +
    '.lf-skins button[aria-pressed="true"]{border-color:currentColor;box-shadow:inset 0 0 0 2px currentColor}' +
    '.lf-skins i{display:inline-flex;border:2px solid #14162B;border-radius:99px;overflow:hidden;flex:none}' +
    '.lf-skins i b{width:10px;height:20px}' +
    '.lf-skins .x{margin-top:12px;width:100%;justify-content:center}';
  (document.head || root).appendChild(style);

  function find(id) { return SKINS.filter(function (s) { return s.id === id; })[0] || SKINS[0]; }
  function saved() { try { return find(JSON.parse(localStorage.getItem(KEY))).id; } catch (e) { return 'asli'; } }

  /* warna bilah browser mengikuti latar tema */
  function bar(id) {
    var s = find(id);
    [].forEach.call(document.querySelectorAll('meta[name="theme-color"]'), function (m) {
      var dark = root.dataset.theme ? root.dataset.theme === 'dark' : /dark/.test(m.media);
      m.content = s.id === 'asli' ? (dark ? '#101226' : '#EEF2FF') : (dark ? s.gelap[0] : s.terang[0]);
    });
  }

  function apply(id) {
    id = find(id).id;
    if (id === 'asli') root.removeAttribute('data-skin'); else root.setAttribute('data-skin', id);
    bar(id);
  }

  function set(id) {
    try { localStorage.setItem(KEY, JSON.stringify(find(id).id)); } catch (e) {}
    apply(id);
  }

  var dlg;
  function open() {
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.className = 'lf-skins';
      dlg.setAttribute('aria-label', 'Tema warna');
      dlg.innerHTML = '<h2>Tema warna</h2><div class="g">' + SKINS.map(function (s) {
        return '<button type="button" data-id="' + s.id + '"><i aria-hidden="true">' +
          s.sw.map(function (c) { return '<b style="background:' + c + '"></b>'; }).join('') +
          '</i>' + s.nama + '</button>';
      }).join('') + '</div><button type="button" class="x">Tutup</button>';
      dlg.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (b && b.dataset.id) { set(b.dataset.id); mark(); }
        else if (b || e.target === dlg) dlg.close();
      });
      document.body.appendChild(dlg);
    }
    mark();
    dlg.showModal();
  }
  function mark() {
    var cur = saved();
    [].forEach.call(dlg.querySelectorAll('[data-id]'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.id === cur)); });
  }

  apply(saved());
  document.addEventListener('DOMContentLoaded', function () {
    bar(saved());
    /* tombol pemilih: elemen mana pun yang punya atribut data-skin-open */
    [].forEach.call(document.querySelectorAll('[data-skin-open]'), function (b) { b.addEventListener('click', open); });
  });
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(saved()); });
  new MutationObserver(function () { bar(saved()); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  window.lfSkin = { list: SKINS, get: saved, set: set, open: open };
})();

/* URL bersih: bilah alamat menampilkan /path, bukan /path.html (hanya tampilan; hosting tetap melayani keduanya).
   Tidak dijalankan untuk file:// supaya halaman yang dibuka langsung dari penyimpanan tetap jalan. */
(function () {
  try {
    if (!/^https?:$/.test(location.protocol)) return;
    var p = location.pathname, n = p.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
    if (n !== p) history.replaceState(history.state, '', n + location.search + location.hash);
  } catch (e) {}
})();

/* Pintasan keyboard semua halaman: satu tombol, langsung aktif. Tekan ? untuk daftarnya.
   Mati saat sedang mengetik atau ada jendela terbuka. Spasi (putar/jeda) diatur pemutar sendiri. */
(function () {
  'use strict';
  var root = document.documentElement, help, last = null;
  var isHome = !!document.querySelector && /(\/|\/index(\.html)?)$/.test(location.pathname);
  function all(s) { return [].slice.call(document.querySelectorAll(s)); }
  function shown(s) { return all(s).filter(function (e) { return !e.disabled && e.getClientRects().length; })[0]; }
  function any(s) { return shown(s) || all(s).filter(function (e) { return !e.disabled; })[0]; }
  function go(u) { return function () { location.href = u; }; }
  function note(t) {
    var n = document.createElement('div'); n.setAttribute('role', 'status'); n.textContent = t;
    n.style.cssText = 'position:fixed;z-index:2147483647;left:50%;bottom:90px;transform:translateX(-50%);max-width:90vw;padding:10px 16px;border-radius:12px;background:#14162B;color:#fff;font:14px system-ui,sans-serif';
    document.body.appendChild(n); setTimeout(function () { n.remove(); }, 2500);
  }
  /* tombol aksi pada kartu yang sedang disorot; kalau tidak ada, kartu teratas yang terlihat */
  addEventListener('pointerover', function (e) { last = e.target; }, true);
  function qa(name) {
    var sel = '[data-qa="' + name + '"]';
    for (var el = document.activeElement !== document.body ? document.activeElement : last; el && el !== document.body; el = el.parentElement) {
      var f = el.querySelectorAll(sel); if (f.length === 1) return f[0]; if (f.length > 1) break;
    }
    return all(sel).filter(function (b) { var r = b.getBoundingClientRect(); return r.height && r.top >= 0 && r.bottom <= innerHeight; })[0];
  }
  /* buka filter lalu gulir ke deretan tag */
  function tag(name) {
    var c = chip(name); if (!c) return false;
    c.click();
    setTimeout(function () { var n = chip(name); if (n) { n.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' }); n.focus({ preventScroll: true }); } }, 150);
    return true;
  }

  /* menu Latihan / Pengaturan: atas-bawah pilih, kanan masuk sub, kiri kembali, Enter jalankan, Esc tutup */
  var menu = [];
  var ITEM = 'button,a[href],input:not([type=hidden]):not([type=file]),select,summary,[role=button],[role=menuitem],[role=tab]';
  function visible() { return all(ITEM).filter(function (e) { return !e.disabled && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'; }); }
  function focusItem() {
    var lv = menu[menu.length - 1]; if (!lv) return;
    var e = lv.items[lv.i]; e.focus({ focusVisible: true }); e.scrollIntoView({ block: 'nearest' });
    all('[data-lfk]').forEach(function (x) { x.style.outline = ''; x.removeAttribute('data-lfk'); });
    e.setAttribute('data-lfk', ''); e.style.outline = '3px solid #FFB000';
  }
  function menuEnd() { menu = []; all('[data-lfk]').forEach(function (x) { x.style.outline = ''; x.removeAttribute('data-lfk'); }); }
  function openMenu(btn, atLeast) {
    var before = visible(); btn.click();
    setTimeout(function () {
      var fresh = visible().filter(function (e) { return before.indexOf(e) < 0; });
      if (fresh.length >= atLeast) { menu.push({ items: fresh, i: 0, opener: btn }); focusItem(); return; }
      /* tidak ada sub menu: buang tingkat yang isinya sudah tertutup */
      var shownNow = visible();
      while (menu.length) {
        var lv = menu[menu.length - 1], cur = lv.items[lv.i];
        lv.items = lv.items.filter(function (e) { return shownNow.indexOf(e) >= 0; });
        if (lv.items.length) { lv.i = Math.max(0, lv.items.indexOf(cur)); focusItem(); return; }
        menu.pop();
      }
      menuEnd();
    }, 200);
  }
  /* panel bertab (Read dan Audio): buka panel, pindah ke tab yang diminta, lalu siap dinavigasi dengan panah */
  function openTab(opener, tabSel) {
    menuEnd();
    if (!shown(tabSel)) opener.click();
    setTimeout(function () {
      var tab = shown(tabSel); if (!tab) return;
      tab.click();
      setTimeout(function () {
        var panel = tab.closest('[role="tablist"]').parentElement;
        var items = visible().filter(function (e) { return panel.contains(e); });
        var first = items.filter(function (e) { return e.getAttribute('role') !== 'tab'; })[0];
        menu = [{ items: items, i: Math.max(0, items.indexOf(first || tab)), opener: opener }]; focusItem();
      }, 150);
    }, 150);
  }
  function practice() {
    var v = shown('#bPractice'); if (v) return openMenu(v, 1);
    var b = shown('#bSet, [data-a="pmenu"]');
    if (b) openTab(b, b.id === 'bSet' ? '.sptab[data-sp="prac"]' : '.ptab[data-v="pprac"]'); else note('Buka satu pelajaran dulu untuk latihan.');
  }
  /* Shift + titik: keluar dari navigasi keyboard, kembali pakai mouse */
  addEventListener('keydown', function (e) {
    if (!e.shiftKey || e.code !== 'Period' || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = document.activeElement;
    if (!menu.length && !kb && (!t || t === document.body || t.isContentEditable || /^(TEXTAREA)$/.test(t.tagName) || (t.tagName === 'INPUT' && /^(text|search|email|url|password)$/.test(t.type)))) return;
    e.preventDefault(); e.stopImmediatePropagation(); menuEnd(); keyboard(false); if (t && t.blur) t.blur(); note('Kembali ke mouse');
  }, true);
  addEventListener('keydown', function (e) {
    if (!menu.length || e.ctrlKey || e.metaKey || e.altKey) return;
    var lv = menu[menu.length - 1], it = lv.items[lv.i], k = e.key;
    if (!it.isConnected || !it.getClientRects().length) return menuEnd();
    var adjust = it.tagName === 'SELECT' || (it.tagName === 'INPUT' && /^(range|number|text|search)$/.test(it.type));
    if (adjust && (k === 'ArrowLeft' || k === 'ArrowRight')) { e.stopImmediatePropagation(); return; }
    if (['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Enter', 'Escape'].indexOf(k) < 0) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (k === 'ArrowDown' || k === 'ArrowUp') { lv.i = (lv.i + (k === 'ArrowDown' ? 1 : lv.items.length - 1)) % lv.items.length; focusItem(); }
    else if (k === 'ArrowRight' || k === 'Enter') openMenu(it, 1);
    else {
      var gone = menu.pop();
      if (k === 'Escape') { gone = menu[0] || gone; menu = []; }
      if (gone.items[0].getClientRects().length) gone.opener.click();
      if (menu.length) focusItem(); else menuEnd();
    }
  }, true);
  addEventListener('keydown', function (e) {
    if (!kb || menu.length || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    var t = document.activeElement, typing = t && (t.tagName === 'TEXTAREA' || t.isContentEditable || (t.tagName === 'INPUT' && /^(text|search|email|url|password|number)$/.test(t.type)));
    if (e.key === 'Enter') {
      if (!t || !t.hasAttribute('data-lfk') || typing || t.tagName === 'SELECT') return;
      e.preventDefault(); e.stopImmediatePropagation(); t.click(); return;
    }
    if (!/^Arrow/.test(e.key)) return;
    var side = e.key === 'ArrowLeft' || e.key === 'ArrowRight';
    if (side && t && (typing || t.tagName === 'SELECT' || t.type === 'range')) return;
    if (t && t.tagName === 'TEXTAREA') return;
    if (move(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  addEventListener('pointerdown', function () { menuEnd(); keyboard(false); }, true);

  /* setelah memakai pintasan: panah pindah ke pilihan terdekat (termasuk di jendela tema, deck, dll), Enter memilih */
  var kb = false; try { kb = sessionStorage.getItem('lf:kb') === '1'; } catch (e) {}
  function keyboard(on) { kb = on; try { sessionStorage.setItem('lf:kb', on ? '1' : ''); } catch (e) {} }
  function mark(e) {
    all('[data-lfk]').forEach(function (x) { x.style.outline = ''; x.removeAttribute('data-lfk'); });
    e.setAttribute('data-lfk', ''); e.style.outline = '3px solid #FFB000';
    e.focus({ preventScroll: true, focusVisible: true }); e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function move(k) {
    var open = all('dialog[open]'), box = open.length ? open[open.length - 1] : null;
    var items = visible().filter(function (e) { return (!box || box.contains(e)) && !e.closest('[inert]'); });
    if (!items.length) return false;
    var cur = document.querySelector('[data-lfk]') || document.activeElement;
    if (items.indexOf(cur) < 0) {
      mark(items.filter(function (e) { var r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })[0] || items[0]); return true;
    }
    var a = cur.getBoundingClientRect(), best = null, score = Infinity, side = k === 'ArrowLeft' || k === 'ArrowRight', sign = k === 'ArrowLeft' || k === 'ArrowUp' ? -1 : 1;
    items.forEach(function (e) {
      if (e === cur) return;
      var b = e.getBoundingClientRect(), dx = (b.left + b.right - a.left - a.right) / 2, dy = (b.top + b.bottom - a.top - a.bottom) / 2;
      var main = (side ? dx : dy) * sign, cross = side ? Math.max(0, b.top - a.bottom, a.top - b.bottom) : Math.max(0, b.left - a.right, a.left - b.right);
      if (main <= 4) return;
      var v = main + cross * 3 + Math.abs(side ? dy : dx) * 0.2;
      if (v < score) { score = v; best = e; }
    });
    if (best) mark(best); else if (!side) scrollBy(0, sign * 200);
    return true;
  }

  function press(el, kosong) { if (el) el.click(); else note(kosong); }
  /* Langganan dan tag ada di Beranda: dari halaman lain, pindah dulu lalu pencet otomatis */
  function chip(name) {
    if (name === 'subs') return document.querySelector('[data-view="subs"]');
    var re = new RegExp({ audio: 'audio', video: 'video', read: 'read|baca', music: 'music|musik', podcast: 'podcast' }[name], 'i');
    return all('.tagchip').filter(function (b) { return re.test((b.dataset.type || b.dataset.tag || '') + ' ' + b.textContent); })[0];
  }
  function home(name) {
    return function () {
      if (isHome) { if (name === 'subs') return press(chip(name), 'Langganan belum ada.'); if (!tag(name)) note('Tag ini belum ada di Beranda.'); return; }
      try { sessionStorage.setItem('lf:keyGo', name); } catch (e) {}
      location.href = './';
    };
  }
  var wait = null; try { wait = sessionStorage.getItem('lf:keyGo'); } catch (e) {}
  if (wait && isHome) {
    sessionStorage.removeItem('lf:keyGo');
    var n = 0, timer = setInterval(function () { var ok = wait === 'subs' ? chip(wait) && (chip(wait).click(), true) : tag(wait); if (ok || ++n > 40) clearInterval(timer); }, 200);
  }

  function dark() {
    var b = document.getElementById('theme');
    if (b) return b.click();
    var cur = root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    root.dataset.theme = cur === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('lf:theme', JSON.stringify(root.dataset.theme)); } catch (e) {}
  }
  function language() {
    var b = shown('.lfl-btn'); if (b) return b.click();
    var s = shown('#tl, #trLang, #mainLang, select[data-r="tl2"]'); if (s) return s.focus();
    location.href = './';
  }
  function settings() { var b = shown('#bSet, #bView, [data-a="pmenu"]'); if (!b) location.href = 'akun'; else if (b.id === 'bView') openMenu(b, 1); else openTab(b, b.id === 'bSet' ? '.sptab[data-sp="set"]' : '.ptab[data-v="pset"]'); }
  function search() { var i = shown('input[type="search"]'); if (i) i.focus(); else location.href = './'; }
  function download() {
    var b = qa('off') || any('#dl, [data-fx="dl"], #fixDl');
    if (b) b.click(); else deck();
  }
  function deck() { var b = shown('[data-v="deck"], [data-a="deck"]'); if (b) b.click(); else location.href = 'kosakata?auto=deck'; }
  function notion() { var b = document.querySelector('#b-notion, #c-mode [data-v="notion"]'); if (b) b.click(); else location.href = 'kosakata#notion'; }

  /* [tombol, keterangan, aksi]. Huruf besar = Shift + huruf. */
  var KEYS = [
    ['s', 'Suka', function () { press(qa('like'), 'Tombol Suka ada di kartu pelajaran (Beranda).'); }],
    ['d', 'Download (kalau tidak ada: Deck)', download],
    ['p', 'Playlist / simpan ke playlist', function () { press(qa('list'), 'Tombol Playlist ada di kartu pelajaran (Beranda).'); }],
    ['P', 'Simpan untuk nanti', function () { press(qa('later'), 'Tombol Simpan ada di kartu pelajaran (Beranda).'); }],
    ['l', 'Buka latihan (practice)', practice],
    ['g', 'Pengaturan', settings], ['i', 'Beranda', go('./')], ['c', 'PlayPhrase', go('playphrase')], ['k', 'Kosa Kata', go('kosakata')],
    ['j', 'Path', go('path')], ['a', 'Akun', go('akun')], ['t', 'Pomodoro', go('pomodoro')],
    ['y', 'Tema gelap / terang', dark], ['Y', 'Tema warna', function () { window.lfSkin.open(); }], ['b', 'Bahasa', language], ['/', 'Cari', search],
    ['A', 'Tag Audio', home('audio')], ['v', 'Tag Video', home('video')], ['r', 'Tag Read', home('read')], ['m', 'Tag Musik', home('music')], ['w', 'Tag Podcast', home('podcast')],
    ['f', 'Langganan', home('subs')], ['D', 'Deck', deck], ['n', 'Notion', notion]];
  /* khusus pemutar: hanya berlaku bila tombolnya ada di layar */
  var PLAYER = [['q', 'Kalimat sebelumnya', '[data-a="prevs"], #bP, #prev'], ['e', 'Kalimat berikutnya', '[data-a="nexts"], #bN, #next'],
    ['u', 'Ulang', '#dAgain, #replay'], [',', 'Mundur 10 detik', '[data-a="back"]'], ['.', 'Maju 10 detik', '[data-a="fwd"]'],
    ['V', 'PlayPhrase: mode video', '#mVideo'], ['B', 'PlayPhrase: mode baca', '#mRead'], ['N', 'PlayPhrase: mode jaring', '#mWeb'],
    ['[', 'Perkecil teks', '#fsDown, #fMinus'], [']', 'Perbesar teks', '#fsUp, #fPlus']];

  /* pilihan pengguna (diatur di halaman Akun): ganti = {tombolBawaan: tombolBaru}, tambah = [{key, url}] */
  function prefs() {
    var p = null; try { p = JSON.parse(localStorage.getItem('lf:keys')); } catch (e) {}
    return { ganti: (p && p.ganti) || {}, tambah: (p && p.tambah) || [] };
  }
  function keyOf(id) { return prefs().ganti[id] || id; }
  window.LFKeys = {
    get: prefs,
    set: function (p) { try { localStorage.setItem('lf:keys', JSON.stringify(p)); } catch (e) { return false; } if (help) { help.remove(); help = null; } return true; },
    label: function (k) { return label(k); },
    list: function () { return KEYS.concat(PLAYER).map(function (r) { return { id: r[0], key: keyOf(r[0]), nama: r[1] }; }); }
  };

  function label(k) { return k.length === 1 && k !== k.toLowerCase() ? 'Shift+' + k : k.toUpperCase(); }
  function show() {
    if (!help) {
      help = document.createElement('dialog'); help.setAttribute('aria-label', 'Pintasan keyboard');
      help.style.cssText = 'width:min(400px,calc(100vw - 32px));max-height:85vh;overflow:auto;border:1px solid #8886;border-radius:16px;padding:18px;background:Canvas;color:CanvasText;font:15px/1.6 system-ui,sans-serif';
      var h = document.createElement('b'); h.textContent = 'Pintasan keyboard'; help.appendChild(h);
      KEYS.map(function (r) { return [label(keyOf(r[0])), r[1]]; }).concat(prefs().tambah.map(function (c) { return [label(c.key), 'Buka ' + c.url]; })).concat([['Spasi', 'Putar / jeda'], ['Shift+.', 'Kembali ke mouse']], PLAYER.map(function (r) { return [label(keyOf(r[0])), r[1] + ' (pemutar)']; }), [['?', 'Daftar ini'], ['Esc', 'Tutup']]).forEach(function (r) {
        var d = document.createElement('div'), k = document.createElement('kbd');
        k.textContent = r[0]; k.style.cssText = 'display:inline-block;min-width:66px;margin:4px 10px 0 0;text-align:center;border:1px solid #8888;border-radius:6px';
        d.append(k, r[1]); help.appendChild(d);
      });
      help.addEventListener('click', function () { help.close(); });
      help.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === '?') help.close(); });
      document.body.appendChild(help);
    }
    help.showModal();
  }
  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    var t = e.target;
    if (e.key === 'Escape' && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return t.blur();
    if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || document.querySelector('dialog[open]')) return;
    var k = e.key.length === 1 && /[a-z]/i.test(e.key) ? (e.shiftKey ? e.key.toUpperCase() : e.key.toLowerCase()) : e.key, act = k === '?' ? show : null;
    if (/^[rf]$/i.test(k) && shown('#x')) return;   /* saat latihan kosakata, R dan F milik latihan */
    PLAYER.forEach(function (r) { var b = !act && k === keyOf(r[0]) && shown(r[2]); if (b) act = function () { b.click(); }; });
    KEYS.forEach(function (r) { if (!act && k === keyOf(r[0])) act = r[2]; });
    prefs().tambah.forEach(function (c) { if (!act && k === c.key) act = go(c.url); });
    if (act) { e.preventDefault(); if (!PLAYER.some(function (r) { return k === keyOf(r[0]); })) keyboard(true); act(); }
  });
})();
