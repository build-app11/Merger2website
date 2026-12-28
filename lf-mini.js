/* Mini player LearningFun Zone: player dibuka di dalam index, tombol minimize = mengecil.
   Saat kecil: isi player tetap bisa diketuk/digulir, bisa digeser, diubah ukurannya, dan diperbesar penuh lagi. */
(function () {
  if (window.top !== window) return;
  var PLAYER = /^(\.\/)?(player-(video|audio|reading)|podcast)(\.html)?\?/;
  var KEY = 'lf:mini';
  var BAR = 26, EDGE = 14, BORDER = 1, BASE = 360;   // BASE = lebar "layar" player saat diperkecil
  var MIN_W = 180, MIN_H = 180, GAP = 6;
  var box, frame;

  // w,h = ukuran; r,b = jarak dari tepi kanan dan bawah
  var pos = { w: 230, h: 360, r: 10, b: 10 };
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
    // tombol kecilkan di tepi kanan: tab ungu dengan ikon, selalu terlihat
    '#lfm .m{position:absolute;right:0;top:50%;translate:0 -50%;width:24px;height:60px;padding:0;border:0;border-radius:14px 0 0 14px;background:#6C3BF5;color:#fff;box-shadow:0 3px 10px #0004;cursor:pointer;display:grid;place-items:center}' +
    '#lfm.mini .m{display:none}' +
    '#lfm.mini{box-sizing:border-box;inset:auto;border:1px solid #8884;border-radius:14px;box-shadow:0 8px 26px #0003;background:#F1EFFB}' +
    '#lfm.mini iframe{left:' + EDGE + 'px;top:' + BAR + 'px;border-radius:8px;transform-origin:0 0}' +
    '#lfm.mini .bar{display:flex;align-items:center;justify-content:flex-end;position:absolute;left:0;right:0;top:0;height:' + BAR + 'px;padding:0 10px;background:#F1EFFB;color:#6B6890;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none}' +
    '#lfm .bar::before{content:"";position:absolute;left:50%;top:11px;width:36px;height:4px;margin-left:-18px;border-radius:4px;background:#8886}' +
    '#lfm .bar button{position:relative;z-index:3;width:28px;height:24px;padding:0;border:0;background:transparent;color:inherit;font:700 16px/1 sans-serif;cursor:pointer}' +
    // pegangan ubah ukuran di keempat sisi dan sudut (tidak terlihat)
    '#lfm .h{display:none;position:absolute;z-index:2;touch-action:none}' +
    '#lfm.mini .h{display:block}' +
    '#lfm .h[data-d=n]{left:18px;right:18px;top:0;height:7px;cursor:ns-resize}' +
    '#lfm .h[data-d=s]{left:18px;right:18px;bottom:0;height:14px;cursor:ns-resize}' +
    '#lfm .h[data-d=w]{top:18px;bottom:18px;left:0;width:14px;cursor:ew-resize}' +
    '#lfm .h[data-d=e]{top:18px;bottom:18px;right:0;width:14px;cursor:ew-resize}' +
    '#lfm .h[data-d=nw]{left:0;top:0;width:18px;height:18px;cursor:nwse-resize}' +
    '#lfm .h[data-d=se]{right:0;bottom:0;width:18px;height:18px;cursor:nwse-resize}' +
    '#lfm .h[data-d=ne]{right:0;top:0;width:10px;height:18px;cursor:nesw-resize}' +
    '#lfm .h[data-d=sw]{left:0;bottom:0;width:18px;height:18px;cursor:nesw-resize}' +
    // simbol tarik di sisi dan sudut
    '#lfm .h[data-d=w]::after,#lfm .h[data-d=e]::after{content:"";position:absolute;left:5px;top:50%;width:4px;height:36px;margin-top:-18px;border-radius:4px;background:#6B6890aa}' +
    '#lfm .h[data-d=s]::after{content:"";position:absolute;top:5px;left:50%;width:36px;height:4px;margin-left:-18px;border-radius:4px;background:#6B6890aa}' +
    '#lfm .h[data-d=sw]::after,#lfm .h[data-d=se]::after{content:"";position:absolute;bottom:3px;width:8px;height:8px;border-bottom:3px solid #6B6890}' +
    '#lfm .h[data-d=sw]::after{left:3px;border-left:3px solid #6B6890;border-radius:0 0 0 6px}' +
    '#lfm .h[data-d=se]::after{right:3px;border-right:3px solid #6B6890;border-radius:0 0 6px 0}' +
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
    var w = pos.w - 2 * (BORDER + EDGE), h = pos.h - 2 * BORDER - BAR - EDGE;
    var scale = Math.min(1, w / BASE);
    frame.style.width = (w / scale) + 'px';
    frame.style.height = (h / scale) + 'px';
    frame.style.transform = 'scale(' + scale + ')';
  }

  // geser (bilah atas) atau ubah ukuran (sisi dan sudut), untuk sentuh dan mouse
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

  // tarik sisi d (n, s, w, e); sisi seberangnya tetap di tempat
  function resize(d, a, dx, dy) {
    var vw = document.documentElement.clientWidth, vh = window.innerHeight;
    if (d.indexOf('w') > -1) pos.w = clamp(a.w - dx, MIN_W, vw - a.r - GAP);
    if (d.indexOf('e') > -1) { pos.w = clamp(a.w + dx, MIN_W, a.w + a.r - GAP); pos.r = a.r - (pos.w - a.w); }
    if (d.indexOf('n') > -1) pos.h = clamp(a.h - dy, MIN_H, vh - a.b - GAP);
    if (d.indexOf('s') > -1) { pos.h = clamp(a.h + dy, MIN_H, a.h + a.b - GAP); pos.b = a.b - (pos.h - a.h); }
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
      '<button type="button" class="t" aria-label="Perbesar penuh" title="Perbesar penuh">⤢</button>' +
      '<button type="button" class="x" aria-label="Tutup" title="Tutup">×</button>' +
      '</div>' +
      ['n', 's', 'w', 'e', 'nw', 'ne', 'sw', 'se'].map(function (d) { return '<div class="h" data-d="' + d + '"></div>'; }).join('');
    frame = box.querySelector('iframe');
    box.querySelector('.m').onclick = mini;
    box.querySelector('.t').onclick = full;
    box.querySelector('.x').onclick = close;

    // geser lewat bilah atas
    draggable(box.querySelector('.bar'), function (a, dx, dy) { pos.r = a.r - dx; pos.b = a.b - dy; });
    // ubah ukuran lewat sisi dan sudut
    [].forEach.call(box.querySelectorAll('.h'), function (el) {
      var d = el.getAttribute('data-d');
      draggable(el, function (a, dx, dy) { resize(d, a, dx, dy); });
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
