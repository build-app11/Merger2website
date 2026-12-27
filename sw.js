/* Service worker Learning Fun: jaringan dulu, cache sebagai cadangan.
   - Selalu mengambil versi terbaru bila online (tidak ada halaman basi), dan memakai salinan terakhir bila offline atau lambat (>4 dtk).
   - Hanya permintaan GET ke situs yang sama. /api/* (server) dan sumber luar (audio, gambar, YouTube) tidak disentuh.
   - Naikkan VERSION untuk membuang cache lama. */
'use strict';
var VERSION = 'lf-v45', SHELL = ['./', 'index.html', 'akun.html', 'i18n.js', 'theme.js', 'lf-stats.js', 'lf-collect.js', 'qr-gen.js', 'qr-scan.js', 'lf-goals.js', 'lf-weak.js', 'lf-report.js', 'latihan-bunyi.html', 'sesi.html', 'lf-drill.js', 'pomodoro.html', 'salah.html', 'lf-tour.js', 'lf-share.js', 'lf-player.js', 'lf-coach.js', 'lf-pomodoro.js', 'pwa.js', 'lf-api.js', 'manifest.webmanifest', 'icons/icon-192.png', 'data/index.json', 'data/card.json', 'path.html', 'kosakata.html', 'playphrase.html', 'player-video.html', 'player-audio.html', 'player-reading.html', 'podcast.html', 'landing.html', 'lf-anim.js', 'navbar.js', 'connected-speech.js', 'textfmt.js', 'phon.js', 'hangul.js', 'kana.js', 'pinyinipa.js', 'icons/apple-touch-icon.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/icon-maskable.svg', 'icons/icon.svg'];
var SLOW_MS = 4000;

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); }));   // satu file gagal tidak membatalkan yang lain
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSION && k !== 'lf-offline'; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function cacheable(req, url) {
  if (req.method !== 'GET' || url.origin !== self.location.origin) return false;
  if (url.pathname.indexOf('/api/') === 0) return false;
  if (req.headers.has('range')) return false;                // permintaan sebagian (media) tidak di-cache
  return /\.(?:html|js|json|css|png|svg|webmanifest|txt|xml)$/i.test(url.pathname) || url.pathname === '/' || url.pathname.slice(-1) === '/' || /^\/[A-Za-z0-9_-]+$/.test(url.pathname);   // termasuk URL bersih (/path)
}
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (!cacheable(req, url)) return;
  e.respondWith(new Promise(function (resolve) {
    var done = false, timer;
    function fromCache() {
      var nav = req.mode === 'navigate', page = /(?:\.html|\/[A-Za-z0-9_-]+)$/.test(url.pathname);
      return caches.match(req, { ignoreSearch: nav && page }).then(function (hit) {
        if (hit || !nav || !/^\/[A-Za-z0-9_-]+$/.test(url.pathname)) return hit;
        return caches.match(url.pathname + '.html', { ignoreSearch: true });   // /path -> salinan path.html
      });
    }
    function fallback() {
      fromCache().then(function (hit) { if (!done) { done = true; clearTimeout(timer); resolve(hit || Response.error()); } });
    }
    timer = setTimeout(function () {                        // jaringan lambat: pakai salinan bila ada, tapi tunggu jaringan kalau belum ada
      fromCache().then(function (hit) { if (hit && !done) { done = true; resolve(hit); } });
    }, SLOW_MS);
    fetch(req).then(function (res) {
      if (res && res.ok && res.type === 'basic') { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }).catch(function () {}); }
      if (!done) { done = true; clearTimeout(timer); resolve(res); }
    }).catch(fallback);
  }));
});
