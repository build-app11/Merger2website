/* Learning Fun: latihan terpandu. Pengguna mengerjakan tiap langkah sendiri; panduan maju otomatis. */
(function () {
  'use strict';
  var KEY = 'lf:coach';
  /* p: halaman tempat langkah dikerjakan; el: yang disorot; arrive: selesai begitu halaman terbuka; click: selesai saat diklik */
  var STEPS = [
    { p: /^index$/, el: '.card a, a.card, #dash a[data-daily], a[href^="player-"]', t: 'Buka satu pelajaran', d: 'Pilih pelajaran mana saja dari daftar.' },
    { p: /^player-/, arrive: 1, el: '#bPlay, [data-a=play]', click: 1, t: 'Dengarkan', d: 'Tekan putar, dengarkan satu kalimat.' },
    { p: /^player-/, el: '#bPlay, [data-a=play]', click: 1, t: 'Tirukan', d: 'Ucapkan ulang kalimatnya dengan suara keras, lalu tekan putar lagi.' },
    { p: /^player-/, text: /Simpan ke deck/i, also: '.dmi', t: 'Simpan kata', d: 'Ketuk atau sorot kata yang belum kamu tahu, lalu tekan “Simpan ke deck”.' },
    { p: /^player-/, t: 'Buka Kosa Kata', d: 'Kata yang kamu simpan dilatih di Kosa Kata. Tekan tombol di bawah.', go: 'kosakata' },
    { p: /^kosakata$/, el: '#go', click: 1, t: 'Latih kosakata', d: 'Pilih mode dan sumber kata (Deck untuk kata yang kamu simpan), lalu tekan Mulai.' },
    { p: /^kosakata$/, done: '.res', t: 'Selesaikan kuis', d: 'Jawab sampai layar hasil muncul.' },
    { p: /./, t: 'Selesai 🎉', d: 'Alurnya: dengarkan, tirukan, simpan kata, latih, ulangi. Besok mulai dari “Tugas hari ini” di Beranda.' }
  ];
  var page = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
  function get() { try { var v = localStorage.getItem(KEY); return v === null ? null : +v; } catch (e) { return null; } }
  function set(v) { try { if (v === null) localStorage.removeItem('lf:coach-base'); v === null ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, v); } catch (e) {} }
  function make(tag, text) { var e = document.createElement(tag); if (text) e.textContent = text; return e; }
  var css = make('style', '#lfCoach{position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top,0px));z-index:2147483000;max-width:420px;margin:auto;padding:12px 14px;border-radius:16px;background:#2a1670;color:#fff;font:14px/1.45 system-ui,sans-serif;box-shadow:0 8px 24px #0006}' +
    '#lfCoach b{display:block;font-size:16px}#lfCoach div{display:flex;gap:8px;justify-content:flex-end;margin-top:8px}#lfCoach button,#lfCoachStart{font:600 13px system-ui,sans-serif;min-height:38px;padding:6px 14px;border-radius:10px;border:0;cursor:pointer;background:#fff;color:#2a1670}' +
    '.lfc-target{outline:4px solid #ffd23f!important;outline-offset:3px}#lfCoachStart{position:fixed;left:56px;bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:40;background:#ffd23f}');
  document.head.appendChild(css);
  var box, shownStep;
  function clear() { Array.prototype.forEach.call(document.querySelectorAll('.lfc-target'), function (e) { e.classList.remove('lfc-target'); }); }
  function stop() { set(null); clear(); if (box) box.remove(); box = null; shownStep = undefined; }
  function next() { var i = get(); if (i === null) return; if (i >= STEPS.length - 1) stop(); else { set(i + 1); draw(); } }
  function draw() {
    var i = get(), start = document.getElementById('lfCoachStart');
    if (page === 'index') {
      if (!start) { start = make('button', '▶ Coba praktik'); start.id = 'lfCoachStart'; start.type = 'button'; start.onclick = function () { set(0); draw(); }; document.body.appendChild(start); }
      start.hidden = i !== null;
    }
    if (i === null || !STEPS[i]) return;
    var s = STEPS[i], here = s.p.test(page);
    var saved = ''; try { saved = localStorage.getItem('lf:starred') || ''; if (i < 3 && localStorage.getItem('lf:coach-base') === null || i === 0) localStorage.setItem('lf:coach-base', saved); } catch (e) {}
    /* langkah simpan kata: selesai begitu daftar kata tersimpan berubah, lewat tombol mana pun */
    if (i === 3 && here && saved !== (localStorage.getItem('lf:coach-base') || '')) return next();
    if (s.arrive && here) s.ready = true;
    clear();
    if (here && s.el) { var el = document.querySelector(s.el); if (el) el.classList.add('lfc-target'); }
    if (i === 0 && !here) { if (box) box.remove(); box = null; if (/^player-/.test(page)) next(); return; }
    if (s.go === page) return next();
    if (s.done && here && document.querySelector(s.done)) return next();
    if (shownStep === i && box && box.isConnected) return;
    shownStep = i; if (box) box.remove();
    box = make('section'); box.id = 'lfCoach'; box.setAttribute('role', 'status');
    var row = make('div'), out = make('button', 'Keluar'), last = i === STEPS.length - 1;
    out.type = 'button'; out.onclick = stop; row.append(out);
    if (last || (s.go && here)) {
      var ok = make('button', last ? 'Selesai' : 'Buka Kosa Kata'); ok.type = 'button'; row.append(ok);
      ok.onclick = function () { if (last) { set(null); try { localStorage.setItem('lf:coach-done', '1'); } catch (e) {} stop(); } else { set(i + 1); location.href = s.go; } };
    }
    box.append(make('b', (i + 1) + '/' + STEPS.length + ' · ' + s.t), make('span', s.d), row); document.body.appendChild(box);
  }
  document.addEventListener('click', function (e) {
    var i = get(), s = STEPS[i];
    if (i === null || !s || !s.p.test(page) || !e.target.closest) return;
    var hit = s.also && e.target.closest(s.also) || (s.click ? e.target.closest(s.el) : s.text && (function () { var b = e.target.closest('button,[role=button],[role=menuitem],li,a'); return b && !b.closest('#lfCoach') && s.text.test(b.textContent); })());
    if (hit) setTimeout(next, 300);
  }, true);
  draw(); setInterval(draw, 1000);
})();
