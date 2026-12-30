// ===== Ô NHẬP NGÀY KIỂU VIỆT NAM (30/12/2026): luôn hiện ngày/tháng/năm, không theo ngôn ngữ của máy =====
// oNgay(input type=date) trả về khung gồm ô gõ dd/mm/yyyy và nút lịch. Ô gốc vẫn giữ giá trị yyyy-mm-dd và vẫn báo sự kiện input như cũ
const oNgay = (() => {
  const hai = n => String(n).padStart(2, '0'), ra = v => /^\d{4}-\d\d-\d\d$/.test(v) ? v.split('-').reverse().join('/') : '';
  const doc = (s, xong) => { const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4}|\d{2})$/.exec(s); if (!m || m[3].length < 4 && !xong) return null; const [d, t, n] = [+m[1], +m[2], m[3].length < 4 ? 2000 + +m[3] : +m[3]], k = new Date(n, t - 1, d); return n >= 1900 && n <= 2100 && k.getMonth() === t - 1 && k.getDate() === d ? `${n}-${hai(t)}-${hai(d)}` : null; };
  const css = `.oNgay{position:relative;display:block}.oNgay>input{padding-right:46px!important;font-variant-numeric:tabular-nums}.oNgay>span{position:absolute;right:0;top:0;bottom:0;width:44px;display:grid;place-items:center;overflow:hidden;border-radius:10px;color:#E5B97A;transition:transform .3s cubic-bezier(.2,.9,.25,1)}.oNgay>span:hover{transform:scale(1.12)}.oNgay>span:focus-within{outline:2px solid currentColor;outline-offset:-4px}.oNgay svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}.oNgay>span input{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;opacity:0!important;cursor:pointer}.oNgay>span input::-webkit-calendar-picker-indicator{position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;cursor:pointer}`;
  return goc => {
    if (!document.getElementById('cssNgay')) document.head.append(Object.assign(document.createElement('style'), { id: 'cssNgay', textContent: css }));
    const w = document.createElement('span'), nut = document.createElement('span'), o = Object.assign(document.createElement('input'), { type: 'text', inputMode: 'numeric', maxLength: 10, autocomplete: 'off', placeholder: 'ngày/tháng/năm' }), P = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'), im = matchMedia('(prefers-reduced-motion: reduce)').matches;
    w.className = 'oNgay'; nut.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.500" width="16" height="15" rx="2.500"/><path d="M4 10.500h16M8.500 3v4M15.500 3v4"/></svg>'; goc.setAttribute('aria-label', 'Mở lịch chọn ngày'); goc.replaceWith(w); nut.append(goc); w.append(o, nut); o.value = ra(goc.value);
    Object.defineProperty(goc, 'value', { configurable: true, get() { return P.get.call(goc); }, set(v) { P.set.call(goc, v); o.value = ra(P.get.call(goc)); } });
    const bao = v => { if (P.get.call(goc) === v) return; P.set.call(goc, v); goc.dispatchEvent(new Event('input', { bubbles: true })); };
    goc.addEventListener('input', () => { if (document.activeElement !== o) o.value = ra(P.get.call(goc)); }); goc.addEventListener('click', () => { try { goc.showPicker?.(); } catch (e) { /* trình duyệt tự mở */ } });
    o.addEventListener('input', e => {
      e.stopPropagation(); const cuoi = o.selectionStart === o.value.length, xoa = /^delete/.test(e.inputType || ''); let s = o.value.replace(/[.\-\s]+/g, '/').replace(/[^\d/]/g, '').replace(/\/+/g, '/').replace(/^\//, '');
      if (!xoa && cuoi) { const d = /^(\d\d)(\d\d?)(\d*)$/.exec(s); if (d) s = `${d[1]}/${d[2]}${d[3] ? '/' + d[3] : ''}`; s = s.replace(/^(\d{1,2}\/\d\d)(\d+)$/, '$1/$2'); if (/^\d\d$|^\d{1,2}\/\d\d$/.test(s)) s += '/'; }
      if (s !== o.value) { const c = o.selectionStart; o.value = s; if (!cuoi) o.setSelectionRange(c, c); } const v = doc(o.value); if (v) bao(v);
    });
    o.addEventListener('change', e => { e.stopPropagation(); const s = o.value.trim(), v = s ? doc(s, true) : ''; if (v != null) { bao(v); o.value = ra(v); return; } o.value = ra(P.get.call(goc)); if (typeof toast === 'function') toast('Ngày chưa đúng. Gõ theo ngày/tháng/năm, ví dụ 25/12/2027.'); if (!im) o.animate([{ translate: '0' }, { translate: '-5px' }, { translate: '5px' }, { translate: '0' }], { duration: 260 }); });
    return w;
  };
})();
