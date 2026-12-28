{
const $ = id => document.getElementById(id), all = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const cx = (c, read) => { const x = c.getContext('2d', { willReadFrequently: !!read }); x.imageSmoothingQuality = 'high'; return x; };
const COLORS = ['#7d7a83', '#ff4f8b', '#2fb5ff', '#ffb000', '#35c46a', '#a06bff', '#ff6b35', '#00c2b2', '#e0e030', '#ff9ecb', '#5570ff'];
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'lop';
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('tachlop.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('tachlop.' + k, JSON.stringify(v)); } catch {} } };

// ===== Trạng thái =====
let P = null;            // ảnh đang làm: {name, blob, bmp, w, h, alpha, key, mw, mh, ms, layers, seq, sel, job, back}
let step = 1, tool = 'tap', op = 'new', hist = [], fut = [];
let vt = { x: 0, y: 0, k: 1 }, splitX = .5, overlay = null, solo = null, busyCount = 0;
let opts = { bg: 'grey', size: 0, net: '', up: 2, who: 'may', cau: 'net', tu: true, ...store.get('opts', {}) };

let toastT; const toast = m => { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 4200); };
const busy = (text, v) => { $('busy').hidden = !text; if (!text) return; $('busy').firstChild.textContent = text; const p = $('busy').querySelector('progress'); v == null ? p.removeAttribute('value') : p.value = v; };
const guard = fn => async (...a) => {
  if (busyCount) return toast('Đang xử lý, chờ chút nhé.');
  busyCount++; document.body.classList.add('working');
  try { return await fn(...a); } catch (e) { console.error(e); toast('Có lỗi: ' + (e?.message || e)); }
  finally { busyCount--; busy(); document.body.classList.remove('working'); }
};

// ===== Luồng AI =====
let W, wid = 0, encoded = null; const waits = new Map();
const LABEL = { tap: 'Tải AI tách vật thể', multi: 'Tải AI nhận diện người' };
async function worker() {
  return W ||= await new Promise((ok, no) => {
    const w = new Worker('/lib/tach-lop/ai.js?v=20261227c'); w.onerror = e => no(new Error(e.message || 'Trình duyệt chặn luồng AI'));
    w.onmessage = ({ data: d }) => {
      if (d.type === 'up') ok(w);
      else if (d.type === 'load') busy(`${LABEL[d.name]}: ${(d.got / 1e6).toFixed(0)}/${(d.all / 1e6).toFixed(0)} MB`, d.got / d.all);
      else if (d.type === 'stage') busy(d.text);
      else if (waits.has(d.id)) { const [y, n] = waits.get(d.id); waits.delete(d.id); d.err ? n(new Error(d.err)) : y(d.r); }
    };
  });
}
const ask = (job, d = {}) => new Promise((y, n) => { const id = ++wid; waits.set(id, [y, n]); W.postMessage({ id, job, ...d }); });
const pixels = (n) => { const c = cv(n, n), x = cx(c, true); x.fillStyle = '#fff'; x.fillRect(0, 0, n, n); x.drawImage(P.bmp, 0, 0, n, n); return x.getImageData(0, 0, n, n).data; };
async function segment(strokes) {
  busy('Đang khởi động AI…'); await worker();
  if (encoded !== P) { await ask('encode', { rgba: pixels(768) }); encoded = P; }
  busy('Đang tách vật thể…');
  return ask('decode', { strokes });
}

// ===== Mặt nạ =====
// Phóng mặt nạ AI (vuông n×n) về cỡ mặt nạ của ảnh, bám theo cạnh thật bằng guided filter
function resample(u, sw, sh, dw, dh) {
  const o = new Float32Array(dw * dh);
  for (let y = 0; y < dh; y++) {
    const fy = clamp((y + .5) * sh / dh - .5, 0, sh - 1), y0 = fy | 0, y1 = Math.min(sh - 1, y0 + 1), ty = fy - y0;
    for (let x = 0; x < dw; x++) {
      const fx = clamp((x + .5) * sw / dw - .5, 0, sw - 1), x0 = fx | 0, x1 = Math.min(sw - 1, x0 + 1), tx = fx - x0;
      o[y * dw + x] = ((u[y0 * sw + x0] * (1 - tx) + u[y0 * sw + x1] * tx) * (1 - ty) + (u[y1 * sw + x0] * (1 - tx) + u[y1 * sw + x1] * tx) * ty) / 255;
    }
  }
  return o;
}
function boxBlur(a, w, h, r) {
  if (r < 1) return a;
  const t = new Float32Array(a.length), o = new Float32Array(a.length), n = 2 * r + 1;
  for (let y = 0; y < h; y++) { let s = 0; const q = y * w; for (let i = -r; i <= r; i++) s += a[q + clamp(i, 0, w - 1)]; for (let x = 0; x < w; x++) { t[q + x] = s / n; s += a[q + Math.min(w - 1, x + r + 1)] - a[q + Math.max(0, x - r)]; } }
  for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += t[clamp(i, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { o[y * w + x] = s / n; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } }
  return o;
}
function luma() {
  if (P.luma) return P.luma;
  const x = cx(cv(P.mw, P.mh), true); x.drawImage(P.bmp, 0, 0, P.mw, P.mh);
  const d = x.getImageData(0, 0, P.mw, P.mh).data, g = new Float32Array(P.mw * P.mh);
  for (let i = 0; i < g.length; i++) g[i] = (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255;
  return P.luma = g;
}
function refine(u, n, r = 4) {
  const { mw: w, mh: h } = P, p = resample(u, n, n, w, h), I = luma(), L = p.length, m = (a, b) => { const o = new Float32Array(L); for (let i = 0; i < L; i++) o[i] = a[i] * b[i]; return boxBlur(o, w, h, r); };
  const mI = boxBlur(I, w, h, r), mp = boxBlur(p, w, h, r), Ip = m(I, p), II = m(I, I), a = new Float32Array(L), b = new Float32Array(L);
  for (let i = 0; i < L; i++) { a[i] = (Ip[i] - mI[i] * mp[i]) / (II[i] - mI[i] ** 2 + 4e-4); b[i] = mp[i] - a[i] * mI[i]; }
  const A = boxBlur(a, w, h, r), B = boxBlur(b, w, h, r), o = new Uint8Array(L);
  for (let i = 0; i < L; i++) { let q = clamp((A[i] * I[i] + B[i] - .2) / .6, 0, 1); o[i] = q * q * (3 - 2 * q) * 255 + .5; }
  return o;
}
const area = m => { let s = 0; for (let i = 0; i < m.length; i++) s += m[i]; return s / 255 / m.length; };
const layer = id => P.layers.find(l => l.id === id);
function newLayer(mask, name) { const id = ++P.seq; const l = { id, name: name || 'Vật thể ' + id, color: COLORS[1 + (id - 1) % (COLORS.length - 1)], mask }; P.layers.push(l); return l; }
// Mỗi điểm ảnh chỉ thuộc một lớp (tổng trọng số luôn là 100%), nhờ vậy ghép lại không hở mép
function claim(sel, how, name, onlyFree) {
  if (onlyFree) for (const l of P.layers) for (let i = 0; i < sel.length; i++) sel[i] = Math.min(sel[i], 255 - l.mask[i]);
  let target = layer(P.sel);
  if (how !== 'new' && !target) { if (how === 'sub') return toast('Chọn lớp cần bớt trong danh sách trước.'); how = 'new'; }
  if (how === 'sub') { target.mask = target.mask.map((v, i) => Math.min(v, 255 - sel[i])); return target; }
  if (!onlyFree) for (const l of P.layers) if (how === 'new' || l !== target) l.mask = l.mask.map((v, i) => Math.min(v, 255 - sel[i]));
  if (how === 'new') target = newLayer(sel, name); else target.mask = target.mask.map((v, i) => Math.max(v, sel[i]));
  return target;
}
const bgMask = layers => { const o = new Uint8Array(P.mw * P.mh).fill(255); for (const l of layers) for (let i = 0; i < o.length; i++) o[i] = Math.max(0, o[i] - l.mask[i]); return o; };
const shot = () => ({ layers: P.layers.map(l => ({ ...l })), sel: P.sel, seq: P.seq });
const mark = () => { hist.push(shot()); if (hist.length > 24) hist.shift(); fut = []; };
function changed() { P.edited = true; P.layers = P.layers.filter(l => area(l.mask) > 2e-5); if (!layer(P.sel)) P.sel = P.layers.at(-1)?.id ?? null; paintOverlay(); renderPanel(); draw(); persist(); }
function travel(from, to) { if (!from.length || busyCount) return; to.push(shot()); Object.assign(P, from.pop()); changed(); }

// ===== Tự động tách =====
// Điểm "sâu" nhất trong vùng: tâm của vùng trống lớn nhất
function deepest(free, n, sx = 1, sy = 1) {
  const d = new Float32Array(n * n), at = (x, y) => x < 0 || y < 0 || x >= n || y >= n ? 0 : d[y * n + x], D = Math.hypot(sx, sy);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = free[y * n + x] ? Math.min(at(x - 1, y) + sx, at(x, y - 1) + sy, at(x - 1, y - 1) + D, at(x + 1, y - 1) + D) : 0;
  let best = [0, 0, 0];
  for (let y = n; y--;) for (let x = n; x--;) { const i = y * n + x; if (d[i]) d[i] = Math.min(d[i], at(x + 1, y) + sx, at(x, y + 1) + sy, at(x + 1, y + 1) + D, at(x - 1, y + 1) + D); if (d[i] > best[2]) best = [(x + .5) / n, (y + .5) / n, d[i]]; }
  return best;
}
const shrink = (m, w, h, n, f) => { const o = new Uint8Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) o[y * n + x] = f(m[((y + .5) * h / n | 0) * w + ((x + .5) * w / n | 0)]) ? 1 : 0; return o; };
const autoSplit = guard(async () => {
  busy('Đang khởi động AI…'); await worker(); mark();
  P.layers = []; P.sel = null; const G = 128, sx = P.w / Math.max(P.w, P.h), sy = P.h / Math.max(P.w, P.h);
  const seg = await ask('portrait', { rgba: pixels(256) });
  busy('Đang nhận diện người…');
  const CL = [[3, 'Khuôn mặt'], [1, 'Tóc'], [2, 'Da và tay'], [4, 'Trang phục'], [5, 'Phụ kiện']], fr = seg.map(m => m.reduce((s, v) => s + (v > 127), 0) / m.length);
  let covered = new Uint8Array(G * G);
  if (fr[3] > .003 && fr[1] + fr[4] > .006 && fr[1] + fr[2] + fr[4] > fr[3] * .15) {
    // Viền người lấy từ AI tách vật thể (nét), bên trong chia theo từng vùng
    const pts = CL.filter(([c]) => fr[c] > .004).map(([c]) => { const [x, y] = deepest(shrink(seg[c], 256, 256, G, v => v > 160), G); return { pts: [[x, y]] }; });
    const body = refine(await segment(pts), 768), parts = CL.map(([c]) => refine(seg[c], 256, 8)), bg = refine(seg[0], 256, 8);
    for (let i = 0; i < body.length; i++) {
      const p = Math.max(body[i], bg[i] < 40 ? 255 - bg[i] : 0); let s = 0; for (const m of parts) s += m[i];
      for (const m of parts) m[i] = s > 8 ? m[i] * p / s : 0;
      if (s <= 8) parts[3][i] = p;
    }
    CL.forEach(([, name], k) => { if (area(parts[k]) > .0025) newLayer(parts[k], name); else for (let i = 0; i < body.length; i++) parts[3][i] = Math.min(255, parts[3][i] + parts[k][i]); });
    const free = bgMask(P.layers); covered = shrink(free, P.mw, P.mh, G, v => v < 128);
    paintOverlay(); renderPanel(); draw();
  }
  const people = P.layers.length, found = []; let made = 0;
  for (let k = 0; k < 14 && made < 8; k++) {
    const [x, y, r] = deepest(covered.map(v => v ? 0 : 1), G, sx, sy);
    if (r < G * .045) break;
    const u = await segment([{ pts: [[x, y]] }]); busy(`Đang tìm vật thể… (${made + people} lớp)`, (k + 1) / 14);
    const g = shrink(u, 768, 768, G, v => v > 127); let inn = 0, edge = 0, sides = 0;
    for (let i = 0; i < g.length; i++) inn += g[i];
    const side = [0, 0, 0, 0]; for (let i = 0; i < G; i++) { side[0] += g[i]; side[1] += g[(G - 1) * G + i]; side[2] += g[i * G]; side[3] += g[i * G + G - 1]; }
    for (const s of side) { edge += s / G / 4; if (s > G * .12) sides++; }
    let mid = 0; for (let j = G * .3 | 0; j < G * .7; j++) for (let i = G * .3 | 0; i < G * .7; i++) mid += g[j * G + i];
    // Vật phủ giữa khung là chủ thể dù chạm mép (ảnh chụp cận), còn lại chạm nhiều mép là nền
    const frac = inn / G / G, isBack = frac > .92 || ((edge > .3 || sides >= 3) && mid / (G * .4) ** 2 < .7);
    // Đánh dấu cả vùng quanh điểm đã hỏi để không hỏi lại
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) if (g[j * G + i] || Math.hypot((i + .5) / G - x, (j + .5) / G - y) * G < r * .5) covered[j * G + i] = 1;
    if (isBack || frac < .004) continue;
    const m = refine(u, 768); for (const l of P.layers) for (let i = 0; i < m.length; i++) m[i] = Math.min(m[i], 255 - l.mask[i]);
    if (area(m) < .003) continue;
    // Hỏi hai điểm trên cùng một vật thì gộp lại, tránh xé đôi
    const twin = found.find(f => { let a = 0, b = 0; for (let i = 0; i < g.length; i++) { a += g[i] & f.g[i]; b += g[i] | f.g[i]; } return a / b > .5; });
    if (twin) twin.l.mask = twin.l.mask.map((v, i) => Math.min(255, v + m[i]));
    else found.push({ g, l: newLayer(m, 'Vật thể ' + ++made) });
    paintOverlay(); renderPanel(); draw();
  }
  P.sel = P.layers[0]?.id ?? null; changed();
  toast(P.layers.length ? `Đã tách ${P.layers.length} lớp và 1 lớp nền. Chạm vào ảnh để tách thêm.` : 'Chưa thấy vật thể rõ ràng. Hãy chạm vào vật bạn muốn tách.');
});

// ===== Vẽ khung ảnh =====
const view = $('view'), vx = view.getContext('2d');
const dpr = () => Math.min(2, devicePixelRatio || 1);
function fit(k) {
  const r = $('stage').getBoundingClientRect(), pad = 28, w = r.width, h = r.height, f = Math.min((w - pad * 2) / P.w, (h - pad * 2) / P.h);
  const nk = k || f; const cxp = k ? (w / 2 - vt.x) / vt.k : P.w / 2, cyp = k ? (h / 2 - vt.y) / vt.k : P.h / 2;
  vt = { k: nk, x: w / 2 - cxp * nk, y: h / 2 - cyp * nk }; draw(true);
}
function zoomAt(px, py, f) { const k = clamp(vt.k * f, .02, 40); vt.x = px - (px - vt.x) * k / vt.k; vt.y = py - (py - vt.y) * k / vt.k; vt.k = k; draw(); }
function paintOverlay(rc) {
  const { mw, mh } = P; if (!overlay || overlay.width !== mw || overlay.height !== mh) { overlay = cv(mw, mh); rc = null; }
  const [x0, y0, x1, y1] = rc || [0, 0, mw, mh], w = x1 - x0, h = y1 - y0; if (w < 1 || h < 1) return;
  const im = new ImageData(w, h), d = im.data;
  for (const l of P.layers) {
    const c = rgb(l.color), op = l.id === P.sel ? .62 : .4, m = l.mask;
    for (let y = 0; y < h; y++) for (let x = 0, i = (y + y0) * mw + x0, o = y * w * 4; x < w; x++, i++, o += 4) if (m[i] * op > d[o + 3]) { d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = m[i] * op; }
  }
  overlay.getContext('2d').putImageData(im, x0, y0);
}
let raf, sharpT, last = null;
function draw(now) { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => paint(now)); }
function paint() {
  if (!P || step === 2) return;
  const q = dpr(), w = Math.round(view.clientWidth * q), h = Math.round(view.clientHeight * q); if (!w || !h) return;
  if (view.width !== w || view.height !== h) { view.width = w; view.height = h; }
  vx.setTransform(1, 0, 0, 1, 0, 0); vx.clearRect(0, 0, w, h); vx.imageSmoothingQuality = 'high';
  vx.imageSmoothingEnabled = vt.k * q < 6;
  const x = vt.x * q, y = vt.y * q, dw = P.w * vt.k * q, dh = P.h * vt.k * q;
  vx.drawImage(P.bmp, x, y, dw, dh);
  if (step === 1) {
    if ($('tint').checked && P.layers.length) vx.drawImage(overlay, x, y, dw, dh);
    vx.setTransform(q, 0, 0, q, 0, 0); drawPath();
  } else {
    const sx = clamp(splitX * view.clientWidth, 0, view.clientWidth) * q;
    if (last) { // hiện tạm kết quả cũ khi đang kéo, rồi dựng lại cho nét
      const f = vt.k / last.vt.k; vx.save(); vx.beginPath(); vx.rect(sx, 0, w - sx, h); vx.clip();
      vx.drawImage(last.c, x + (last.x - last.vt.x * q) * f, y + (last.y - last.vt.y * q) * f, last.c.width * f, last.c.height * f); vx.restore();
    }
    clearTimeout(sharpT); if (!last || last.stamp !== stamp || last.vt.k !== vt.k || last.vt.x !== vt.x || last.vt.y !== vt.y || last.w !== w || last.h !== h) sharpT = setTimeout(renderResult, 90);
  }
}
let stamp = 0;
function renderResult() {
  if (step !== 3 || !P?.job) return;
  const q = dpr(), S = vt.k * q, w = view.width, h = view.height;
  const x0 = Math.max(0, Math.floor(-vt.x * q)), y0 = Math.max(0, Math.floor(-vt.y * q)), x1 = Math.min(Math.ceil(P.w * S), Math.ceil(w - vt.x * q)), y1 = Math.min(Math.ceil(P.h * S), Math.ceil(h - vt.y * q));
  if (x1 <= x0 || y1 <= y0) return;
  const c = cv(x1 - x0, y1 - y0); c.getContext('2d').putImageData(new ImageData(compose(x0, y0, c.width, c.height, S), c.width, c.height), 0, 0);
  last = { c, x: vt.x * q + x0, y: vt.y * q + y0, vt: { ...vt }, w, h, stamp }; paint();
}

