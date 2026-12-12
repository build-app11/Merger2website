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
