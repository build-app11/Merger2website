/* Mini player LearningFun Zone: player dibuka di dalam index, tombol minimize = mengecil */
(function () {
  if (window.top !== window) return;
  var PLAYER = /^(\.\/)?player-(video|audio|reading)(\.html)?\?/;
  var box, frame;

  var css = document.createElement('style');
  css.textContent =
    '#lfm{position:fixed;inset:0;z-index:2147483000;background:#fff;overflow:hidden}' +
    '#lfm iframe{width:100%;height:100%;border:0;display:block}' +
    '#lfm .t,#lfm .x{display:none}' +
    '#lfm .m{position:absolute;right:0;top:50%;width:36px;height:52px;border:2px solid #14162B;border-right:0;border-radius:14px 0 0 14px;background:#FFD23F;color:#14162B;font:700 22px sans-serif}' +
    '#lfm.mini .m{display:none}' +
    '#lfm.mini{inset:auto 10px calc(10px + env(safe-area-inset-bottom,0px)) auto;width:180px;height:240px;border:2px solid #14162B;border-radius:14px;box-shadow:0 6px 20px #0005}' +
    '#lfm.mini iframe{width:360px;height:480px;transform:scale(.5);transform-origin:0 0}' +
    '#lfm.mini .t{display:block;position:absolute;inset:0;width:100%;border:0;background:transparent}' +
    '#lfm.mini .x{display:block;position:absolute;top:4px;right:4px;width:32px;height:32px;border:0;border-radius:50%;background:#14162B;color:#fff;font-size:18px}';
  document.head.appendChild(css);

  function full() {
    box.classList.remove('mini');
    document.documentElement.style.overflow = 'hidden';
    if (!(history.state && history.state.lfMini)) history.pushState({ lfMini: 1 }, '');
  }
  function mini() {
    box.classList.add('mini');
    document.documentElement.style.overflow = '';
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
      '<button type="button" class="m" aria-label="Kecilkan" title="Kecilkan">▁</button>' +
      '<button type="button" class="t" aria-label="Perbesar"></button><button type="button" class="x" aria-label="Tutup">×</button>';
    frame = box.querySelector('iframe');
    box.querySelector('.m').onclick = mini;
    box.querySelector('.t').onclick = full;
    box.querySelector('.x').onclick = close;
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
})();
