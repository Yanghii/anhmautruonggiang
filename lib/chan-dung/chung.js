// ===== PHẦN CHUNG CHO ẢNH THẺ, ẢNH THỜ: mở ảnh, tìm khuôn mặt, tách người bằng bộ AI của trang Tách lớp =====
// Cần nạp trước: /lib/tach-lop/files.js, /lib/doc-pdf.js, /lib/cat-be/hinh.js, /lib/cat-be/xuat.js, /lib/cat-be/goc.js
const $ = id => document.getElementById(id), el = (t, o = {}, ...c) => { const e = Object.assign(document.createElement(t), o); e.append(...c); return e; };
const btn = (text, on, o = {}) => { const b = el('button', { type: 'button', textContent: text, onclick: on }); for (const [k, v] of Object.entries(o)) k in b ? b[k] = v : b.setAttribute(k, v); return b; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let toastT; const toast = m => { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 5200); };
const busy = (s, v) => { const b = $('busy'); b.hidden = !s; if (!s) return; b.firstElementChild.textContent = s; const p = b.querySelector('progress'); v == null ? p.removeAttribute('value') : p.value = v; };
let working = false; const guard = fn => async (...a) => { if (working) return toast('Đang xử lý, chờ chút nhé.'); working = true; try { return await fn(...a); } catch (e) { console.error(e); toast(e?.message || 'Có lỗi, thử lại nhé.'); } finally { working = false; busy(); } };
const seg = (list, val, on) => el('div', { className: 'seg' }, ...list.map(([v, n]) => btn(n, () => on(v), { 'aria-pressed': String(v === val) })));
function slider(name, min, max, step, val, on, fmt = v => v) { const o = el('output', { textContent: fmt(val) }), r = el('input', { type: 'range', min, max, step, value: val }); r.oninput = () => { o.textContent = fmt(+r.value); on(+r.value); }; return el('label', { className: 'slide' }, name, r, o); }
const saveBlob = (blob, name) => { const a = el('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); };
const jpgBlob = async (c, dpi = 300) => new Blob([await jpgOf(c, dpi)], { type: 'image/jpeg' });

// ---- Mở ảnh: JPG, PNG, WEBP, ảnh iPhone, PDF ----
let heicLib = null;
async function openPhoto(f) {
  if (docPdf.isPdf(f)) { busy('Đang mở file…'); return (await docPdf.read(f, { side: 4200, only: 1, clear: docPsd.isPsd(f) }))[0].canvas; }
  let b = f;
  if (/\.hei[cf]$/i.test(f.name || '') || /hei[cf]/.test(f.type)) {
    busy('Đang đọc ảnh iPhone…'); b = await createImageBitmap(f).then(() => f, async () => { await (heicLib ||= new Promise((y, n) => { document.head.append(el('script', { src: '/lib/heic2any.min.js', onload: y, onerror: () => { heicLib = null; n(new Error('Không tải được bộ đọc ảnh iPhone')); } })); })); const r = await window.heic2any({ blob: f, toType: 'image/jpeg', quality: .95 }); return Array.isArray(r) ? r[0] : r; });
  }
  const m = await createImageBitmap(b).catch(() => { throw new Error('Không đọc được file này. Hãy chọn JPG, PNG, PSD, PDF hoặc ảnh iPhone.'); }), k = Math.min(1, 5000 / Math.max(m.width, m.height)), c = cv(Math.round(m.width * k), Math.round(m.height * k)), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(m, 0, 0, c.width, c.height); m.close(); return c;
}
const cropTo = (c, x, y, w, h, max) => { const k = Math.min(1, max / Math.max(w, h)), o = cv(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))), g = o.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(c, x, y, w, h, 0, 0, o.width, o.height); return o; };
const hasClear = c => { const s = cropTo(c, 0, 0, c.width, c.height, 160), d = s.getContext('2d').getImageData(0, 0, s.width, s.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 20) n++; return n > d.length / 4 * .06; };

