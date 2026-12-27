/* Learning Fun: tur pengenalan untuk pengunjung baru. Beranda > Path > PlayPhrase > Kosa Kata > Akun > praktik. Hilang setelah selesai. */
(function () {
  'use strict';
  var STEPS = {
    index: [['#learnBtn', 'Pilihan bahasa', 'Pilih bahasa yang ingin kamu pelajari.'],
      ['#theme', 'Tema terang & gelap', 'Ganti antara mode terang dan gelap.'],
      ['#dash .goals', 'Target hari ini', 'Pantau target mendengarkan, bacaan, dan kata baru.'],
      ['#dash .chal', 'Tantangan harian', 'Satu tantangan baru setiap hari untuk menjaga streak.'],
      ['[data-view=subs]', 'Langganan', 'Pelajaran dari channel yang kamu ikuti.'],
      ['#layoutBtn', 'Tata letak', 'Pilih cara daftar pelajaran ditampilkan.']],
    path: [['#menuBtn', 'Progres', 'Lihat sejauh mana kamu sudah belajar.'], ['#streak', 'Streak', 'Jumlah hari berturut-turut kamu berlatih.']],
    playphrase: [['#mVideo', 'Mode video', 'Lihat frasa diucapkan di video.'], ['#mRead', 'Mode baca', 'Baca frasa dalam kalimat.'],
      ['#mWeb', 'Jaring kata', 'Lihat hubungan antar kata.'], ['#q', 'Cari', 'Ketik kata atau frasa yang ingin kamu temukan.']],
    kosakata: [['#c-mode', 'Mode', 'Pilih cara berlatih.'],
      ['#c-src', 'Hafalan SRS', 'Sumber kata: pelajaran atau deck. Kartu deck diulang berjadwal (SRS), tepat sebelum kamu lupa.'],
      ['#b-notion', 'Notion', 'Tulis dan rapikan catatan belajarmu.'],
      ['#c-game', 'Model kuis', 'Pilih bentuk permainannya.'], ['#go', 'Mulai', 'Tekan untuk memulai latihan.']],
    akun: [['#dash', 'Dashboard belajar', 'Ringkasan perkembanganmu.'],
      ['a[href=pomodoro]', 'Timer Pomodoro', 'Belajar fokus dengan jeda istirahat.'],
      ['a[href=latihan-bunyi]', 'Latihan kata yang salah', 'Ulangi bunyi dan kata yang masih sering salah.'],
      ['#reminder', 'Jadwal di kalender', 'Pasang pengingat belajar harian.'],
      ['#kTabs', 'Koleksi', 'Pelajaran tersimpan, dikelompokkan per label.'],
      ['#aiEval', 'Tantangan & evaluasi AI', 'Berlatih dan minta penilaian AI.'],
      ['#shT', 'Kirim file antar perangkat', 'Pindahkan file atau cadangan ke perangkat lain.'],
      ['#health + .card', 'Cadangan akun', 'Simpan dan pulihkan data belajarmu.'],
      ['#bDel', 'Hapus data perangkat', 'Menghapus semua data di perangkat ini. Cadangkan dulu.']]
  };
  var NEXT = { index: ['path', 'Buka Path →'], path: ['playphrase', 'Buka PlayPhrase →'], playphrase: ['kosakata', 'Buka Kosa Kata →'], kosakata: ['akun', 'Buka Akun →'], akun: ['./', 'Mulai praktik →'] };
  var page = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function done() { ls('lf:onboarded', '1'); ls('lf:chain', null); }
  /* pengunjung lama (sudah pernah membuka pelajaran atau sudah menyelesaikan/melewati tur) tidak diganggu */
  if (ls('lf:chain') === null && ls('lf:coach') === null && (ls('lf:coach-done') || ls('lf:tour:skip') || (ls('lf:hist') || '[]').length > 2)) done();
  if (!STEPS[page] || ls('lf:onboarded') || /[?&](auto|from)=/.test(location.search)) return;
  function shown(e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }
  function find(sel) { return Array.prototype.find.call(document.querySelectorAll(sel), shown); }
  function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  var css = make('style', '', '#lfTour{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;overflow:hidden}#lfTour::backdrop{background:transparent}' +
    '#lfTour .lft-ring{position:fixed;border:3px solid #6c47ff;border-radius:14px;box-shadow:0 0 0 9999px #0009;pointer-events:none}' +
    '#lfTour .lft-pop{position:fixed;left:50%;transform:translateX(-50%);box-sizing:border-box;width:min(92vw,360px);padding:18px;border-radius:20px;background:#fff;color:#1e1b3a;font:15px/1.5 system-ui,sans-serif;max-height:60vh;overflow:auto}' +
    '#lfTour h2{margin:0;font-size:18px;display:flex;justify-content:space-between;gap:8px}#lfTour h2 small{font-weight:400;opacity:.6}#lfTour p{margin:8px 0 14px}' +
    '#lfTour .lft-bar{display:flex;gap:8px;align-items:center}#lfTour .lft-bar span{flex:1}#lfTour button{font:600 14px system-ui,sans-serif;min-height:42px;padding:8px 16px;border-radius:12px;border:1px solid #ddd;background:#fff;color:#1e1b3a;cursor:pointer}' +
    '#lfTour button.pri{background:#6c47ff;border-color:#6c47ff;color:#fff}#lfTour button.lft-skip{border:0;padding-left:0}#lfTour button[hidden]{display:none}' );
  document.head.appendChild(css);

  function start() {
    var steps = STEPS[page].map(function (s) { return [find(s[0]), s[1], s[2]]; }).filter(function (s) { return s[0]; }), i = 0;
    if (!steps.length) steps = [[document.body, 'Halaman ini', 'Lanjutkan ke halaman berikutnya.']];
    var d = make('dialog'), ring = make('div', 'lft-ring'), pop = make('div', 'lft-pop'); d.id = 'lfTour';
    var h = make('h2'), title = make('span'), num = make('small'), text = make('p'), bar = make('div', 'lft-bar');
    var skip = make('button', 'lft-skip', 'Skip tour'), back = make('button', '', 'Kembali'), next = make('button', 'pri');
    var close = make('button', '', '✕ Tutup'); skip.type = back.type = next.type = close.type = 'button';
    h.append(title, num); bar.append(skip, close, make('span'), back, next); pop.append(h, text, bar); d.append(ring, pop); document.body.appendChild(d);
    function place() {
      var el = steps[i][0]; if (!el.isConnected) return;
      var r = el.getBoundingClientRect(), top = Math.max(4, r.top - 6), bottom = Math.min(innerHeight - 4, r.bottom + 6);
      ring.style.cssText = 'left:' + Math.max(2, r.left - 6) + 'px;top:' + top + 'px;width:' + Math.min(innerWidth - 4, r.width + 12) + 'px;height:' + (bottom - top) + 'px';
      var ph = pop.offsetHeight, y = bottom + 12 + ph <= innerHeight ? bottom + 12 : top - 12 - ph >= 0 ? top - 12 - ph : innerHeight - ph - 8;
      pop.style.top = y + 'px';
    }
    function show() {
      var el = steps[i][0]; if (el.isConnected) el.scrollIntoView({ block: el.offsetHeight > innerHeight / 2 ? 'start' : 'center', behavior: 'instant' });
      title.textContent = steps[i][1]; text.textContent = steps[i][2]; num.textContent = (i + 1) + '/' + steps.length;
      back.hidden = !i; close.hidden = i < 5;   /* sudah melewati 5 langkah: tawarkan Tutup */ skip.hidden = i >= 5; next.textContent = i === steps.length - 1 ? (NEXT[page][1]) : 'Lanjut';
      place(); next.focus();
    }
    function end() { removeEventListener('resize', place); d.close(); d.remove(); }
    function finish() { end(); if (page === 'akun') { ls('lf:chain', null); ls('lf:coach', '0'); } else ls('lf:chain', NEXT[page][0]); location.href = NEXT[page][0]; }
    skip.onclick = close.onclick = function () { ls('lf:tour:skip', '1'); done(); end(); };
    back.onclick = function () { i--; show(); };
    next.onclick = function () { if (i === steps.length - 1) finish(); else { i++; show(); } };
    d.addEventListener('cancel', function (e) { e.preventDefault(); done(); end(); });
    d.addEventListener('keydown', function (e) { e.stopPropagation(); });
    addEventListener('resize', place);
    d.showModal(); show(); ls('lf:new', '1');
  }

  /* Beranda memulai tur; halaman lain hanya bila sampai lewat tombol lanjut. Tunggu isi halaman dan popup bahasa selesai. */
  if (ls('lf:coach') !== null || (page !== 'index' && ls('lf:chain') !== page)) return;
  var tries = 0, timer = setInterval(function () {
    if (document.querySelector('dialog[open]')) return;
    var found = STEPS[page].filter(function (s) { return find(s[0]); }).length;
    if (found < STEPS[page].length && ++tries < 6) return;
    clearInterval(timer); start();
  }, 700);
})();
