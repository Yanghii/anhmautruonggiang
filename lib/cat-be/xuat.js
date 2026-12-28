// ===== VẼ HÌNH IN VÀ XUẤT FILE: PDF có nét CutContour, SVG, DXF, JPG, PNG =====
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
// Vẽ một hình ở độ nét K điểm trên mỗi mm. o.bleed: lấn màu ra ngoài đường cắt; o.png: chỉ lấy hình, không nền giấy
const isNet = S => S.style === 'lien' || S.style === 'dut' || S.style === 'cham';
// Nét chạy quanh chủ thể: chia đều nhịp gạch theo chu vi để chỗ nối không bị lệch
function drawNet(x, S, loops) {
  x.save(); x.strokeStyle = S.c2; x.lineWidth = S.lw; x.lineJoin = x.lineCap = 'round';
  for (const c of loops) { if (S.style === 'lien') x.setLineDash([]); else { const dot = S.style === 'cham', a = dot ? .001 : S.dl, b = S.dg + S.lw, L = lenOf([c]), k = L / Math.max(2, Math.round(L / (a + b))) / (a + b); x.setLineDash([a * k, b * k]); } x.stroke(path2d([c])); }
  x.restore();
}
function paintShape(D, S, g, K, o = {}) {
  const net = isNet(S), bare = net && S.lb !== 'nen', sh = o.png && S.shadow && !bare ? S.shadow * .6 + 1 : 0, B = o.bleed ? g.boxB : g.box, extra = o.png && S.style === 'neon' ? Math.max(3, S.b) : 0, pad = o.png ? sh * 2 + extra + .3 : .2, box = o.frame || { x: B.x - pad, y: B.y - pad, w: B.w + 2 * pad, h: B.h + 2 * pad }, c = cv(box.w * K, box.h * K), x = c.getContext('2d');
  x.imageSmoothingQuality = 'high'; x.setTransform(K, 0, 0, K, -box.x * K, -box.y * K);
  const cut = path2d(g.cut), outer = o.bleed ? path2d(g.bleed) : cut, layer = g.layers.map(path2d), fill = (p, col) => { x.fillStyle = col; x.fill(p); }, sub = (src, dx = 0, dy = 0) => { const k = g.s * D.clean.w / D.w; x.drawImage(src, -D.clean.x0 * g.s + dx, -D.clean.y0 * g.s + dy, D.w * k, D.h * k); }, drop = f => { x.save(); x.shadowColor = 'rgba(20,10,14,.45)'; x.shadowBlur = sh * 1.6 * K; x.shadowOffsetY = sh * .7 * K; f(); x.restore(); };
  const outCol = S.gap > 0 ? '#ffffff' : S.style === 'kep' || S.style === 'neon' || S.style === 'xe' ? S.c2 : S.c1, tear = S.style === 'xe' && S.shape === 'dang';
  if (o.photo) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(D.src, 0, 0, c.width, c.height); x.restore(); }
  if (S.style === 'khong' && S.shape === 'dang') { // không viền: kéo dài màu mép ảnh ra ngoài đường cắt để không hở trắng
    x.save(); if (!o.png) x.clip(outer); if (o.bleed) for (const r of [S.bleed + S.inset + .4, (S.bleed + S.inset) * .6, (S.bleed + S.inset) * .3]) for (let i = 0; i < 24; i++) sub(D.cut, Math.cos(i * Math.PI / 12) * r, Math.sin(i * Math.PI / 12) * r); if (o.png && sh) drop(() => sub(D.cut)); else sub(D.cut); x.restore(); return { c, box };
  }
  const base = () => { if (bare) { if (!o.png) fill(outer, '#ffffff'); if (S.lb === 'anh' && !o.over) { x.save(); x.clip(outer); sub(D.src); x.restore(); } } else if (o.png && tear) fill(layer[0], S.c1); else if (o.png && S.style === 'neon' && S.shape === 'dang') return; else fill(o.png && S.gap > 0 && layer.length ? layer[layer.length - 1] : outer, o.png && S.gap > 0 ? (S.style === 'kep' ? S.c2 : S.c1) : outCol); }; if (sh) drop(base); else base();
  if (S.shape !== 'dang' && S.bg === 'anh') { x.save(); x.clip(outer); sub(D.src); x.restore(); }
  if (S.style === 'mau' || S.style === 'chi') { if (S.gap > 0 && layer[0]) fill(layer[0], S.c1); }
  if (net) { if (!bare && S.gap > 0 && layer[1]) fill(layer[1], S.c1); if (g.layers[0]) drawNet(x, S, g.layers[0]); }
  if (S.style === 'kep') { if (S.gap > 0 && layer[1]) fill(layer[1], S.c2); if (layer[0]) fill(layer[0], S.c1); }
  if (S.style === 'xe' && layer[0]) { x.save(); if (!o.png) { x.shadowColor = 'rgba(30,15,15,.35)'; x.shadowBlur = .8 * K; x.shadowOffsetY = .3 * K; } fill(layer[0], S.c1); x.restore(); }
  if (S.style === 'neon' && layer[0]) { x.save(); if (!o.png) x.clip(outer); x.lineJoin = 'round'; x.strokeStyle = S.c1; x.shadowColor = S.c1; for (const [w, b, a] of [[S.b * .5, S.b * 1.4, .55], [S.b * .32, S.b * .7, .9], [S.b * .22, S.b * .3, 1]]) { x.lineWidth = w; x.shadowBlur = b * K; x.globalAlpha = a; x.stroke(layer[0]); } x.shadowBlur = 0; x.strokeStyle = '#fff'; x.lineWidth = Math.max(.2, S.b * .1); x.globalAlpha = .95; x.stroke(layer[0]); x.restore(); }
  if (S.style === 'chi' && g.stitch) { x.save(); x.strokeStyle = S.c2; x.lineWidth = Math.max(.25, S.b * .12); x.lineCap = 'round'; x.setLineDash([Math.max(1, S.b * .5), Math.max(.9, S.b * .42)]); x.stroke(path2d(g.stitch)); x.restore(); }
  if (S.shape === 'dang' || S.bg !== 'anh') { x.save(); if (!o.png) x.clip(outer); sub(D.cut); x.restore(); }
  if (g.holes.length && o.png && !o.photo) { x.globalCompositeOperation = 'destination-out'; x.fill(path2d(g.holes)); }
  return { c, box };
}

