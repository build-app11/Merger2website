/* lf-anim.js: animasi Learning Fun. Hapus baris <script> di index.html untuk mematikannya.
   Teks halaman tidak diubah (aman untuk terjemahan), dan "kurangi gerakan" di perangkat dihormati. */
(() => {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const canAnimate = 'animate' in Element.prototype && 'IntersectionObserver' in window;
  if (calm || !canAnimate) return;

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const make = (tag, cls, parent) => { const n = document.createElement(tag); n.className = cls; n.setAttribute('aria-hidden', 'true'); parent.appendChild(n); return n; };
  const COLORS = ['var(--yellow)', 'var(--coral)', 'var(--blue)', 'var(--mint)', 'var(--purple)'];
  const EASE = 'cubic-bezier(.2,.9,.25,1.25)';

  const style = document.createElement('style');
  style.textContent = `
.lfa-bar { position: fixed; left: 0; top: 0; z-index: 30; width: 100%; height: 5px; transform-origin: 0 50%; transform: scaleX(0); background: linear-gradient(90deg, var(--yellow), var(--coral), var(--purple), var(--blue), var(--mint)); pointer-events: none; }
.lfa-sky { position: absolute; inset: 0; z-index: -2; pointer-events: none; }
.lfa-sym { position: absolute; font-family: var(--font-ipa); color: var(--ipa); opacity: .22; line-height: 1; translate: var(--px, 0) var(--py, 0); transition: translate .5s ease-out; }
.lfa-sym i { display: block; font-style: normal; animation: lfa-float var(--d) ease-in-out var(--w) infinite alternate; }
.hero .blob { animation: lfa-blob 7s ease-in-out infinite alternate; }
.hero .b2 { animation-duration: 9s; animation-delay: -3s; }
.hero .b3 { animation-duration: 6s; animation-delay: -1s; }
.hero .sticker { animation: lfa-wiggle 3.2s ease-in-out infinite; }
.hero.lfa-off *, .lfa-hidden .hero * { animation-play-state: paused !important; }
.lfa-squiggle { display: block; width: min(320px, 70%); height: 18px; margin-top: 8px; overflow: visible; }
.lfa-squiggle path { fill: none; stroke: var(--coral); stroke-width: 6; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 1; animation: lfa-draw 1s ease-out .7s forwards; }
.cta .btn-primary { position: relative; overflow: hidden; }
.cta .btn-primary::after { content: ""; position: absolute; top: 0; bottom: 0; width: 40%; left: -60%; transform: skewX(-20deg); background: linear-gradient(90deg, transparent, rgba(255,255,255,.75), transparent); animation: lfa-shine 3.8s ease-in-out 1.5s infinite; pointer-events: none; }
.dw { transition: background-color .18s ease, translate .25s ${EASE}, rotate .25s ${EASE}; }
.dw:hover { translate: 0 -5px; rotate: -2deg; }
.dw.on { animation: lfa-pop .4s ${EASE}; }
.step:hover .ico { animation: lfa-wiggle .7s ease-in-out; }
.play, .card .go { transition: scale .25s ${EASE}; }
.card:hover .play { scale: 1.18; }
.card:hover .go { scale: 1.07; }
.media img { transition: scale .5s ease; }
.card:hover .media img { scale: 1.07; }
.card.audio:hover .wave line { animation: lfa-eq .7s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
.card.audio:hover .wave line:nth-child(even) { animation-delay: -.35s; }
.lfa-bit { position: fixed; z-index: 40; width: 12px; height: 12px; margin: -6px; border: 2px solid var(--line); pointer-events: none; }
@media (max-width: 900px) { .lfa-sym { opacity: .13; } }
@keyframes lfa-float { from { transform: translateY(-14px) rotate(-10deg); } to { transform: translateY(16px) rotate(12deg); } }
@keyframes lfa-blob { to { translate: -14px 20px; scale: 1.12; } }
@keyframes lfa-wiggle { 0%, 70%, 100% { rotate: 0deg; } 76% { rotate: -9deg; } 84% { rotate: 7deg; } 92% { rotate: -3deg; } }
@keyframes lfa-draw { to { stroke-dashoffset: 0; } }
@keyframes lfa-shine { 0% { left: -60%; } 35%, 100% { left: 130%; } }
@keyframes lfa-pop { 40% { scale: 1.16; } }
@keyframes lfa-eq { to { transform: scaleY(.35); } }

/* ===== Kartu: wow ===== */
.card { transition: transform .14s ease, box-shadow .14s ease, scale .35s ease, opacity .35s ease, filter .35s ease; }
.card::before { content: ""; position: absolute; inset: 0; z-index: 4; pointer-events: none; opacity: 0; transition: opacity .25s ease;
  background: radial-gradient(circle at var(--gx, 50%) var(--gy, 0%), rgba(255,255,255,.62), rgba(255,255,255,0) 52%); mix-blend-mode: soft-light; }
.card:hover::before { opacity: 1; }
@media (hover: hover) and (pointer: fine) {
  .grid:has(a.card:hover) > li:not(:hover) a.card { scale: .965; opacity: .82; filter: saturate(.75); }
}
.card .media :is(img, .big), .card .photo, .card .disc, .card .play { translate: calc(var(--tx, 0) * -12px) calc(var(--ty, 0) * -12px); }
.card .media img { transition: scale .5s ease, translate .2s ease-out; }
.card .media .big, .card .photo, .card .disc { transition: translate .2s ease-out, transform .4s ease; }
.card .play { transition: scale .25s ${EASE}, translate .2s ease-out; }
.card:hover .media .big { animation: lfa-glyph .7s ${EASE}; }
.card:hover .badge i { animation: lfa-spin360 .8s ${EASE}; }
.card:hover .pill { animation: lfa-hop .5s ${EASE} both; }
.card:hover .pill:nth-child(2) { animation-delay: .06s; } .card:hover .pill:nth-child(3) { animation-delay: .12s; } .card:hover .pill:nth-child(4) { animation-delay: .18s; }
.card .go { transition: scale .25s ${EASE}, translate .25s ${EASE}, rotate .25s ${EASE}, box-shadow .2s ease; }
.card:hover .go { translate: 5px 0; rotate: -2deg; box-shadow: 3px 3px 0 var(--shadow); }
.card .go::after { content: "\\2192"; display: inline-block; width: 0; margin-left: 0; overflow: hidden; opacity: 0; vertical-align: bottom; transition: width .25s ease, margin-left .25s ease, opacity .25s ease; }
.card:hover .go::after { width: 1.1em; margin-left: 6px; opacity: 1; }
.pill.new { animation: lfa-wiggle 3.2s ease-in-out infinite, lfa-glow 2.4s ease-in-out infinite; }
.card:hover .play::after { content: ""; position: absolute; inset: -2.5px; border: 2.5px solid var(--yellow); border-radius: 50%; animation: lfa-ping 1.1s ease-out infinite; }
.card.read::after { transition: width .3s ${EASE}, height .3s ${EASE}; }
.card.read:hover::after { width: 48px; height: 48px; }
.card.read:hover .rtop { animation: lfa-lines 1.2s linear infinite; }
.card.audio:hover .atop { animation: lfa-dots 1.2s linear infinite; }
.card.audio:hover .disc { transform: none; animation: lfa-disc 2.6s linear infinite; }
@keyframes lfa-glyph { 0% { scale: 1; rotate: 0deg; } 35% { scale: 1.3; rotate: -10deg; } 100% { scale: 1; rotate: 0deg; } }
@keyframes lfa-spin360 { to { rotate: 360deg; } }
@keyframes lfa-hop { 0% { translate: 0 0; } 40% { translate: 0 -6px; rotate: -4deg; } 100% { translate: 0 0; } }
@keyframes lfa-glow { 0%, 100% { box-shadow: 0 0 0 0 rgba(255,200,40,0); } 50% { box-shadow: 0 0 0 5px rgba(255,200,40,.45); } }
@keyframes lfa-ping { to { scale: 1.55; opacity: 0; } }
@keyframes lfa-lines { to { background-position: 0 24px; } }
@keyframes lfa-dots { to { background-position: 14px 14px; } }
@keyframes lfa-disc { to { rotate: 360deg; } }

/* ===== Tetap hidup setelah digulir ===== */
.grid > li > a.card { animation: lfa-idle 4.5s ease-in-out infinite alternate; }
.grid > li:nth-child(3n+2) > a.card { animation-delay: -1.5s; animation-duration: 5.2s; }
.grid > li:nth-child(3n) > a.card { animation-delay: -3s; animation-duration: 4s; }
.grid > li > a.card:hover, .grid > li > a.card:focus-visible { animation-play-state: paused; }
@supports (animation-timeline: view()) {
  .card .media .big { animation: lfa-scrollpop linear both; animation-timeline: view(); }
  .card .disc { animation: lfa-scrollspin linear both; animation-timeline: view(); }
  .card .photo { animation: lfa-scrollsway linear both; animation-timeline: view(); }
  .card:hover .media .big { animation: lfa-glyph .7s ${EASE}; }
  .card.audio:hover .disc { animation: lfa-disc 2.6s linear infinite; }
}
@keyframes lfa-idle { from { translate: 0 0; } to { translate: 0 -6px; } }
@keyframes lfa-scrollpop { 0% { scale: .75; rotate: -10deg; } 50% { scale: 1.08; rotate: 0deg; } 100% { scale: .75; rotate: 10deg; } }
@keyframes lfa-scrollspin { from { rotate: -120deg; } to { rotate: 120deg; } }
@keyframes lfa-scrollsway { from { rotate: -8deg; } to { rotate: 8deg; } }
`;
  document.head.appendChild(style);

  /* Garis progres gulir */
  const bar = make('div', 'lfa-bar', document.body);
  let queued = false;
  const paintBar = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(paintBar); } }, { passive: true });
  paintBar();

  /* Hero: simbol IPA melayang, garis bawah judul, dan masuk berurutan */
  const hero = $('.hero');
  if (hero) {
    const sky = make('div', 'lfa-sky', hero);
    // [simbol, kiri%, atas%, ukuran rem, kedalaman]
    const syms = [['ə', 40, 2, 3, 14], ['ʃ', 44, 70, 3.6, 24], ['θ', 30, 84, 2.4, 10], ['æ', 49, 30, 2.6, 18], ['ŋ', 92, 82, 3.2, 22], ['ð', 12, 90, 2.8, 16], ['ʒ', 56, 0, 2.2, 12]];
    const layers = syms.map(([ch, x, y, size, depth], i) => {
      const s = make('span', 'lfa-sym', sky);
      s.style.cssText = `left:${x}%;top:${y}%;font-size:${size}rem`;
      const inner = make('i', '', s);
      inner.textContent = ch;
      inner.style.setProperty('--d', `${4 + (i % 4)}s`);
      inner.style.setProperty('--w', `${-i * .9}s`);
      return [s, depth];
    });
    if (fine) hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
      layers.forEach(([s, d]) => { s.style.setProperty('--px', `${-dx * d * 2}px`); s.style.setProperty('--py', `${-dy * d * 2}px`); });
    });

    const h1 = $('h1', hero);
    if (h1) h1.insertAdjacentHTML('afterend', '<svg class="lfa-squiggle" viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 12Q28 2 52 10T100 10T148 10T196 10T244 10T296 8"/></svg>');

    [...hero.querySelectorAll('h1, .lede, .cta, .demo')].forEach((el, i) => el.animate(
      [{ opacity: 0, translate: '0 34px' }, { opacity: 1, translate: '0 0' }],
      { duration: 700, delay: i * 130, easing: EASE, fill: 'backwards' }));

    new IntersectionObserver(([en]) => hero.classList.toggle('lfa-off', !en.isIntersecting)).observe(hero);
  }
  document.addEventListener('visibilitychange', () => document.documentElement.classList.toggle('lfa-hidden', document.hidden));

  /* Muncul saat digulir: sekali saja per elemen, jadi tidak berkedip saat mencari atau memfilter */
  const seen = new Set();
  let batchIndex = 0;
  let batch = 0, batchTimer = 0;
  const reveal = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) { en.target.lfaIn = false; return; }   // keluar layar: nanti saat masuk lagi, animasi diulang
    if (en.target.lfaIn) return;
    en.target.lfaIn = true;
    clearTimeout(batchTimer);
    batchTimer = setTimeout(() => { batch = 0; }, 120);
    const delay = Math.min(batch++, 6) * 90;
    if (en.target.lfaAnim) { en.target.lfaAnim.effect.updateTiming({ delay }); en.target.lfaAnim.play(); }
    const c = en.target.firstElementChild;
    if (c && c.matches('a.card')) {
      // bayangan "distempel" setelah kartu mendarat, lalu isi kartu muncul berurutan
      c.animate([{ boxShadow: '0 0 0 0 var(--shadow)' }, { boxShadow: '6px 6px 0 0 var(--shadow)' }], { duration: 520, delay: delay + 380, easing: EASE, fill: 'backwards' });
      $$('.photo, .disc, .media .big', c).forEach(n => n.animate([{ scale: .2, rotate: '-40deg', opacity: 0 }, { scale: 1, rotate: '0deg', opacity: 1 }], { duration: 650, delay: delay + 250, easing: EASE, fill: 'backwards' }));
      $$('.badge, .meta, .pill, .t, .desc, .tag, .go, .play', c).forEach((n, i) => n.animate([{ scale: .5, opacity: 0, translate: '0 10px' }, { scale: 1, opacity: 1, translate: '0 0' }], { duration: 450, delay: delay + 420 + i * 45, easing: EASE, fill: 'backwards' }));
    }
  }), { rootMargin: '0px 0px -6% 0px' });
  const watch = (el, key) => {
    if (seen.has(key)) return;
    seen.add(key);
    const isCard = !!(el.firstElementChild && el.firstElementChild.matches('a.card'));
    const tilt = (batchIndex++ % 2 ? 1 : -1) * 6;
    el.lfaAnim = el.animate(isCard
      ? [{ opacity: 0, translate: '0 90px', rotate: `${tilt}deg`, scale: '.82' }, { opacity: 1, translate: '0 0', rotate: '0deg', scale: '1' }]
      : [{ opacity: 0, translate: '0 46px', scale: '.94' }, { opacity: 1, translate: '0 0', scale: '1' }],
      { duration: isCard ? 800 : 620, easing: EASE, fill: 'backwards' });
    el.lfaAnim.pause();
    reveal.observe(el);
  };
  $$('.how h2, .how-lede, .step, .browse-head h2').forEach(el => watch(el, el));
  const list = $('#list');
  if (list) {
    const scan = () => $$('a.card[data-path]', list).forEach(a => watch(a.parentElement, a.dataset.path));
    new MutationObserver(scan).observe(list, { childList: true });
    scan();
  }

  /* Kilau dan isi kartu bergeser halus mengikuti kursor (hanya mouse). Kartu sendiri tidak dimiringkan. */
  if (fine && list) {
    let current = null;
    const reset = () => {
      if (!current) return;
      ['--gx', '--gy', '--tx', '--ty'].forEach(k => current.style.removeProperty(k));
      current = null;
    };
    list.addEventListener('pointermove', e => {
      const card = e.target.closest('a.card');
      if (card !== current) reset();
      if (!card) return;
      current = card;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      card.style.setProperty('--gx', `${(x + .5) * 100}%`);
      card.style.setProperty('--gy', `${(y + .5) * 100}%`);
      card.style.setProperty('--tx', x.toFixed(3));
      card.style.setProperty('--ty', y.toFixed(3));
    });
    list.addEventListener('pointerleave', reset);
  }

  /* Percikan warna saat menekan kata, tombol utama, chip, atau suka/simpan */
  document.addEventListener('click', e => {
    const t = e.target.closest('.dw, #demo-play, .cta .btn, .chip, .qb');
    if (!t) return;
    const r = t.getBoundingClientRect();
    const cx = e.clientX || r.left + r.width / 2, cy = e.clientY || r.top + r.height / 2; // klik lewat keyboard
    for (let i = 0; i < 12; i++) {
      const bit = make('span', 'lfa-bit', document.body);
      const a = (i / 12) * Math.PI * 2 + Math.random() * .4, d = 36 + Math.random() * 46;
      bit.style.cssText = `left:${cx}px;top:${cy}px;background:${COLORS[i % 5]};border-radius:${i % 2 ? '50%' : '3px'}`;
      bit.animate(
        [{ translate: '0 0', scale: '1', rotate: '0deg', opacity: 1 }, { translate: `${Math.cos(a) * d}px ${Math.sin(a) * d + 22}px`, scale: '.3', rotate: '220deg', opacity: 0 }],
        { duration: 650, easing: 'cubic-bezier(.15,.8,.35,1)', fill: 'forwards' }).onfinish = () => bit.remove();
    }
  }, true);
})();

