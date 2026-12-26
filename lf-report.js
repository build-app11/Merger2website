/* Learning Fun: tombol "Lapor kesalahan" (transkrip, terjemahan, IPA) di ketiga pemutar.
   Dikirim ke POST /api/report bila server tersambung. Bila tidak, laporan dibagikan atau disalin supaya bisa dikirim manual.

   LFReport.open()   buka formulir; teks yang sedang dipilih ikut diisikan */
(function () {
  'use strict';
  var KINDS = [['transkrip', 'Transkrip salah'], ['terjemahan', 'Terjemahan salah'], ['ipa', 'IPA atau romanisasi salah'], ['lain', 'Lainnya']];
  var dlg, kind, quote, note, msg, send, lastSel = '';
  document.addEventListener('selectionchange', function () {
    if (dlg && dlg.open) return;
    var s = String(window.getSelection ? getSelection() : '').trim();
    if (s) lastSel = s.slice(0, 500);
  });
  function el(t, x) { var e = document.createElement(t); if (x != null) e.textContent = x; return e; }
  function field(label, input) { var l = el('label', label); l.style.cssText = 'display:grid;gap:4px;margin-top:12px;font-weight:600;font-size:14px'; input.style.cssText = 'font:inherit;font-weight:400;padding:8px 10px;border-radius:10px;border:1px solid #8886;background:Canvas;color:CanvasText;width:100%;box-sizing:border-box'; l.appendChild(input); return l; }
  function build() {
    dlg = el('dialog');
    dlg.style.cssText = 'width:min(420px,calc(100vw - 32px));border:1px solid #8886;border-radius:16px;padding:18px;background:Canvas;color:CanvasText;font:15px/1.4 system-ui,sans-serif';
    var form = el('form'); form.method = 'dialog';
    var h = el('h2', 'Lapor kesalahan'); h.style.cssText = 'margin:0;font-size:18px';
    kind = el('select'); KINDS.forEach(function (k) { var o = el('option', k[1]); o.value = k[0]; kind.appendChild(o); });
    quote = el('textarea'); quote.rows = 3; quote.maxLength = 500; quote.placeholder = 'Tempel atau ketik kalimat yang salah';
    note = el('textarea'); note.rows = 3; note.maxLength = 500; note.placeholder = 'Seharusnya bagaimana? (boleh dikosongkan)';
    msg = el('p'); msg.setAttribute('role', 'status'); msg.style.cssText = 'margin:10px 0 0;min-height:1.4em';
    var row = el('div'); row.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;margin-top:12px';
    var close = el('button', 'Tutup'); close.value = 'close';
    send = el('button', 'Kirim'); send.type = 'button'; send.onclick = submit;
    [close, send].forEach(function (b) { b.style.cssText = 'font:inherit;font-weight:600;padding:8px 18px;border-radius:10px;border:1px solid #8886;cursor:pointer'; row.appendChild(b); });
    form.append(h, field('Jenis', kind), field('Bagian yang salah', quote), field('Catatan', note), msg, row);
    dlg.appendChild(form);
    dlg.addEventListener('keydown', function (e) { e.stopPropagation(); });   /* pintasan keyboard pemutar tidak ikut jalan */
    document.body.appendChild(dlg);
  }
  function submit() {
    var data = { kind: kind.value, quote: quote.value.trim(), note: note.value.trim(), page: location.pathname.split('/').pop() || '', slug: new URLSearchParams(location.search).get('q') || '' };
    if (!data.quote && !data.note) { msg.textContent = 'Isi bagian yang salah atau catatan dulu.'; return; }
    send.disabled = true; msg.textContent = 'Mengirim…';
    var ready = window.LF && LF.ready ? LF.ready : Promise.resolve();
    ready.then(function () {
      if (!(window.LF && LF.up)) throw new Error('tanpa server');
      return LF.post('/api/report', data).then(function () { msg.textContent = 'Terima kasih, laporan terkirim.'; });
    }).catch(function () {
      var text = 'Lapor kesalahan Learning Fun\nLatihan: ' + (data.slug || '-') + ' (' + data.page + ')\nJenis: ' + data.kind + '\nBagian: ' + data.quote + '\nCatatan: ' + data.note;
      var copy = function () {
        return navigator.clipboard.writeText(text).then(function () { msg.textContent = 'Server tidak tersambung. Laporan disalin, kirim ke pengelola situs.'; send.disabled = false; });
      };
      var done = navigator.share ? navigator.share({ text: text }).then(function () { msg.textContent = 'Laporan dibagikan.'; }) : copy();
      return done.catch(copy).catch(function () { msg.textContent = 'Laporan belum terkirim. Coba lagi nanti.'; send.disabled = false; });
    });
  }
  window.LFReport = {
    open: function () {
      if (!dlg) build();
      quote.value = lastSel; note.value = ''; msg.textContent = ''; send.disabled = false;
      dlg.showModal();
    }
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lfreport]');
    if (b) { e.preventDefault(); window.LFReport.open(); }
  });
})();