// ===== Xuất lớp =====
const layersOut = () => [...P.layers.map(l => ({ ...l })), { id: 0, name: 'Nền', color: COLORS[0], mask: bgMask(P.layers) }];
function boxMax(m, w, h, r) { // nới rộng mặt nạ r điểm
  const run = (src, len, lines, st, ls) => { const o = new Uint8Array(src.length); for (let l = 0; l < lines; l++) { let on = -1e9; const b = l * ls; for (let i = 0; i < len; i++) { if (src[b + i * st]) on = i; if (i - on <= r) o[b + i * st] = 1; } on = 1e9; for (let i = len; i--;) { if (src[b + i * st]) on = i; if (on - i <= r) o[b + i * st] = 1; } } return o; };
  return run(run(m.map(v => v > 1 ? 1 : 0), w, h, 1, w), h, w, w, 1);
}
function makeJob() {
  const { mw, mh, ms } = P, mg = +$('margin').value, r = Math.ceil(mg * ms) + 1, code = P.key;
  const ls = layersOut().filter(l => area(l.mask) > 2e-5).map((l, n, a) => {
    const near = boxMax(l.mask, mw, mh, r); let x0 = mw, y0 = mh, x1 = 0, y1 = 0;
    if ($('fullsize').checked) { x0 = y0 = 0; x1 = mw; y1 = mh; } else for (let y = 0, i = 0; y < mh; y++) for (let x = 0; x < mw; x++, i++) if (near[i]) { if (x < x0) x0 = x; if (x >= x1) x1 = x + 1; if (y < y0) y0 = y; if (y >= y1) y1 = y + 1; }
    const X = Math.floor(x0 / ms / 2) * 2, Y = Math.floor(y0 / ms / 2) * 2;
    const rect = [X, Y, Math.min(P.w, Math.ceil(x1 / ms)) - X, Math.min(P.h, Math.ceil(y1 / ms)) - Y];
    return { id: l.id, name: l.name, color: l.color, mask: l.mask, near, rect, file: `${code}-L${String(l.id).padStart(2, '0')}-${slug(l.name)}.png` };
  });
  return { layers: ls, bg: opts.bg, margin: mg };
}
const grey = (m, w, h, k = 1) => { const c = cv(w, h), im = new ImageData(w, h), d = im.data; for (let i = 0; i < m.length; i++) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = m[i] * k; d[i * 4 + 3] = 255; } c.getContext('2d').putImageData(im, 0, 0); return c; };
async function layerPNG(l, bg, prog) {
  const [X, Y, w, h] = l.rect, nc = grey(l.near, P.mw, P.mh, 255), trans = bg === 'trans';
  let A, B;
  return encodePNG(w, h, trans ? 4 : 3, (y, n) => {
    if (!A || A.height !== n) { A = cv(w, n); B = cv(w, n); }
    const a = cx(A, true), b = cx(B, true); a.clearRect(0, 0, w, n); a.drawImage(P.bmp, -X, -Y - y);
    const px = a.getImageData(0, 0, w, n).data; if (bg === 'ctx') return px;
    b.drawImage(nc, -X, -Y - y, P.w, P.h); const m = b.getImageData(0, 0, w, n).data;
    for (let i = 0; i < px.length; i += 4) if (m[i] < 128) { if (trans) px[i] = px[i + 1] = px[i + 2] = px[i + 3] = 0; else px[i] = px[i + 1] = px[i + 2] = 128; }
    return px;
  }, prog);
}
async function save(filename, blob) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); return true;
}
function freshJob() { if (!P.job || P.edited || P.job.bg !== opts.bg || P.job.margin !== +$('margin').value || P.job.full !== $('fullsize').checked) { const hadBack = P.back.size; P.job = makeJob(); P.job.full = $('fullsize').checked; P.edited = false; P.back = new Map(); stamp++; if (hadBack) toast('Các lớp đã đổi nên file làm nét cũ được bỏ ra.'); } return P.job; }
const exportZip = guard(async () => {
  const job = freshJob(), files = []; busy('Đang xuất lớp…', 0);
  for (const [i, l] of job.layers.entries()) files.push({ name: `lam-net/${l.file}`, id: l.id, blob: await layerPNG(l, job.bg, v => busy(`Đang xuất: ${l.name}`, (i + v) / job.layers.length)) });
  for (const l of job.layers) files.push({ name: `KHONG-SUA/mask-${l.id}.png`, blob: await encodePNG(P.mw, P.mh, 3, (y, n) => { const o = new Uint8Array(P.mw * n * 4); for (let i = 0; i < P.mw * n; i++) o[i * 4] = o[i * 4 + 1] = o[i * 4 + 2] = l.mask[y * P.mw + i]; return o; }) });
  const ext = (P.name.match(/\.(\w+)$/) || [, 'png'])[1]; files.push({ name: `KHONG-SUA/goc.${ext}`, blob: P.blob });
  await makeZip(files.filter(f => f.id != null)); // tính mã kiểm tra để biết file nào chưa làm nét
  const crc = Object.fromEntries(files.filter(f => f.id != null).map(f => [f.id, f.crc])); job.crc = crc;
  const info = { v: 1, name: P.name, type: P.blob.type, key: P.key, mw: P.mw, mh: P.mh, seq: P.seq, bg: job.bg, margin: job.margin, full: job.full, crc, layers: job.layers.map(({ id, name, color, rect, file }) => ({ id, name, color, rect, file })) };
  files.push({ name: 'KHONG-SUA/du-an.json', blob: new Blob([JSON.stringify(info)]) });
  files.push({ name: 'HUONG-DAN.txt', blob: new Blob(['\ufeffHƯỚNG DẪN\r\n1. Mở các ảnh trong thư mục "lam-net" bằng phần mềm làm nét. Phóng to 2x, 4x đều được.\r\n2. Giữ phần mã ở đầu tên file, ví dụ ' + job.layers[0].file.slice(0, 8) + '. Không cắt, không xoay ảnh.\r\n3. Thả các file đã làm nét vào bước "Ghép lại" của Tách Lớp.\r\n\r\nNếu lỡ đóng trang: thả lại cả gói ZIP này để làm tiếp. Đừng sửa thư mục KHONG-SUA.\r\n']) });
  const zip = await makeZip(files); busy(); renderPanel(); persist();
  await save(slug(P.name.replace(/\.\w+$/, '')) + '-cac-lop.zip', zip);
});
const exportOne = guard(async id => { const job = freshJob(), l = job.layers.find(l => l.id === id); const b = await layerPNG(l, job.bg, v => busy(`Đang xuất: ${l.name}`, v)); busy(); renderPanel(); persist(); await save(l.file, b); });

