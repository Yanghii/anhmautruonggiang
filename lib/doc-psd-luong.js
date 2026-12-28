// ===== LUỒNG NỀN GIẢI MÃ PSD / PSB (28/12/2026): không cần thư viện ngoài =====
// Nhận { file, max }. Trả ảnh gộp có sẵn trong file; file lưu không kèm ảnh gộp thì trả từng lớp để trang tự chồng lại.
const MODE = { 0: 'Bitmap', 1: 'Gray', 2: 'Indexed', 3: 'RGB', 4: 'CMYK', 7: 'Multi', 8: 'Duotone', 9: 'Lab' };
class Rd { constructor(b, p = 0) { this.b = b; this.v = new DataView(b.buffer, b.byteOffset, b.byteLength); this.p = p; } u8() { return this.b[this.p++]; } u16() { this.p += 2; return this.v.getUint16(this.p - 2); } i16() { this.p += 2; return this.v.getInt16(this.p - 2); } u32() { this.p += 4; return this.v.getUint32(this.p - 4); } i32() { this.p += 4; return this.v.getInt32(this.p - 4); } len(big) { return big ? this.u32() * 4294967296 + this.u32() : this.u32(); } tag(n = 4) { this.p += n; return String.fromCharCode(...this.b.subarray(this.p - n, this.p)); } }
const bytes = async (f, a, n) => new Uint8Array(await f.slice(a, a + n).arrayBuffer());
function unpack(src, p, end, out, n) { let o = 0; while (o < n && p < end) { let c = src[p++]; if (c < 128) { c++; for (; c-- && o < n;) out[o++] = src[p++]; } else if (c > 128) { c = 257 - c; const v = src[p++]; for (; c-- && o < n;) out[o++] = v; } } while (o < n) out[o++] = 0; }
const inflate = async u => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());

