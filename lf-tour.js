/* Learning Fun: tur pengenalan fitur. Muncul sekali per halaman; tombol "?" untuk mengulang. */
(function () {
  'use strict';
  var STEPS = {
    index: [['#dash .dcard', 'Tugas hari ini', 'Mulai dari sini: kartu yang perlu diulang, pelajaran terakhir, dan latihan yang masih lemah.'],
      ['#dash .goals', 'Target harian', 'Pantau mendengarkan, bacaan, dan kata baru hari ini.'],
      ['#learnBtn', 'Bahasa belajar', 'Ganti bahasa yang ingin kamu pelajari.'],
      ['#q', 'Cari pelajaran', 'Ketik judul atau topik yang kamu mau.'],
      ['#lfnav', 'Menu utama', 'Pindah ke Cari, Path, Kosa Kata, dan Akun.']],
    path: [['.node', 'Jalur belajar', 'Kerjakan titik demi titik secara berurutan.'], ['#menuBtn', 'Progres', 'Lihat sejauh mana kamu sudah belajar.']],
    kosakata: [['#c-mode', 'Mode latihan', 'Cocokkan kata, terjemah, hafalan, menulis, atau soal.'], ['#ddb, #adb', 'Sumber kata', 'Pilih pelajaran atau deck.'], ['#go', 'Mulai', 'Tekan untuk memulai. Jawaban salah masuk ke buku kesalahan.']],
    'player-video': [['#bPlay', 'Putar', 'Putar atau jeda video.'], ['#bSpeed', 'Kecepatan', 'Perlambat kalau masih sulit diikuti.'], ['#bLoop', 'Ulang', 'Ulangi kalimat sampai lancar.'], ['#bView', 'Tampilan teks', 'Atur tampilan transkrip.'], ['#bPractice', 'Latihan', 'Buka mode latihan untuk pelajaran ini.']],
    'player-audio': [['[data-a=play]', 'Putar', 'Putar atau jeda audio.'], ['[data-a=back]', 'Mundur 10 detik', 'Dengarkan lagi bagian yang terlewat.'], ['[data-a=nexts]', 'Antar kalimat', 'Lompat ke kalimat berikutnya.'], ['[data-a=hlm]', 'Highlight', 'Pilih teks untuk disimpan ke deck.']],
    'player-reading': [['#bPlay', 'Dengarkan', 'Bacaan dibacakan sambil disorot.'], ['#bN', 'Antar kalimat', 'Pindah kalimat satu per satu.'], ['#bTr', 'Terjemahan', 'Tampilkan arti bacaan.'], ['#bSet', 'Pengaturan', 'Atur suara, teks, dan tampilan.']],
    podcast: [['#play', 'Putar', 'Putar atau jeda episode.'], ['#show', 'Teks episode', 'Buka teks atau keterangan episode.']],
    playphrase: [['input[type=search],input[type=text]', 'Cari frasa', 'Ketik kata atau frasa, lalu lihat contoh pemakaiannya.']],
    akun: [['#dash', 'Dashboard', 'Ringkasan total, 7 hari terakhir, dan tiap bahasa.'], ['#reminder', 'Pengingat', 'Pasang jadwal belajar harian di kalender.']]
  };
  var page = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
  if (!STEPS[page] || /[?&](auto|from)=/.test(location.search)) return;
  var KEY = 'lf:tour:' + page;
  var NEXT = { index: ['path', 'Buka Path →'], path: ['kosakata', 'Buka Kosa Kata →'], kosakata: ['akun', 'Buka Akun →'], akun: ['./', 'Mulai praktik →'] };
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function shown(e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }
  function find(sel) { return Array.prototype.find.call(document.querySelectorAll(sel), shown); }
  /* penjelasan untuk tombol yang tidak punya langkah khusus di STEPS (dicocokkan dengan nama tombolnya) */
  var HELP = [[/tema/i, 'Ganti tampilan terang, gelap, atau warna.'], [/bahasa|language/i, 'Pilih bahasa.'], [/terjemah/i, 'Tampilkan arti dalam bahasamu.'],
    [/putar|play|dengar/i, 'Putar atau jeda suara.'], [/ulang|loop/i, 'Ulangi bagian ini sampai lancar.'], [/speed|kecepatan/i, 'Atur cepat lambatnya suara.'],
    [/pengaturan|setelan|atur/i, 'Ubah pengaturan.'], [/highlight|stabilo/i, 'Tandai teks untuk dipelajari lagi.'], [/simpan|pin|bintang|deck/i, 'Simpan untuk diulang nanti.'],
    [/rekam|latih|practice|drill/i, 'Buka latihan.'], [/tutup|keluar|close/i, 'Tutup bagian ini.'], [/kembali|back|sebelumnya/i, 'Mundur ke bagian sebelumnya.'],
    [/berikut|next|lanjut|mulai/i, 'Lanjut ke langkah berikutnya.'], [/impor|import/i, 'Masukkan data dari file.'], [/ekspor|export|unduh/i, 'Simpan data ke file.'],
    [/hapus|delete/i, 'Hapus data.'], [/font|huruf|teks/i, 'Atur tampilan teks.']];
  function nameOf(e) {
    var t = e.getAttribute('aria-label') || (e.labels && e.labels[0] && e.labels[0].textContent) || e.title || e.placeholder || e.textContent || '';
    return t.replace(/\s+/g, ' ').trim().slice(0, 40);
  }
  /* langkah = [elemen, judul, penjelasan]: langkah khusus dulu, lalu semua kontrol lain yang tampil */
  function ready(root) {
    var out = [], used = [], names = {};
    function add(el, title, desc) { used.push(el); names[title] = 1; out.push([el, title, desc]); }
    if (!root) STEPS[page].forEach(function (s) { var el = find(s[0]); if (el) add(el, s[1], s[2]); });
    (root || document).querySelectorAll('button,select,input:not([type=hidden]):not([type=file]),a.btn,[role=tab],summary').forEach(function (e) {
      if (e.closest('#lfTour,#lfTourBtn') || !shown(e) || used.some(function (u) { return u === e || u.contains(e); })) return;
      var group = e.parentElement, many = group && group !== root && group.children.length > 2 && /chips|seg|tabs|tags/.test(group.className);
      var el = many ? group : e, n = many ? 'Pilihan: ' + Array.prototype.slice.call(group.children).map(nameOf).filter(Boolean).slice(0, 3).join(', ') : nameOf(e);
      if (!n || names[n]) return;
      var hit = HELP.filter(function (h) { return h[0].test(n); })[0];
      add(el, n, many ? 'Ketuk salah satu pilihan di sini.' : e.title && e.title !== n ? e.title : hit ? hit[1] : 'Ketuk untuk memakai “' + n + '”.');
    });
    return out;
  }
  /* panel atau jendela yang sedang terbuka */
  function panel() {
    return Array.prototype.filter.call(document.querySelectorAll('dialog[open],[role=dialog]'), function (e) { return !/^(lfTour|lfRest|onb)$/.test(e.id) && shown(e); }).pop();
  }
  function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  var css = make('style', '', '#lfTour{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;overflow:hidden}#lfTour::backdrop{background:transparent}' +
    '#lfTour .lft-ring{position:fixed;border:3px solid #6c47ff;border-radius:14px;box-shadow:0 0 0 9999px #0009;pointer-events:none}' +
    '#lfTour .lft-pop{position:fixed;left:50%;transform:translateX(-50%);box-sizing:border-box;width:min(92vw,360px);padding:18px;border-radius:20px;background:#fff;color:#1e1b3a;font:15px/1.5 system-ui,sans-serif;max-height:60vh;overflow:auto}' +
    '#lfTour h2{margin:0;font-size:18px;display:flex;justify-content:space-between;gap:8px}#lfTour h2 small{font-weight:400;opacity:.6}#lfTour p{margin:8px 0 14px}' +
    '#lfTour .lft-bar{display:flex;gap:8px;align-items:center}#lfTour .lft-bar span{flex:1}#lfTour button{font:600 14px system-ui,sans-serif;min-height:42px;padding:8px 16px;border-radius:12px;border:1px solid #ddd;background:#fff;color:#1e1b3a;cursor:pointer}' +
    '#lfTour button.pri{background:#6c47ff;border-color:#6c47ff;color:#fff}#lfTour button.lft-skip{border:0;padding-left:0}#lfTour button[hidden]{display:none}' +
    '#lfTourBtn{position:fixed;left:10px;bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:40;width:38px;height:38px;border-radius:50%;border:1px solid #8886;background:Canvas;color:CanvasText;font:700 16px system-ui;cursor:pointer;opacity:.85}');
  document.head.appendChild(css);

  function start(root, key, custom) {
    var steps = custom || ready(root), i = 0;
    var chain = !!custom && key === KEY && !!NEXT[page] && ls('lf:coach') === null && !ls('lf:coach-done') && (page === 'index' || ls('lf:chain') === page);
    if (!steps.length || document.getElementById('lfTour')) return;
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
      back.hidden = !i; close.hidden = i < 5;   /* sudah melewati 5 langkah: tawarkan Tutup */ skip.hidden = i >= 5; next.textContent = i === steps.length - 1 ? (chain ? NEXT[page][1] : 'Mengerti') : 'Lanjut';
      place(); next.focus();
    }
    function end() { try { localStorage.setItem(key, '1'); } catch (e) {} removeEventListener('resize', place); d.close(); d.remove(); }
    function finish() {
      end(); if (!chain) return;
      var to = NEXT[page][0];
      if (page === 'akun') { ls('lf:chain', null); ls('lf:coach', '0'); } else ls('lf:chain', to);
      location.href = to;
    }
    close.onclick = function () { ls('lf:chain', null); end(); };
    skip.onclick = function () { try { localStorage.setItem('lf:tour:skip', '1'); localStorage.removeItem('lf:chain'); } catch (e) {} end(); };   /* tidak muncul otomatis lagi di halaman mana pun */
    back.onclick = function () { i--; show(); };
    next.onclick = function () { if (i === steps.length - 1) finish(); else { i++; show(); } };
    d.addEventListener('cancel', function (e) { e.preventDefault(); end(); });
    d.addEventListener('keydown', function (e) { e.stopPropagation(); });
    addEventListener('resize', place);
    d.showModal(); show();
  }

  /* halaman: sekali saat pertama dibuka. Panel: sekali saat pertama kali dibuka. */
  var button = null, MUSIC = KEY + ':musik';
  function musicSteps() {   /* hasil pencarian musik di Beranda */
    var card = find('a[href*="player-video?music="]'); if (!card) return null;
    var cari = Array.prototype.find.call(document.querySelectorAll('button'), function (b) { return b.textContent.trim() === 'Cari' && shown(b); });
    var out = [];
    if (cari) out.push([cari.parentElement, 'Cari lagu', 'Ketik judul atau penyanyi, atau tempel link YouTube, lalu tekan Cari.']);
    out.push([card, 'Hasil lagu', 'Pilih lagu yang kamu suka dari hasil YouTube.']);
    var go = card.querySelector('.go'); if (go && shown(go)) out.push([go, 'Latihan', 'Tekan untuk belajar bahasa lewat lagu ini.']);
    return out;
  }
  function seen(k) { try { return localStorage.getItem('lf:tour:skip') || localStorage.getItem(k); } catch (e) { return '1'; } }
  function replay() { var p = panel(); var m = !p && page === 'index' && musicSteps(); if (m) start(null, MUSIC, m); else start(p, p ? KEY + ':' + (p.id || nameOf(p)) : KEY); }
  setInterval(function () {
    if (document.getElementById('lfTour') || localStorage.getItem('lf:coach') !== null || document.querySelector('#onb[open],#lfRest[open]')) return;
    var p = panel();
    if (!button && ready().length) {
      button = make('button', '', '?'); button.id = 'lfTourBtn'; button.type = 'button'; button.setAttribute('aria-label', 'Lihat tur fitur'); button.onclick = replay; document.body.appendChild(button);
    }
    if (p) return;
    if (button && (ls('lf:chain') === page || !seen(KEY))) { var basic = STEPS[page].map(function (s) { return [find(s[0]), s[1], s[2]]; }).filter(function (s) { return s[0]; }); if (basic.length) start(null, KEY, basic); }
    else if (page === 'index' && !seen(MUSIC)) { var m = musicSteps(); if (m) start(null, MUSIC, m); }
  }, 1200);
})();
