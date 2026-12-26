/* Learning Fun: timer Pomodoro. Waktunya disimpan sebagai jam selesai di localStorage "lf:pomo",
   jadi tetap benar saat pindah halaman, dimuat ulang, atau tab diperlambat di latar belakang.
   Fokus selesai -> istirahat berjalan otomatis. Istirahat selesai -> menunggu kamu mulai sesi berikutnya.

   LFPomo.state()  { phase:'focus'|'short'|'long', running, left (ms), done (sesi fokus hari ini), cfg }
   LFPomo.start() / pause() / skip() / reset() / setConfig({focus,short,long,every})
   Perubahan memicu window event 'lfp:change'. */
(function () {
  'use strict';
  var KEY = 'lf:pomo', DEF = { focus: 25, short: 5, long: 15, every: 4 }, NAMES = { focus: 'Fokus', short: 'Istirahat', long: 'Istirahat panjang' };
  var today = function () { return new Date().toLocaleDateString('sv'); };
  var num = function (v, max, d) { v = Math.round(+v); return v >= 1 && v <= max ? v : d; };
  function cfgOf(c) { c = c || {}; return { focus: num(c.focus, 120, DEF.focus), short: num(c.short, 60, DEF.short), long: num(c.long, 60, DEF.long), every: num(c.every, 12, DEF.every) }; }
  function load() {
    var s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    s = s && typeof s === 'object' ? s : {};
    var cfg = cfgOf(s.cfg), phase = NAMES[s.phase] ? s.phase : 'focus';
    return { cfg: cfg, phase: phase, end: +s.end || 0, left: +s.left > 0 ? +s.left : cfg[phase] * 60000, d: today(), done: s.d === today() ? +s.done || 0 : 0 };
  }
  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('lfp:change')); } catch (e) {}
    paint();
  }
  function go(s, phase) { s.phase = phase; s.left = s.cfg[phase] * 60000; s.end = 0; }
  function advance(s, counted) {   /* pindah ke fase berikutnya */
    if (s.phase === 'focus') { if (counted) s.done++; go(s, counted && s.done % s.cfg.every === 0 ? 'long' : 'short'); }
    else go(s, 'focus');
  }

  var audio = null;
  function unlock() { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch (e) {} }
  function alarm(text) {
    try {
      unlock();
      [0, 0.35, 0.7].forEach(function (t) {
        var o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + t;
        o.frequency.value = 880; g.gain.setValueAtTime(0.25, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.25);
        o.connect(g); g.connect(audio.destination); o.start(at); o.stop(at + 0.3);
      });
    } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (e) {}
    try { if (window.Notification && Notification.permission === 'granted') new Notification('Pomodoro', { body: text, tag: 'lf-pomo' }); } catch (e) {}
  }
  function check() {
    var s = load();
    if (s.end && Date.now() >= s.end) {
      var ended = s.end, was = s.phase;
      advance(s, true);
      if (was === 'focus') {
        s.end = ended + s.left;                                   /* istirahat mulai otomatis */
        if (Date.now() >= s.end) go(s, 'focus');                  /* halaman lama tertutup: istirahatnya juga sudah lewat */
      }
      save(s);
      if (Date.now() - ended < 60000) alarm(was === 'focus' ? 'Sesi fokus selesai. Saatnya istirahat.' : 'Istirahat selesai. Siap fokus lagi?');
    } else paint();
  }

  var api = window.LFPomo = {
    NAMES: NAMES,
    state: function () { var s = load(); return { phase: s.phase, running: !!s.end, left: s.end ? Math.max(0, s.end - Date.now()) : s.left, done: s.done, cfg: s.cfg }; },
    start: function () {
      unlock();
      try { if (window.Notification && Notification.permission === 'default') Notification.requestPermission(); } catch (e) {}
      var s = load(); if (!s.end) { s.end = Date.now() + s.left; save(s); }
    },
    pause: function () { var s = load(); if (s.end) { s.left = Math.max(1000, s.end - Date.now()); s.end = 0; save(s); } },
    skip: function () { var s = load(), run = !!s.end; advance(s, false); if (run) s.end = Date.now() + s.left; save(s); },
    reset: function () { var s = load(); go(s, 'focus'); save(s); },
    setConfig: function (c) { var s = load(); s.cfg = cfgOf(c); if (!s.end) s.left = s.cfg[s.phase] * 60000; save(s); },
    fmt: function (ms) { var t = Math.ceil(ms / 1000); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); }
  };

  /* penghitung mengambang: hanya tampil saat timer berjalan atau dijeda di tengah jalan */
  var pill = null, menu = null, clock = null, toggle = null;
  function el(t, x) { var e = document.createElement(t); if (x != null) e.textContent = x; return e; }
  function build() {
    var css = el('style', '#lfPomo{position:fixed;right:10px;top:calc(68px + env(safe-area-inset-top,0px));z-index:45;font:600 14px/1 system-ui,sans-serif;display:grid;justify-items:end;gap:6px}' +
      '#lfPomo button,#lfPomo a{font:inherit;border:1px solid #8886;border-radius:999px;background:Canvas;color:CanvasText;padding:9px 13px;cursor:pointer;text-decoration:none;box-shadow:0 3px 10px #0003}' +
      '#lfPomo>div{display:grid;justify-items:end;gap:6px}#lfPomo>div[hidden]{display:none}');
    document.head.appendChild(css);
    pill = el('div'); pill.id = 'lfPomo';
    clock = el('button'); clock.type = 'button'; clock.setAttribute('aria-expanded', 'false');
    menu = el('div'); menu.hidden = true;
    clock.onclick = function () { menu.hidden = !menu.hidden; clock.setAttribute('aria-expanded', String(!menu.hidden)); };
    toggle = el('button'); toggle.type = 'button'; toggle.onclick = function () { if (api.state().running) api.pause(); else api.start(); };
    var skip = el('button', '⏭ Lewati'); skip.type = 'button'; skip.onclick = api.skip;
    var stop = el('button', '⏹ Hentikan'); stop.type = 'button'; stop.onclick = api.reset;
    var set = el('a', '⚙ Atur'); set.href = 'pomodoro';
    menu.append(toggle, skip, stop, set);
    pill.append(clock, menu);
    document.body.appendChild(pill);
  }
  /* ---------- musik relaksasi saat istirahat: dibuat langsung dengan Web Audio (tanpa berkas, bisa offline) ---------- */
  var MKEY = 'lf:pomo-musik', music = null;
  var CHORDS = [[130.81, 196, 329.63], [110, 164.81, 261.63], [87.31, 174.61, 220], [98, 146.83, 246.94]], BELLS = [523.25, 587.33, 659.25, 783.99, 880];
  function musicOn() { try { return localStorage.getItem(MKEY) !== 'off'; } catch (e) { return true; } }
  function note(freq, at, dur, vol, attack) {
    var o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + attack); g.gain.linearRampToValueAtTime(0, at + dur);
    o.connect(g); g.connect(music.out); o.start(at); o.stop(at + dur);
  }
  function chord() {   /* satu akor lembut 8 detik, ditambah beberapa denting */
    var at = audio.currentTime + 0.05;
    CHORDS[music.i++ % CHORDS.length].forEach(function (f) { note(f, at, 10, 0.05, 3); });
    [1.5, 4, 6.5].forEach(function (t) { note(BELLS[Math.floor(Math.random() * BELLS.length)], at + t, 3, 0.025, 0.05); });
  }
  function playMusic(want) {
    if (want && !music) {
      unlock();
      if (!audio || audio.state !== 'running') return;   /* browser menunggu ketukan dulu */
      music = { out: audio.createGain(), i: 0 };
      music.out.connect(audio.destination);
      chord(); music.timer = setInterval(chord, 8000);
      /* beberapa tab terbuka: hanya tab pemegang kunci yang berbunyi */
      if (navigator.locks) {
        var mine = music;
        mine.out.gain.value = 0;
        navigator.locks.request('lf-pomo-musik', function () {
          if (music !== mine) return;
          mine.out.gain.value = 1;
          return new Promise(function (done) { mine.release = done; });
        });
      }
    } else if (!want && music) {
      var old = music; music = null; clearInterval(old.timer);
      if (old.release) old.release();
      old.out.gain.setTargetAtTime(0, audio.currentTime, 0.2);
      setTimeout(function () { old.out.disconnect(); }, 1500);
    }
  }

  /* ---------- layar istirahat: menutupi halaman selama istirahat ---------- */
  var ov = null, ovTitle, ovTime, ovNote, ovMain, ovSkip, ovMusic, resting = false;
  function stopMedia() {
    try { if (window.LFPlayer) LFPlayer.pause(); } catch (e) {}
    try { document.querySelectorAll('audio,video').forEach(function (m) { m.pause(); }); } catch (e) {}
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
    try { document.querySelectorAll('iframe[src*="youtube"]').forEach(function (f) { f.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*'); }); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('lfp:break')); } catch (e) {}   /* pemutar yang punya suara sendiri berhenti di sini */
  }
  function buildOverlay() {
    var css = el('style', '#lfRest{box-sizing:border-box;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;margin:0;border:0;padding:24px;background:#14162b;color:#fff;font:16px/1.5 system-ui,sans-serif;text-align:center}' +
      '#lfRest[open]{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}#lfRest h2{margin:0;font-size:26px}#lfRest p{margin:0;opacity:.75;max-width:22rem}' +
      '#lfRest .tm{font-size:clamp(4rem,24vw,8rem);font-weight:700;line-height:1;font-variant-numeric:tabular-nums}' +
      '#lfRest button{font:600 16px system-ui,sans-serif;min-height:48px;padding:10px 24px;border-radius:14px;border:1px solid #fff6;background:transparent;color:#fff;cursor:pointer}' +
      '#lfRest button.pri{background:#6c47ff;border-color:#6c47ff}');
    document.head.appendChild(css);
    ov = el('dialog'); ov.id = 'lfRest'; ov.setAttribute('aria-labelledby', 'lfRestT');
    ovTitle = el('h2'); ovTitle.id = 'lfRestT';
    ovTime = el('div'); ovTime.className = 'tm'; ovTime.setAttribute('role', 'timer');
    ovNote = el('p');
    ovMain = el('button'); ovMain.type = 'button'; ovMain.className = 'pri';
    ovSkip = el('button'); ovSkip.type = 'button';
    ovMain.onclick = function () {
      if (resting) { if (api.state().running) api.pause(); else api.start(); }
      else { ov.close(); api.start(); }
    };
    ovSkip.onclick = function () { if (resting) { resting = false; ov.close(); api.skip(); } else ov.close(); };
    ovMusic = el('button'); ovMusic.type = 'button';
    ovMusic.onclick = function () {
      var off = !!music;   /* sedang berbunyi -> matikan; selain itu -> putar */
      try { localStorage.setItem(MKEY, off ? 'off' : 'on'); } catch (e) {}
      unlock(); overlay(); setTimeout(overlay, 200);
    };
    ov.addEventListener('cancel', function (e) { if (resting) e.preventDefault(); });   /* Esc tidak menutup istirahat */
    ov.addEventListener('keydown', function (e) { e.stopPropagation(); });
    ov.append(ovTitle, ovTime, ovNote, ovMain, ovMusic, ovSkip);
    document.body.appendChild(ov);
  }
  function overlay() {
    var s = api.state(), rest = s.phase !== 'focus';
    playMusic(rest && s.running && musicOn());
    if (rest) {
      if (!ov) buildOverlay();
      var first = !resting || !ov.open;
      resting = true;
      ovTitle.textContent = s.phase === 'long' ? 'Waktunya istirahat panjang ☕' : 'Waktunya istirahat ☕';
      ovTime.hidden = false; ovTime.textContent = api.fmt(s.left);
      ovNote.textContent = 'Berdiri, regangkan badan, minum air, dan istirahatkan mata.';
      var label = s.running ? '⏸ Jeda' : '▶ Lanjutkan';
      if (ovMain.textContent !== label) ovMain.textContent = label;
      if (ovSkip.textContent !== 'Lewati istirahat') ovSkip.textContent = 'Lewati istirahat';
      ovMusic.hidden = !s.running;
      var mlabel = music ? '🔇 Matikan musik' : '🎵 Putar musik';
      if (ovMusic.textContent !== mlabel) ovMusic.textContent = mlabel;
      if (first) { stopMedia(); if (!ov.open) ov.showModal(); }
    } else if (resting) {   /* istirahat baru saja selesai, atau dihentikan */
      resting = false;
      if (s.running || !s.done) { ov.close(); return; }
      ovTitle.textContent = 'Istirahat selesai';
      ovTime.hidden = true; ovMusic.hidden = true;
      ovNote.textContent = s.done + ' sesi fokus selesai hari ini. Siap lanjut?';
      ovMain.textContent = '▶ Mulai fokus'; ovSkip.textContent = 'Nanti saja';
    } else if (ov && ov.open && s.running) ov.close();   /* sesi fokus dimulai dari tab lain */
  }
  function paint() {
    if (!document.body) return;
    overlay();
    if (document.documentElement.hasAttribute('data-nopomo')) return;
    var s = api.state(), active = s.running || s.phase !== 'focus' || s.left < s.cfg.focus * 60000;
    if (!active) { if (pill) pill.hidden = true; return; }
    if (!pill) build();
    pill.hidden = false;
    clock.textContent = (s.phase === 'focus' ? '🍅 ' : '☕ ') + api.fmt(s.left) + (s.running ? '' : ' ⏸');
    clock.setAttribute('aria-label', 'Pomodoro ' + NAMES[s.phase] + ' ' + api.fmt(s.left));
    toggle.textContent = s.running ? '⏸ Jeda' : '▶ Mulai';
  }
  setInterval(check, 1000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  addEventListener('storage', function (e) { if (e.key === KEY) paint(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check); else check();
})();