// ===== Làm nét bằng AI ngay trong trang =====
// Da mặt để nhẹ tay cho thật, tóc và đồ vật nét hơn. Người dùng chỉnh lại từng lớp ở bước 3
const gentle = name => /mặt/i.test(name) ? .75 : /da/i.test(slug(name).split('-')[0]) ? .7 : /nền/i.test(name) ? .75 : .9;
const scaleOf = (b, l) => b.full ? b.bmp.width / P.w : b.bmp.width / l.rect[2];
const phone = matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 820;
const fits = s => P.w * s <= 16384 && P.h * s <= 16384 && P.w * P.h * s * s <= (phone ? 16.7e6 : navigator.deviceMemory >= 8 ? 1.6e8 : 9e7);
let stopNet = false, aborter = null, card = '';
// Card rời thì mặc định dùng mô hình lớn, máy thường dùng bản nhẹ
const netKind = () => opts.net || (card ? 'net-anh-that' : 'net-tu-nhien');
navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' }).then(a => { if (!a || a.info?.isFallbackAdapter) return; card = [a.info?.vendor, a.info?.architecture].filter(Boolean).join(' ').toUpperCase() || 'CARD ĐỒ HOẠ'; if (P) renderPanel(); }).catch(() => {});

// Tự lưu: ghi vào thư mục đã chọn (Chrome, Edge), không được thì tải xuống như thường
let dir = null;
const dirOk = async () => { try { return !!dir && (await dir.queryPermission({ mode: 'readwrite' }) === 'granted' || await dir.requestPermission({ mode: 'readwrite' }) === 'granted'); } catch { return false; } };
async function putFile(name, blob) {
  if (dir && await dir.queryPermission({ mode: 'readwrite' }).catch(() => '') === 'granted') try {
    let n = name, i = 2; for (;; i++) { try { await dir.getFileHandle(n); n = name.replace(/(\.\w+)$/, `-${i}$1`); } catch (e) { if (e.name !== 'NotFoundError') throw e; break; } } // không ghi đè file cũ
    const f = await (await dir.getFileHandle(n, { create: true })).createWritable(); await f.write(blob); await f.close(); return toast(`Đã lưu ${n} vào thư mục ${dir.name}.`);
  } catch (e) { console.warn(e); }
  await save(name, blob);
}
const targets = () => { const v = $('forWho').value; return P.job.layers.filter(l => v === 'all' || String(l.id) === v); };
async function useFull(out, strength, note) {
  busy('Đang cất kết quả…');
  const blob = await new Promise(r => out.toBlob(r, 'image/jpeg', .96)), ls = targets();
  for (const l of ls) { P.back.set(l.id, { full: true, blob, bmp: out, strength: strength(l.name), warn: '', note }); tuned.delete(l.id); }
  stamp++; await setStep(3); persist(); return ls.length;
}
const cloudHere = guard(async key => {
  const C = window.TachLopCloud, up = opts.who === 'gemini' && opts.cau === 'net' && !$('ownText').checked, pr = C.PROMPTS[opts.cau], prompt = $('prompt').value.trim();
  if (!up && !prompt) return toast('Hãy viết câu lệnh trước.');
  const name = opts.who === 'gpt' ? 'GPT' : 'Gemini', t0 = Date.now(), tick = setInterval(() => busy(`${name} đang xử lý… ${Math.round((Date.now() - t0) / 1000)} giây`), 1000);
  freshJob(); aborter = new AbortController(); $('stopNet').hidden = false; busy(`Đang gửi ảnh tới ${name}…`); let r;
  try { r = await C.run({ who: opts.who, bmp: P.bmp, key, task: up ? 'upscale' : 'edit', prompt, up: opts.up, signal: aborter.signal }); }
  catch (e) { if (e.name === 'AbortError') return toast('Đã dừng. Nếu ảnh đã gửi đi thì vẫn có thể bị tính phí.'); throw e; }
  finally { clearInterval(tick); $('stopNet').hidden = true; aborter = null; }
  busy('Đang căn khớp với ảnh gốc…'); await pause();
  const bmp = await createImageBitmap(r.blob), { like, src } = C.align(P.bmp, bmp, r.rect); let S = Math.min(opts.up, Math.max(1, src[2] / P.w)); while (S > 1 && !fits(S)) S = Math.max(1, S / 2);
  const out = cv(P.w * S, P.h * S), x = cx(out); x.drawImage(P.bmp, 0, 0, out.width, out.height); x.drawImage(bmp, ...src, 0, 0, out.width, out.height); bmp.close();
  $('match').checked = up || pr.match; const n = await useFull(out, () => 1, name);
  toast(like < .45 ? `${name} đã vẽ lại khác ảnh gốc khá nhiều. Hãy so kỹ, nhất là gương mặt, rồi giảm Mức nét nếu cần.` : `${name} đã làm xong ${n} lớp. Kéo thanh giữa để so với gốc.`); return true;
});
const sharpenHere = guard(async () => {
  let kind = netKind(); const S = [opts.up, 2, 1].find(s => s <= opts.up && fits(s)); if (!S) return toast('Ảnh quá lớn so với bộ nhớ máy này. Hãy dùng máy tính, hoặc xuất lớp ra phần mềm khác.');
  stopNet = false; busy('Đang khởi động bộ làm nét…'); await worker(); let gpu = await ask('warm', { kind });
  if (!gpu && kind === 'net-anh-that') { kind = 'net-tu-nhien'; toast('Trình duyệt chưa dùng được card đồ hoạ, chuyển sang bản nhẹ.'); gpu = await ask('warm', { kind }); }
  // Mỗi ô lấy dư 24 điểm mỗi bên rồi cắt bỏ, nên không lộ đường nối giữa các ô
  const T = 256, pad = kind === 'net-anh-that' ? 32 : 24, use = T - pad * 2, { w, h } = P, out = cv(w * S, h * S), ox = cx(out), nx = Math.ceil(w / use), ny = Math.ceil(h / use), all = nx * ny;
  const src = cx(cv(T, T), true), big = cv(1024, 1024), bx = cx(big), t0 = performance.now(); let n = 0;
  $('stopNet').hidden = false;
  try {
    for (let ty = 0; ty < ny; ty++) for (let tx = 0; tx < nx; tx++) {
      if (stopNet) return toast('Đã dừng làm nét.');
      const X = tx * use - pad, Y = ty * use - pad, x0 = Math.max(0, X), y0 = Math.max(0, Y), x1 = Math.min(w, X + T), y1 = Math.min(h, Y + T);
      src.clearRect(0, 0, T, T); src.drawImage(P.bmp, x0, y0, x1 - x0, y1 - y0, x0 - X, y0 - Y, x1 - x0, y1 - y0);
      const d = src.getImageData(0, 0, T, T).data;
      if (x0 > X || y0 > Y || x1 < X + T || y1 < Y + T) { const q = new Uint32Array(d.buffer); for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) q[y * T + x] = q[clamp(y, y0 - Y, y1 - Y - 1) * T + clamp(x, x0 - X, x1 - X - 1)]; } // lặp điểm mép ảnh
      const left = n ? (performance.now() - t0) / n * (all - n) / 1000 : 0;
      busy(`Đang làm nét ${Math.round(n / all * 100)}%` + (n > 1 ? `, còn ${left > 90 ? Math.round(left / 60) + ' phút' : Math.ceil(left) + ' giây'}` : '') + (gpu ? '' : ' (máy không có card đồ hoạ hỗ trợ nên chậm hơn)'), n / all);
      const px = await ask('sharpen', { kind, rgba: d });
      bx.putImageData(new ImageData(px, 1024, 1024), 0, 0);
      const cw = Math.min(use, w - tx * use), ch = Math.min(use, h - ty * use); let from = big, k = 4;
      while (k > S) { const c = cv(from.width / 2, from.height / 2); cx(c).drawImage(from, 0, 0, c.width, c.height); from = c; k /= 2; } // thu từng nấc 2 lần cho mịn
      ox.drawImage(from, pad * S, pad * S, cw * S, ch * S, tx * use * S, ty * use * S, cw * S, ch * S); n++;
    }
  } finally { $('stopNet').hidden = true; }
  $('match').checked = true; const k = await useFull(out, gentle, 'AI'); toast(`Đã làm nét ${k} lớp${S < opts.up ? ` ở cỡ ${S}x vì ảnh lớn` : ''}. Kéo thanh giữa để so với gốc.`); return true;
});
$('netBtn').onclick = async () => {
  if (busyCount) return toast('Đang xử lý, chờ chút nhé.');
  let key; if (opts.who !== 'may') { key = $('apiKey').value.trim(); if (!key) { $('apiKey').focus(); return toast('Dán khóa API vào ô trước đã.'); } keyPut(opts.who, key); }
  if (opts.tu && dir) await dirOk();
  if (await (key ? cloudHere(key) : sharpenHere()) && opts.tu) await finish(false, putFile);
};

