/* Learning Fun: catatan kelemahan ucapan (localStorage "lf:weak", ikut cadangan di akun.html).
   Diisi dari jawaban server pronunciada setiap kali rekaman dinilai.

     { v:1,
       w: { "en|think": { l:'en', t:'think', p:skor terakhir, n:percobaan, at } },
       s: { "en|θ":     { r:[maksimal 10 skor terakhir], at } },
       d: { "YYYY-MM-DD": { sum, n } } }          skor keseluruhan per hari, untuk laporan mingguan

   LFW.add(bahasa, jawaban)    catat satu jawaban /v1/score
   LFW.words(bahasa)           kata dengan skor terakhir < 80, terlemah dulu
   LFW.sounds(bahasa)          bunyi dengan rata-rata < 80, terlemah dulu: { ipa, avg, n }
   LFW.days()                  skor per hari
   LFW.remove(bahasa, kata)    buang satu kata dari daftar
   LFW.merge(a, b)             gabung dua catatan (dipakai saat impor cadangan) */
(function () {
  'use strict';
  var KEY = 'lf:weak', GOOD = 80, MAXW = 300, MAXD = 3650;
  var isObj = function (v) { return v && typeof v === 'object' && !Array.isArray(v); };
  function norm(v) {
    v = isObj(v) ? v : {};
    return { v: 1, w: isObj(v.w) ? v.w : {}, s: isObj(v.s) ? v.s : {}, d: isObj(v.d) ? v.d : {} };
  }
  function load() { try { return norm(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return norm(null); } }
  function trim(m, max, val) {
    var ks = Object.keys(m);
    if (ks.length > max) ks.sort(function (a, b) { return val(a) < val(b) ? -1 : 1; }).slice(0, ks.length - max).forEach(function (k) { delete m[k]; });
  }
  function save(x) {
    trim(x.w, MAXW, function (k) { return +x.w[k].at || 0; });
    trim(x.d, MAXD, function (k) { return k; });
    try { localStorage.setItem(KEY, JSON.stringify(x)); } catch (e) { return; }
    try { window.dispatchEvent(new CustomEvent('lfw:change')); } catch (e) {}
  }
  var pct = function (v) { if (v == null || v === '' || isNaN(+v)) return null; v = +v; v = v <= 1 ? v * 100 : v; return Math.max(0, Math.min(100, Math.round(v))); };
  var day = function () { return new Date().toLocaleDateString('sv'); };
  var cleanWord = function (t) { return String(t || '').toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '').slice(0, 40); };
  var cleanSound = function (t) { return String(t || '').replace(/[ˈˌ.\s]/g, '').replace(/ɹ/g, 'r').replace(/ɡ/g, 'g').slice(0, 8); };
  function phones(w) {
    var a = w.phones || w.phonemes || w.sounds;
    if (!Array.isArray(a)) return [];
    return a.map(function (p) {
      if (Array.isArray(p)) return { s: cleanSound(p[0]), p: pct(p[1]) };
      if (!isObj(p)) return { s: '', p: null };
      return { s: cleanSound(p.ipa || p.phoneme || p.phone || p.sound), p: pct(p.prob != null ? p.prob : p.score != null ? p.score : p.accuracy) };
    }).filter(function (x) { return x.s && x.p != null; });
  }

  function add(lang, j) {
    lang = String(lang || 'en').split('-')[0].toLowerCase();
    if (!isObj(j) || !Array.isArray(j.words) || (j.audio && j.audio.retry_recommended)) return;
    var heard = j.words.filter(function (w) { return isObj(w) && !w.omitted && pct(w.prob) != null; });
    if (!heard.length) return;                                   // tidak ada suara: jangan dicatat sebagai salah ucap
    var x = load(), now = Date.now();
    heard.forEach(function (w) {
      var t = cleanWord(w.text || w.word), p = pct(w.prob);
      if (t) {
        var k = lang + '|' + t, o = x.w[k];
        if (o || p < GOOD) x.w[k] = { l: lang, t: t, p: p, n: (o ? +o.n || 0 : 0) + 1, at: now };
      }
      phones(w).forEach(function (ph) {
        var k = lang + '|' + ph.s, o = x.s[k] || { r: [] };
        x.s[k] = { r: (Array.isArray(o.r) ? o.r : []).concat(ph.p).slice(-10), at: now };
      });
    });
    var total = pct(j.prob);
    if (total != null) { var d = x.d[day()] || { sum: 0, n: 0 }; x.d[day()] = { sum: d.sum + total, n: d.n + 1 }; }
    save(x);
  }
  function words(lang) {
    var m = load().w;
    return Object.keys(m).map(function (k) { return m[k]; })
      .filter(function (o) { return o && o.p < GOOD && (!lang || o.l === lang); })
      .sort(function (a, b) { return a.p - b.p || b.at - a.at; });
  }
  function sounds(lang) {
    var m = load().s;
    return Object.keys(m).filter(function (k) { return k.indexOf((lang || 'en') + '|') === 0; }).map(function (k) {
      var r = m[k].r || [];
      return { ipa: k.slice(k.indexOf('|') + 1), n: r.length, avg: r.length ? Math.round(r.reduce(function (a, b) { return a + b; }, 0) / r.length) : 100 };
    }).filter(function (o) { return o.avg < GOOD; }).sort(function (a, b) { return a.avg - b.avg || b.n - a.n; });
  }
  function remove(lang, t) { var x = load(); delete x.w[lang + '|' + t]; save(x); }
  function merge(a, b) {
    a = norm(a); b = norm(b);
    var out = norm(null);
    ['w', 's'].forEach(function (g) {
      [b[g], a[g]].forEach(function (m) { Object.keys(m).forEach(function (k) { if (!out[g][k] || (+m[k].at || 0) >= (+out[g][k].at || 0)) out[g][k] = m[k]; }); });
    });
    [b.d, a.d].forEach(function (m) { Object.keys(m).forEach(function (k) { if (!out.d[k] || (+m[k].n || 0) >= (+out.d[k].n || 0)) out.d[k] = m[k]; }); });
    return out;
  }
  window.LFW = { KEY: KEY, add: add, words: words, sounds: sounds, remove: remove, merge: merge, days: function () { return load().d; } };
})();
