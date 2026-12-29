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
  var css = `
#lfDrill{--i:var(--ink,CanvasText);--s:var(--surface,Canvas);--a:var(--accent,#FFD23F);--on-a:var(--accent-ink,#14162B);--sd:var(--shadow,#14162B);
 box-sizing:border-box;width:min(480px,calc(100vw - 20px));max-height:calc(100dvh - 24px);padding:0;border:2.5px solid var(--i);border-radius:24px;background:var(--s);color:var(--i);box-shadow:6px 6px 0 var(--sd);font:16px/1.5 var(--font-ui,system-ui),sans-serif;overflow:auto}
#lfDrill::backdrop{background:#0b0d1ecc}
#lfDrill *{box-sizing:border-box}
#lfDrill .hd{display:flex;align-items:center;gap:10px;padding:14px 14px 10px 18px}
#lfDrill h2{margin:0;flex:1;font:700 1.15rem var(--font-display,system-ui)}
#lfDrill .ct{font-variant-numeric:tabular-nums;opacity:.65;font-size:.9rem}
#lfDrill .bar{height:6px;margin:0 18px;border-radius:9px;background:color-mix(in srgb,var(--i) 14%,transparent);overflow:hidden}
#lfDrill .bar i{display:block;height:100%;background:var(--a)}
#lfDrill .bd{padding:16px 18px 18px}
#lfDrill .stage{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-height:230px;padding:18px 14px;text-align:center;border-radius:18px;background:color-mix(in srgb,var(--i) 6%,transparent);border:2px solid transparent}
#lfDrill .stage.me{border-color:var(--i);background:color-mix(in srgb,var(--a) 28%,transparent)}
#lfDrill .who{display:grid;place-items:center;width:52px;height:52px;border-radius:50%;border:2.5px solid var(--i);background:var(--a);color:var(--on-a);font:800 1.3rem var(--font-display,system-ui)}
#lfDrill .st{margin:0;font-size:.9rem;font-weight:600;opacity:.75}
#lfDrill .ln{margin:0;font-size:clamp(1.25rem,5.5vw,1.6rem);font-weight:700;line-height:1.35;text-wrap:balance;transition:filter .25s}
#lfDrill .ln.blur{filter:blur(7px);user-select:none}
#lfDrill .tr{margin:0;opacity:.7;font-size:.95rem}
#lfDrill .wave{display:flex;align-items:center;gap:5px;height:54px}
#lfDrill .wave i{width:7px;height:100%;border-radius:9px;background:var(--i);transform:scaleY(.2);animation:lfw .9s ease-in-out infinite alternate}
#lfDrill .wave i:nth-child(2n){animation-delay:-.5s}#lfDrill .wave i:nth-child(3n){animation-delay:-.25s}
@keyframes lfw{to{transform:scaleY(1)}}
@media (prefers-reduced-motion:reduce){#lfDrill .wave i{animation:none;transform:scaleY(.6)}}
#lfDrill .steps{display:flex;gap:6px;width:100%}
#lfDrill .steps span{flex:1;padding:4px;border-radius:99px;font-size:.8rem;font-weight:600;border:1.5px solid color-mix(in srgb,var(--i) 25%,transparent)}
#lfDrill .steps span[aria-current]{background:var(--i);color:var(--s);border-color:var(--i)}
#lfDrill .row{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:14px}
#lfDrill button{font:600 .95rem var(--font-ui,system-ui),sans-serif;min-height:46px;padding:8px 16px;border-radius:99px;border:2px solid var(--i);background:var(--s);color:var(--i);box-shadow:3px 3px 0 var(--sd);cursor:pointer}
#lfDrill button:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--sd)}
#lfDrill button:focus-visible{outline:3px solid var(--a);outline-offset:3px}
#lfDrill button:disabled{opacity:.3;cursor:default}
#lfDrill button.pri{background:var(--a);color:var(--on-a)}
#lfDrill .nav{flex-wrap:nowrap}#lfDrill .nav .main{flex:1}#lfDrill .nav .ar{width:52px;padding:0;font-size:1.4rem;flex:none}
#lfDrill button.x{width:40px;min-height:40px;padding:0;box-shadow:none}
#lfDrill .cast{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:12px;margin-top:14px}
#lfDrill .cast button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 8px;border-radius:18px}
#lfDrill .cast small{opacity:.65;font-weight:500}
#lfDrill label{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:16px;min-height:44px}
#lfDrill input{width:20px;height:20px;accent-color:var(--i)}`;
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

  function shell(title, count, done) {
    if (!dlg) {
      var s = el('style'); s.textContent = css; document.head.appendChild(s);
      dlg = el('dialog'); dlg.id = 'lfDrill';
      dlg.addEventListener('close', halt);
      dlg.addEventListener('keydown', function (e) { e.stopPropagation(); });
      document.body.appendChild(dlg);
    }
    dlg.textContent = '';
    dlg.setAttribute('aria-label', title);
    var hd = el('div', 'hd'), x = btn('✕', function () { dlg.close(); }, 'x'); x.setAttribute('aria-label', 'Tutup');
    hd.append(el('h2', null, title), el('span', 'ct', count || ''), x); dlg.appendChild(hd);
    if (done != null) { var bar = el('div', 'bar'), f = el('i'); f.style.width = done * 100 + '%'; bar.appendChild(f); dlg.appendChild(bar); }
    var bd = el('div', 'bd'); dlg.appendChild(bd);
    if (!dlg.open) dlg.showModal();
    return bd;
  }
  function row(items, cls) { var r = el('div', 'row ' + (cls || '')); items.forEach(function (b) { if (b) r.appendChild(b); }); return r; }
  function view(status, text, cls, tr, extras, main, pass) {
    var bd = shell(NAMES[mode], (i + 1) + ' / ' + limit, (i + 1) / limit);
    var stage = el('div', 'stage' + (main ? ' me' : ''));
    if (pass != null) {
      var steps = el('div', 'steps');
      ['Dengar', 'Samar', 'Baca'].forEach(function (n, k) { var t = el('span', null, n); if (k === pass) t.setAttribute('aria-current', 'step'); steps.appendChild(t); });
      stage.appendChild(steps);
    }
    if (mode === 'role') stage.appendChild(el('div', 'who', spk[i].charAt(0).toUpperCase()));
    var st = el('p', 'st', status); st.setAttribute('role', 'status'); stage.appendChild(st);
    if (cls === 'hide') { var w = el('div', 'wave'); w.setAttribute('aria-hidden', 'true'); for (var k = 0; k < 9; k++) w.appendChild(el('i')); stage.appendChild(w); }
    else stage.appendChild(el('p', 'ln ' + (cls || ''), text));
    if (tr) stage.appendChild(el('p', 'tr', tr));
    var pv = btn('‹', function () { go(i - 1); }, 'ar'); pv.setAttribute('aria-label', 'Baris sebelumnya'); pv.disabled = i === 0;
    var nx = btn('›', function () { go(i + 1); }, 'ar'); nx.setAttribute('aria-label', 'Baris berikutnya');
    bd.append(stage, row(extras));
    bd.appendChild(row([pv, main || btn('Lewati', function () { go(i + 1); }, 'main'), nx], 'nav'));
  }
  var stopBtn = function () { return btn('Tutup', function () { dlg.close(); }); };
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
    var l = lines[i];
    view(['Dengarkan saja', 'Coba tangkap dari teks samar', 'Baca sambil dengar'][pass], l.text, ['hide', 'blur', ''][pass], pass === 2 ? l.tr : '',
      [btn('🔁 Ulang dari awal', function () { blind(0); })], null, pass);
    play(i, function () { timer = setTimeout(function () { if (pass < 2) blind(pass + 1); else go(i + 1); }, pass < 2 ? 500 : 1500); });
  }
  function assignBtn() {
    var known = lines.some(function (l) { return l.spk || l.say !== l.text; });
    if (known) return null;
    return btn('⇄ Ganti pembicara', function () {
      spk[i] = spk[i] === 'A' ? 'B' : 'A';
      var o = {}; spk.forEach(function (s, k) { o[k] = s; });
      try { localStorage.setItem(rolesKey(), JSON.stringify(o)); } catch (e) {}
      go(i);
    });
  }
  function theirs() {
    var l = lines[i], isRole = mode === 'role';
    view(isRole ? spk[i] + ' berbicara…' : 'Dengarkan…', l.say, '', l.tr, [btn('🔁 Ulang', function () { go(i); }), assignBtn()]);
    play(i, function () { if (isRole) timer = setTimeout(function () { go(i + 1); }, 500); else mine(); });
  }
  function mine() {
    var l = lines[i], sec = Math.max(2, (l.end - l.start) * 1.4 + 1.5);
    view('🎤 Giliranmu, ucapkan baris ini', l.say, mode === 'role' && hideMine ? 'blur' : '', l.tr,
      [btn('🔊 Contoh', function () { play(i, function () {}); }), mode === 'role' ? assignBtn() : null],
      btn('Sudah', function () { go(i + 1); }, 'pri main'));
    if (mode === 'shadow') timer = setTimeout(function () { go(i + 1); }, sec * 1000);
  }
  function finish() {
    halt();
    var bd = shell(NAMES[mode], '', 1), stage = el('div', 'stage me');
    stage.append(el('div', 'who', '✓'), el('p', 'ln', 'Selesai, bagus!'), el('p', 'tr', limit + ' baris tuntas'));
    bd.append(stage, row([btn('Ulangi', function () { go(0); }),
      /[?&]from=sesi/.test(location.search) ? btn('Kembali ke sesi', function () { location.href = 'sesi?done=shadow'; }, 'pri') : null, stopBtn()]));
  }
  function pickRole() {
    var bd = shell('Main peran');
    bd.appendChild(el('p', 'st', 'Pilih tokohmu. Baris tokoh lain diputar otomatis.'));
    var cast = el('div', 'cast');
    Array.from(new Set(spk)).slice(0, 8).forEach(function (s) {
      var n = spk.slice(0, limit).filter(function (x) { return x === s; }).length;
      var b = btn('', function () { role = s; go(0); });
      b.append(el('span', 'who', s.charAt(0).toUpperCase()), el('span', null, s), el('small', null, n + ' baris'));
      cast.appendChild(b);
    });
    var lb = el('label'), c = el('input'); c.type = 'checkbox'; c.checked = hideMine; c.onchange = function () { hideMine = c.checked; };
    lb.append(c, document.createTextNode('Samarkan teks giliranku'));
    bd.append(cast, lb);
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
      var bd = shell(NAMES[m]); bd.append(el('p', 'st', limit + ' baris. Dengarkan, lalu tirukan.'), row([btn('Mulai', function () { go(0); }, 'pri'), stopBtn()]));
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