// ---- Khuôn mặt: cùng bộ AI với trang Lọc ảnh ----
const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14'; let facer = null;
const loadFacer = () => facer ||= (async () => {
  const { FilesetResolver, FaceLandmarker } = await import(MP + '/vision_bundle.mjs'), fs = await FilesetResolver.forVisionTasks(MP + '/wasm');
  window.faceBy = d => FaceLandmarker.createFromOptions(fs, o(d)); const o = d => ({ baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task', delegate: d }, runningMode: 'IMAGE', numFaces: 4, minFaceDetectionConfidence: .4 });
  try { return await FaceLandmarker.createFromOptions(fs, o('GPU')); } catch (e) { return await FaceLandmarker.createFromOptions(fs, o('CPU')); }
})().catch(e => { console.warn('Không tải được bộ nhận diện khuôn mặt', e); facer = null; return null; });
// Trả về { chin, brow, eye, roll, many } theo điểm ảnh của c, không thấy mặt thì null
async function faceOf(c) {
  busy('Đang tìm khuôn mặt…'); const f = await Promise.race([loadFacer(), new Promise(r => setTimeout(r, 25000, null))]), s = cropTo(c, 0, 0, c.width, c.height, 1280); let all = [];
  if (f) { try { all = f.detect(s).faceLandmarks || []; } catch (e) { console.warn(e); } if (!all.length) try { all = (facer = Promise.resolve(await window.faceBy('CPU')), (await facer).detect(s).faceLandmarks) || []; } catch (e) { console.warn(e); facer = null; } }
  if (!all.length) return faceBySkin(c).catch(e => { console.warn(e); return null; });
  const P = (l, i) => [l[i].x * c.width, l[i].y * c.height], len = l => Math.hypot(P(l, 10)[0] - P(l, 152)[0], P(l, 10)[1] - P(l, 152)[1]); all.sort((a, b) => len(b) - len(a));
  const l = all[0], a = P(l, 33), b = P(l, 263); return { chin: P(l, 152), brow: P(l, 10), eye: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], roll: Math.atan2(b[1] - a[1], b[0] - a[0]), h: len(l), many: all.filter(q => len(q) > len(l) * .5).length };
}

// Máy không chạy được bộ khuôn mặt: lấy vùng da mặt từ bộ tách nền, cằm và trán là mép dưới, mép trên của vùng đó
async function faceBySkin(c) {
  await worker(); busy('Đang tìm khuôn mặt…'); const sg = await ask('portrait', { rgba: square(c, 256) }), on = new Uint8Array(65536); for (let i = 0; i < 65536; i++) on[i] = sg[3][i] > 128 ? 1 : 0;
  const { lab, size } = parts(on, 256, 256), big = size.reduce((b, v, i) => i && v > size[b] ? i : b, 0); if (!big || size[big] < 90) return null; const row = new Int32Array(256); let sx = 0; for (let i = 0; i < 65536; i++) if (lab[i] === big) { row[i >> 8]++; sx += i & 255; }
  const top = Math.max(...row) * .22, y0 = row.findIndex(v => v > top), y1 = 255 - [...row].reverse().findIndex(v => v > top), cx = sx / size[big] / 256 * c.width, a = y0 / 256 * c.height, b = (y1 + 1) / 256 * c.height; if (b - a < c.height * .02) return null;
  return { chin: [cx, b], brow: [cx, a], eye: [cx, a + (b - a) * .42], roll: 0, h: b - a, many: size.filter((v, i) => i && v > size[big] * .5).length };
}

// ---- Tách người ----
let W, wid = 0; const waits = new Map(), LABEL = { tap: 'Tải AI tách nền (chỉ lần đầu)', multi: 'Tải AI nhận diện người (chỉ lần đầu)' };
const worker = async () => W ||= await new Promise((ok, no) => { const w = new Worker('/lib/tach-lop/ai.js?v=20261227c'); w.onerror = e => no(new Error(e.message || 'Trình duyệt chặn luồng AI')); w.onmessage = ({ data: d }) => { if (d.type === 'up') ok(w); else if (d.type === 'load') busy(`${LABEL[d.name]}: ${(d.got / 1e6).toFixed(0)}/${(d.all / 1e6).toFixed(0)} MB`, d.got / d.all); else if (d.type === 'stage') busy(d.text); else if (waits.has(d.id)) { const [y, n] = waits.get(d.id); waits.delete(d.id); d.err ? n(new Error(d.err)) : y(d.r); } }; });
const ask = (job, d = {}) => new Promise((y, n) => { const id = ++wid; waits.set(id, [y, n]); W.postMessage({ id, job, ...d }); });
const square = (c, n) => { const o = cv(n, n), x = o.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, n, n); x.drawImage(c, 0, 0, n, n); return x.getImageData(0, 0, n, n).data; };
const mulF = (a, b) => { const o = new Float32Array(a.length); for (let i = 0; i < o.length; i++) o[i] = a[i] * b[i]; return o; };
// Phóng mặt nạ n×n về cỡ ảnh, bám theo cạnh thật (guided filter), giữ được sợi tóc
function refine(I, w, h, u, n, r) {
  const L = w * h, p = new Float32Array(L); for (let y = 0; y < h; y++) { const fy = clamp((y + .5) * n / h - .5, 0, n - 1), a = fy | 0, b = Math.min(n - 1, a + 1), t = fy - a; for (let x = 0; x < w; x++) { const fx = clamp((x + .5) * n / w - .5, 0, n - 1), c = fx | 0, d = Math.min(n - 1, c + 1), s = fx - c; p[y * w + x] = ((u[a * n + c] * (1 - s) + u[a * n + d] * s) * (1 - t) + (u[b * n + c] * (1 - s) + u[b * n + d] * s) * t) / 255; } }
  const mI = blur(I, w, h, r), mp = blur(p, w, h, r), Ip = blur(mulF(I, p), w, h, r), II = blur(mulF(I, I), w, h, r), a = new Float32Array(L), b = new Float32Array(L);
  for (let i = 0; i < L; i++) { a[i] = (Ip[i] - mI[i] * mp[i]) / (II[i] - mI[i] ** 2 + 4e-4); b[i] = mp[i] - a[i] * mI[i]; }
  const A = blur(a, w, h, r), B = blur(b, w, h, r), o = new Uint8Array(L); for (let i = 0; i < L; i++) { const q = clamp((A[i] * I[i] + B[i] - .2) / .6, 0, 1); o[i] = q * q * (3 - 2 * q) * 255 + .5; } return o;
}
// Nhận canvas, trả canvas nền trong cùng cỡ
async function cutPerson(c) {
  busy('Đang khởi động AI…'); await worker(); const w = c.width, h = c.height, L = w * h, x = c.getContext('2d', { willReadFrequently: true }), im = x.getImageData(0, 0, w, h), d = im.data;
  busy('Đang tìm người…'); const sg = await ask('portrait', { rgba: square(c, 256) }), strokes = []; let man = 0; for (let i = 0; i < 65536; i++) man += sg[0][i] < 128; if (man < 1200) throw new Error('Chưa thấy người trong ảnh, em giữ nguyên nền gốc.');
  for (const k of [3, 1, 2, 4, 5]) { let n = 0; const on = new Uint8Array(65536); for (let i = 0; i < 65536; i++) { on[i] = sg[k][i] > 160 ? 0 : 1; n += !on[i]; } if (n < 260) continue; const t = edt(on, 256, 256); let b = 0; for (let i = 0; i < t.length; i++) if (t[i] > t[b] && t[i] < 1e5) b = i; strokes.push({ pts: [[(b % 256 + .5) / 256, ((b / 256 | 0) + .5) / 256]] }); }
  await ask('encode', { rgba: square(c, 768) }); busy('Đang tách nền…'); const u = await ask('decode', { strokes }); await pause();
  const I = new Float32Array(L); for (let i = 0; i < L; i++) I[i] = (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255;
  const r = Math.max(3, Math.round(Math.max(w, h) / 300)), m = refine(I, w, h, u, 768, r), bg = refine(I, w, h, sg[0], 256, r * 2); for (let i = 0; i < L; i++) m[i] = Math.max(m[i], bg[i] < 40 ? 255 - bg[i] : 0);
  { // chỉ giữ khối người lớn nhất, lấp lỗ nhỏ lọt trong lòng
    const on = new Uint8Array(L); for (let i = 0; i < L; i++) on[i] = m[i] > 100 ? 1 : 0; const f = parts(on, w, h), big = f.size.reduce((b, v, i) => i && v > (f.size[b] || 0) ? i : b, 0); for (let i = 0; i < L; i++) if (f.lab[i] && f.lab[i] !== big && f.size[f.lab[i]] < f.size[big] * .12) m[i] = 0;
    const g = parts(on, w, h, 0), rim = new Set(); for (let i = 0; i < w; i++) rim.add(g.lab[i]).add(g.lab[L - w + i]); for (let y = 0; y < h; y++) rim.add(g.lab[y * w]).add(g.lab[y * w + w - 1]); for (let i = 0; i < L; i++) if (g.lab[i] && !rim.has(g.lab[i]) && g.size[g.lab[i]] < L * .002) m[i] = 255;
  }
  // Gỡ màu nền cũ dính ở mép tóc: pha dần sang màu của vùng chắc chắn là người ngay bên cạnh
  const solid = new Float32Array(L); for (let i = 0; i < L; i++) solid[i] = m[i] > 242 ? 1 : 0; const sw = blur(blur(solid, w, h, r), w, h, r), F = [0, 1, 2].map(k => { const q = new Float32Array(L); for (let i = 0; i < L; i++) q[i] = d[i * 4 + k] * solid[i]; return blur(blur(q, w, h, r), w, h, r); });
  for (let i = 0; i < L; i++) { const a = m[i] / 255; if (a > .01 && a < .97 && sw[i] > .004) { const t = (1 - a) * .9; for (let k = 0; k < 3; k++) d[i * 4 + k] = d[i * 4 + k] * (1 - t) + F[k][i] / sw[i] * t; } d[i * 4 + 3] = m[i]; }
  const o = cv(w, h); o.getContext('2d').putImageData(im, 0, 0); return o;
}
// Điểm cao nhất của tóc quanh trục khuôn mặt, tính trên ảnh đã tách nền
function hairTop(c, cx, half, chinY) {
  const x0 = clamp(Math.round(cx - half), 0, c.width - 1), w = clamp(Math.round(half * 2), 1, c.width - x0), d = c.getContext('2d', { willReadFrequently: true }).getImageData(x0, 0, w, Math.max(1, Math.min(c.height, Math.round(chinY)))).data, h = d.length / 4 / w;
  for (let y = 0; y < h; y++) { let n = 0; for (let i = 0; i < w; i++) if (d[(y * w + i) * 4 + 3] > 140) n++; if (n > w * .12) return y; } return 0;
}
// Chỉnh sáng, tương phản, ấm lạnh, mịn. smooth 0..1: làm dịu hạt và lỗ chân lông, giữ cạnh mắt, môi, tóc
function grade(src, { light = 0, contrast = 0, warm = 0, smooth = 0, tone = '' }) {
  const w = src.width, h = src.height, L = w * h, o = cv(w, h), x = o.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0); const im = x.getImageData(0, 0, w, h), d = im.data;
  if (smooth > 0) { const r = Math.max(2, Math.round(Math.max(w, h) / 260)); for (let k = 0; k < 3; k++) { const I = new Float32Array(L); for (let i = 0; i < L; i++) I[i] = d[i * 4 + k] / 255; const m = blur(I, w, h, r), v = blur(mulF(I, I), w, h, r), a = new Float32Array(L), b = new Float32Array(L); for (let i = 0; i < L; i++) { const q = Math.max(0, v[i] - m[i] ** 2); a[i] = q / (q + .0016); b[i] = m[i] * (1 - a[i]); } const A = blur(a, w, h, r), B = blur(b, w, h, r); for (let i = 0; i < L; i++) d[i * 4 + k] = (I[i] * (1 - smooth) + (A[i] * I[i] + B[i]) * smooth) * 255; } }
  const lut = [1, 0, -1].map(s => Uint8ClampedArray.from({ length: 256 }, (_, i) => { let v = i / 255; v = Math.pow(v, Math.pow(2, -light / 60)); v = v + contrast / 100 * (v - .5) * (1 - Math.abs(2 * v - 1) * .6); return v * 255 + s * warm * .45 * 4 * v * (1 - v); }));
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; let r = lut[0][d[i]], g = lut[1][d[i + 1]], b = lut[2][d[i + 2]]; if (tone) { const y = r * .3 + g * .59 + b * .11; if (tone === 'bw') r = g = b = y; else { r = y * .93 + 22; g = y * .87 + 13; b = y * .75 + 6; } } d[i] = r; d[i + 1] = g; d[i + 2] = b; }
  x.putImageData(im, 0, 0); return o;
}
// Thả file, dán ảnh, chọn file: dùng chung cho mọi trang
function takeInput(on) {
  const go = l => { const f = [...l || []].find(q => /^image\//.test(q.type) || docPdf.isPdf(q) || /\.(jpe?g|png|webp|hei[cf]|avif|tiff?)$/i.test(q.name)); f ? on(f) : l?.length && toast('File này không phải ảnh.'); };
  document.querySelectorAll('input[type=file][data-in]').forEach(i => i.onchange = () => { go(i.files); i.value = ''; });
  addEventListener('paste', e => go(e.clipboardData?.files)); let n = 0; const files = e => e.dataTransfer?.types.includes('Files');
  addEventListener('dragenter', e => { if (files(e)) { n++; $('over').hidden = false; } }); addEventListener('dragleave', e => { if (files(e) && --n <= 0) { n = 0; $('over').hidden = true; } }); addEventListener('dragover', e => { if (files(e)) e.preventDefault(); }); addEventListener('drop', e => { if (!files(e)) return; e.preventDefault(); n = 0; $('over').hidden = true; go(e.dataTransfer.files); });
}
// Kéo để dời, lăn chuột hoặc chụm hai ngón để phóng
function dragOn(node, move, zoom) {
  const ps = new Map(); let gap = 0; node.style.touchAction = 'none';
  node.addEventListener('pointerdown', e => { ps.set(e.pointerId, [e.clientX, e.clientY]); node.setPointerCapture(e.pointerId); gap = 0; });
  node.addEventListener('pointermove', e => { const o = ps.get(e.pointerId); if (!o) return; ps.set(e.pointerId, [e.clientX, e.clientY]); if (ps.size === 1) return move(e.clientX - o[0], e.clientY - o[1]); const [a, b] = [...ps.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom(g / gap); gap = g; });
  for (const t of ['pointerup', 'pointercancel']) node.addEventListener(t, e => { ps.delete(e.pointerId); gap = 0; }); node.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0012)); }, { passive: false });
}
