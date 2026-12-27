/* Learning Fun: tur pemutar untuk pengunjung baru. Pengguna menekan Pengaturan & Practice sendiri, lalu tiap bagiannya disorot. */
(function () {
  'use strict';
  var page = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  /* ask: tombol yang harus ditekan pengguna. parts: [selector (opsional "~teks"), judul, penjelasan] */
  var FLOW = {
    'player-video': [
      { parts: [['#bLoop', 'Mode pengulangan', 'Ulangi satu baris terus sampai lancar.']] },
      { ask: '#bView', say: 'Tekan tombol Aa (Teks) untuk membuka pengaturan.', parts: [['#bIpa', 'Fonetik', 'Tampilkan cara baca (IPA).'], ['#bCs', 'Connected speech', 'Lihat bunyi yang tersambung saat diucapkan.'], ['#bCsAcc', 'Aksen', 'Pilih aksen.'], ['#mainLang', 'Bahasa subtitle', 'Pilih bahasa subtitle utama.'], ['#bVoc', 'Kosakata otomatis', 'Tandai kosakata penting.'], ['#bPos', 'Stabilo jenis kata', 'Warnai kata menurut jenisnya.'], ['#bTrAuto', 'Terjemahan otomatis', 'Tampilkan arti tiap baris.'], ['#fsVal', 'Ukuran font', 'Perbesar atau perkecil teks.'], ['button~Main peran', 'Main peran', 'Ambil giliran sebagai salah satu pembicara.'], ['button~Dengar dulu', 'Dengar dulu', 'Dengarkan sebelum membaca teksnya.'], ['button~Timer tidur', 'Timer tidur', 'Hentikan pemutaran otomatis.'], ['#fixToggle', 'Koreksi transkrip', 'Perbaiki teks yang salah.']] },
      { ask: '#bPractice', say: 'Tutup pengaturan, lalu tekan Practice.', parts: [['#bShadow', 'Shadowing', 'Tirukan kalimat sedikit di belakang penutur.'], ['#bDict', 'Dictation', 'Ketik yang kamu dengar.'], ['#bOnlyPins', 'Tersimpan', 'Latih hanya baris yang kamu pin.']] }],
    'player-audio': [
      { ask: '[data-a=pmenu]', say: 'Tekan tombol menu untuk membuka pengaturan.', parts: [['label~Pengulangan', 'Mode pengulangan', 'Atur cara audio diulang.'], ['button,label,span,div,p,h3,h4,b,summary~Bahasa terjemahan', 'Bahasa terjemahan', 'Pilih bahasa arti.'], ['button~Main peran', 'Main peran', 'Ambil giliran bicara.'], ['button~Dengar dulu', 'Dengar dulu', 'Dengarkan sebelum membaca.'], ['button~Timer tidur', 'Timer tidur', 'Hentikan pemutaran otomatis.']] },
      { ask: '[data-a=ptab]~Latihan', open: '[data-a=pmenu]', say: 'Sekarang tekan tab Latihan (practice). Kalau menu tertutup, buka dulu.', parts: [['[data-a=pmode]', 'Jenis latihan', 'Pilih: isi kosong, sorot kata salah, pilih kata, susun atau pilih kalimat.'], ['[data-a=plen]', 'Panjang latihan', 'Pilih berapa kalimat.'], ['[data-a=plvl]', 'Tingkat', 'Atur banyaknya kata yang diuji.'], ['[data-a=pstart]', 'Mulai latihan', 'Tekan kalau pilihanmu sudah pas.']] }],
    'player-reading': [
      { ask: '#bSet', say: 'Tekan ikon roda gigi (Pengaturan).', parts: [['#bAnn', 'Coret & catatan', 'Tandai dan tulis di bacaan.'], ['#dl', 'Unduh transkrip', 'Simpan teksnya.'], ['#voice', 'Suara', 'Pilih suara pembaca.'], ['#fs', 'Ukuran huruf', 'Atur besar teks.'], ['#rate', 'Kecepatan', 'Atur cepat lambat bacaan.'], ['#tl', 'Bahasa terjemahan', 'Pilih bahasa arti.'], ['#bTr', 'Terjemahkan', 'Tampilkan arti bacaan.'], ['.row~Clone suara', 'Clone suara', 'Gunakan suara tiruan.']] },
      { ask: '.sptab~Practice', open: '#bSet', say: 'Sekarang tekan tab Practice.', parts: [['.spc~Susun', 'Susun paragraf', 'Urutkan paragraf yang diacak.'], ['.spc~Pilihan ganda', 'Pilihan ganda', 'Jawab pertanyaan.'], ['.spc~dropd', 'Isi kosong (dropdown)', 'Pilih kata yang tepat.'], ['.spc~seret', 'Isi kosong (seret)', 'Seret kata ke tempatnya.'], ['.spc~Menulis', 'Menulis', 'Tulis kembali kalimatnya.'], ['#spGo', 'Mulai practice', 'Tekan untuk memulai.']] }]
  };
  var flow = FLOW[page], KEY = 'lf:ptour:' + page;
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  if (!flow || !ls('lf:new') || ls(KEY) || ls('lf:tour:skip') || /[?&](auto|from)=/.test(location.search)) return;
  window.lfPlayerTour = true;   /* panduan praktik menunggu sampai tur ini selesai */
  function shown(e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }
  function find(spec) {
    var a = spec.split('~'), all = Array.prototype.filter.call(document.querySelectorAll(a[0]), function (e) { return shown(e) && !e.closest('#lfP,#lfPT,#lfCoach') && (!a[1] || e.textContent.indexOf(a[1]) >= 0); });
    return a[1] ? all.sort(function (x, y) { return x.textContent.length - y.textContent.length; })[0] : all[0];
  }
  function make(tag, text, id) { var e = document.createElement(tag); if (text) e.textContent = text; if (id) e.id = id; return e; }
  document.head.appendChild(make('style', '#lfP{position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top,0px));z-index:2147483000;max-width:420px;margin:auto;padding:12px 14px;border-radius:16px;background:#2a1670;color:#fff;font:14px/1.45 system-ui,sans-serif}' +
    '#lfP button,#lfPT button{font:600 13px system-ui,sans-serif;min-height:40px;padding:6px 14px;border-radius:10px;border:0;cursor:pointer;background:#eee;color:#1e1b3a}#lfP button{display:block;margin:8px 0 0 auto}.lfp-target{outline:4px solid #ffd23f!important;outline-offset:2px}' +
    '#lfPT{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;overflow:hidden}#lfPT::backdrop{background:transparent}#lfPT i{position:fixed;border:3px solid #ffd23f;border-radius:12px;box-shadow:0 0 0 9999px #0008;pointer-events:none}' +
    '#lfPT section{position:fixed;left:4vw;right:4vw;max-width:400px;margin:auto;padding:16px;border-radius:18px;background:#fff;color:#1e1b3a;font:14px/1.5 system-ui,sans-serif}#lfPT b{display:block;font-size:17px}#lfPT div{display:flex;justify-content:space-between;margin-top:10px}#lfPT button.lfp-pri{background:#5b34e6;color:#fff}'));
  var step = 0, card = null, busy = false, timer;
  function clear() { Array.prototype.forEach.call(document.querySelectorAll('.lfp-target'), function (e) { e.classList.remove('lfp-target'); }); if (card) card.remove(); card = null; }
  function quit() { clear(); clearInterval(timer); document.removeEventListener('click', onClick, true); ls(KEY, '1'); window.lfPlayerTour = false; }
  function prompt() {
    if (busy || (!step && !find(flow[0].ask || flow[0].parts[0][0]))) return;   /* tunggu pemutar siap */
    var s = flow[step];
    if (!s.ask) { busy = true; return explain(s.parts); }   /* tombol di layar: langsung disorot */
    var target = find(s.ask), opener = !target && s.open && find(s.open);
    Array.prototype.forEach.call(document.querySelectorAll('.lfp-target'), function (e) { e.classList.remove('lfp-target'); });
    if (target || opener) (target || opener).classList.add('lfp-target');
    if (!card) {
      card = make('section', '', 'lfP'); var out = make('button', 'Keluar'); out.type = 'button'; out.onclick = quit;
      card.append(make('span', s.say), out); document.body.appendChild(card);
    }
    /* kartu ajakan tidak boleh menutupi tombol yang harus ditekan */
    var el = target || opener;
    if (el) { var high = el.getBoundingClientRect().top < innerHeight / 2; card.style.top = high ? 'auto' : ''; card.style.bottom = high ? '40%' : 'auto'; }
  }
  function explain(parts) {
    var list = parts.filter(function (p) { return find(p[0]); }), i = 0;
    function done() {
      busy = false; step++; if (step >= flow.length) return quit();
      var s = flow[step];   /* panel harus tetap terbuka supaya bisa langsung menekan tab Practice */
      if (s.open && !find(s.ask) && find(s.open)) find(s.open).click();
    }
    if (!list.length) return done();
    var d = make('dialog', '', 'lfPT'), ring = make('i'), box = make('section'), t = make('b'), x = make('p'), row = make('div'), out = make('button', 'Keluar'), nx = make('button'); nx.className = 'lfp-pri'; out.type = nx.type = 'button';
    row.append(out, nx); box.append(t, x, row); d.append(ring, box); document.body.appendChild(d);
    ['click', 'pointerdown', 'pointerup', 'mousedown', 'touchstart', 'keydown'].forEach(function (n) { d.addEventListener(n, function (e) { e.stopPropagation(); }); });   /* supaya panel tidak ikut tertutup */
    function show() {
      var el = find(list[i][0]); t.textContent = list[i][1]; x.textContent = list[i][2]; nx.textContent = i === list.length - 1 ? 'Mengerti' : 'Lanjut (' + (i + 1) + '/' + list.length + ')';
      if (!el) return;
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
      var r = el.getBoundingClientRect(); ring.style.cssText = 'left:' + (r.left - 4) + 'px;top:' + (r.top - 4) + 'px;width:' + (r.width + 8) + 'px;height:' + (r.height + 8) + 'px';
      box.style.top = box.style.bottom = 'auto'; if (r.top + r.height / 2 < innerHeight / 2) box.style.bottom = '16px'; else box.style.top = '16px';
    }
    nx.onclick = function () { if (++i < list.length) show(); else { d.close(); d.remove(); done(); } };
    out.onclick = function () { d.close(); d.remove(); quit(); };
    d.addEventListener('cancel', function (e) { e.preventDefault(); out.onclick(); });
    d.showModal(); show();
  }
  function onClick(e) {
    var s = flow[step]; if (busy || !s || !s.ask || !e.target.closest) return;
    var a = s.ask.split('~'), hit = e.target.closest(a[0]);
    if (!hit || (a[1] && hit.textContent.indexOf(a[1]) < 0)) return;
    busy = true; clear(); setTimeout(function () { explain(s.parts); }, 900);
  }
  document.addEventListener('click', onClick, true);
  timer = setInterval(prompt, 800);
})();