// ---- Màu ----
function cmykTo(C, M, Y, K) { // 0..1, công thức gần với mực in offset (US Web Coated SWOP)
  return [255 + C * (-4.387332384609988 * C + 54.48615194189176 * M + 18.82290502165302 * Y + 212.25662451639585 * K - 285.2331026137004) + M * (1.7149763477362134 * M - 5.6096736904047315 * Y - 17.873870861415444 * K - 5.497006427196366) + Y * (-2.5217340131683033 * Y - 21.248923337353073 * K + 17.5119270841813) + K * (-21.86122147463605 * K - 189.48180835922747),
    255 + C * (8.841041422036149 * C + 60.118027045597366 * M + 6.871425592049007 * Y + 31.159100130055922 * K - 79.2970844816548) + M * (-15.310361306967817 * M + 17.575251261109482 * Y + 131.35250912493976 * K - 190.9453302588951) + Y * (4.444339102852739 * Y + 9.8632861493405 * K - 24.86741582555878) + K * (-20.737325471181034 * K - 187.80453709719578),
    255 + C * (.8842522430003296 * C + 8.078677503112928 * M + 30.89978309703729 * Y - .23883238689178934 * K - 14.183576799673286) + M * (10.49593273432072 * M + 63.02378494754052 * Y + 50.606957656360734 * K - 112.23884253719248) + Y * (.03296041114873217 * Y + 115.60384449646641 * K - 193.58209356861505) + K * (-22.33816807309886 * K - 180.12613974708367)];
}
const toS = v => v <= 0 ? 0 : v >= 1 ? 255 : (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055) * 255;
// Hồ sơ màu RGB dạng ma trận (Adobe RGB, ProPhoto, Display P3…) về sRGB. Hồ sơ là sRGB hoặc không rõ thì trả null
function iccTags(u, want) { const r = new Rd(u), tags = {}; r.p = 16; if (r.tag() !== want) return null; r.p = 128; for (let n = r.u32(); n--;) { const t = r.tag(), a = r.u32(), l = r.u32(); tags[t] = [a, l]; } return { r, tags, trc: t => curve(r, tags[t][0]) }; }
function curve(r, at) {
      r.p = at; const k = r.tag(); r.p += 4; if (k === 'curv') { const n = r.u32(); if (!n) return v => v; if (n === 1) { const g = r.u16() / 256; return v => v ** g; } const q = Array.from({ length: n }, () => r.u16() / 65535); return v => { const x = v * (n - 1), i = Math.min(n - 2, x | 0); return q[i] + (q[i + 1] - q[i]) * (x - i); }; }
      const f = r.u16(); r.p += 2; const s = () => r.i32() / 65536, g = s(), a = f > 0 ? s() : 1, b = f > 0 ? s() : 0, c = f > 2 ? s() : 0, d = f > 2 ? s() : f > 0 ? -b / a : 0; return v => v >= d ? Math.max(0, a * v + b) ** g : c * v;
}
function iccRgb(u) {
  try {
    const I = iccTags(u, 'RGB '); if (!I) return null; const { r, tags, trc } = I; if (!tags.rXYZ || !tags.rTRC || !tags.gXYZ || !tags.bXYZ) return null; const xyz = t => { r.p = tags[t][0] + 8; return [r.i32() / 65536, r.i32() / 65536, r.i32() / 65536]; };
    const R = xyz('rXYZ'), G = xyz('gXYZ'), B = xyz('bXYZ'), inv = [[3.1338561, -1.6168667, -.4906146], [-.9787684, 1.9161415, .033454], [.0719453, -.2289914, 1.4052427]], m = inv.map(q => [R, G, B].map(c => q[0] * c[0] + q[1] * c[1] + q[2] * c[2])), L = ['rTRC', 'gTRC', 'bTRC'].map(t => { const f = trc(t); return Float32Array.from({ length: 256 }, (_, i) => f(i / 255)); });
    if (m.every((q, i) => q.every((v, j) => Math.abs(v - (i === j)) < .02)) && Math.abs(L[0][128] - .2159) < .012) return null; const S = Uint8ClampedArray.from({ length: 4097 }, (_, i) => toS(i / 4096)), at = v => S[v <= 0 ? 0 : v >= 1 ? 4096 : v * 4096 + .5 | 0];
    return (d, i) => { const a = L[0][d[i]], b = L[1][d[i + 1]], c = L[2][d[i + 2]]; d[i] = at(m[0][0] * a + m[0][1] * b + m[0][2] * c); d[i + 1] = at(m[1][0] * a + m[1][1] * b + m[1][2] * c); d[i + 2] = at(m[2][0] * a + m[2][1] * b + m[2][2] * c); };
  } catch (e) { return null; }
}
// Ảnh xám: đường cong Dot Gain, Gamma… trả bảng 256 mức
function iccGray(u) { try { const I = iccTags(u, 'GRAY'); if (!I?.tags.kTRC) return null; const f = I.trc('kTRC'); return Uint8ClampedArray.from({ length: 256 }, (_, i) => toS(f(i / 255))); } catch (e) { return null; } }
const labXyz = (L, a, b) => { const y = (L + 16) / 116, f = t => t > .20689 ? t ** 3 : (t - 16 / 116) / 7.787; return [f(y + a / 500) * .9642, f(y), f(y - b / 200) * .8249]; }, xyzRgb = ([X, Y, Z]) => [toS(3.1338561 * X - 1.6168667 * Y - .4906146 * Z), toS(-.9787684 * X + 1.9161415 * Y + .033454 * Z), toS(.0719453 * X - .2289914 * Y + 1.4052427 * Z)];
// Hồ sơ CMYK (SWOP, FOGRA, Japan Color…): dựng sẵn bảng màu sRGB theo lưới của hồ sơ, có bù điểm đen như Photoshop
function iccCmyk(u) {
  try {
    const I = iccTags(u, 'CMYK'), t = I?.tags.A2B1 || I?.tags.A2B0; if (!t) return null; const r = I.r; r.p = 20; if (r.tag() !== 'Lab ') return null; r.p = t[0]; const k = r.tag(), wide = k === 'mft2'; if (!wide && k !== 'mft1') return null; r.p += 4; const ni = r.u8(), no = r.u8(), g = r.u8(); if (ni !== 4 || no !== 3) return null; r.p += 37; const nI = wide ? r.u16() : 256, nO = wide ? r.u16() : 256, rd = wide ? () => r.u16() / 65535 : () => r.u8() / 255, tab = (n, m) => Array.from({ length: m }, () => Float32Array.from({ length: n }, rd));
    const inp = tab(nI, 4), cl = Float32Array.from({ length: g ** 4 * 3 }, rd), out = tab(nO, 3), look = (q, v) => { const x = v * (q.length - 1), i = Math.min(q.length - 2, x | 0); return q[i] + (q[i + 1] - q[i]) * (x - i); }, X = new Float32Array(cl.length); let low = null;
    for (let i = 0; i < cl.length; i += 3) { const a = look(out[0], cl[i]), b = look(out[1], cl[i + 1]), c = look(out[2], cl[i + 2]), z = wide ? 65535 / 65280 : 1, q = labXyz(a * 100 * z, wide ? b * 65535 / 256 - 128 : b * 255 - 128, wide ? c * 65535 / 256 - 128 : c * 255 - 128); X.set(q, i); if (!low || q[1] < low) low = q[1]; }
    const rgb = new Float32Array(cl.length), W = [.9642, 1, .8249]; for (let i = 0; i < X.length; i += 3) rgb.set(xyzRgb([0, 1, 2].map(j => (X[i + j] - low * W[j]) / (1 - low))), i);
    const pos = inp.map(q => Float32Array.from({ length: 256 }, (_, i) => Math.min(1, look(q, 1 - i / 255)) * (g - 1))), st = [g * g * g * 3, g * g * 3, g * 3, 3], o = [0, 0, 0];
    return (c, m, y, K) => { const v = [pos[0][c], pos[1][m], pos[2][y], pos[3][K]]; let base = 0; const fr = [0, 0, 0, 0]; for (let j = 0; j < 4; j++) { const i = Math.min(g - 2, v[j] | 0); fr[j] = v[j] - i; base += i * st[j]; } o[0] = o[1] = o[2] = 0; for (let q = 0; q < 16; q++) { let w = 1, at = base; for (let j = 0; j < 4; j++) if (q >> j & 1) { w *= fr[j]; at += st[j]; } else w *= 1 - fr[j]; if (w) { o[0] += rgb[at] * w; o[1] += rgb[at + 1] * w; o[2] += rgb[at + 2] * w; } } return o; };
  } catch (e) { return null; }
}
// Các mặt màu 8 bit -> RGBA. A: mặt trong suốt (nếu có)
function toRgba(P, n, mode, pal, icc, A) {
  const o = new Uint8ClampedArray(n * 4);
  if (mode === 'RGB') { const [r, g, b] = P; for (let i = 0, j = 0; i < n; i++, j += 4) { o[j] = r[i]; o[j + 1] = g[i]; o[j + 2] = b[i]; } if (icc) for (let j = 0; j < o.length; j += 4) icc(o, j); }
  else if (mode === 'CMYK') { const [c, m, y, k] = P; let last = -1, q; for (let i = 0, j = 0; i < n; i++, j += 4) { const h = (c[i] << 24 | m[i] << 16 | y[i] << 8 | k[i]) >>> 0; if (h !== last || !q) { q = icc ? icc(c[i], m[i], y[i], k[i]) : cmykTo(1 - c[i] / 255, 1 - m[i] / 255, 1 - y[i] / 255, 1 - k[i] / 255); last = h; } o[j] = q[0]; o[j + 1] = q[1]; o[j + 2] = q[2]; } }
  else if (mode === 'Lab') for (let i = 0, j = 0; i < n; i++, j += 4) { const L = P[0][i] / 2.55, a = P[1][i] - 128, b = P[2][i] - 128, y = (L + 16) / 116, f = t => t > .20689 ? t ** 3 : (t - 16 / 116) / 7.787, X = f(y + a / 500) * .9642, Y = f(y), Z = f(y - b / 200) * .8249; o[j] = toS(3.1338561 * X - 1.6168667 * Y - .4906146 * Z); o[j + 1] = toS(-.9787684 * X + 1.9161415 * Y + .033454 * Z); o[j + 2] = toS(.0719453 * X - .2289914 * Y + 1.4052427 * Z); }
  else if (mode === 'Indexed') for (let i = 0, j = 0; i < n; i++, j += 4) { const c = P[0][i]; o[j] = pal[c]; o[j + 1] = pal[256 + c]; o[j + 2] = pal[512 + c]; }
  else for (let i = 0, j = 0; i < n; i++, j += 4) o[j] = o[j + 1] = o[j + 2] = icc ? icc[P[0][i]] : P[0][i];
  if (A) for (let i = 0, j = 3; i < n; i++, j += 4) o[j] = A[i]; else for (let j = 3; j < o.length; j += 4) o[j] = 255; return o;
}

