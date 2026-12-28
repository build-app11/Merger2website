/* Mini player LearningFun Zone: player dibuka di dalam index, tombol minimize = mengecil.
   Saat kecil: isi player tetap bisa diketuk/digulir, bisa digeser, diubah ukurannya, dan diperbesar penuh lagi. */
(function () {
  if (window.top !== window) return;
  var PLAYER = /^(\.\/)?player-(video|audio|reading)(\.html)?\?/;
  var KEY = 'lf:mini';
  var BAR = 40, BORDER = 2, BASE = 360;   // BASE = lebar "layar" player saat diperkecil
  var MIN_W = 180, MIN_H = 180, GAP = 6;
  var box, frame;

  // w,h = ukuran; r,b = jarak dari tepi kanan dan bawah
  var pos = { w: 220, h: 320, r: 10, b: 10 };
  try {
    var s = JSON.parse(localStorage.getItem(KEY));
    if (s) for (var k in pos) if (isFinite(s[k])) pos[k] = +s[k];
  } catch (e) {}

  var css = document.createElement('style');
  css.textContent =
    '#lfm{position:fixed;inset:0;z-index:2147483000;background:#fff;overflow:hidden}' +
    '#lfm iframe{position:absolute;left:0;top:0;width:100%;height:100%;border:0;display:block}' +
    '#lfm .bar{display:none}' +
    // tombol kecilkan: hanya garis tipis di tepi kanan, muncul penuh saat disorot
    '#lfm .m{position:absolute;right:0;top:50%;translate:0 -50%;width:22px;height:64px;padding:0;border:0;background:transparent;color:#fff;cursor:pointer}' +
    '#lfm .m::before{content:"";position:absolute;right:0;top:8px;bottom:8px;width:5px;border-radius:6px 0 0 6px;background:#6C3BF5;opacity:.35;transition:width .2s,top .2s,bottom .2s,opacity .2s}' +
    '#lfm .m svg{position:absolute;right:4px;top:50%;translate:0 -50%;opacity:0;transition:opacity .2s}' +
    '#lfm .m:hover::before,#lfm .m:focus-visible::before{width:24px;top:0;bottom:0;border-radius:14px 0 0 14px;opacity:1}' +
    '#lfm .m:hover svg,#lfm .m:focus-visible svg{opacity:1}' +
    '#lfm.mini .m{display:none}' +
    '#lfm.mini{box-sizing:border-box;inset:auto;border:' + BORDER + 'px solid #6C3BF5;border-radius:14px;box-shadow:0 6px 20px #0005}' +
    '#lfm.mini iframe{top:' + BAR + 'px;transform-origin:0 0}' +
    '#lfm.mini .bar{display:flex;align-items:center;gap:4px;position:absolute;left:0;right:0;top:0;height:' + BAR + 'px;padding:0 4px;background:#6C3BF5;color:#fff;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none}' +
    '#lfm .bar button{flex:none;width:34px;height:32px;padding:0;border:0;border-radius:9px;background:#ffffff2e;color:#fff;font:700 17px/1 sans-serif;cursor:pointer}' +
    '#lfm .bar .rs{touch-action:none;cursor:nwse-resize}' +
    '#lfm .bar .grip{flex:1;text-align:center;font:700 18px/1 sans-serif;overflow:hidden}' +
    '#lfm.drag iframe{pointer-events:none}';
  document.head.appendChild(css);

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(v, hi)); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(pos)); } catch (e) {} }

  // terapkan ukuran dan posisi player kecil, selalu di dalam layar
  function layout() {
    if (!box || !box.classList.contains('mini')) return;
    var vw = document.documentElement.clientWidth, vh = window.innerHeight;
    pos.w = clamp(pos.w, MIN_W, Math.max(MIN_W, vw - 2 * GAP));
    pos.h = clamp(pos.h, MIN_H, Math.max(MIN_H, vh - 2 * GAP));
    pos.r = clamp(pos.r, GAP, Math.max(GAP, vw - pos.w - GAP));
    pos.b = clamp(pos.b, GAP, Math.max(GAP, vh - pos.h - GAP));
    box.style.width = pos.w + 'px';
    box.style.height = pos.h + 'px';
    box.style.right = pos.r + 'px';
    box.style.bottom = 'calc(' + pos.b + 'px + env(safe-area-inset-bottom,0px))';
    var w = pos.w - 2 * BORDER, h = pos.h - 2 * BORDER - BAR;
    var scale = Math.min(1, w / BASE);
    frame.style.width = (w / scale) + 'px';
    frame.style.height = (h / scale) + 'px';
    frame.style.transform = 'scale(' + scale + ')';
  }

  // geser (bilah atas) atau ubah ukuran (tombol ⇱), untuk sentuh dan mouse
  function draggable(el, move) {
    el.addEventListener('pointerdown', function (e) {
      if (e.button || (e.target !== el && e.target.tagName === 'BUTTON')) return;
      e.preventDefault(); e.stopPropagation();
      var x = e.clientX, y = e.clientY, start = { w: pos.w, h: pos.h, r: pos.r, b: pos.b };
      el.setPointerCapture(e.pointerId);
      box.classList.add('drag');
      function onMove(ev) { move(start, ev.clientX - x, ev.clientY - y); layout(); }
      function onUp() {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerup', onUp);
        el.removeEventListener('pointercancel', onUp);
        if (box) box.classList.remove('drag');
        save();
      }
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onUp);
    });
  }

  function full() {
    box.classList.remove('mini', 'drag');
    box.removeAttribute('style');
    frame.removeAttribute('style');
    document.documentElement.style.overflow = 'hidden';
    if (!(history.state && history.state.lfMini)) history.pushState({ lfMini: 1 }, '');
  }
  function mini() {
    box.classList.add('mini');
    document.documentElement.style.overflow = '';
    layout();
  }
  function close() {
    box.remove(); box = null;
    document.documentElement.style.overflow = '';
  }
  function back() {
    var pushed = history.state && history.state.lfMini;
    close();
    if (pushed) history.back();
  }

  window.lfOpen = function (url) {
    if (!PLAYER.test(url)) { location.href = url; return; }
    if (box) box.remove();
    box = document.createElement('div');
    box.id = 'lfm';
    box.innerHTML = '<iframe allow="autoplay; fullscreen; microphone; picture-in-picture; clipboard-write; screen-wake-lock" allowfullscreen></iframe>' +
      '<button type="button" class="m" aria-label="Kecilkan" title="Kecilkan"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>' +
      '<div class="bar">' +
      '<button type="button" class="rs" aria-label="Ubah ukuran (seret, atau pakai tombol panah)" title="Seret untuk ubah ukuran">⇱</button>' +
      '<span class="grip" aria-hidden="true">⋯</span>' +
      '<button type="button" class="t" aria-label="Perbesar penuh" title="Perbesar penuh">⤢</button>' +
      '<button type="button" class="x" aria-label="Tutup" title="Tutup">×</button>' +
      '</div>';
    frame = box.querySelector('iframe');
    box.querySelector('.m').onclick = mini;
    box.querySelector('.t').onclick = full;
    box.querySelector('.x').onclick = close;

    var rs = box.querySelector('.rs');
    draggable(box.querySelector('.bar'), function (a, dx, dy) { pos.r = a.r - dx; pos.b = a.b - dy; });
    // sudut kanan-bawah diam, player membesar ke kiri dan ke atas
    draggable(rs, function (a, dx, dy) { pos.w = a.w - dx; pos.h = a.h - dy; });
    rs.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: [20, 0], ArrowRight: [-20, 0], ArrowUp: [0, 20], ArrowDown: [0, -20] }[e.key];
      if (!d) return;
      e.preventDefault(); pos.w += d[0]; pos.h += d[1]; layout(); save();
    });

    frame.onload = function () {
      // tombol kembali di dalam player menutup player
      try {
        frame.contentDocument.addEventListener('click', function (e) {
          var a = e.target.closest && e.target.closest('a[href]');
          if (!a) return;
          var h = a.getAttribute('href');
          if (h === './' || /^(\.\/)?index(\.html)?$/.test(h) || a.id === 'back' || a.id === 'hback') {
            e.preventDefault(); e.stopImmediatePropagation(); back();
          }
        }, true);
      } catch (err) {}
    };
    frame.src = url;
    document.body.appendChild(box);
    full();
  };

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (a && PLAYER.test(a.getAttribute('href'))) { e.preventDefault(); window.lfOpen(a.getAttribute('href')); }
  });
  window.addEventListener('popstate', function (e) {
    if (!box) return;
    // Back menutup player yang sedang penuh; player kecil tetap jalan
    if (!box.classList.contains('mini') && !(e.state && e.state.lfMini)) close();
  });
  window.addEventListener('resize', layout);
})();