// ---- Vị trí trên tờ: xoay quanh tâm khung bao rồi dời ----
const placer = (g, p) => { const a = p.r * Math.PI / 180, c = Math.round(Math.cos(a) * 1e9) / 1e9, s = Math.round(Math.sin(a) * 1e9) / 1e9, cx = g.boxN.x + g.boxN.w / 2, cy = g.boxN.y + g.boxN.h / 2; return ([x, y]) => [p.x + (x - cx) * c - (y - cy) * s, p.y + (x - cx) * s + (y - cy) * c]; };
const moved = (ls, f) => ls.map(c => c.map(b => b.map(f)));
const cutsOf = (sheet, geo) => sheet.put.flatMap(p => { const g = geo.get(p.k), f = placer(g, p); return [...moved(g.holes, f), ...moved(g.cut, f)]; });
const n3 = v => (Math.round(v * 1000) / 1000).toString();
const svgD = ls => ls.map(c => `M${n3(c[0][0][0])} ${n3(c[0][0][1])}` + c.map(b => `C${b.slice(1).map(p => p.map(n3).join(' ')).join(' ')}`).join('') + 'Z');

// Dấu định vị chữ L ở bốn góc
function marksOf(sheet) { const m = sheet.mark; if (!m) return []; const { e, b, t } = m, W = sheet.w, H = sheet.h, o = []; for (const [x, y, a, c] of [[e, e, 1, 1], [W - e, e, -1, 1], [e, H - e, 1, -1], [W - e, H - e, -1, -1]]) { o.push([Math.min(x, x + a * b), c > 0 ? y : y - t, b, t], [a > 0 ? x : x - t, Math.min(y, y + c * b), t, b]); } return o; }