// ===== Nhận lớp đã làm nét =====
const thumb = (src, rect) => { const x = cx(cv(24, 24), true); x.fillStyle = '#808080'; x.fillRect(0, 0, 24, 24); rect ? x.drawImage(src, ...rect, 0, 0, 24, 24) : x.drawImage(src, 0, 0, 24, 24); return x.getImageData(0, 0, 24, 24).data; };
function distance(bmp, l) { // khác biệt trung bình, chỉ tính vùng thuộc lớp
  const a = thumb(bmp), b = thumb(P.bmp, l.rect), [X, Y, w, h] = l.rect, m = P.ms, k = thumb(grey(l.mask, P.mw, P.mh), [X * m, Y * m, w * m, h * m]); let s = 0, n = 1e-6;
  for (let i = 0; i < a.length; i += 4) { const g = k[i] / 255; n += g; s += g * (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2])) / 3; }
  return s / n;
}
async function accept(l, blob, bmp, strength = 1) {
  bmp ||= await createImageBitmap(blob);
  const [, , w, h] = l.rect, ratio = bmp.width / bmp.height / (w / h), d = distance(bmp, l);
  const warn = Math.abs(ratio - 1) > .02 + 2 / Math.min(bmp.width, bmp.height) ? 'Tỉ lệ khung khác lúc xuất, có thể bị cắt hoặc xoay' : d > 38 ? 'Trông khác lớp gốc, kiểm tra lại file' : '';
  P.back.set(l.id, { blob, bmp, strength, warn }); tuned.delete(l.id); stamp++;
}
const takeBack = guard(async list => {
  let files = [], restored = false; if ([...list].some(docPsd.isPsd)) list = await docPsd.expand(list, { clear: true, side: 10000, say: busy, warn: toast });
  for (const f of list) {
    if (/\.zip$/i.test(f.name)) { busy('Đang đọc ZIP…'); const z = await readZip(f); if (z.some(e => /KHONG-SUA\/du-an\.json$/.test(e.name))) { const info = JSON.parse(await z.find(e => /du-an\.json$/.test(e.name)).blob.text()); if (!P || P.key !== info.key || !P.job) { await restoreZip(z, info); restored = true; } } files.push(...z.filter(e => !/KHONG-SUA\//.test(e.name) && e.blob.type)); }
    else if (/^image\//.test(f.type) || /\.(png|jpe?g|webp)$/i.test(f.name)) files.push({ name: f.name, blob: f });
  }
  if (!P?.job) return toast('Hãy xuất các lớp ở bước 2 trước, hoặc thả gói ZIP đã xuất.');
  let ok = 0, skip = 0, odd = [];
  for (const [i, f] of files.entries()) {
    busy('Đang nhận lớp…', i / files.length);
    const name = f.name.split('/').pop(), m = name.match(/([a-z0-9]{4})-L(\d{2,})/i); let l, bmp;
    if (m) { if (m[1].toLowerCase() !== P.key) { odd.push(name + ' thuộc ảnh khác'); continue; } l = P.job.layers.find(l => l.id === +m[2]); }
    if (l && f.crc != null && P.job.crc?.[l.id] === f.crc) { skip++; continue; }
    try { bmp = await createImageBitmap(f.blob); } catch { odd.push(name + ' không đọc được'); continue; }
    if (!l) { // tên file bị đổi: tìm lớp giống nhất
      const c = P.job.layers.filter(l => Math.abs(bmp.width / bmp.height / (l.rect[2] / l.rect[3]) - 1) < .03).map(l => [distance(bmp, l), l]).sort((a, b) => a[0] - b[0])[0];
      if (!c || c[0] > 30) { odd.push(name + ' không khớp lớp nào'); continue; } l = c[1];
    }
    await accept(l, f.blob, bmp); ok++;
  }
  setStep(ok || !restored ? 3 : 2); persist();
  toast(odd.length ? `Nhận ${ok} lớp. Bỏ qua: ${odd.slice(0, 3).join('; ')}.` : ok ? `Đã đặt ${ok} lớp về đúng chỗ.` : restored ? 'Đã mở lại dự án.' : skip ? 'Các file này chưa được làm nét, vẫn y như lúc xuất.' : 'Không thấy ảnh nào trong file.');
});
async function restoreZip(z, info) {
  const get = n => z.find(e => e.name.endsWith(n)), org = z.find(e => /KHONG-SUA\/goc\./.test(e.name));
  await load(new Blob([org.blob], { type: info.type }), info.name, info.key);
  const ls = [];
  for (const l of info.layers) { const b = await createImageBitmap(get(`/mask-${l.id}.png`).blob), x = cx(cv(info.mw, info.mh), true); x.drawImage(b, 0, 0); const d = x.getImageData(0, 0, info.mw, info.mh).data, m = new Uint8Array(info.mw * info.mh); for (let i = 0; i < m.length; i++) m[i] = d[i * 4]; ls.push({ ...l, mask: m }); }
  Object.assign(P, { mw: info.mw, mh: info.mh, ms: info.mw / P.w, seq: info.seq, layers: ls.filter(l => l.id).map(({ id, name, color, mask }) => ({ id, name, color, mask })), edited: false });
  P.sel = P.layers[0]?.id ?? null; opts.bg = info.bg; $('margin').value = info.margin; $('fullsize').checked = info.full;
  P.job = { layers: ls, bg: info.bg, margin: info.margin, full: info.full, crc: info.crc }; nearFill(P.job); paintOverlay();
}
const nearFill = job => { for (const l of job.layers) l.near ||= boxMax(l.mask, P.mw, P.mh, Math.ceil(job.margin * P.ms) + 1); };

// ===== Ghép lại =====
let weights = null; const tuned = new Map();
function weightCanvases() {
  const r = +$('soft').value, tag = P.key + r; if (weights?.job === P.job && weights.tag === tag) return weights.list;
  const list = P.job.layers.map(l => { let m = l.mask; if (r) { const f = boxBlur(boxBlur(Float32Array.from(m), P.mw, P.mh, softR(r)), P.mw, P.mh, softR(r)); m = f; } return grey(m, P.mw, P.mh); });
  weights = { job: P.job, tag, list }; return list;
}
// Bán kính mềm không vượt quá viền an toàn, nếu không sẽ lộ nền xám
const softR = r => Math.max(0, Math.min(Math.round(r), Math.floor(P.job.margin * P.ms / 2.5)));
// Bù lệch màu tần số thấp: phần mềm làm nét hay làm ảnh sáng/tối đi, viền lớp sẽ lộ nếu không bù
function tune(l, b) {
  if (tuned.has(l.id)) return tuned.get(l.id);
  const [X, Y, w, h] = l.rect, k = Math.min(1, 192 / Math.max(w, h)), sw = Math.max(2, Math.round(w * k)), sh = Math.max(2, Math.round(h * k)), n = sw * sh, m = P.ms;
  const small = (src, r, sm) => { let c = src, [x, y, ww, hh] = r; while (ww > sw * 2 && hh > sh * 2) { const t = cv(ww / 2, hh / 2); cx(t).drawImage(c, x, y, ww, hh, 0, 0, t.width, t.height); c = t; x = y = 0; ww = t.width; hh = t.height; } const o = cx(cv(sw, sh), true); o.drawImage(c, x, y, ww, hh, 0, 0, sw, sh); return o.getImageData(0, 0, sw, sh).data; };
  const o = small(P.bmp, l.rect), z = b.bmp.width / P.w, r = small(b.bmp, b.full ? [X * z, Y * z, w * z, h * z] : [0, 0, b.bmp.width, b.bmp.height]), g = small(grey(l.mask, P.mw, P.mh), [X * m, Y * m, w * m, h * m]);
  const R = Math.max(2, Math.round(Math.max(sw, sh) * .06)), wt = new Float32Array(n); for (let i = 0; i < n; i++) wt[i] = r[i * 4 + 3] > 250 ? g[i * 4] / 255 : 0;
  const bw = boxBlur(boxBlur(wt, sw, sh, R), sw, sh, R), out = [0, 1, 2].map(c => { const d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = wt[i] * (o[i * 4 + c] - r[i * 4 + c]); const q = boxBlur(boxBlur(d, sw, sh, R), sw, sh, R); for (let i = 0; i < n; i++) q[i] = bw[i] > .002 ? q[i] / bw[i] : 0; return q; });
  // Lệch dưới nửa mức màu là sai số thu nhỏ, không phải lệch màu thật
  let peak = 0; for (const q of out) for (const v of q) peak = Math.max(peak, Math.abs(v));
  const t = peak < .75 ? null : { out, sw, sh }; tuned.set(l.id, t); return t;
}
const pool = {}; const scratch = (k, w, h) => { let c = pool[k]; if (!c || c.width !== w || c.height !== h) c = pool[k] = cv(w, h); const x = cx(c, true); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); return x; };
// Dựng vùng (x0,y0,w,h) của ảnh hoàn chỉnh ở tỉ lệ S so với gốc
function compose(x0, y0, w, h, S) {
  const n = w * h, W2 = P.w * S, H2 = P.h * S, src = scratch('o', w, h); src.drawImage(P.bmp, -x0, -y0, W2, H2);
  const O = src.getImageData(0, 0, w, h).data, acc = new Float32Array(n * 3), sum = new Float32Array(n), wc = weightCanvases(), match = $('match').checked;
  P.job.layers.forEach((l, k) => {
    const [X, Y, rw, rh] = l.rect, ax = Math.max(0, Math.floor(X * S - x0)), ay = Math.max(0, Math.floor(Y * S - y0)), bx = Math.min(w, Math.ceil((X + rw) * S - x0)), by = Math.min(h, Math.ceil((Y + rh) * S - y0));
    if (bx <= ax || by <= ay) return;
    const g = scratch('w', w, h); g.drawImage(wc[k], -x0, -y0, W2, H2); const G = g.getImageData(ax, ay, bx - ax, by - ay).data;
    const b = P.back.get(l.id); let R = null, t = null, st = 0;
    if (b && b.strength > 0) { const x = scratch('r', w, h); b.full ? x.drawImage(b.bmp, -x0, -y0, W2, H2) : x.drawImage(b.bmp, X * S - x0, Y * S - y0, rw * S, rh * S); R = x.getImageData(ax, ay, bx - ax, by - ay).data; st = b.strength; if (match) t = tune(l, b); }
    for (let y = ay, j = 0; y < by; y++) for (let x = ax; x < bx; x++, j += 4) {
      const v = G[j]; if (!v) continue; const i = y * w + x, p = i * 4, q = i * 3; sum[i] += v;
      let r0 = O[p], r1 = O[p + 1], r2 = O[p + 2];
      if (R && R[j + 3] > 8) {
        const a = st * (R[j + 3] > 250 ? 1 : R[j + 3] / 255); let d0 = 0, d1 = 0, d2 = 0;
        if (t) { const fx = clamp(((x + .5 + x0) / S - X) / rw * t.sw - .5, 0, t.sw - 1.001), fy = clamp(((y + .5 + y0) / S - Y) / rh * t.sh - .5, 0, t.sh - 1.001), ix = fx | 0, iy = fy | 0, u = fx - ix, z = fy - iy, e = iy * t.sw + ix, c0 = (1 - u) * (1 - z), c1 = u * (1 - z), c2 = (1 - u) * z, c3 = u * z, f = c => c[e] * c0 + c[e + 1] * c1 + c[e + t.sw] * c2 + c[e + t.sw + 1] * c3; d0 = f(t.out[0]); d1 = f(t.out[1]); d2 = f(t.out[2]); }
        r0 += (R[j] + d0 - r0) * a; r1 += (R[j + 1] + d1 - r1) * a; r2 += (R[j + 2] + d2 - r2) * a;
      }
      acc[q] += r0 * v; acc[q + 1] += r1 * v; acc[q + 2] += r2 * v;
    }
  });
  const out = new Uint8ClampedArray(n * 4);
  for (let i = 0, p = 0, q = 0; i < n; i++, p += 4, q += 3) { const s = sum[i]; if (s) { out[p] = acc[q] / s; out[p + 1] = acc[q + 1] / s; out[p + 2] = acc[q + 2] / s; } else { out[p] = O[p]; out[p + 1] = O[p + 1]; out[p + 2] = O[p + 2]; } out[p + 3] = P.alpha ? O[p + 3] : 255; }
  return out;
}
function outScale() { if (opts.size) return opts.size; let s = 1; for (const [id, b] of P.back) { const l = P.job.layers.find(l => l.id === id); if (l && !b.warn) s = Math.max(s, scaleOf(b, l)); } const r = Math.round(s); return clamp(Math.abs(s - r) < .04 ? r : Math.round(s * 100) / 100, 1, 8); }
const finish = guard(async (jpg, put = save) => {
  const S = outScale(), w = Math.round(P.w * S), h = Math.round(P.h * S), rows = (y, n) => compose(0, y, w, n, S), name = slug(P.name.replace(/\.\w+$/, '')) + '-da-ghep'; let blob;
  busy('Đang ghép ảnh…', 0);
  if (jpg) {
    if (w > 16384 || h > 16384 || w * h > 2.6e8) return toast('Ảnh quá lớn cho JPG, hãy lưu PNG.');
    const c = cv(w, h), x = c.getContext('2d'), st = Math.max(8, Math.floor(3e6 / w)); if (!x) return toast('Máy không đủ bộ nhớ cho JPG, hãy lưu PNG.');
    x.fillStyle = '#fff';
    for (let y = 0; y < h; y += st) { const n = Math.min(st, h - y); x.putImageData(new ImageData(rows(y, n), w, n), 0, y); busy('Đang ghép ảnh…', y / h); await pause(); }
    if (P.alpha) { x.globalCompositeOperation = 'destination-over'; x.fillRect(0, 0, w, h); }
    blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .95)); if (!blob) return toast('Trình duyệt không tạo được JPG cỡ này, hãy lưu PNG.');
  } else blob = await encodePNG(w, h, P.alpha ? 4 : 3, rows, v => busy('Đang ghép ảnh…', v));
  busy(); await put(name + (jpg ? '.jpg' : '.png'), blob);
});

// ===== Giao diện =====
function icon(c, l) { // hình thu nhỏ đã cắt theo lớp
  const { mw, mh } = P, m = l.mask, s = 104; let x0 = mw, y0 = mh, x1 = 0, y1 = 0;
  for (let y = 0; y < mh; y += 2) for (let x = 0; x < mw; x += 2) if (m[y * mw + x] > 100) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 2); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 2); }
  if (x1 <= x0) return; const k = s / Math.max(x1 - x0, y1 - y0); c.width = Math.max(1, (x1 - x0) * k); c.height = Math.max(1, (y1 - y0) * k); cut(c, l, x0, y0, k);
}
function cut(c, l, x0 = 0, y0 = 0, k = c.width / P.mw) {
  const x = cx(c, true), im = new ImageData(P.mw, P.mh), d = im.data; for (let i = 0; i < l.mask.length; i++) d[i * 4 + 3] = l.mask[i];
  const t = cv(P.mw, P.mh); t.getContext('2d').putImageData(im, 0, 0);
  x.drawImage(t, -x0 * k, -y0 * k, P.mw * k, P.mh * k); x.globalCompositeOperation = 'source-in'; x.drawImage(P.bmp, -x0 * k, -y0 * k, P.mw * k, P.mh * k); x.globalCompositeOperation = 'source-over';
}
function row(l, sub, bad) {
  const li = document.createElement('li'), c = document.createElement('canvas'), d = document.createElement('div'); li.dataset.id = l.id; c.style.setProperty('--c', l.color); icon(c, l);
  const nm = document.createElement('b'); nm.textContent = l.name; nm.style.fontWeight = 500; const s = document.createElement('small'); s.textContent = sub; if (bad) s.className = 'bad'; d.append(nm, s); li.append(c, d); return li;
}
const btn = (t, f, label) => { const b = document.createElement('button'); b.textContent = t; if (label) b.setAttribute('aria-label', label); b.onclick = e => { e.stopPropagation(); f(); }; return b; };
const pct = m => (area(m) * 100).toFixed(1).replace('.', ',') + '% ảnh';
const HINT = {
  tap: { new: 'Chạm hoặc quệt lên một vật, AI tách vật đó thành lớp mới.', add: 'Chạm phần còn thiếu để thêm vào lớp đang chọn.', sub: 'Chạm phần dư để bỏ khỏi lớp đang chọn.' },
  lasso: { new: 'Khoanh một vòng quanh vùng muốn tách.', add: 'Khoanh vùng cần thêm vào lớp đang chọn.', sub: 'Khoanh vùng cần bỏ khỏi lớp đang chọn.' },
  brush: { new: 'Tô lên vùng muốn tách. Nét đầu tạo lớp mới, các nét sau tô tiếp vào lớp đó.', add: 'Tô thêm vào lớp đang chọn.', sub: 'Tẩy bớt khỏi lớp đang chọn.' }
};
function renderPanel() {
  all('#steps button').forEach(b => { const n = +b.dataset.step; n === step ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); b.disabled = n > 1 && !P.layers.length; });
  all('[data-panel]').forEach(s => s.hidden = +s.dataset.panel !== step);
  if (step === 1) {
    all('#tools button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === tool)); all('#ops button').forEach(b => b.setAttribute('aria-pressed', b.dataset.op === op));
    $('ops').hidden = tool === 'pan'; $('brushRow').hidden = tool !== 'brush'; $('hint').textContent = HINT[tool]?.[op] || 'Kéo để di chuyển ảnh. Lăn chuột hoặc chụm hai ngón để phóng to.';
    $('undo').disabled = !hist.length; $('redo').disabled = !fut.length; $('to2').disabled = !P.layers.length; $('layerActs').hidden = !P.layers.length; $('mergeBtn').disabled = P.layers.length < 2;
    $('auto').textContent = P.layers.length ? 'Tự động tách lại từ đầu' : 'Tự động tách lớp';
    $('layers').replaceChildren(...[...P.layers, { id: 0, name: 'Nền', color: COLORS[0], mask: bgMask(P.layers) }].map(l => {
      const li = row(l, pct(l.mask)); if (l.id) {
        const inp = document.createElement('input'); inp.type = 'text'; inp.value = l.name; inp.maxLength = 40; inp.setAttribute('aria-label', 'Tên lớp'); inp.onchange = () => { mark(); layer(l.id).name = inp.value.trim() || l.name; changed(); }; li.querySelector('b').replaceWith(inp);
        li.classList.toggle('on', l.id === P.sel); li.onclick = () => { if (P.sel === l.id) return; P.sel = l.id; const focus = document.activeElement === inp; paintOverlay(); all('#layers li').forEach(x => x.classList.toggle('on', +x.dataset.id === l.id)); if (focus) inp.focus(); $('mergePick').hidden = true; draw(); };
      } return li;
    }));
  } else if (step === 2) {
    $('stale').hidden = !(P.job && P.edited);
    const net = netKind(), ai = opts.who !== 'may', upTask = opts.who === 'gemini' && opts.cau === 'net' && !$('ownText').checked;
    all('#who button').forEach(b => b.setAttribute('aria-pressed', b.dataset.who === opts.who)); $('mine').hidden = ai; $('theirs').hidden = !ai;
    all('#net button').forEach(b => b.setAttribute('aria-pressed', b.dataset.net === net)); all('#up button').forEach(b => { b.setAttribute('aria-pressed', +b.dataset.up === opts.up); b.disabled = !fits(+b.dataset.up); });
    $('netHint').textContent = { 'net-anh-that': 'Mô hình lớn: dựng lại sợi tóc, vân da, sợi vải như ảnh chụp.' + (card ? '' : ' Cần card đồ hoạ rời, không có thì trang tự dùng bản Nhanh.'), 'net-tu-nhien': 'Bản nhẹ, giữ vân da và hạt ảnh thật. Chạy được trên mọi máy.', 'net-khu-nhieu': 'Dọn sạch hạt nhiễu, vết nén. Da sẽ mịn hơn, hợp với ảnh cũ hoặc ảnh chụp tối.' }[net];
    $('cardHint').textContent = card ? `Đang dùng ${card}. Ảnh không rời khỏi máy.` : 'Không thấy card đồ hoạ dùng được, sẽ chạy bằng CPU. Ảnh không rời khỏi máy.';
    $('keyLink').href = opts.who === 'gpt' ? 'https://platform.openai.com/api-keys' : 'https://aistudio.google.com/apikey'; $('keyLink').textContent = opts.who === 'gpt' ? 'Lấy khóa ở OpenAI' : 'Lấy khóa ở Google AI Studio'; $('sendTo').textContent = opts.who === 'gpt' ? 'OpenAI' : 'Google';
    $('ownRow').hidden = !(opts.who === 'gemini' && opts.cau === 'net'); $('prompt').hidden = upTask; $('upHint').hidden = !upTask; $('netBtn').textContent = ai ? `Làm nét bằng ${opts.who === 'gpt' ? 'GPT' : 'Gemini'}` : 'Làm nét bằng card của máy';
    $('autoSave').checked = opts.tu; $('dirRow').hidden = !opts.tu || !window.showDirectoryPicker; $('dirName').textContent = dir ? 'Lưu vào: ' + dir.name : 'Lưu vào thư mục Tải xuống';
    const fw = $('forWho'), v = fw.value; fw.replaceChildren(new Option('Cả ảnh, mọi lớp', 'all'), ...(P.job && !P.edited ? P.job.layers : []).map(l => new Option('Chỉ lớp: ' + l.name, l.id))); fw.value = v; if (fw.selectedIndex < 0) fw.value = 'all';
    all('#bg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.bg === opts.bg));
    $('bgHint').textContent = { grey: 'An toàn nhất: mọi phần mềm đều đọc được.', trans: 'Chỉ dùng khi phần mềm làm nét giữ được nền trong suốt.', ctx: 'Để lại cảnh xung quanh. Hợp với AI làm nét khuôn mặt vì nó cần thấy cả đầu.' }[opts.bg];
    const ls = layersOut(); $('codeEx').textContent = P.key + '-L' + String(ls[0].id).padStart(2, '0');
    $('outs').replaceChildren(...ls.map(l => { const li = row(l, pct(l.mask)); li.append(btn('Tải', () => exportOne(l.id), 'Tải lớp ' + l.name)); li.onpointerenter = () => lift(l.id); li.onpointerleave = () => lift(null); return li; }));
  } else {
    const S = outScale(); all('#size button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === opts.size));
    $('sizeHint').textContent = `${Math.round(P.w * S).toLocaleString('vi-VN')} × ${Math.round(P.h * S).toLocaleString('vi-VN')} điểm ảnh` + (P.back.size < P.job.layers.length ? '. Lớp chưa làm nét sẽ dùng ảnh gốc.' : '');
    $('ins').replaceChildren(...P.job.layers.map(l => {
      const b = P.back.get(l.id), k = b && scaleOf(b, l), li = row(l, !b ? 'Đang dùng ảnh gốc' : b.warn || `${b.full ? (b.note || 'AI') + ' làm nét' : 'Đã nhận'}, ${k.toFixed(k % 1 > .02 && k % 1 < .98 ? 2 : 0).replace('.', ',')}x`, b?.warn);
      li.append(b ? btn('Bỏ', () => { P.back.delete(l.id); tuned.delete(l.id); stamp++; renderPanel(); draw(); persist(); }, 'Bỏ file của lớp ' + l.name) : btn('Chọn file', () => { oneFor = l; $('fileBack').multiple = false; $('fileBack').click(); }, 'Chọn file cho lớp ' + l.name));
      if (b) { const lb = document.createElement('label'); lb.className = 'slide'; lb.innerHTML = 'Mức nét <input type="range" min="0" max="100"><output></output>'; const r = lb.children[0], o = lb.children[1]; r.value = b.strength * 100; o.textContent = r.value + '%'; r.oninput = () => { b.strength = r.value / 100; o.textContent = r.value + '%'; stamp++; draw(); }; r.onchange = persist; li.append(lb); }
      return li;
    }));
  }
  outputs();
}
const outputs = () => { $('brushRow').lastElementChild.textContent = $('brush').value; $('margin').nextElementSibling.textContent = $('margin').value + ' px'; $('soft').nextElementSibling.textContent = $('soft').value; };
let oneFor = null;
const lift = id => all('#stack>*').forEach(c => c.classList.toggle('up', +c.dataset.id === id));
function buildStack() {
  const ls = layersOut().reverse(), k = Math.min(1, 640 / Math.max(P.w, P.h)), st = $('stack'), r = $('stage').getBoundingClientRect(), a = P.w / P.h;
  const w = Math.min(r.width * .52, r.height * .64 * Math.min(1, a) * (a > 1 ? a * .8 : 1)); st.style.width = w + 'px'; st.style.aspectRatio = `${P.w}/${P.h}`;
  st.style.setProperty('--mid', (ls.length - 1) / 2); st.style.setProperty('--gap', clamp(r.height * .62 / ls.length, 18, 100) + 'px');
  st.replaceChildren(...ls.map((l, i) => { const c = cv(P.w * k, P.h * k); cut(c, l); c.className = 'sheet'; c.style.setProperty('--i', i); c.dataset.id = l.id; return c; }));
}
async function setStep(n) {
  if (n > 1 && !P.layers.length) return;
  if (n > 1) freshJobSoft();
  const was = step; step = n; const ex = $('explode'), st = $('stack');
  $('view').hidden = n === 2; $('zoom').hidden = n === 2; $('split').hidden = n !== 3; renderPanel();
  if (n === 2) { buildStack(); st.classList.add('flat'); ex.hidden = false; st.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => st.classList.remove('flat'))); }
  else if (was === 2) { st.classList.add('flat'); last = null; fit(); if (n === 3 && !matchMedia('(prefers-reduced-motion:reduce)').matches) await new Promise(r => setTimeout(r, 850)); if (step !== 2) ex.hidden = true; }
  else { last = null; ex.hidden = true; }
  splitAt(splitX); draw();
}
const freshJobSoft = () => { if (!P.job) freshJob(); };
const splitAt = f => { splitX = clamp(f, 0, 1); $('split').style.setProperty('--x', splitX * 100 + '%'); };