// ---- Ảnh gộp ở cuối file ----
async function merged(file, at, H, s, need) {
  const { w, h, nch, depth, big } = H, tw = Math.max(1, Math.floor(w / s)), th = Math.max(1, Math.floor(h / s)), row = depth === 1 ? w + 7 >> 3 : w * depth / 8, comp = new Rd(await bytes(file, at, 2)).u16(), planes = []; at += 2; let sizes = null, zip = null;
  if (comp > 1) { zip = await inflate(await bytes(file, at, file.size - at)); if (comp === 3) throw new Error('nén lạ'); }
  if (comp === 1) { const t = new Rd(await bytes(file, at, nch * h * (big ? 4 : 2))); at += nch * h * (big ? 4 : 2); sizes = new Float64Array(nch * h); for (let i = 0; i < sizes.length; i++) sizes[i] = big ? t.u32() : t.u16(); if (t.b.length < nch * h * 2) throw new Error('File PSD bị cắt cụt.'); }
  const line = new Uint8Array(row), f32 = new DataView(line.buffer), sum = new Uint32Array(tw), k = s * s; let base = at;
  for (let c = 0; c < nch; c++) {
    let total = row * h; if (sizes) { total = 0; for (let y = 0; y < h; y++) total += sizes[c * h + y]; } if (!need.includes(c)) { base += total; if (c >= Math.max(...need)) break; continue; }
    const out = new Uint8Array(tw * th), src = zip ? zip.subarray(base - at, base - at + total) : await bytes(file, base, total); if (!src.length) throw new Error('File PSD bị cắt cụt.'); let p = 0;
    for (let y = 0; y < th * s; y++) {
      const n = sizes ? sizes[c * h + y] : row; if (sizes) unpack(src, p, p + n, line, row); else line.set(src.subarray(p, p + row)); p += n;
      const val = depth === 8 ? x => line[x] : depth === 16 ? x => line[x * 2] : depth === 32 ? x => toS(f32.getFloat32(x * 4)) : x => line[x >> 3] >> 7 - (x & 7) & 1 ? 0 : 255;
      if (s === 1) { const q = y * tw; if (depth === 8) out.set(line.subarray(0, tw), q); else for (let x = 0; x < tw; x++) out[q + x] = val(x); continue; }
      if (depth === 8) for (let x = 0, i = 0; x < tw; x++) { let v = 0; for (let e = i + s; i < e; i++) v += line[i]; sum[x] += v; } else for (let x = 0; x < tw; x++) { let v = 0; for (let i = x * s; i < x * s + s; i++) v += val(i); sum[x] += v; }
      if (y % s === s - 1) { const q = (y / s | 0) * tw; for (let x = 0; x < tw; x++) { out[q + x] = sum[x] / k + .5; sum[x] = 0; } }
    }
    planes.push(out); base += total; postMessage({ tell: (planes.length) / need.length });
  }
  if (planes.length < need.length) throw new Error('File PSD bị cắt cụt.'); return { planes, tw, th };
}