/* ===== Dekorasi. Tetap tampil (diam) saat "kurangi gerakan" aktif. ===== */
(() => {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = s => document.querySelector(s);
  const COLORS = ['var(--yellow)', 'var(--coral)', 'var(--blue)', 'var(--mint)', 'var(--purple)'];
  const make = (tag, cls, parent) => { const n = document.createElement(tag); n.className = cls; n.setAttribute('aria-hidden', 'true'); n.setAttribute('translate', 'no'); n.setAttribute('data-no-i18n', ''); parent.appendChild(n); return n; };

  const style = document.createElement('style');
  style.textContent = `
body { background-image: radial-gradient(color-mix(in srgb, var(--ink) 11%, transparent) 1.4px, transparent 1.8px); background-size: 26px 26px; }

/* pita berjalan */
.lfd-ribbons { position: relative; height: 170px; margin: -12px 0 -8px; overflow: hidden; }
.lfd-rib { position: absolute; left: -5%; width: 110%; overflow: hidden; border-block: 2.5px solid var(--line); background: var(--yellow); color: var(--on); }
.lfd-rib.a { top: 52px; rotate: -2.5deg; }
.lfd-rib.b { top: 58px; rotate: 2.5deg; background: var(--purple); }
.lfd-track { display: flex; width: max-content; animation: lfd-run 28s linear infinite; }
.lfd-rib.b .lfd-track { animation-direction: reverse; animation-duration: 36s; }
.lfd-track span { flex: none; padding: 9px 0; font: 700 1.35rem var(--font-display); white-space: nowrap; }
.lfd-track span b { display: inline-block; margin: 0 22px; }

/* latar berwarna bergelombang di bagian cara belajar */
.how { position: relative; isolation: isolate; padding-top: 56px; }
.how::before { content: ""; position: absolute; z-index: -1; inset: 0 auto 28px 50%; width: 100vw; translate: -50% 0; background: color-mix(in srgb, var(--mint) 24%, var(--bg));
  --wave: radial-gradient(22px at 50% 0, #0000 98%, #000) 0 0 / 56px 100%; -webkit-mask: var(--wave); mask: var(--wave); }
.step { position: relative; }
.step:nth-child(1) { rotate: -1.6deg; } .step:nth-child(2) { rotate: 1.4deg; } .step:nth-child(3) { rotate: -1deg; }
.step::before { content: ""; position: absolute; top: -13px; left: 50%; width: 92px; height: 26px; translate: -50% 0; rotate: -4deg; border: 2px solid var(--line); background: repeating-linear-gradient(45deg, var(--c) 0 8px, var(--surface) 8px 16px); }

/* stiker dan coretan */
.lfd-host { position: relative; isolation: isolate; }
.lfd-doodle { position: absolute; z-index: -1; pointer-events: none; line-height: 0; }
.lfd-doodle svg { overflow: visible; stroke: var(--line); stroke-width: 2.2; stroke-linejoin: round; stroke-linecap: round; animation: lfd-spin var(--d) ease-in-out var(--w) infinite alternate; }
.lfd-bubble { position: absolute; z-index: 2; padding: 5px 14px; border: 2.5px solid var(--line); border-radius: 18px 18px 18px 4px; background: var(--c); color: var(--on); box-shadow: 3px 3px 0 var(--shadow); font: 700 1.05rem var(--font-display); pointer-events: none; animation: lfd-bob 3.4s ease-in-out var(--w) infinite alternate; }

/* maskot "Bibo" */
.lfd-pal { position: absolute; left: 34px; top: -66px; width: 82px; height: 74px; padding: 0; border: 0; background: none; cursor: pointer; z-index: 3; animation: lfd-hop 2.6s ease-in-out infinite; }
.lfd-pal svg { display: block; width: 100%; height: 100%; overflow: visible; }
.lfd-eye { transform-box: fill-box; transform-origin: center; animation: lfd-blink 4s infinite; }
.lfd-pupil { translate: var(--ex, 0) var(--ey, 0); }
.lfd-say { position: absolute; left: 90px; top: -4px; padding: 3px 12px; border: 2.5px solid var(--line); border-radius: 999px; background: var(--surface); color: var(--ink); font: 700 1rem var(--font-display); white-space: nowrap; }

.browse-head h2::before { content: "✦"; margin-right: 10px; color: var(--coral); }
.browse-head h2::after { content: "✦"; margin-left: 10px; color: var(--purple); }
.foot { position: relative; padding-top: 70px; text-align: center; }
.foot::before { content: ""; position: absolute; left: 0; right: 0; top: 16px; height: 34px; background: radial-gradient(circle 11px, var(--coral) 96%, #0000) 0 50% / 110px 100%, radial-gradient(circle 8px, var(--blue) 96%, #0000) 36px 50% / 110px 100%, linear-gradient(var(--yellow), var(--yellow)) 76px 50% / 18px 18px; background-repeat: repeat-x, repeat-x, no-repeat; }
.lfd-trail { position: fixed; z-index: 35; margin: -7px; font-size: 14px; line-height: 1; pointer-events: none; }
.lfd-conf { position: fixed; z-index: 45; top: -16px; width: 10px; height: 16px; pointer-events: none; }
@media (max-width: 900px) { .lfd-wide { display: none; } .hero .demo { margin-top: 46px; } }
@keyframes lfd-run { to { transform: translateX(-50%); } }
@keyframes lfd-spin { from { rotate: -18deg; scale: .85; } to { rotate: 22deg; scale: 1.1; } }
@keyframes lfd-bob { to { translate: 0 -12px; rotate: 4deg; } }
@keyframes lfd-hop { 0%, 72%, 100% { translate: 0 0; } 82% { translate: 0 -14px; } 90% { translate: 0 2px; } }
@keyframes lfd-blink { 0%, 93%, 100% { transform: scaleY(1); } 96% { transform: scaleY(.1); } }
`;
  document.head.appendChild(style);

  const hero = $('.hero');

  /* Pita berjalan */
  if (hero) {
    const wrap = make('div', 'lfd-ribbons', document.body);
    hero.after(wrap);
    const ribbon = (cls, words) => {
      const track = make('div', 'lfd-track', make('div', `lfd-rib ${cls}`, wrap));
      const html = words.map(w => `${w}<b>★</b>`).join('').repeat(2);
      track.innerHTML = `<span>${html}</span><span>${html}</span>`; // dua salinan agar mulus
    };
    ribbon('b', ['/həˈloʊ/', '/θæŋk juː/', '/ˈwʌndərfəl/', '/ɡreɪt/']);
    ribbon('a', ['Hello!', '¡Hola!', 'Bonjour!', 'Hallo!', 'Ciao!', 'Olá!']);
  }

  /* Coretan: bintang, kilau, cincin, zigzag */
  const SHAPES = {
    star: c => `<path fill="${c}" d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/>`,
    spark: c => `<path fill="${c}" d="M12 1c1 7 4 10 11 11-7 1-10 4-11 11-1-7-4-10-11-11 7-1 10-4 11-11z"/>`,
    ring: c => `<path fill="${c}" fill-rule="evenodd" d="M12 2a10 10 0 1 0 .1 0zM12 8a4 4 0 1 1-.1 0z"/>`,
    zig: c => `<path fill="none" style="stroke:${c};stroke-width:3.5" d="M1 15l5-6 5 6 5-6 5 6"/>`
  };
  const scatter = (host, items) => {
    if (!host) return;
    host.classList.add('lfd-host');
    items.forEach(([shape, pos, size, color, wide], i) => {
      const d = make('span', `lfd-doodle${wide ? ' lfd-wide' : ''}`, host);
      d.style.cssText = pos;
      d.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" style="--d:${2.5 + i % 3}s;--w:${-i * .7}s">${SHAPES[shape](COLORS[color])}</svg>`;
    });
  };
  scatter(hero, [['star', 'left:-38px;top:42%', 30, 0, 1], ['spark', 'left:40%;top:1%', 34, 1], ['ring', 'left:52%;bottom:14%', 30, 2, 1], ['zig', 'left:24%;bottom:2%', 54, 4], ['spark', 'right:-8px;top:52%', 42, 3, 1], ['star', 'right:30%;top:3%', 26, 4, 1], ['ring', 'left:2%;bottom:4%', 22, 1, 1]]);
  scatter($('.how'), [['star', 'right:6%;top:36px', 46, 0], ['spark', 'right:20%;top:70px', 26, 4, 1], ['zig', 'right:30%;top:40px', 60, 1, 1], ['ring', 'left:-18px;bottom:40px', 34, 2, 1]]);
  scatter($('.browse'), [['spark', 'right:2%;top:-18px', 36, 2], ['star', 'left:-30px;top:30%', 30, 3, 1], ['zig', 'right:-36px;top:55%', 50, 4, 1]]);

  /* Balon kata */
  if (hero) [['Hi!', 'right:15%;top:7%', 3, 1], ['Wow!', 'left:47%;top:58%', 1, 1], ['/kuːl/', 'right:14%;bottom:6%', 4, 0]].forEach(([text, pos, color, wide], i) => {
    const b = make('span', `lfd-bubble${wide ? ' lfd-wide' : ''}`, hero);
    b.textContent = text;
    b.style.cssText = `${pos};--c:${COLORS[color]};--w:${-i}s`;
  });

  const confetti = (n = 90) => {
    if (calm || !document.body.animate) return;
    for (let i = 0; i < n; i++) {
      const c = make('span', 'lfd-conf', document.body);
      c.style.cssText = `left:${Math.random() * 100}vw;background:${COLORS[i % 5]};border-radius:${i % 3 ? '2px' : '50%'}`;
      c.animate([{ translate: '0 0', rotate: '0deg' }, { translate: `${Math.random() * 160 - 80}px ${innerHeight + 40}px`, rotate: `${Math.random() * 900 - 450}deg` }],
        { duration: 1600 + Math.random() * 1400, delay: Math.random() * 400, easing: 'cubic-bezier(.3,.3,.7,1)', fill: 'both' }).onfinish = () => c.remove();
    }
  };

  /* Maskot di atas kotak contoh: mata mengikuti kursor, klik untuk confetti */
  const demo = $('.demo');
  if (demo) {
    const pal = document.createElement('button');
    pal.type = 'button';
    pal.className = 'lfd-pal';
    pal.setAttribute('aria-label', 'Bibo');
    pal.setAttribute('data-no-i18n', '');
    const eye = x => `<g class="lfd-eye"><circle cx="${x}" cy="27" r="9" fill="#fff" stroke="#14162B" stroke-width="2.5"/><circle class="lfd-pupil" cx="${x}" cy="28" r="4" fill="#14162B"/></g>`;
    pal.innerHTML = `<svg viewBox="0 0 82 74" aria-hidden="true"><path d="M14 4h54a10 10 0 0 1 10 10v36a10 10 0 0 1-10 10H38L20 72V60h-6A10 10 0 0 1 4 50V14A10 10 0 0 1 14 4z" style="fill:var(--blue);stroke:var(--line)" stroke-width="3" stroke-linejoin="round"/>${eye(29)}${eye(53)}<path d="M30 43q11 12 22 0z" fill="#14162B"/><g fill="#FF6B5E"><circle cx="16" cy="42" r="4"/><circle cx="66" cy="42" r="4"/></g></svg>`;
    const say = make('span', 'lfd-say', pal);
    say.textContent = 'Hi!';
    demo.appendChild(pal);
    const words = ['Nice!', 'Great!', 'Yay!', 'Awesome!', 'You can do it!'];
    let k = 0;
    pal.addEventListener('click', () => { say.textContent = words[k++ % words.length]; confetti(); });
    if (fine && !calm) addEventListener('pointermove', e => {
      const r = pal.getBoundingClientRect();
      const a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2);
      pal.style.setProperty('--ex', `${Math.cos(a) * 3.5}px`);
      pal.style.setProperty('--ey', `${Math.sin(a) * 3.5}px`);
    }, { passive: true });
  }

  /* Jejak kilau mengikuti mouse */
  if (fine && !calm) {
    let last = 0, n = 0;
    addEventListener('pointermove', e => {
      if (e.timeStamp - last < 70) return;
      last = e.timeStamp;
      const s = make('span', 'lfd-trail', document.body);
      s.textContent = '✦';
      s.style.cssText = `left:${e.clientX + 10}px;top:${e.clientY + 12}px;color:${COLORS[n++ % 5]}`;
      s.animate([{ translate: '0 0', scale: '1', opacity: 1 }, { translate: '0 22px', scale: '.2', rotate: '180deg', opacity: 0 }], { duration: 600, fill: 'forwards' }).onfinish = () => s.remove();
    }, { passive: true });
  }

  /* Confetti sekali sehari saat tantangan harian selesai */
  const dash = $('#dash');
  if (dash) {
    const check = () => {
      if (!dash.querySelector('.chal.done')) return;
      try {
        const today = new Date().toDateString();
        if (localStorage.getItem('lf:confetti') === today) return;
        localStorage.setItem('lf:confetti', today);
      } catch (e) { return; }
      confetti(140);
    };
    new MutationObserver(check).observe(dash, { childList: true });
    check();
  }
})();