// ===== Mở ảnh =====
// Ảnh iPhone HEIC: Safari tự đọc được, trình duyệt khác dùng heic2any (chỉ tải khi cần)
let heicLib; async function openHeic(blob) {
  busy('Đang đọc ảnh iPhone…');
  await (heicLib ||= new Promise((y, n) => { const s = document.createElement('script'); s.src = '/lib/heic2any.min.js'; s.onload = y; s.onerror = () => { heicLib = null; n(new Error('Không tải được bộ đọc ảnh HEIC')); }; document.head.append(s); }));
  const r = await heic2any({ blob, toType: 'image/png' }); return Array.isArray(r) ? r[0] : r;
}
async function load(blob, name, key) {
  let bmp; try { bmp = await createImageBitmap(blob); } catch { throw new Error('Không đọc được ảnh này. Hãy dùng PNG, JPG hoặc WebP.'); }
  const w = bmp.width, h = bmp.height, ms = Math.min(1, 1536 / Math.max(w, h)), mw = Math.max(1, Math.round(w * ms)), mh = Math.max(1, Math.round(h * ms));
  let alpha = false;
  if (!/jpe?g/.test(blob.type)) for (let y = 0; y < h && !alpha; y += 512) { const n = Math.min(512, h - y), x = cx(cv(w, n), true); x.drawImage(bmp, 0, -y); const d = x.getImageData(0, 0, w, n).data; for (let i = 3; i < d.length; i += 4) if (d[i] < 255) { alpha = true; break; } }
  P = { name, blob, bmp, w, h, alpha, key: key || Array.from({ length: 4 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.random() * 31 | 0]).join(''), mw, mh, ms: mw / w, layers: [], seq: 0, sel: null, job: null, back: new Map(), edited: false };
  hist = []; fut = []; overlay = null; weights = null; last = null; tuned.clear(); step = 1; stamp++;
  $('margin').value = clamp(Math.round(Math.max(w, h) * .008), 12, 60);
  $('start').hidden = true; $('work').hidden = false; $('steps').hidden = false; $('explode').hidden = true; $('split').hidden = true; $('view').hidden = false; $('zoom').hidden = false;
  paintOverlay(); renderPanel(); fit();
}
const openImage = guard(async f => {
  if (docPsd.isPsd(f)) { busy('Đang mở file PSD…'); f = await docPsd.toFile(f, { clear: true, side: 10000 }); }
  let blob = f, name = f.name || 'anh.png';
  if (/\.hei[cf]$/i.test(name) || /hei[cf]/.test(f.type)) try { (await createImageBitmap(f)).close(); } catch { blob = await openHeic(f); name = name.replace(/\.\w+$/, '') + '.png'; }
  await load(blob, name); if (Math.min(P.w, P.h) < 64) toast('Ảnh này rất nhỏ, kết quả tách có thể không chuẩn.'); persist(); });