function makePdf(sheets, geo, imgs, o) { // imgs: k -> {jpg,W,H,box}
  const enc = s => new TextEncoder().encode(s), out = [], at = []; let pos = 0; const push = b => { b = typeof b === 'string' ? enc(b) : b; out.push(b); pos += b.length; }, PT = 72 / 25.4, f = v => (v * PT).toFixed(3), obj = (n, ...q) => { at[n] = pos; push(`${n} 0 obj\n`); q.forEach(push); push('\nendobj\n'); };
  const keys = o.print ? [...imgs.keys()] : [], first = 6 + keys.length; push('%PDF-1.4\n'); push(new Uint8Array([37, 226, 227, 207, 211, 10]));
  obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${sheets.length}/Kids[${sheets.map((_, i) => first + i * 2 + ' 0 R').join(' ')}]>>`); obj(3, '<</Producer(anhmautruonggiang.com)>>');
  obj(4, '[/Separation/CutContour/DeviceCMYK 5 0 R]'); obj(5, '<</FunctionType 2/Domain[0 1]/C0[0 0 0 0]/C1[0 1 0 0]/N 1>>');
  keys.forEach((k, i) => { const m = imgs.get(k); obj(6 + i, `<</Type/XObject/Subtype/Image/Width ${m.W}/Height ${m.H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${m.jpg.length}>>\nstream\n`, m.jpg, '\nendstream'); });
  sheets.forEach((s, i) => {
    const H = s.h, P = ([x, y]) => `${f(x)} ${f(H - y)}`, path = ls => ls.map(c => `${P(c[0][0])} m ` + c.map(b => `${P(b[1])} ${P(b[2])} ${P(b[3])} c`).join(' ') + ' h').join('\n'), ops = [];
    if (o.print) for (const p of s.put) { const g = geo.get(p.k), F = placer(g, p), m = imgs.get(p.k), b = m.box, A = F([b.x, b.y + b.h]), X = F([b.x + b.w, b.y + b.h]), Y = F([b.x, b.y]); ops.push(`q ${path(moved(g.bleed, F))} W n ${f(X[0] - A[0])} ${f(A[1] - X[1])} ${f(Y[0] - A[0])} ${f(A[1] - Y[1])} ${f(A[0])} ${f(H - A[1])} cm /I${p.k} Do Q`); }
    if (o.guide) ops.push(`q 0.7 G ${f(.15)} w ${path(cutsOf(s, geo))} S Q`);
    const mk = marksOf(s); if (mk.length) ops.push('0 g ' + mk.map(([x, y, w, h]) => `${f(x)} ${f(H - y - h)} ${f(w)} ${f(h)} re`).join(' ') + ' f');
    if (o.cut) ops.push(`q /CS0 CS 1 SCN 0.25 w 1 j ${path(cutsOf(s, geo))} S Q`);
    const cs = enc(ops.join('\n')), n = first + i * 2, used = o.print ? [...new Set(s.put.map(p => p.k))] : [];
    obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${f(s.w)} ${f(H)}]/Resources<<${o.cut ? '/ColorSpace<</CS0 4 0 R>>' : ''}/XObject<<${used.map(k => `/I${k} ${6 + keys.indexOf(k)} 0 R`).join(' ')}>>>>/Contents ${n + 1} 0 R>>`); obj(n + 1, `<</Length ${cs.length}>>\nstream\n`, cs, '\nendstream');
  });
  const N = first + sheets.length * 2, xr = pos; push(`xref\n0 ${N}\n0000000000 65535 f \n` + Array.from({ length: N - 1 }, (_, i) => String(at[i + 1]).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${N}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${xr}\n%%EOF\n`);
  return new Blob(out, { type: 'application/pdf' });
}
function makeSvg(s, geo) {
  const mk = marksOf(s); return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${n3(s.w)}mm" height="${n3(s.h)}mm" viewBox="0 0 ${n3(s.w)} ${n3(s.h)}">\n` + (mk.length ? `<g id="DauDinhVi" fill="#000">${mk.map(([x, y, w, h]) => `<rect x="${n3(x)}" y="${n3(y)}" width="${n3(w)}" height="${n3(h)}"/>`).join('')}</g>\n` : '') + `<g id="CutContour" fill="none" stroke="#ff0000" stroke-width="0.1">\n${svgD(cutsOf(s, geo)).map(d => `<path d="${d}"/>`).join('\n')}\n</g>\n</svg>\n`;
}
function makeDxf(s, geo) { // R12, đơn vị mm, đọc được trên máy laser, CNC và phần mềm bế
  const o = ['0', 'SECTION', '2', 'HEADER', '9', '$ACADVER', '1', 'AC1009', '9', '$EXTMIN', '10', '0', '20', '0', '9', '$EXTMAX', '10', n3(s.w), '20', n3(s.h), '0', 'ENDSEC', '0', 'SECTION', '2', 'TABLES', '0', 'TABLE', '2', 'LAYER', '70', '1', '0', 'LAYER', '2', 'CUTCONTOUR', '70', '0', '62', '1', '6', 'CONTINUOUS', '0', 'ENDTAB', '0', 'ENDSEC', '0', 'SECTION', '2', 'ENTITIES'];
  for (const c of cutsOf(s, geo)) { o.push('0', 'POLYLINE', '8', 'CUTCONTOUR', '66', '1', '70', '1', '10', '0', '20', '0', '30', '0'); for (const [x, y] of flat(c, .03)) o.push('0', 'VERTEX', '8', 'CUTCONTOUR', '10', n3(x), '20', n3(s.h - y), '30', '0'); o.push('0', 'SEQEND', '8', 'CUTCONTOUR'); }
  return o.concat('0', 'ENDSEC', '0', 'EOF', '').join('\r\n');
}
function paintSheet(s, geo, pics, K, o = {}) { // pics: k -> {c, box}
  const c = cv(s.w * K, s.h * K), x = c.getContext('2d', { alpha: false }); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  for (const p of s.put) { const g = geo.get(p.k), m = pics.get(p.k), t = () => { x.setTransform(K, 0, 0, K, p.x * K, p.y * K); x.rotate(p.r * Math.PI / 180); x.translate(-g.boxN.x - g.boxN.w / 2, -g.boxN.y - g.boxN.h / 2); }; x.save(); t(); x.clip(path2d(g.bleed)); x.drawImage(m.c, m.box.x, m.box.y, m.box.w, m.box.h); x.restore(); if (o.guide) { x.save(); t(); x.strokeStyle = '#b4b4b4'; x.lineWidth = .15; x.stroke(path2d([...g.cut, ...g.holes])); x.restore(); } }
  x.setTransform(K, 0, 0, K, 0, 0); x.fillStyle = '#000'; for (const q of marksOf(s)) x.fillRect(...q); return c;
}
const jpgOf = async (c, dpi) => { const b = await new Promise((y, n) => c.toBlob(v => v ? y(v) : n(new Error('Máy không đủ bộ nhớ cho khổ này, giảm độ nét rồi thử lại')), 'image/jpeg', .95)), u = new Uint8Array(await b.arrayBuffer()); if (u[2] === 0xFF && u[3] === 0xE0) { u[13] = 1; u[14] = u[16] = dpi >> 8; u[15] = u[17] = dpi & 255; } return u; };
