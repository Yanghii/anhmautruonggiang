// ===== XUẤT ĐÚNG KÍCH THƯỚC HÌNH GỐC: đọc dpi trong file, ghi dpi vào PNG, PDF một trang bằng khổ hình =====
// Độ nét ghi sẵn trong file. Ảnh máy ảnh, điện thoại hay ghi 72 dpi cho có nên bỏ qua. Không có thì trả 0
async function dpiOf(blob) {
  try {
    const u = new Uint8Array(await blob.slice(0, 262144).arrayBuffer()), v = new DataView(u.buffer), tag = (p, n) => String.fromCharCode(...u.subarray(p, p + n)); let d = 0, cam = false, exif = 0;
    if (u[0] === 0x89 && u[1] === 0x50) { for (let p = 8; p + 12 < u.length;) { const n = v.getUint32(p), t = tag(p + 4, 4); if (t === 'pHYs' && u[p + 16] === 1) return v.getUint32(p + 8) * .0254; if (t === 'IDAT') break; p += n + 12; } return 0; }
    if (u[0] !== 0xFF || u[1] !== 0xD8) return 0;
    for (let p = 2; p + 4 < u.length && u[p] === 0xFF && u[p + 1] !== 0xDA;) {
      const n = v.getUint16(p + 2), q = p + 4;
      if (u[p + 1] === 0xE0 && tag(q, 4) === 'JFIF') { const k = u[q + 7]; if (k) d = v.getUint16(q + 8) * (k === 2 ? 2.54 : 1); }
      if (u[p + 1] === 0xE1 && tag(q, 4) === 'Exif') { const b = q + 6, le = tag(b, 2) === 'II', a = b + v.getUint32(b + 4, le); let res = 0, unit = 2; for (let i = 0, c = v.getUint16(a, le); i < c; i++) { const e = a + 2 + i * 12, id = v.getUint16(e, le); if (id === 0x10F) cam = true; if (id === 0x11A) { const r = b + v.getUint32(e + 8, le); res = v.getUint32(r, le) / v.getUint32(r + 4, le); } if (id === 0x128) unit = v.getUint16(e + 8, le); } if (res > 0 && unit > 1) exif = res * (unit === 3 ? 2.54 : 1); }
      p += n + 2;
    }
    d = exif || d; return d >= 20 && d <= 2400 && !(cam && d < 150) ? d : 0;
  } catch (e) { return 0; }
}
async function pngOf(c, dpi) {
  const b = await new Promise((y, n) => c.toBlob(v => v ? y(v) : n(new Error('Máy không đủ bộ nhớ cho ảnh này')), 'image/png')), k = new Uint8Array(21), v = new DataView(k.buffer), m = Math.round(dpi / .0254);
  v.setUint32(0, 9); k.set([112, 72, 89, 115], 4); v.setUint32(8, m); v.setUint32(12, m); k[16] = 1; v.setUint32(17, crc32(k.subarray(4, 17))); return new Blob([b.slice(0, 33), k, b.slice(33)], { type: 'image/png' });
}
const deflate = async u => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
// Một trang đúng w x h mm. clear: giữ nền trong. cut: đường cắt tính bằng mm từ góc trái trên
async function pdfOne(c, w, h, { clear, cut, dpi }) {
  let mask = null, src = c;
  if (clear) {
    const y = c.getContext('2d'), a = new Uint8Array(c.width * c.height); for (let r = 0; r < c.height; r += 256) { const n = Math.min(256, c.height - r), d = y.getImageData(0, r, c.width, n).data; for (let i = 3, o = r * c.width; i < d.length; i += 4) a[o++] = d[i]; } mask = await deflate(a);
    for (let i = 0; i < 6; i++) y.drawImage(c, 0, 0); y.globalCompositeOperation = 'destination-over'; y.fillStyle = '#fff'; y.fillRect(0, 0, c.width, c.height); // màu ở mép đặc lại để không bị viền trắng
  }
  const jpg = await jpgOf(src, Math.min(65535, Math.round(dpi))), enc = s => new TextEncoder().encode(s), out = [], at = []; let pos = 0; const push = b => { b = typeof b === 'string' ? enc(b) : b; out.push(b); pos += b.length; }, f = v => (v * 72 / 25.4).toFixed(3), P = ([x, y]) => `${f(x)} ${f(h - y)}`, obj = (n, ...q) => { at[n] = pos; push(`${n} 0 obj\n`); q.forEach(push); push('\nendobj\n'); }, size = `/Width ${c.width}/Height ${c.height}/BitsPerComponent 8`;
  const ops = enc(`q ${f(w)} 0 0 ${f(h)} 0 0 cm /I Do Q` + (cut ? `\nq /CS0 CS 1 SCN 0.25 w 1 j ${cut.map(l => `${P(l[0][0])} m ` + l.map(b => `${P(b[1])} ${P(b[2])} ${P(b[3])} c`).join(' ') + ' h').join('\n')} S Q` : ''));
  push('%PDF-1.4\n'); push(new Uint8Array([37, 226, 227, 207, 211, 10])); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, '<</Type/Pages/Count 1/Kids[3 0 R]>>');
  obj(3, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${f(w)} ${f(h)}]/Resources<</XObject<</I 5 0 R>>${cut ? '/ColorSpace<</CS0[/Separation/CutContour/DeviceCMYK<</FunctionType 2/Domain[0 1]/C0[0 0 0 0]/C1[0 1 0 0]/N 1>>]>>' : ''}>>/Contents 4 0 R>>`); obj(4, `<</Length ${ops.length}>>\nstream\n`, ops, '\nendstream');
  obj(5, `<</Type/XObject/Subtype/Image${size}/ColorSpace/DeviceRGB/Filter/DCTDecode${mask ? '/SMask 6 0 R' : ''}/Length ${jpg.length}>>\nstream\n`, jpg, '\nendstream'); if (mask) obj(6, `<</Type/XObject/Subtype/Image${size}/ColorSpace/DeviceGray/Filter/FlateDecode/Length ${mask.length}>>\nstream\n`, mask, '\nendstream');
  const N = mask ? 7 : 6, xr = pos; push(`xref\n0 ${N}\n0000000000 65535 f \n` + Array.from({ length: N - 1 }, (_, i) => String(at[i + 1]).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${N}/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF\n`); return new Blob(out, { type: 'application/pdf' });
}