function take(files) {
  files = [...files]; if (!files.length) return;
  if (files.some(f => /\.zip$/i.test(f.name)) || (P && step > 1)) return takeBack(files);
  openImage(files[0]);
}

// ===== Tự lưu trong trình duyệt để lỡ đóng tab vẫn làm tiếp được =====
const db = () => new Promise((y, n) => { const r = indexedDB.open('tach-lop', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => y(r.result); r.onerror = () => n(r.error); });
const tx = async (mode, f) => { const d = await db(); return new Promise((y, n) => { const t = d.transaction('p', mode), q = f(t.objectStore('p')); t.oncomplete = () => { d.close(); y(q.result); }; t.onerror = t.onabort = () => { d.close(); n(t.error); }; }); };
let perT; function persist() {
  clearTimeout(perT); perT = setTimeout(() => {
    if (!P) return; const { name, blob, key, layers, seq, sel, job, back, edited } = P;
    tx('readwrite', s => s.put({ name, blob, key, layers, seq, sel, edited, mw: P.mw, mh: P.mh, step, job: job && { ...job, layers: job.layers.map(({ near, ...l }) => l) }, back: [...back].map(([id, b]) => [id, b.blob, b.strength, b.full]) }, 'cur')).catch(() => {});
  }, 700);
}
tx('readonly', s => s.get('dir')).then(d => { dir = d || null; if (P) renderPanel(); }).catch(() => {});
tx('readonly', s => s.get('cur')).then(s => {
  if (!s?.layers?.length) return; $('resume').hidden = false; $('resume').textContent = 'Làm tiếp ' + (s.name.length > 24 ? s.name.slice(0, 22) + '…' : s.name);
  $('resume').onclick = guard(async () => {
    await load(s.blob, s.name, s.key); Object.assign(P, { mw: s.mw, mh: s.mh, layers: s.layers, seq: s.seq, sel: s.sel, job: s.job, edited: s.edited });
    if (P.job) { nearFill(P.job); opts.bg = P.job.bg; $('margin').value = P.job.margin; $('fullsize').checked = P.job.full; let full = null; for (const [id, b, st, f] of s.back) { const l = P.job.layers.find(l => l.id === id); if (!l) continue; if (f) P.back.set(id, { full: true, blob: b, bmp: full ||= await createImageBitmap(b), strength: st, warn: '' }); else await accept(l, b, null, st); } }
    paintOverlay(); await setStep(s.step);
  });
}).catch(() => {});

// ===== Chuột, cảm ứng =====
const stage = $('stage'), ptrs = new Map(); let act = null, space = false, pinch = null, hover = null;
const pos = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const toImg = ([x, y]) => [(x - vt.x) / vt.k, (y - vt.y) / vt.k];
function drawPath() {
  if (act?.pts && act.kind !== 'brush' && act.pts.length > 1) { vx.beginPath(); act.pts.forEach((p, i) => vx[i ? 'lineTo' : 'moveTo'](...p)); vx.lineJoin = vx.lineCap = 'round'; for (const [c, w] of [['#fff', 5], ['#E5B97A', 2.5]]) { vx.strokeStyle = c; vx.lineWidth = w; vx.stroke(); } }
  if (tool === 'brush' && hover) { vx.beginPath(); vx.arc(...hover, $('brush').value / 2, 0, 7); vx.strokeStyle = '#fff'; vx.lineWidth = 3; vx.stroke(); vx.strokeStyle = '#1d1b20'; vx.lineWidth = 1; vx.stroke(); }
}
function dab(a, b) { // tô một đoạn cọ, sửa trực tiếp trên bản sao của mặt nạ
  const s = P.ms, r = Math.max(.7, $('brush').value / 2 / vt.k * s), [ax, ay] = toImg(a).map(v => v * s), [bx, by] = toImg(b).map(v => v * s), { mw, mh } = P;
  const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - r - 1)), y0 = Math.max(0, Math.floor(Math.min(ay, by) - r - 1)), x1 = Math.min(mw, Math.ceil(Math.max(ax, bx) + r + 2)), y1 = Math.min(mh, Math.ceil(Math.max(ay, by) + r + 2));
  const L = (bx - ax) ** 2 + (by - ay) ** 2 || 1e-9, me = layer(P.sel), soft = Math.max(1, r * .15);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / L, 0, 1), v = clamp((r - Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay))) / soft + .5, 0, 1) * 255; if (v < 1) continue; const i = y * mw + x;
    if (act.sub) me.mask[i] = Math.min(me.mask[i], 255 - v); else { for (const l of P.layers) if (l !== me) l.mask[i] = Math.min(l.mask[i], 255 - v); me.mask[i] = Math.max(me.mask[i], v); }
  }
  paintOverlay([x0, y0, x1, y1]);
}
const pickDone = guard(async pts => {
  const p = pts.map(toImg).map(([x, y]) => [x / P.w, y / P.h]).filter(([x, y]) => x >= 0 && y >= 0 && x <= 1 && y <= 1); if (!p.length) return;
  if (op === 'sub' && !layer(P.sel)) return toast('Chọn lớp cần bớt trong danh sách trước.');
  const m = refine(await segment([{ pts: p }]), 768);
  if (area(m) < 5e-5) return toast('Chưa nhận ra vật ở đây. Thử quệt một nét dài hơn, hoặc dùng Khoanh.');
  mark(); const l = claim(m, op); if (l) P.sel = l.id; changed();
});
function lassoDone(pts) {
  if (pts.length < 6 || busyCount) return; const x = cx(cv(P.mw, P.mh), true); x.fillStyle = '#fff'; x.beginPath(); pts.map(toImg).forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a * P.ms, b * P.ms)); x.fill();
  const d = x.getImageData(0, 0, P.mw, P.mh).data, m = new Uint8Array(P.mw * P.mh); for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3];
  if (area(m) < 1e-5 || (op === 'sub' && !layer(P.sel))) return; mark(); const l = claim(m, op, op === 'new' ? 'Vùng ' + (P.seq + 1) : null); if (l) P.sel = l.id; changed();
}
stage.addEventListener('pointerdown', e => {
  if (!P || step === 2 || e.target.closest('button')) return; stage.setPointerCapture(e.pointerId); const p = pos(e); ptrs.set(e.pointerId, p);
  if (ptrs.size === 2) { if (act?.kind === 'brush') { Object.assign(P, hist.pop()); paintOverlay(); } act = null; const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; draw(); return; }
  if (ptrs.size > 2) return;
  if (step === 3) { act = e.button || space || Math.abs(p[0] - splitX * stage.clientWidth) > 36 ? { kind: 'pan', at: p } : { kind: 'split' }; return; }
  if (e.button || space || tool === 'pan') { act = { kind: 'pan', at: p }; return; }
  if (busyCount) return toast('Đang xử lý, chờ chút nhé.');
  if (tool === 'brush') {
    if (op === 'sub' && !layer(P.sel)) return toast('Chọn lớp cần bớt trong danh sách trước.');
    mark(); P.layers.forEach(l => l.mask = l.mask.slice()); if (op === 'new' || !layer(P.sel)) { P.sel = newLayer(new Uint8Array(P.mw * P.mh), 'Vùng ' + (P.seq + 1)).id; act = { fresh: true }; }
    act = { ...act, kind: 'brush', at: p, sub: op === 'sub' }; dab(p, p); draw(); return;
  }
  act = { kind: tool, pts: [p] };
});
stage.addEventListener('pointermove', e => {
  const p = pos(e); hover = e.pointerType === 'touch' ? null : p;
  if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, p);
  if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; vt.x += m[0] - pinch.m[0]; vt.y += m[1] - pinch.m[1]; zoomAt(...m, d / Math.max(1, pinch.d)); pinch = { d, m }; return; }
  if (!act) { if (tool === 'brush' && step === 1) draw(); if (step === 3) stage.style.cursor = Math.abs(p[0] - splitX * stage.clientWidth) < 24 ? 'ew-resize' : 'grab'; return; }
  if (act.kind === 'pan') { vt.x += p[0] - act.at[0]; vt.y += p[1] - act.at[1]; act.at = p; }
  else if (act.kind === 'split') splitAt(p[0] / stage.clientWidth);
  else if (act.kind === 'brush') { dab(act.at, p); act.at = p; }
  else act.pts.push(p);
  draw();
});
const up = e => {
  ptrs.delete(e.pointerId); if (pinch) { if (!ptrs.size) pinch = null; return; }
  const a = act; act = null; if (!a || e.type === 'pointercancel') { if (a?.kind === 'brush') changed(); return draw(); }
  if (a.kind === 'brush') { if (a.fresh) op = 'add'; changed(); } else if (a.kind === 'tap') pickDone(a.pts); else if (a.kind === 'lasso') lassoDone(a.pts);
  if (P) draw();
};
stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up); stage.addEventListener('pointerleave', () => { hover = null; if (P) draw(); });
stage.addEventListener('wheel', e => { if (!P || step === 2) return; e.preventDefault(); zoomAt(...pos(e), Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016))); }, { passive: false });
stage.addEventListener('contextmenu', e => e.preventDefault());
$('zoom').onclick = e => { const z = e.target.dataset.z, r = stage.getBoundingClientRect(); if (z === 'fit') fit(); else if (z === 'one') fit((step === 3 ? outScale() : 1) / dpr()); else if (z) zoomAt(r.width / 2, r.height / 2, z === 'in' ? 1.4 : 1 / 1.4); };

