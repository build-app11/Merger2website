/* lf-wow.js: lapisan animasi tambahan Learning Fun (GSAP SplitText/ScrambleText/ScrollTrigger, Anime.js, Matter.js, Vanilla-Tilt).
   Dimuat dari CDN. Hapus baris <script src="lf-wow.js"> di index.html untuk mematikan. Menghormati "kurangi gerakan". */
(() => {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const J = 'https://cdn.jsdelivr.net/npm/';
  const SRC = { split: J + 'gsap@3.13.0/dist/SplitText.min.js', scr: J + 'gsap@3.13.0/dist/ScrambleTextPlugin.min.js',
    anime: J + 'animejs@3.2.2/lib/anime.min.js', matter: J + 'matter-js@0.20.0/build/matter.min.js', tilt: J + 'vanilla-tilt@1.8.1/dist/vanilla-tilt.min.js' };
  const load = src => new Promise(r => { const s = document.createElement('script'); s.src = src; s.onload = () => r(1); s.onerror = () => r(0); document.head.appendChild(s); });
  const make = (tag, cls, parent) => { const n = document.createElement(tag); n.className = cls; n.setAttribute('aria-hidden', 'true'); n.setAttribute('data-no-i18n', ''); parent.appendChild(n); return n; };
  const COL = ['--yellow', '--coral', '--blue', '--mint', '--purple'];

  const css = document.createElement('style');
  css.textContent = `
.lfw-curtain { position: fixed; inset: 0; z-index: 100; display: flex; pointer-events: all; }
.lfw-curtain i { flex: 1; border-right: 2.5px solid var(--line); }
.lfw-curtain b { position: fixed; left: 50%; top: 50%; translate: -50% -50%; padding: 14px 28px; border: 2.5px solid var(--line); border-radius: 22px; background: var(--surface); color: var(--ink); box-shadow: 6px 6px 0 var(--shadow); font: 700 clamp(1.6rem, 6vw, 2.6rem) var(--font-display); white-space: nowrap; }
.lfw-ring { position: fixed; left: 0; top: 0; z-index: 60; width: 40px; height: 40px; margin: -20px; border: 2.5px solid var(--coral); border-radius: 50%; pointer-events: none; opacity: 0; }
.btn, .icon-btn { translate: var(--mx, 0px) var(--my, 0px); }
.lfw-play { position: relative; padding-block: 40px 24px; text-align: center; }
.lfw-play h2 { font-family: var(--font-display); font-size: clamp(1.6rem, 4vw, 2.3rem); }
.lfw-play p { margin: 6px 0 18px; color: var(--muted); }
.lfw-box { border: 2.5px solid var(--line); border-radius: 22px; background: var(--surface); box-shadow: 6px 6px 0 var(--shadow); overflow: hidden; line-height: 0; }
.lfw-box canvas { width: 100%; height: clamp(280px, 42vw, 380px); touch-action: pan-y; cursor: grab; }
.lfw-eq { display: flex; justify-content: center; align-items: flex-end; gap: 6px; height: 46px; margin-bottom: 14px; }
.lfw-eq span { width: 10px; height: 100%; border: 2px solid var(--line); border-radius: 6px; transform-origin: bottom; }
.js-tilt-glare { border-radius: inherit; }`;
  document.head.appendChild(css);

  /* 1. Tirai pembuka (hanya sekali per sesi, tidak butuh pustaka) */
  let curtainDone = Promise.resolve();
  try { if (sessionStorage.getItem('lf:wow')) throw 0; sessionStorage.setItem('lf:wow', '1');
    const c = make('div', 'lfw-curtain', document.body);
    for (let i = 0; i < 5; i++) c.appendChild(Object.assign(document.createElement('i'), { style: `background:var(${COL[i]})` }));
    const t = make('b', '', c); t.textContent = 'Learning Fun /ˈlɜːnɪŋ fʌn/';
    t.animate([{ scale: .6, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.2,.9,.25,1.4)', fill: 'both' });
    curtainDone = new Promise(res => setTimeout(() => {
      t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' });
      [...c.children].filter(n => n.tagName === 'I').forEach((p, i, a) => p.animate([{ translate: '0 0' }, { translate: `0 ${i % 2 ? 105 : -105}%` }],
        { duration: 700, delay: i * 70, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).onfinish = i === a.length - 1 ? () => { c.remove(); res(); } : null);
      c.style.pointerEvents = 'none';
    }, 900));
  } catch (e) {}

  const wait = (test, ms = 10000) => new Promise(res => { const t0 = Date.now(); (function p() { const v = test(); if (v) res(v); else if (Date.now() - t0 > ms) res(null); else setTimeout(p, 80); })(); });
  const ready = fn => document.readyState === 'loading' ? addEventListener('DOMContentLoaded', fn) : fn();

  ready(async () => {
    const libs = Promise.all([load(SRC.anime), load(SRC.matter), fine ? load(SRC.tilt) : 0]);
    const g = await wait(() => window.gsap && window.ScrollTrigger && window.gsap);
    if (g) await Promise.all([load(SRC.split), load(SRC.scr)]);
    await libs;
    const gsap = window.gsap, ST = window.ScrollTrigger;
    const hasG = !!(gsap && ST && window.SplitText);
    if (hasG) gsap.registerPlugin(window.SplitText, window.ScrambleTextPlugin);

    /* 2. Teks judul pecah per huruf, lalu dikembalikan utuh (aman untuk terjemahan) */
    if (hasG) {
      await curtainDone;
      const h1 = $('.hero h1');
      if (h1) { const s = new SplitText(h1, { type: 'chars,words' });
        gsap.from(s.chars, { yPercent: 120, rotate: () => gsap.utils.random(-30, 30), opacity: 0, duration: .9, ease: 'back.out(2)', stagger: { each: .025, from: 'random' }, onComplete: () => s.revert() }); }
      $$('.how h2, .browse-head h2').forEach(h => { const s = new SplitText(h, { type: 'chars' });
        gsap.from(s.chars, { y: 50, opacity: 0, rotate: () => gsap.utils.random(-20, 20), duration: .7, ease: 'back.out(2.2)', stagger: .03,
          scrollTrigger: { trigger: h, start: 'top 88%', once: true }, onComplete: () => s.revert() }); });

      /* 3. Pita berlari makin cepat saat digulir + miring mengikuti kecepatan */
      const tracks = $$('.lfd-track'), ribs = $$('.lfd-rib');
      let cur = 1;
      const skew = ribs.map(r => gsap.quickSetter(r, 'skewX', 'deg'));
      gsap.ticker.add(() => {
        const v = ST.getAll()[0] ? ST.getAll()[0].getVelocity() : 0, goal = 1 + Math.min(Math.abs(v) / 250, 7);
        cur += (goal - cur) * .08;
        tracks.forEach(t => t.getAnimations().forEach(a => a.updatePlaybackRate(cur)));
        skew.forEach(f => f(gsap.utils.clamp(-9, 9, -v / 300)));
      });

      /* 4. Coretan bergeser dengan kecepatan berbeda (parallax) */
      $$('.lfd-doodle').forEach((d, i) => gsap.to(d, { y: (i % 2 ? -1 : 1) * 70, ease: 'none',
        scrollTrigger: { trigger: d.parentElement, start: 'top bottom', end: 'bottom top', scrub: .6 } }));

      /* 5. Menu: huruf teracak jadi simbol IPA saat kursor lewat */
      if (window.ScrambleTextPlugin) $$('.nav a').forEach(a => a.addEventListener('pointerenter', () => {
        if (a._sc) return; a._sc = 1; const o = a.textContent;
        gsap.to(a, { duration: .6, scrambleText: { text: o, chars: 'əʃθæŋðʒɪʊɔ', speed: .5 }, onComplete: () => { a._sc = 0; a.textContent = o; } }); }));

      /* 6. Kursor cincin + tombol magnetis (hanya mouse) */
      if (fine) {
        const ring = make('div', 'lfw-ring', document.body);
        const qx = gsap.quickTo(ring, 'x', { duration: .35, ease: 'power3' }), qy = gsap.quickTo(ring, 'y', { duration: .35, ease: 'power3' });
        let mag = null;
        addEventListener('pointermove', e => {
          qx(e.clientX); qy(e.clientY); gsap.to(ring, { opacity: 1, duration: .3, overwrite: 'auto' });
          const hot = e.target.closest && e.target.closest('a, button, .card, .dw, .chip, input, select');
          gsap.to(ring, { scale: hot ? 1.7 : 1, backgroundColor: hot ? 'rgba(255,107,94,.18)' : 'rgba(255,107,94,0)', duration: .25, overwrite: 'auto' });
          const m = e.target.closest && e.target.closest('.btn, .icon-btn');
          if (mag && mag !== m) gsap.to(mag, { '--mx': '0px', '--my': '0px', duration: .7, ease: 'elastic.out(1,.4)' });
          mag = m;
          if (m) { const r = m.getBoundingClientRect(); gsap.to(m, { '--mx': (e.clientX - r.left - r.width / 2) * .25 + 'px', '--my': (e.clientY - r.top - r.height / 2) * .3 + 'px', duration: .3 }); }
        }, { passive: true });
        document.addEventListener('pointerleave', () => gsap.to(ring, { opacity: 0 }));
      }
    }

    /* 7. Kartu langkah miring 3D mengikuti mouse (Vanilla-Tilt) */
    if (fine && window.VanillaTilt) VanillaTilt.init($$('.step, .demo'), { max: 7, speed: 500, glare: true, 'max-glare': .22, scale: 1.02, perspective: 900 });

    /* 8. Anime.js: ikon langkah berputar masuk + equalizer di footer */
    if (window.anime) {
      const io = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting) return; io.unobserve(en.target);
        anime({ targets: en.target, rotate: [-180, 0], scale: [.3, 1], duration: 1000, easing: 'easeOutElastic(1, .6)' }); }), { threshold: .6 });
      $$('.step .ico').forEach(n => io.observe(n));
      const foot = $('.foot');
      if (foot) {
        const eq = document.createElement('div'); eq.className = 'lfw-eq'; eq.setAttribute('aria-hidden', 'true'); eq.setAttribute('data-no-i18n', '');
        for (let i = 0; i < 28; i++) eq.innerHTML += `<span style="background:var(${COL[i % 5]})"></span>`;
        foot.prepend(eq);
        const a = anime({ targets: eq.children, scaleY: [.15, 1], delay: anime.stagger(70, { from: 'center' }), duration: 650, direction: 'alternate', loop: true, easing: 'easeInOutSine' });
        new IntersectionObserver(([en]) => en.isIntersecting ? a.play() : a.pause()).observe(eq);
      }
    }

    /* 9. Matter.js: simbol IPA yang bisa dilempar */
    const M = window.Matter, main = $('main');
    if (M && main) {
      const sec = document.createElement('section');
      sec.className = 'wrap lfw-play'; sec.setAttribute('data-no-i18n', '');
      sec.innerHTML = '<h2>Mainkan simbol IPA</h2><p>Seret dan lempar. Setiap simbol punya bunyinya sendiri.</p><div class="lfw-box"><canvas role="img" aria-label="Simbol IPA yang memantul"></canvas></div>';
      main.appendChild(sec);
      const cv = $('canvas', sec), ctx = cv.getContext('2d'), box = cv.parentElement, cs = getComputedStyle(document.documentElement);
      const { Engine, Bodies, Body, Composite, Mouse, MouseConstraint, Query } = M;
      const eng = Engine.create(), world = eng.world;
      let W = 0, H = 0, walls = [], dpr = Math.min(devicePixelRatio || 1, 2);
      const fit = () => { W = box.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
        Composite.remove(world, walls);
        walls = [Bodies.rectangle(W / 2, H + 30, W + 200, 60, { isStatic: true }), Bodies.rectangle(-30, H / 2, 60, H * 3, { isStatic: true }), Bodies.rectangle(W + 30, H / 2, 60, H * 3, { isStatic: true })];
        Composite.add(world, walls); };
      fit(); new ResizeObserver(fit).observe(box);
      const SY = ['ə', 'ʃ', 'θ', 'æ', 'ŋ', 'ð', 'ʒ', 'ɪ', 'ʊ', 'ɔː', 'iː', 'tʃ', 'dʒ', 'ʌ', 'ɑː', 'eɪ', 'aɪ', 'oʊ'];
      let spawned = false;
      const spawn = () => { spawned = true; SY.forEach((s, i) => setTimeout(() => { const r = 28 + Math.random() * 14;
        const b = Bodies.circle(60 + Math.random() * (W - 120), -40, r, { restitution: .75, friction: .05, density: .002 });
        b.sym = s; b.col = COL[i % 5]; b.r = r; Composite.add(world, b); }, i * 120)); };
      const bursts = (x, y) => { const r = cv.getBoundingClientRect(); window.confetti && confetti({ particleCount: 18, spread: 60, startVelocity: 22, zIndex: 30, colors: ['#FFD23F', '#FF6B5E', '#4C84FF', '#2ED3A0', '#A07CFA'],
        origin: { x: (r.left + x) / innerWidth, y: (r.top + y) / innerHeight } }); };
      if (fine) {
        const mouse = Mouse.create(cv); mouse.pixelRatio = dpr;
        ['mousewheel', 'DOMMouseScroll', 'wheel'].forEach(t => cv.removeEventListener(t, mouse.mousewheel));
        const mc = MouseConstraint.create(eng, { mouse, constraint: { stiffness: .2, render: { visible: false } } });
        Composite.add(world, mc);
        M.Events.on(mc, 'startdrag', e => { cv.style.cursor = 'grabbing'; bursts(mouse.position.x, mouse.position.y); });
        M.Events.on(mc, 'enddrag', () => { cv.style.cursor = 'grab'; });
      } else cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(), p = { x: e.clientX - r.left, y: e.clientY - r.top };
        Query.point(Composite.allBodies(world).filter(b => b.sym), p).forEach(b => Body.setVelocity(b, { x: (Math.random() - .5) * 16, y: -15 })); bursts(p.x, p.y); });
      let on = false;
      new IntersectionObserver(([en]) => { on = en.isIntersecting; if (on && !spawned) spawn(); }, { threshold: .25 }).observe(box);
      const v = n => cs.getPropertyValue(n).trim() || '#888';
      (function loop() {
        requestAnimationFrame(loop);
        if (!on || document.hidden) return;
        Engine.update(eng, 1000 / 60);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
        const line = v('--line'), shadow = v('--shadow'), ink = v('--on'), font = v('--font-ipa') || 'serif';
        Composite.allBodies(world).forEach(b => { if (!b.sym) return;
          ctx.save(); ctx.translate(b.position.x, b.position.y); ctx.rotate(b.angle);
          ctx.fillStyle = shadow; ctx.beginPath(); ctx.arc(4, 4, b.r, 0, 7); ctx.fill();
          ctx.fillStyle = v(b.col); ctx.strokeStyle = line; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, b.r, 0, 7); ctx.fill(); ctx.stroke();
          ctx.fillStyle = ink; ctx.font = `${b.r * .95}px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.sym, 0, 2); ctx.restore(); });
      })();
    }
  });
})();
