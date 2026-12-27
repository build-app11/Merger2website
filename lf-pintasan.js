/* Pintasan buatan sendiri: tekan tombol -> klik tombol/tautan yang tulisannya sama dengan label. */
(() => {
  if (window.LFPin) return;
  const KUNCI = 'lf:pintasan';
  const bersih = t => String(t || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const get = () => { try { const v = JSON.parse(localStorage.getItem(KUNCI)); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const set = v => { try { localStorage.setItem(KUNCI, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const tampak = e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';

  function cari(label) {
    const q = bersih(label);
    if (!q) return null;
    const semua = [...document.querySelectorAll('a[href],button,summary,label,[role="button"],[role="tab"],input[type="button"],input[type="submit"]')]
      .filter(e => tampak(e) && !e.disabled && !e.closest('[data-pin-abaikan]'));
    const nama = e => [e.innerText, e.getAttribute('aria-label'), e.title, e.tagName === 'INPUT' ? e.value : ''].map(bersih).filter(Boolean);
    /* yang sama persis didahulukan, baru yang diawali label */
    return semua.find(e => nama(e).includes(q)) || semua.find(e => nama(e).some(n => n.startsWith(q + ' '))) || null;
  }

  let toast, t;
  function beri(teks) {
    if (!toast) {
      toast = document.createElement('div');
      toast.setAttribute('role', 'status');
      toast.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:9999;max-width:90vw;padding:10px 16px;border-radius:12px;background:#1E1B3A;color:#fff;font:600 14px/1.4 system-ui,sans-serif';
      document.body.appendChild(toast);
    }
    toast.textContent = teks; toast.hidden = false;
    clearTimeout(t); t = setTimeout(() => { toast.hidden = true; }, 2500);
  }

  addEventListener('keydown', e => {
    if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"]),dialog[open]')) return;
    const p = get().find(x => x.key === e.key);
    if (!p) return;
    e.preventDefault();
    const el = cari(p.label);
    if (el) el.click(); else beri('"' + p.label + '" tidak ada di halaman ini.');
  });

  window.LFPin = { get, set, cari };
})();