// ---- Từng lớp, dùng khi file không kèm ảnh gộp ----
const LONG = new Set(['LMsk', 'Lr16', 'Lr32', 'Layr', 'Mt16', 'Mt32', 'Mtrn', 'Alph', 'FMsk', 'lnk2', 'FEid', 'FXid', 'PxSD']);
async function layersOf(file, at, end, H, pal, icc) {
  const { big, mode, depth } = H, r = new Rd(await bytes(file, at, end - at)); if (end <= at) return []; let len = r.len(big);
  if (!len && depth > 8) { const m = r.u32(); r.p += m; while (r.p + 12 < r.b.length) { r.tag(); const k = r.tag(), l = r.len(big && LONG.has(k)); if (k === 'Lr16' || k === 'Lr32') { len = l; break; } r.p += l + (4 - l % 4) % 4; } } if (!len) return [];
  const count = Math.abs(r.i16()), L = [];
  for (let i = 0; i < count; i++) {
    const l = { y: r.i32(), x: r.i32() }; l.h = r.i32() - l.y; l.w = r.i32() - l.x; l.ch = Array.from({ length: r.u16() }, () => [r.i16(), r.len(big)]); r.tag(); l.blend = r.tag(); l.op = r.u8() / 255; l.clip = r.u8(); l.hide = !!(r.u8() & 2); r.p++; const stop = r.u32() + r.p, m = r.u32(), after = r.p + m;
    if (m >= 18) { const y = r.i32(), x = r.i32(), b = r.i32(), q = r.i32(), d = r.u8(), fl = r.u8(); l.mask = { x, y, w: q - x, h: b - y, def: d, off: !!(fl & 2) }; } r.p = after; const br = r.u32(); r.p += br; const nl = r.u8(); r.p += nl + (4 - (nl + 1) % 4) % 4;
    while (r.p + 12 <= stop) { r.tag(); const k = r.tag(), n = r.len(big && LONG.has(k)), q = r.p; if (k === 'lsct' || k === 'lsdk') { l.sec = r.u32(); if (n >= 12) { r.tag(); l.gblend = r.tag(); } } if (k === 'iOpa') l.op *= r.u8() / 255; if (k === 'lfx2' || k === 'lrFX' || k === 'lmfx') l.fx = true; if (/^(SoCo|GdFl|PtFl|vscg)$/.test(k)) l.fill = true; if (/^(levl|curv|hue2|brit|blnc|expA|vibA|blwh|phfl|mixr|clrL|nvrt|post|thrs|grdm|selc|CgEd)$/.test(k)) l.adj = true; r.p = q + n + n % 2; } r.p = stop; L.push(l);
  }
  const need = { RGB: [0, 1, 2], CMYK: [0, 1, 2, 3], Lab: [0, 1, 2] }[mode] || [0];
  for (const l of L) {
    const got = {}; for (const [id, n] of l.ch) {
      const e = r.p + n, [w, h] = id === -2 && l.mask ? [l.mask.w, l.mask.h] : [l.w, l.h]; if (w > 0 && h > 0 && n > 2 && id > -3) { const comp = r.u16(), row = w * depth / 8, o = new Uint8Array(w * h), put = (y, line) => { if (depth === 8) o.set(line.subarray(0, w), y * w); else { const v = new DataView(line.buffer, line.byteOffset); for (let x = 0; x < w; x++) o[y * w + x] = depth === 16 ? line[x * 2] : toS(v.getFloat32(x * 4)); } };
        if (comp === 1) { const line = new Uint8Array(row), sz = Array.from({ length: h }, () => big ? r.u32() : r.u16()); let p = r.p; for (let y = 0; y < h; y++) { unpack(r.b, p, p + sz[y], line, row); p += sz[y]; put(y, line); } }
        else { const d = comp ? await inflate(r.b.subarray(r.p, e)) : r.b.slice(r.p, e); for (let y = 0; y < h; y++) { const line = d.slice(y * row, y * row + row); if (comp === 3) { if (depth === 8) for (let x = 1; x < row; x++) line[x] += line[x - 1]; else if (depth === 16) for (let x = 2; x < row; x += 2) { const v = (line[x] << 8 | line[x + 1]) + (line[x - 2] << 8 | line[x - 1]); line[x] = v >> 8; line[x + 1] = v; } else { for (let x = 1; x < row; x++) line[x] += line[x - 1]; const t = line.slice(); for (let x = 0; x < w; x++) for (let b = 0; b < 4; b++) line[x * 4 + b] = t[b * w + x]; } } put(y, line); } } got[id] = o; } r.p = e;
    }
    if (got[-2] && l.mask && !l.mask.off) l.mask.px = got[-2]; else if (!(l.mask && !l.mask.off && !l.mask.w && l.mask.def === 0)) l.mask = null; if (need.every(c => got[c])) l.px = toRgba(need.map(c => got[c]), l.w * l.h, mode, pal, icc, got[-1]).buffer; delete l.ch;
  }
  return L;
}