// ===== Nút bấm =====
const setTool = t => { tool = t; stage.style.cursor = { pan: 'grab', brush: 'none' }[t] || 'crosshair'; renderPanel(); draw(); };
$('pick').onclick = () => $('fileImg').click();
$('sample').onclick = async () => { const f = await (await fetch('/img/tach-lop/mau.jpg')).blob(); openImage(new File([f], 'ly-ca-phe.jpg', { type: 'image/jpeg' })); };
$('fileImg').onchange = e => { take(e.target.files); e.target.value = ''; };
$('home').onclick = () => { if (!P || busyCount) return; persist(); $('start').hidden = false; $('work').hidden = true; $('steps').hidden = true; $('resume').hidden = !P.layers.length; $('resume').textContent = 'Quay lại ảnh đang làm'; const n = step; step = 1; $('resume').onclick = () => { $('start').hidden = true; $('work').hidden = false; $('steps').hidden = false; setStep(n); }; };
all('#steps button').forEach(b => b.onclick = () => { if (!busyCount && +b.dataset.step !== step) setStep(+b.dataset.step); });
all('#tools button').forEach(b => b.onclick = () => setTool(b.dataset.tool)); all('#ops button').forEach(b => b.onclick = () => { op = b.dataset.op; renderPanel(); });
$('auto').onclick = () => autoSplit(); $('undo').onclick = () => travel(hist, fut); $('redo').onclick = () => travel(fut, hist); $('tint').onchange = () => draw(); $('brush').oninput = outputs;
$('delBtn').onclick = () => { if (busyCount || !layer(P.sel)) return; mark(); P.layers = P.layers.filter(l => l.id !== P.sel); changed(); };
$('mergeBtn').onclick = () => { const m = $('mergePick'), a = layer(P.sel); if (!a) return; m.hidden = !m.hidden; m.replaceChildren(...P.layers.filter(l => l !== a).map(l => btn(`${a.name} + ${l.name}`, () => { if (busyCount) return; mark(); a.mask = a.mask.map((v, i) => Math.min(255, v + l.mask[i])); P.layers = P.layers.filter(x => x !== l); m.hidden = true; changed(); }))); };
$('to2').onclick = () => { if (!busyCount) setStep(2); }; $('to3').onclick = () => { if (!busyCount) setStep(3); };
all('#net button').forEach(b => b.onclick = () => { opts.net = b.dataset.net; store.set('opts', opts); renderPanel(); }); all('#up button').forEach(b => b.onclick = () => { opts.up = +b.dataset.up; store.set('opts', opts); renderPanel(); });
$('stopNet').onclick = () => { stopNet = true; aborter?.abort(); };
// Khóa API: mặc định chỉ giữ tới khi đóng thẻ, tích ô nhớ mới lưu lại trên máy
function keyPut(who, k) { try { sessionStorage.setItem('tachlop.key.' + who, k); $('keepKey').checked ? localStorage.setItem('tachlop.key.' + who, k) : localStorage.removeItem('tachlop.key.' + who); } catch {} }
function keyGet(who) { try { const l = localStorage.getItem('tachlop.key.' + who); $('keepKey').checked = !!l; return l || sessionStorage.getItem('tachlop.key.' + who) || ''; } catch { return ''; } }
const setPrompt = () => { $('prompt').value = opts.cau === 'rieng' ? store.get('prompt', '') : TachLopCloud.PROMPTS[opts.cau].text; };
for (const [k, v] of Object.entries(TachLopCloud.PROMPTS)) $('cau').add(new Option(v.name, k)); if (!TachLopCloud.PROMPTS[opts.cau]) opts.cau = 'net'; $('cau').value = opts.cau; setPrompt();
$('cau').onchange = () => { opts.cau = $('cau').value; store.set('opts', opts); setPrompt(); renderPanel(); if (opts.cau === 'rieng') $('prompt').focus(); };
$('prompt').onchange = () => { if (opts.cau === 'rieng') store.set('prompt', $('prompt').value); };
$('ownText').onchange = () => renderPanel();
all('#who button').forEach(b => b.onclick = () => { opts.who = b.dataset.who; store.set('opts', opts); $('apiKey').value = opts.who === 'may' ? '' : keyGet(opts.who); renderPanel(); }); if (opts.who !== 'may') $('apiKey').value = keyGet(opts.who);
$('keepKey').onchange = () => { if (!$('keepKey').checked) try { localStorage.removeItem('tachlop.key.' + opts.who); } catch {} };
$('autoSave').onchange = () => { opts.tu = $('autoSave').checked; store.set('opts', opts); renderPanel(); };
$('pickDir').onclick = async () => { try { dir = await showDirectoryPicker({ id: 'tach-lop', mode: 'readwrite' }); tx('readwrite', s => s.put(dir, 'dir')).catch(() => {}); renderPanel(); } catch (e) { if (e.name !== 'AbortError') toast('Không mở được thư mục này, hãy chọn thư mục khác.'); } };
all('#bg button').forEach(b => b.onclick = () => { opts.bg = b.dataset.bg; store.set('opts', opts); renderPanel(); }); $('margin').oninput = outputs;
$('zipBtn').onclick = () => exportZip(); $('back').onclick = () => { oneFor = null; $('fileBack').multiple = true; $('fileBack').click(); };
$('fileBack').onchange = async e => { const f = [...e.target.files], l = oneFor; e.target.value = ''; oneFor = null; if (!f.length) return; if (l && !/\.zip$/i.test(f[0].name)) await guard(async () => { await accept(l, docPsd.isPsd(f[0]) ? await docPsd.toFile(f[0], { clear: true, side: 10000 }) : f[0]); renderPanel(); draw(); persist(); })(); else takeBack(f); };
$('match').onchange = () => { stamp++; draw(); }; $('soft').oninput = () => { outputs(); stamp++; draw(); };
all('#size button').forEach(b => b.onclick = () => { opts.size = +b.dataset.s; store.set('opts', opts); renderPanel(); });
$('savePng').onclick = () => finish(false); $('saveJpg').onclick = () => finish(true);
addEventListener('keydown', e => {
  if (e.target.matches('input[type=text]')) { if (e.key === 'Enter') e.target.blur(); return; } if (!P || $('work').hidden) return;
  if (e.code === 'Space' && !e.target.closest('button')) { space = true; e.preventDefault(); }
  if ((e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key) && step === 1) { e.preventDefault(); e.shiftKey || /y/i.test(e.key) ? travel(fut, hist) : travel(hist, fut); }
  else if (step === 1 && !e.ctrlKey && !e.metaKey) { const t = ['tap', 'lasso', 'brush', 'pan'][+e.key - 1]; if (t) setTool(t); if (e.key === '[' || e.key === ']') { $('brush').value = +$('brush').value + (e.key === ']' ? 6 : -6); outputs(); draw(); } if (e.key === 'Delete') $('delBtn').click(); }
  if (step === 3 && /^Arrow(Left|Right)$/.test(e.key) && !e.target.matches('input')) { splitAt(splitX + (e.key === 'ArrowRight' ? .03 : -.03)); draw(); }
});
addEventListener('keyup', e => { if (e.code === 'Space') space = false; });
let over = 0; addEventListener('dragenter', e => { e.preventDefault(); over++; $('over').hidden = false; }); addEventListener('dragleave', () => { if (--over <= 0) { over = 0; $('over').hidden = true; } });
addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); over = 0; $('over').hidden = true; take(e.dataTransfer.files); });
addEventListener('paste', e => { const f = [...e.clipboardData.files]; if (f.length) take(f); });
new ResizeObserver(() => { if (P && !$('work').hidden) step === 2 ? buildStack() : fit(); }).observe(stage);

// Chồng lớp minh hoạ ở màn hình mở đầu
$('heroStack').style.cssText = '--mid:3;--gap:62px;aspect-ratio:3/2';
$('heroStack').replaceChildren(...[0, 1, 2, 3, 4, 5, 6].map(i => { const d = new Image(); d.src = `/img/tach-lop/hero-${i}.webp`; d.alt = ''; d.className = 'sheet'; d.style.setProperty('--i', i); return d; }));
stage.style.cursor = 'crosshair';
}
