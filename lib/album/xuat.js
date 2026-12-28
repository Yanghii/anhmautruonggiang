// ===== XUẤT FILE IN: đúng cỡ thật, lấy điểm ảnh từ ảnh gốc =====
function setDpi(u8, dpi) {
  if (u8[2] === 0xFF && u8[3] === 0xE0) { u8[13] = 1; u8[14] = u8[16] = dpi >> 8; u8[15] = u8[17] = dpi & 255; } return u8;
}
// trim: vùng thành phẩm cần xuất (mm, tính từ góc trái trên của trang đôi)
async function renderPrint(p, i, trim, { dpi, bleed, marks, proof }, photoOf) {
  const sp = p.spreads[i], pl = planSpread(p, sp, i, photoOf), B = bleed ? pl.g.bl : 0, M = marks ? 8 : 0, x0 = trim.x - B - M, y0 = -B - M, w = trim.w + 2 * (B + M), h = pl.g.H + 2 * (B + M);
  dpi = Math.floor(Math.min(dpi, 16000 / (Math.max(w, h) / 25.4), Math.sqrt(2.3e8 / (w * h / 645.16))));
  const K = dpi / 25.4, c = document.createElement('canvas'); c.width = Math.round(w * K); c.height = Math.round(h * K); const x = c.getContext('2d', { alpha: false });
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.setTransform(K, 0, 0, K, -x0 * K, -y0 * K);
  x.save(); x.beginPath(); x.rect(trim.x - B, -B, trim.w + 2 * B, pl.g.H + 2 * B); x.clip();
  let k = 0;
  for (const s of pl.steps) {
    const slot = !s.nen && (s.ph || s.crop) ? pl.slots.find(q => q.c && q.c.p === s.ph?.id && q.k >= k) : null; if (slot) k = slot.k + 1;
    if (slot && !hits(slot.r, { x: trim.x - B - 6, y: -B - 6, w: trim.w + 2 * B + 12, h: pl.g.H + 2 * B + 12 })) continue;
    const bmp = s.ph ? await createImageBitmap(proof ? store.get(s.ph.id).prev : store.get(s.ph.id).blob) : null;
    x.save(); s.run(x, bmp, K); x.restore(); bmp?.close(); await new Promise(r => setTimeout(r));
  }
  x.restore();
  if (marks) { // dấu cắt ở bốn góc, dấu gấp ở gáy
    x.strokeStyle = '#000'; x.lineWidth = .15; const L = trim.x, R = L + trim.w, T = 0, D = pl.g.H, a = B + 1.2, b = B + 6.5; x.beginPath();
    for (const X of [L, R]) { x.moveTo(X, T - a); x.lineTo(X, T - b); x.moveTo(X, D + a); x.lineTo(X, D + b); } for (const Y of [T, D]) { x.moveTo(L - a, Y); x.lineTo(L - b, Y); x.moveTo(R + a, Y); x.lineTo(R + b, Y); } x.stroke();
    if (trim.w > pl.g.W + 1) { x.setLineDash([.8, .8]); x.beginPath(); for (const X of pl.g.spine ? [pl.g.W, pl.g.W + pl.g.spine] : [pl.g.W]) { x.moveTo(X, T - a); x.lineTo(X, T - b); x.moveTo(X, D + a); x.lineTo(X, D + b); } x.stroke(); x.setLineDash([]); }
  }
  if (proof) { x.save(); x.translate(trim.x + trim.w / 2, pl.g.H / 2); x.rotate(-.35); x.globalAlpha = .2; x.fillStyle = '#fff'; x.strokeStyle = '#000'; x.lineWidth = .25; x.textAlign = 'center'; x.font = `600 ${pl.g.H * .13}px "Be Vietnam Pro"`; for (const d of [-1, 0, 1]) { x.fillText('BẢN DUYỆT', 0, d * pl.g.H * .42); x.strokeText('BẢN DUYỆT', 0, d * pl.g.H * .42); } x.restore(); }
  const jpg = setDpi(new Uint8Array(await (await toBlob(c, proof ? .84 : .95)).arrayBuffer()), dpi), out = { jpg, W: c.width, H: c.height, w, h, trim: [M + B, trim.w, pl.g.H], M, dpi }; c.width = c.height = 0; return out;
}
function makePdf(pages, title) {
  const e = s => new TextEncoder().encode(s), out = [], at = []; let pos = 0; const push = b => { b = typeof b === 'string' ? e(b) : b; out.push(b); pos += b.length; }, pt = v => (v * 72 / 25.4).toFixed(3);
  const obj = (n, ...q) => { at[n] = pos; push(`${n} 0 obj\n`); q.forEach(push); push('\nendobj\n'); }, hex = [...'\ufeff' + title].map(c => c.charCodeAt(0).toString(16).padStart(4, '0')).join('');
  push('%PDF-1.4\n'); push(new Uint8Array([37, 226, 227, 207, 211, 10])); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => 4 + i * 3 + ' 0 R').join(' ')}]>>`); obj(3, `<</Title<${hex}>/Producer(anhmautruonggiang.com)>>`);
  pages.forEach((q, i) => {
    const n = 4 + i * 3, [o, tw, th] = q.trim, cs = `q ${pt(q.w)} 0 0 ${pt(q.h)} 0 0 cm /I Do Q`;
    obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pt(q.w)} ${pt(q.h)}]/BleedBox[${pt(q.M)} ${pt(q.M)} ${pt(q.w - q.M)} ${pt(q.h - q.M)}]/TrimBox[${pt(o)} ${pt(o)} ${pt(o + tw)} ${pt(o + th)}]/Resources<</XObject<</I ${n + 2} 0 R>>>>/Contents ${n + 1} 0 R>>`);
    obj(n + 1, `<</Length ${cs.length}>>\nstream\n${cs}\nendstream`);
    obj(n + 2, `<</Type/XObject/Subtype/Image/Width ${q.W}/Height ${q.H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${q.jpg.length}>>\nstream\n`, q.jpg, '\nendstream');
  });
  const N = 4 + pages.length * 3, xr = pos; push(`xref\n0 ${N}\n0000000000 65535 f \n` + Array.from({ length: N - 1 }, (_, i) => String(at[i + 1]).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${N}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${xr}\n%%EOF\n`);
  return new Blob(out, { type: 'application/pdf' });
}
const fileSafe = s => (s || 'Album cuoi').normalize('NFC').replace(/&/g, 'va').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim() || 'Album cuoi';
// Danh sách tờ cần xuất theo kiểu đã chọn
function jobsOf(p, single, inc = () => true) {
  const o = []; p.spreads.forEach((sp, i) => {
    if (!inc(i)) return; const g = geoOf(p, sp); if (isCover(sp) || !single) o.push({ i, trim: { x: 0, w: g.tw }, name: isCover(sp) ? '00 Bia' : `${String(i).padStart(2, '0')} Trang ${i * 2 - 1}-${i * 2}` });
    else [0, 1].forEach(k => o.push({ i, trim: { x: k * g.W, w: g.W }, name: `Trang ${String(i * 2 - 1 + k).padStart(2, '0')}` }));
  }); return o;
}