onmessage = async ({ data: { file, max } }) => {
  try {
    const h0 = new Rd(await bytes(file, 0, 30)); if (h0.tag() !== '8BPS') throw new Error('File này không phải PSD.'); const ver = h0.u16(); h0.p += 6; const H = { big: ver === 2, nch: h0.u16(), h: h0.u32(), w: h0.u32(), depth: h0.u16() }; H.mode = MODE[h0.u16()]; if (!H.w || !H.h || !H.mode) throw new Error('File PSD bị hỏng.'); if (H.mode === 'Multi') throw new Error('PSD hệ màu Multichannel chưa đọc được. Đổi sang RGB hoặc CMYK rồi lưu lại.');
    const cl = h0.u32(), pal = cl ? await bytes(file, 30, cl) : null; let p = 30 + cl; const rl = new Rd(await bytes(file, p, 4)).u32(), res = new Rd(await bytes(file, p + 4, rl)); p += 4 + rl; let dpi = 72, real = true, adobe = false, icc = null, prof = null;
    while (res.p + 11 < res.b.length) { if (!/8B|Me|Ph|AgHg|DCSR/.test(res.tag())) break; const id = res.u16(), nl = res.u8(); res.p += nl + (nl + 1) % 2; const n = res.u32(), q = res.p; if (id === 1005) dpi = res.u32() / 65536; if (id === 1057) { real = res.b[q + 4] !== 0; adobe = real && /P\0h\0o\0t\0o\0s\0h\0o\0p/.test(String.fromCharCode(...res.b.subarray(q, q + Math.min(n, 200)))); } if (id === 1039) prof = res.b.slice(q, q + n); res.p = q + n + n % 2; }
    if (prof && H.depth < 32) icc = H.mode === 'RGB' ? iccRgb(prof) : H.mode === 'CMYK' ? iccCmyk(prof) : H.mode === 'Gray' || H.mode === 'Duotone' ? iccGray(prof) : null; const lw = H.big ? 8 : 4, ll = new Rd(await bytes(file, p, lw)).len(H.big), la = p + lw, lh = ll > lw + 2 ? new Rd(await bytes(file, la, lw + 2)) : null; let clear = false; if (lh) { const n = lh.len(H.big); if (n) clear = lh.i16() < 0; else if (H.depth > 8) clear = H.nch > 3 && H.mode === 'RGB'; } p = la + ll;
    const nc = { RGB: 3, CMYK: 4, Lab: 3 }[H.mode] || 1, need = Array.from({ length: nc }, (_, i) => i); clear = clear && H.nch > nc; if (clear) need.push(nc); if (H.nch < nc) throw new Error('File PSD thiếu kênh màu.');
    let s = Math.max(1, Math.floor(Math.max(H.w, H.h) / max)); while (H.w / s * (H.h / s) > 9e7) s++; const meta = { w: H.w, h: H.h, dpi: dpi >= 10 && dpi <= 4800 ? dpi : 72, mode: H.mode, depth: H.depth };
    let m = null, err = null, spare = null; try { m = await merged(file, p, H, s, need); } catch (e) { err = e; }
    if (m && ll > 16) { let flat = true; for (const q of m.planes) { const v = q[0]; for (let i = 0; i < q.length; i += 7) if (q[i] !== v) { flat = false; break; } if (!flat) break; } if ((flat || !real) && !adobe) { spare = flat && !real ? null : m; m = null; } }
    if (!m && H.w * H.h > 9e7) m = spare;
    let L = null; if (!m) { try { L = await layersOf(file, la, la + ll, H, pal, icc); } catch (e) { err ||= e; } if (!L?.some(l => l.px)) m = spare; }
    if (m) { const A = clear ? m.planes.pop() : null, d = toRgba(m.planes, m.tw * m.th, H.mode, pal, icc, A); if (A) for (let j = 0; j < d.length; j += 4) { const a = d[j + 3]; if (a && a < 255) for (let k = 0; k < 3; k++) d[j + k] = (d[j + k] - 255 + a) * 255 / a; } return postMessage({ ok: { ...meta, tw: m.tw, th: m.th, clear, px: d.buffer } }, [d.buffer]); }
    if (!L?.some(l => l.px)) throw err || new Error('PSD này không kèm ảnh gộp. Trong Photoshop bật Maximize Compatibility rồi lưu lại.'); if (H.w * H.h > 9e7) throw new Error('PSD này không kèm ảnh gộp và quá lớn để tự ghép lớp. Trong Photoshop bật Maximize Compatibility rồi lưu lại.');
    { const on = l => !l.hide && l.op > 0; if (L.some(l => l.fill && !l.px && on(l))) throw new Error('PSD này không kèm ảnh gộp và có lớp màu hoặc hình vẽ vector, tự ghép sẽ thiếu. Trong Photoshop bật Maximize Compatibility rồi lưu lại.'); }
    postMessage({ ok: { ...meta, layers: L } }, L.flatMap(l => l.px ? [l.px] : []));
  } catch (e) { postMessage({ err: String(e?.message || e) }); }
};