/* ===== Lapisan pustaka: GSAP + ScrollTrigger, Lenis, tsParticles, confetti.
   Pustaka dimuat dari CDN oleh file ini sendiri, jadi index.html tidak perlu diubah.
   Dilewati jika "kurangi gerakan" aktif; jika CDN gagal, halaman tetap jalan dengan animasi di atas. ===== */
(() => {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const HEX = ['#FFD23F', '#FF6B5E', '#4C84FF', '#2ED3A0', '#A07CFA'];
  const CDN = {
    gsap: 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
    st: 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js',
    lenis: 'https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js',
    particles: 'https://cdn.jsdelivr.net/npm/@tsparticles/slim@3.5.0/tsparticles.slim.bundle.min.js',
    confetti: 'https://cdn.jsdelivr.net/npm/@tsparticles/confetti@3.5.0/tsparticles.confetti.bundle.min.js'
  };
  const load = src => new Promise(res => {
    const s = document.createElement('script');
    s.src = src; s.async = false; s.onload = () => res(true); s.onerror = () => res(false);
    document.head.appendChild(s);
  });
  const ready = fn => document.readyState === 'loading' ? addEventListener('DOMContentLoaded', fn) : fn();

  const css = document.createElement('style');
  css.textContent = `
html.lenis, html.lenis body { height: auto; }
.lenis.lenis-smooth { scroll-behavior: auto !important; }
#lfpParticles { position: absolute; inset: 0; z-index: -1; pointer-events: none; }`;
  document.head.appendChild(css);

  ready(async () => {
    const okG = await load(CDN.gsap) && await load(CDN.st);
    const [okL, okP, okC] = await Promise.all([load(CDN.lenis), load(CDN.particles), load(CDN.confetti)]);

    /* GSAP + ScrollTrigger */
    if (okG && window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);

      // Header masuk dari atas, lalu kata-kata IPA di kotak contoh memantul satu per satu
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.brand, .nav a, .right .icon-btn', { y: -24, opacity: 0, duration: 0.6, stagger: 0.06, clearProps: 'transform,opacity' })
        .from('.demo .dw', { scale: 0, y: 24, rotate: () => gsap.utils.random(-25, 25), duration: 0.7, stagger: 0.08, ease: 'elastic.out(1, 0.6)', clearProps: 'transform' }, 0.7);

      // Blob hero bergeser pelan saat digulir (CSS di atas sudah membuatnya melayang)
      $$('.hero .blob').forEach((b, i) => gsap.to(b, { yPercent: -40 - i * 30, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } }));

      // Scroll halus (Lenis), sinkron dengan ScrollTrigger
      if (okL && window.Lenis) {
        const lenis = new Lenis({ lerp: 0.1, anchors: true,
          prevent: n => !!(n.closest && n.closest('dialog,[role=dialog],#lfSrs,.tagrow,select')) });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(t => lenis.raf(t * 1000));
        gsap.ticker.lagSmoothing(0);
        // tombol "kembali ke atas" memakai scrollTo smooth bawaan; arahkan ke Lenis supaya tidak bentrok
        const nativeScrollTo = window.scrollTo.bind(window);
        window.scrollTo = (a, b) => (a && typeof a === 'object' && a.behavior === 'smooth')
          ? lenis.scrollTo(a.top || 0) : nativeScrollTo(a, b);
      }
    }

    /* Partikel warna-warni di belakang hero (tsParticles) */
    const hero = $('.hero');
    if (okP && window.tsParticles && hero) {
      const host = document.createElement('div');
      host.id = 'lfpParticles'; host.setAttribute('aria-hidden', 'true'); host.setAttribute('data-no-i18n', '');
      hero.prepend(host);
      tsParticles.load({ id: 'lfpParticles', options: {
        fullScreen: { enable: false }, fpsLimit: 60, detectRetina: true,
        particles: { number: { value: innerWidth < 640 ? 10 : 20, density: { enable: false } }, color: { value: HEX }, shape: { type: 'circle' },
          opacity: { value: { min: 0.3, max: 0.6 } }, size: { value: { min: 3, max: 8 } },
          move: { enable: true, speed: 0.8, direction: 'top', random: true, outModes: { default: 'out' } } },
        interactivity: { detectsOn: 'window', events: { onHover: { enable: true, mode: 'repulse' } }, modes: { repulse: { distance: 90, duration: 0.4 } } }
      } }).catch(() => {});
    }

    /* Confetti dari tombol "Dengarkan kalimat" */
    const play = $('#demo-play');
    if (okC && window.confetti && play) play.addEventListener('click', () => {
      const r = play.getBoundingClientRect();
      confetti({ particleCount: 70, spread: 75, startVelocity: 35, colors: HEX, zIndex: 30,
        origin: { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight } });
    });
  });
})();
