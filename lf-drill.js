/* Learning Fun: latihan per baris (Main peran, Dengar dulu, Shadowing singkat) dan timer tidur.
   Pemutar menyediakan window.LFPlayer = {
     slug, title,
     lines()  -> [{ start, end, text, tr, spk }],
     playLine(i, selesai)  putar satu baris lalu panggil selesai(); mengembalikan fungsi untuk membatalkan,
     pause()
   }
   Tombol: [data-lfdrill="role" | "blind" | "shadow"] membuka latihan, [data-lfsleep] mengatur timer tidur.
   Alamat ?drill=shadow&n=3 langsung membuka latihan untuk 3 baris pertama. */
(function () {
  'use strict';
  var NAMES = { role: 'Main peran', blind: 'Dengar dulu', shadow: 'Shadowing' };
  function el(t, cls, x) { var e = document.createElement(t); if (cls) e.className = cls; if (x != null) e.textContent = x; return e; }
  function btn(x, fn, cls) { var b = el('button', cls, x); b.type = 'button'; b.onclick = fn; return b; }
  var css = '#lfDrill{width:min(520px,calc(100vw - 24px));max-height:calc(100vh - 32px);border:1px solid #8886;border-radius:18px;padding:18px;background:Canvas;color:CanvasText;font:16px/1.5 system-ui,sans-serif}' +
    '#lfDrill::backdrop{background:#000a}#lfDrill h2{margin:0;font-size:18px}#lfDrill .st{margin:6px 0 0;opacity:.75;min-height:1.5em}' +
    '#lfDrill .ln{font-size:22px;font-weight:600;margin:16px 0 4px;min-height:3em;transition:filter .2s}#lfDrill .ln.hide{visibility:hidden}#lfDrill .ln.blur{filter:blur(6px);user-select:none}' +
    '#lfDrill .tr{opacity:.7;margin:0;min-height:1.5em}#lfDrill .row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}' +
    '#lfDrill button{font:inherit;font-weight:600;min-height:44px;padding:6px 14px;border-radius:12px;border:1px solid #8886;background:ButtonFace;color:ButtonText;cursor:pointer}' +
    '#lfDrill button.pri,#lfDrill button[aria-pressed="true"]{background:#6c47ff;border-color:#6c47ff;color:#fff}';

  var dlg, P, lines, mode, i, limit, cancel = null, timer = 0, role = '', hideMine = false, spk = [];
  function halt() { clearTimeout(timer); if (cancel) { cancel(); cancel = null; } if (P) P.pause(); }
  function rolesKey() { return 'lf:role:' + P.slug; }
  /* pembicara: dari data pelajaran (spk) atau awalan "Nama: ". Bila tidak ada, bergantian A/B dan bisa diubah per baris. */
  function speakers() {
    var found = lines.map(function (l) { var m = /^\s*([\p{Lu}][\p{L}' .-]{0,18}):\s+/u.exec(l.text); return { spk: l.spk || (m && m[1]) || '', text: m && !l.spk ? l.text.slice(m[0].length) : l.text }; });
    var known = found.some(function (f) { return f.spk; }), saved = {};
    try { saved = JSON.parse(localStorage.getItem(rolesKey())) || {}; } catch (e) {}
    lines.forEach(function (l, k) { l.say = found[k].text; });
    var last = 'A';
    return found.map(function (f, k) { if (known) { last = f.spk || last; return last; } return saved[k] || (k % 2 ? 'B' : 'A'); });
  }

  function shell(title) {
    if (!dlg) {
      var s = el('style'); s.textContent = css; document.head.appendChild(s);
      dlg = el('dialog'); dlg.id = 'lfDrill';
      dlg.addEventListener('close', halt);
      dlg.addEventListener('keydown', function (e) { e.stopPropagation(); });
      document.body.appendChild(dlg);
    }
    dlg.textContent = '';
    dlg.appendChild(el('h2', null, title));
    if (!dlg.open) dlg.showModal();
  }
  function view(status, text, cls, tr, buttons) {
    shell(NAMES[mode] + ' · ' + (i + 1) + '/' + limit);
    var st = el('p', 'st', status); st.setAttribute('role', 'status');
    dlg.append(st, el('p', 'ln ' + (cls || ''), text), el('p', 'tr', tr || ''));
    var row = el('div', 'row'); buttons.forEach(function (b) { if (b) row.appendChild(b); }); dlg.appendChild(row);
  }
  var stopBtn = function () { return btn('Tutup', function () { dlg.close(); }); };
  var nav = function () {
    return [i > 0 ? btn('← Sebelumnya', function () { go(i - 1); }) : null, btn('Berikutnya →', function () { go(i + 1); }), stopBtn()];
  };
  function play(k, after) { halt(); cancel = P.playLine(k, function () { cancel = null; after(); }); }

  function go(k) {
    halt();
    if (k >= limit) return finish();
    i = Math.max(0, k);
    if (mode === 'blind') return blind(0);
    if (mode === 'role' && spk[i] === role) return mine();
    theirs();
  }
  function blind(pass) {
    var cls = ['hide', 'blur', ''][pass], l = lines[i];
    view(['Putaran 1: dengarkan saja', 'Putaran 2: teks samar', 'Putaran 3: baca sambil dengar'][pass], l.text, cls, pass === 2 ? l.tr : '',
      [btn('🔁 Ulang baris', function () { blind(0); })].concat(nav()));
    play(i, function () { timer = setTimeout(function () { if (pass < 2) blind(pass + 1); else go(i + 1); }, pass < 2 ? 500 : 1500); });
  }
  function assignBtn() {
    var known = lines.some(function (l) { return l.spk || l.say !== l.text; });
    if (known) return null;
    return btn('Pembicara baris ini: ' + spk[i] + ' ⇄', function () {
      spk[i] = spk[i] === 'A' ? 'B' : 'A';
      var o = {}; spk.forEach(function (s, k) { o[k] = s; });
      try { localStorage.setItem(rolesKey(), JSON.stringify(o)); } catch (e) {}
      go(i);
    });
  }
  function theirs() {
    var l = lines[i], isRole = mode === 'role';
    view(isRole ? spk[i] + ' berbicara…' : 'Dengarkan…', l.say, '', l.tr, [btn('🔁 Ulang', function () { go(i); }), assignBtn()].concat(nav()));
    play(i, function () { if (isRole) timer = setTimeout(function () { go(i + 1); }, 500); else mine(); });
  }
  function mine() {
    var l = lines[i], sec = Math.max(2, (l.end - l.start) * 1.4 + 1.5);
    view('🎤 Giliranmu, ucapkan baris ini', l.say, mode === 'role' && hideMine ? 'blur' : '', l.tr, [
      btn('Sudah →', function () { go(i + 1); }, 'pri'),
      btn('🔊 Contoh', function () { play(i, function () {}); }),
      mode === 'role' ? assignBtn() : null,
      i > 0 ? btn('← Sebelumnya', function () { go(i - 1); }) : null, stopBtn()]);
    if (mode === 'shadow') timer = setTimeout(function () { go(i + 1); }, sec * 1000);
  }
  function finish() {
    halt();
    shell(NAMES[mode] + ' selesai');
    dlg.appendChild(el('p', null, limit + ' baris tuntas. Bagus!'));
    var row = el('div', 'row');
    row.appendChild(btn('Ulangi', function () { go(0); }));
    if (/[?&]from=sesi/.test(location.search)) row.appendChild(btn('Kembali ke sesi', function () { location.href = 'sesi?done=shadow'; }, 'pri'));
    row.appendChild(stopBtn()); dlg.appendChild(row);
  }
  function pickRole() {
    shell('Main peran');
    dlg.appendChild(el('p', 'st', 'Pilih tokoh yang kamu mainkan. Baris tokoh lain diputar otomatis.'));
    var row = el('div', 'row');
    Array.from(new Set(spk)).slice(0, 8).forEach(function (s) { row.appendChild(btn(s, function () { role = s; go(0); }, 'pri')); });
    dlg.appendChild(row);
    var lb = el('label', 'row'), c = el('input'); c.type = 'checkbox'; c.checked = hideMine; c.onchange = function () { hideMine = c.checked; };
    lb.append(c, document.createTextNode('Samarkan teks giliranku'));
    var r2 = el('div', 'row'); r2.appendChild(stopBtn());
    dlg.append(lb, r2);
  }
  function open(m, n) {
    P = window.LFPlayer;
    if (!P) return;
    lines = P.lines();
    if (!lines.length) return;
    halt(); mode = m; i = 0; limit = n > 0 ? Math.min(n, lines.length) : lines.length;
    spk = speakers();
    if (m === 'role') pickRole();
    else if (n > 0) {   /* dibuka otomatis: tunggu ketukan dulu, browser menolak memutar suara tanpa ketukan */
      shell(NAMES[m]); dlg.appendChild(el('p', 'st', limit + ' baris. Dengarkan, lalu tirukan.'));
      var row = el('div', 'row'); row.append(btn('Mulai', function () { go(0); }, 'pri'), stopBtn()); dlg.appendChild(row);
    } else go(0);
  }

  /* ---------- timer tidur ---------- */
  var STEPS = [0, 10, 20, 30], step = 0, until = 0, tick = 0;
  function label() {
    var left = until ? Math.max(1, Math.ceil((until - Date.now()) / 60000)) : 0;
    document.querySelectorAll('[data-lfsleep] .t').forEach(function (e) { e.textContent = left ? 'Timer tidur: ' + left + ' mnt' : 'Timer tidur: mati'; });
  }
  function sleep() {
    step = (step + 1) % STEPS.length;
    clearInterval(tick); until = STEPS[step] ? Date.now() + STEPS[step] * 60000 : 0;
    if (until) tick = setInterval(function () {
      if (Date.now() >= until) { clearInterval(tick); until = 0; step = 0; if (dlg && dlg.open) dlg.close(); if (window.LFPlayer) LFPlayer.pause(); }
      label();
    }, 1000);
    label();
  }

  document.addEventListener('click', function (e) {
    var d = e.target.closest && e.target.closest('[data-lfdrill]');
    if (d) { e.preventDefault(); open(d.getAttribute('data-lfdrill')); return; }
    if (e.target.closest && e.target.closest('[data-lfsleep]')) { e.preventDefault(); sleep(); }
  });
  var q = new URLSearchParams(location.search);
  if (NAMES[q.get('drill')]) {
    var tries = 0, wait = setInterval(function () {
      if (window.LFPlayer) { clearInterval(wait); open(q.get('drill'), +q.get('n') || 3); }
      else if (++tries > 100) clearInterval(wait);
    }, 200);
  }
  window.LFDrill = { open: open };
})();
