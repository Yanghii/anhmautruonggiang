// ===== GIAO DIỆN CẮT BẾ VÀ VIỀN =====
{
const $ = id => document.getElementById(id), el = (t, o = {}, ...c) => { const e = Object.assign(document.createElement(t), o); e.append(...c); return e; };
const btn = (text, on, o = {}) => { const b = el('button', { type: 'button', textContent: text, onclick: on }); for (const [k, v] of Object.entries(o)) k in b ? b[k] = v : b.setAttribute(k, v); return b; };
const mem = { get(k, d) { try { return { ...d, ...JSON.parse(localStorage.getItem('tg-cat-be.' + k)) }; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('tg-cat-be.' + k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } } };
const S0 = { size: 60, shape: 'dang', style: 'mau', b: 3, b2: 1.5, c1: '#ffffff', c2: '#e5486d', gap: 0, inset: .3, smooth: 1.5, join: true, fill: true, bleed: 1.5, round: 5, bg: 'mau', hole: false, holeD: 4, holeX: 50, base: false, baseW: 60, baseH: 10, shadow: 2 };
let S = mem.get('kieu', S0), T = mem.get('to', { sheet: 'a4', w: 210, h: 297, gap: 3, mar: 5, mark: 'khong', rot: true, guide: false, dpi: 300 });
let items = [], cur = 0, step = 1, tool = 'tap', brush = 26, seq = 0, vt = { x: 0, y: 0, k: 1 }, sheets = null, page = 0, nestT, busyN = 0, playLine = false, tol = 32;
const D = () => items[cur];

let tt; const toast = m => { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 4600); };
const busy = (s, v) => { $('busy').hidden = !s; if (!s) return; $('busy').firstChild.textContent = s; const p = $('busy').querySelector('progress'); v == null ? p.removeAttribute('value') : p.value = v; };
const guard = fn => async (...a) => { if (busyN) return toast('Đang xử lý, chờ chút nhé.'); busyN++; try { return await fn(...a); } catch (e) { console.error(e); toast(e?.message || 'Có lỗi, thử lại nhé.'); } finally { busyN--; busy(); } };

// ---- AI tách chủ thể: dùng chung bộ AI của trang Tách lớp ----
let W, wid = 0, encoded = null; const waits = new Map(), LABEL = { tap: 'Tải AI tách vật thể', multi: 'Tải AI nhận diện người' };
const worker = async () => W ||= await new Promise((ok, no) => { const w = new Worker('/lib/tach-lop/ai.js?v=20261227c'); w.onerror = e => no(new Error(e.message || 'Trình duyệt chặn luồng AI')); w.onmessage = ({ data: d }) => { if (d.type === 'up') ok(w); else if (d.type === 'load') busy(`${LABEL[d.name]}: ${(d.got / 1e6).toFixed(0)}/${(d.all / 1e6).toFixed(0)} MB`, d.got / d.all); else if (d.type === 'stage') busy(d.text); else if (waits.has(d.id)) { const [y, n] = waits.get(d.id); waits.delete(d.id); d.err ? n(new Error(d.err)) : y(d.r); } }; });
const ask = (job, d = {}) => new Promise((y, n) => { const id = ++wid; waits.set(id, [y, n]); W.postMessage({ id, job, ...d }); });
const pixels = (it, n) => { const c = cv(n, n), x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, n, n); x.drawImage(it.src, 0, 0, n, n); return x.getImageData(0, 0, n, n).data; };
async function segment(it, strokes) { busy('Đang khởi động AI…'); await worker(); if (encoded !== it) { await ask('encode', { rgba: pixels(it, 768) }); encoded = it; } busy('Đang tách chủ thể…'); return ask('decode', { strokes }); }
// Phóng mặt nạ 768 về cỡ làm việc và bám theo cạnh thật của ảnh (guided filter)
function refine(it, u, n) {
  const w = it.mw, h = it.mh, L = w * h, r = 4, p = new Float32Array(L), I = it.luma ||= (() => { const d = it.px, g = new Float32Array(L); for (let i = 0; i < L; i++) g[i] = (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255; return g; })();
  for (let y = 0; y < h; y++) { const fy = clamp((y + .5) * n / h - .5, 0, n - 1), a = fy | 0, b = Math.min(n - 1, a + 1), t = fy - a; for (let x = 0; x < w; x++) { const fx = clamp((x + .5) * n / w - .5, 0, n - 1), c = fx | 0, d = Math.min(n - 1, c + 1), s = fx - c; p[y * w + x] = ((u[a * n + c] * (1 - s) + u[a * n + d] * s) * (1 - t) + (u[b * n + c] * (1 - s) + u[b * n + d] * s) * t) / 255; } }
  const m = (a, b) => { const o = new Float32Array(L); for (let i = 0; i < L; i++) o[i] = a[i] * b[i]; return blur(o, w, h, r); }, mI = blur(I, w, h, r), mp = blur(p, w, h, r), Ip = m(I, p), II = m(I, I), a = new Float32Array(L), b = new Float32Array(L);
  for (let i = 0; i < L; i++) { a[i] = (Ip[i] - mI[i] * mp[i]) / (II[i] - mI[i] ** 2 + 4e-4); b[i] = mp[i] - a[i] * mI[i]; }
  const A = blur(a, w, h, r), B = blur(b, w, h, r), o = new Uint8Array(L); for (let i = 0; i < L; i++) { const q = clamp((A[i] * I[i] + B[i] - .2) / .6, 0, 1); o[i] = q * q * (3 - 2 * q) * 255 + .5; } return o;
}
async function autoCut(it) {
  await worker(); busy('Đang tìm chủ thể…'); const seg = await ask('portrait', { rgba: pixels(it, 256) }), fr = seg.map(m => m.reduce((s, v) => s + (v > 127), 0) / m.length), strokes = [];
  if (fr[3] > .003 && fr[1] + fr[2] + fr[4] > fr[3] * .15) { // có người: hỏi một điểm sâu trong mỗi vùng tóc, da, mặt, áo
    for (const c of [3, 1, 2, 4, 5]) if (fr[c] > .004) { const on = new Uint8Array(65536); for (let i = 0; i < 65536; i++) on[i] = seg[c][i] > 160 ? 0 : 1; const d = edt(on, 256, 256); let b = 0; for (let i = 0; i < d.length; i++) if (d[i] > d[b] && d[i] < 1e5) b = i; strokes.push({ pts: [[(b % 256 + .5) / 256, ((b / 256 | 0) + .5) / 256]] }); }
    const body = refine(it, await segment(it, strokes), 768), bg = refine(it, seg[0], 256); for (let i = 0; i < body.length; i++) body[i] = Math.max(body[i], bg[i] < 40 ? 255 - bg[i] : 0); it.mask = body;
  } else {
    // Không có người: hỏi nhiều điểm, lấy vật chính ở giữa rồi gộp các vật dính liền nó (ly, đĩa, muỗng), bỏ mảng chạm mép ảnh vì đó là nền
    const G = 192, look = async (x, y) => { const u = await segment(it, [{ pts: [[x, y]] }]), g = new Uint8Array(G * G); let n = 0, e = 0; for (let i = 0; i < g.length; i++) { const a = i % G, b = i / G | 0; if (u[(b * 4 + 2) * 768 + a * 4 + 2] > 127) { g[i] = 1; n++; if (a < 2 || b < 2 || a > G - 3 || b > G - 3) e++; } } return { u, g, f: n / g.length, edge: e / (G * 8), }; };
    let main = null; const seen = new Uint8Array(G * G), known = (x, y) => seen[(y * G | 0) * G + (x * G | 0)], add = o => { for (let i = 0; i < seen.length; i++) if (o.g[i]) seen[i] = 1; };
    for (const [x, y] of [[.5, .5], [.5, .36], [.5, .66], [.34, .5], [.66, .5]]) { const o = await look(x, y); if (o.f < .006 || o.f > .9 || o.edge > .45) continue; if (!main || o.f > main.f) main = o; if (o.f > .06) break; }
    if (!main) throw new Error('Chưa rõ đâu là chủ thể. Chạm vào vật bạn muốn lấy.'); const all = Float32Array.from(main.u), whole = new Uint8Array(main.g); add(main);
    for (const [x, y] of [[.5, .5], [.36, .64], [.64, .64], [.36, .36], [.64, .36], [.5, .78], [.22, .5], [.78, .5], [.5, .22], [.25, .72], [.75, .72]]) {
      if (known(x, y)) continue; const o = await look(x, y); add(o); if (o.f < .004 || o.f > .6 || o.edge > .06) continue; const d = edt(whole, G, G); let touch = 0; for (let i = 0; i < d.length; i++) if (o.g[i] && d[i] > 0 && d[i] < 3) touch++; let over = 0; for (let i = 0; i < d.length; i++) if (o.g[i] && whole[i]) over++;
      if (touch < 14 && over < 30) continue; for (let i = 0; i < all.length; i++) if (o.u[i] > all[i]) all[i] = o.u[i]; for (let i = 0; i < whole.length; i++) if (o.g[i]) whole[i] = 1;
    }
    it.mask = refine(it, Uint8Array.from(all), 768);
  }
  // Lỗ nằm lọt trong lòng chủ thể thường là phần AI bỏ sót, lấp lại. Lỗ lớn (quai túi, vòng tay) thì giữ
  { const p = parts(it.mask.map(v => v > 100 ? 1 : 0), it.mw, it.mh, 0), rim = new Set(); for (let x = 0; x < it.mw; x++) rim.add(p.lab[x]).add(p.lab[(it.mh - 1) * it.mw + x]); for (let y = 0; y < it.mh; y++) rim.add(p.lab[y * it.mw]).add(p.lab[y * it.mw + it.mw - 1]); let on = 0; for (const v of it.mask) if (v > 127) on++; const hole = i => p.lab[i] && !rim.has(p.lab[i]) && p.size[p.lab[i]] < on * .3, out = new Uint8Array(it.mask.length); for (let i = 0; i < out.length; i++) if (p.lab[i] && !hole(i)) out[i] = 1; const d = edt(out, it.mw, it.mh); for (let i = 0; i < out.length; i++) if (!out[i] && (d[i] > 6 || hole(i))) it.mask[i] = 255; }
  it.how = 'ai';
}
// Nền trơn: loang từ bốn mép, dừng ở chỗ màu đổi
function floodCut(it, tolerance, seeds) {
  const { mw: w, mh: h, px } = it, N = w * h, st = new Int32Array(N), seen = new Uint8Array(N); let p = 0; const col = i => [px[i * 4], px[i * 4 + 1], px[i * 4 + 2]];
  const run = (from, c) => { const near = i => px[i * 4 + 3] < 20 || Math.hypot(px[i * 4] - c[0], px[i * 4 + 1] - c[1], px[i * 4 + 2] - c[2]) < tolerance; for (const i of from) if (!seen[i] && near(i)) { seen[i] = 1; st[p++] = i; } while (p) { const q = st[--p], x = q % w; for (const j of [x ? q - 1 : -1, x < w - 1 ? q + 1 : -1, q - w, q + w]) if (j >= 0 && j < N && !seen[j] && near(j)) { seen[j] = 1; st[p++] = j; } } };
  if (seeds) run(seeds, col(seeds[0])); else { const e = []; for (let x = 0; x < w; x++) e.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) e.push(y * w, y * w + w - 1); run(e, it.edge); }
  const f = new Float32Array(N); for (let i = 0; i < N; i++) f[i] = seen[i] ? 0 : 1; const b = blur(f, w, h, 1), o = new Uint8Array(N); for (let i = 0; i < N; i++) o[i] = clamp((b[i] - .35) / .5, 0, 1) * 255; return o;
}
const guessTol = it => clamp(it.noise * 3 + 22, 22, 60);

// ---- Nhận ảnh ----
let heic = null; const fromHeic = async f => { await (heic ||= new Promise((y, n) => { const s = el('script', { src: '/lib/heic2any.min.js', onload: y, onerror: () => { heic = null; n(new Error('Không tải được bộ đọc ảnh iPhone')); } }); document.head.append(s); })); const r = await window.heic2any({ blob: f, toType: 'image/png' }); return Array.isArray(r) ? r[0] : r; };
async function newItem(f, name) {
  let b; if (f instanceof HTMLCanvasElement) b = f; else try { b = await createImageBitmap(f); } catch (e) { b = await createImageBitmap(await fromHeic(f)); }
  const k = Math.min(1, 4200 / Math.max(b.width, b.height)), src = cv(b.width * k, b.height * k); let x = src.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, src.width, src.height); b.close?.();
  const m = Math.min(1, 1200 / Math.max(src.width, src.height)), mw = Math.round(src.width * m), mh = Math.round(src.height * m), c = cv(mw, mh); x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, mw, mh); const px = x.getImageData(0, 0, mw, mh).data;
  const it = { k: ++seq, name: (name || 'Hình ' + seq).replace(/\.[^.]+$/, ''), src, w: src.width, h: src.height, mw, mh, px, qty: 10, size: S.size, undo: [], ver: 0 };
  let clear = 0; for (let i = 3; i < px.length; i += 16) if (px[i] < 40) clear++; const n = px.length / 16;
  const e = []; for (let q = 0; q < mw; q += 2) e.push(q, (mh - 1) * mw + q); for (let q = 0; q < mh; q += 2) e.push(q * mw, q * mw + mw - 1); const med = [0, 1, 2].map(c => e.map(i => px[i * 4 + c]).sort((a, b) => a - b)[e.length >> 1]), dist = e.map(i => Math.hypot(...[0, 1, 2].map(c => px[i * 4 + c] - med[c]))).sort((a, b) => a - b); it.edge = med; it.noise = dist[dist.length * .8 | 0];
  if (clear / n > .01) { it.mask = new Uint8Array(mw * mh).map((_, i) => px[i * 4 + 3]); it.how = 'trong'; it.alpha = true; } else if (dist[dist.length * .93 | 0] < 22) { it.mask = floodCut(it, guessTol(it)); it.how = 'nen'; if (!cleanMask(it.mask, mw, mh)) { it.mask = null; it.how = ''; } }
  return it;
}
const take = guard(async list => {
  const fs = [...list].filter(f => f instanceof HTMLCanvasElement || /^image\//.test(f.type) || /\.(jpe?g|png|webp|hei[cf]|avif)$/i.test(f.name)); if (!fs.length) return toast('Chưa thấy ảnh nào. Hãy chọn file JPG, PNG hoặc HEIC.'); open(); const from = items.length;
  for (const [i, f] of fs.entries()) { busy(`Đang mở ảnh ${i + 1}/${fs.length}`, i / fs.length); try { const it = await newItem(f, f.name || f.dataset?.name); items.push(it); if (it.mask) commit(it); } catch (e) { toast(`${f.name || 'Ảnh'} không đọc được.`); } }
  if (!items.length) return home(); cur = Math.min(from, items.length - 1); fit(); render();
  for (const it of items.slice(from)) if (!it.mask) { cur = items.indexOf(it); fit(); render(); try { await autoCut(it); commit(it); } catch (e) { console.warn(e); toast(e.message); } }
  const bad = items.findIndex(i => !i.clean); if (bad >= 0) { cur = bad; go(1); } else if (step === 1 && fs.length) { cur = from; go(2, true); } else { sheets = null; go(step); }
});
// Chốt mặt nạ: dọn đốm, dựng lại ảnh đã tách nền
function commit(it) {
  it.clean = cleanMask(it.mask, it.mw, it.mh); it.ver++; it.geo = null; sheets = null; if (!it.clean) return;
  const m = cv(it.mw, it.mh), x = m.getContext('2d'), d = x.createImageData(it.mw, it.mh); for (let i = 0; i < it.clean.m.length; i++) d.data[i * 4 + 3] = it.how === 'trong' ? it.clean.m[i] : clamp((it.clean.m[i] - 90) * 1.65, 0, 255); x.putImageData(d, 0, 0);
  const c = cv(it.w, it.h), y = c.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(it.src, 0, 0); if (!(it.how === 'trong' && it.alpha)) { y.globalCompositeOperation = 'destination-in'; y.drawImage(m, 0, 0, it.w, it.h); } it.cut = c;
  const b = it.clean, t = it.thumb = cv(120, 120), z = t.getContext('2d'), k = 112 / Math.max(b.bw, b.bh), r = it.w / it.mw; z.imageSmoothingQuality = 'high'; z.drawImage(c, b.x0 * r, b.y0 * r, b.bw * r, b.bh * r, 60 - b.bw * k / 2, 60 - b.bh * k / 2, b.bw * k, b.bh * k);
}
const remember = it => { it.undo.push({ mask: it.mask, how: it.how }); if (it.undo.length > 20) it.undo.shift(); };
const undo = () => { const it = D(), u = it?.undo.pop(); if (!u) return toast('Không còn gì để hoàn tác.'); Object.assign(it, u); if (it.mask) commit(it); else { it.clean = it.cut = null; } render(); };

// ---- Đường cắt ----
const offOf = S => S.style === 'khong' && S.shape === 'dang' ? -S.inset : (S.style === 'khong' ? 0 : S.b) + (S.style === 'kep' ? S.b2 : 0) + (S.style === 'xe' ? 1.2 : 0) + S.gap;
function optOf(it) {
  const off = offOf(S), L = []; if (S.style === 'mau' || S.style === 'chi') { if (S.gap > 0) L.push({ off: S.b, sub: 1 }); } if (S.style === 'kep') { L.push({ off: S.b, sub: 1 }); if (S.gap > 0) L.push({ off: S.b + S.b2, sub: 1 }); } if (S.style === 'neon') L.push({ off: S.b * .5, sub: 1 }); if (S.style === 'xe') L.push({ off: S.b, sub: 1, rough: (x, y) => (noise(x * .55, y * .55) * 1.7 + noise(x * 1.9, y * 1.9) * .8) * Math.min(1, S.b / 3) });
  return { ...S, size: it.size, off, layers: L, stitch: S.style === 'chi' ? S.gap + S.b * .5 : 0 };
}
function geoOf(it, fast) {
  if (!it.clean) return null; const key = JSON.stringify([it.k, it.ver, it.size, S, fast ? 1 : 0]); if (it.geo?.key === key) return it.geo; const g = buildShape(it.clean, optOf(it), fast ? 330 : 640); g.key = key;
  const a = boxOf([...g.cut]); g.boxN = a; return it.geo = g;
}

// ---- Khung nhìn ----
const stage = $('stage'), rect = () => stage.getBoundingClientRect();
function world() { if (step === 1) return { x: 0, y: 0, w: D()?.mw || 1, h: D()?.mh || 1 }; if (step === 2) { const g = D() && geoOf(D()); return g ? { x: g.boxB.x, y: g.boxB.y, w: g.boxB.w, h: g.boxB.h } : { x: 0, y: 0, w: 1, h: 1 }; } const s = sheets?.list[page]; return s ? { x: 0, y: 0, w: s.w, h: s.h } : { x: 0, y: 0, w: 1, h: 1 }; }
function fit() { const r = rect(), w = world(), k = Math.min((r.width - 70) / w.w, (r.height - 90) / w.h); vt = { k: Math.max(.01, k), x: r.width / 2 - (w.x + w.w / 2) * k, y: r.height / 2 - (w.y + w.h / 2) * k }; }
let raf = 0, hover = null, fast = false; const draw = () => { raf ||= requestAnimationFrame(() => { raf = 0; paint(); }); };
function paint() {
  if ($('work').hidden) return; const r = rect(), dpr = Math.min(2, devicePixelRatio || 1), c = $('view'); if (c.width !== Math.round(r.width * dpr) || c.height !== Math.round(r.height * dpr)) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); } const x = c.getContext('2d'), it = D(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(vt.k * dpr, 0, 0, vt.k * dpr, vt.x * dpr, vt.y * dpr); x.imageSmoothingQuality = 'high'; const svg = $('line'); let lines = null;
  if (step === 1 && it) {
    x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 24 * dpr; x.fillStyle = '#8b8b90'; x.fillRect(0, 0, it.mw, it.mh); x.shadowColor = 'transparent'; x.globalAlpha = it.mask ? .28 : 1; x.drawImage(it.src, 0, 0, it.mw, it.mh); x.globalAlpha = 1;
    if (it.mask) { if (it.tint !== it.mask) { const t = it.tintC = cv(it.mw, it.mh), y = t.getContext('2d'), d = y.createImageData(it.mw, it.mh); for (let i = 0; i < it.mask.length; i++) d.data[i * 4 + 3] = it.mask[i]; y.putImageData(d, 0, 0); y.globalCompositeOperation = 'source-in'; y.drawImage(it.src, 0, 0, it.mw, it.mh); it.tint = it.mask; } x.drawImage(it.tintC, 0, 0); }
    if (hover && (tool === 'add' || tool === 'sub')) { x.beginPath(); x.arc(hover[0], hover[1], brush / vt.k / 1, 0, 7); x.lineWidth = 2 / vt.k; x.strokeStyle = tool === 'add' ? '#46e08a' : '#ff5470'; x.stroke(); }
  }
  if (step === 2 && it?.clean) {
    const g = geoOf(it, fast), K = clamp(vt.k * dpr, 1, 5200 / Math.max(g.boxB.w, g.boxB.h)), key = g.key + K.toFixed(1); if (it.pic?.key !== key) it.pic = { ...paintShape(it, S, g, Math.min(K, fast ? 5 : 40), {}), key }; const p = it.pic;
    x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 20 * dpr; x.shadowOffsetY = 9 * dpr; x.fillStyle = '#fff'; x.fill(path2d(g.cut)); x.restore(); x.save(); x.clip(path2d(g.cut)); x.drawImage(p.c, p.box.x, p.box.y, p.box.w, p.box.h); x.restore(); if (g.holes.length) { x.fillStyle = '#17393a'; x.fill(path2d(g.holes)); } lines = [...g.cut, ...g.holes];
  }
  if (step === 3 && sheets?.list[page]) { const s = sheets.list[page]; if (!s.pic) { const K = Math.min(8, 2600 / Math.max(s.w, s.h)); s.pic = paintSheet(s, sheets.geo, sheets.pics, K, { guide: T.guide }); } x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 26 * dpr; x.fillStyle = '#fff'; x.fillRect(0, 0, s.w, s.h); x.restore(); x.drawImage(s.pic, 0, 0, s.w, s.h); lines = s.lines ||= cutsOf(s, sheets.geo); }
  if (!lines) { svg.replaceChildren(); svg.key = ''; return; } const key = (step === 2 ? it.geo.key : 'to' + page + sheets.id); let g = svg.firstChild; if (svg.key !== key) { svg.key = key; svg.innerHTML = `<g>${svgD(lines).map(d => `<path ${playLine ? `class="once" pathLength="1" style="stroke-width:${2.5 / vt.k}"` : 'vector-effect="non-scaling-stroke"'} d="${d}"/>`).join('')}</g>`; g = svg.firstChild; if (playLine) { playLine = false; setTimeout(() => svg.querySelectorAll('.once').forEach(p => { p.classList.remove('once'); p.removeAttribute('pathLength'); p.removeAttribute('style'); p.setAttribute('vector-effect', 'non-scaling-stroke'); }), 1350); } } g.setAttribute('transform', `translate(${vt.x} ${vt.y}) scale(${vt.k})`);
}
new ResizeObserver(() => { fit(); draw(); }).observe(stage);
const at = e => { const r = rect(); return [(e.clientX - r.left - vt.x) / vt.k, (e.clientY - r.top - vt.y) / vt.k]; };
const zoomAt = (px, py, f) => { const k = clamp(vt.k * f, .02, 400); vt.x = px - (px - vt.x) * k / vt.k; vt.y = py - (py - vt.y) * k / vt.k; vt.k = k; draw(); };
stage.addEventListener('wheel', e => { e.preventDefault(); const r = rect(); zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * .0014)); }, { passive: false });
$('zoom').onclick = e => { const z = e.target.dataset.z, r = rect(); if (z === 'fit') { fit(); draw(); } else if (z) zoomAt(r.width / 2, r.height / 2, z === 'in' ? 1.3 : 1 / 1.3); };
const fingers = new Map(); let drag = null, pinch = null;
function dab(it, a, b, on) { const R = brush / vt.k, w = it.mw, h = it.mh, n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(1, R / 3))); for (let s = 0; s <= n; s++) { const cx = a[0] + (b[0] - a[0]) * s / n, cy = a[1] + (b[1] - a[1]) * s / n; for (let y = Math.max(0, Math.floor(cy - R)); y <= Math.min(h - 1, cy + R); y++) for (let x = Math.max(0, Math.floor(cx - R)); x <= Math.min(w - 1, cx + R); x++) { const v = clamp((R - Math.hypot(x - cx, y - cy)) / 1.5, 0, 1) * 255, i = y * w + x; it.mask[i] = on ? Math.max(it.mask[i], v) : Math.min(it.mask[i], 255 - v); } } it.tint = null; }
stage.addEventListener('pointerdown', e => {
  if (e.target.closest('#zoom,#pager,#busy') || e.button > 1) return; stage.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size === 2) { drag = null; const [a, b] = [...fingers.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); return; }
  const p = at(e), it = D(); if (step !== 1 || tool === 'pan' || e.button === 1 || !it) { drag = { pan: [e.clientX, e.clientY] }; return; }
  if (tool === 'add' || tool === 'sub') { if (busyN) return; remember(it); it.mask = it.mask ? new Uint8Array(it.mask) : new Uint8Array(it.mw * it.mh); if (it.how === 'trong') it.alpha = false; dab(it, p, p, tool === 'add'); drag = { brush: p }; draw(); return; }
  if (p[0] < 0 || p[1] < 0 || p[0] >= it.mw || p[1] >= it.mh) return; drag = { tap: p, from: [e.clientX, e.clientY] };
});
stage.addEventListener('pointermove', e => {
  hover = at(e); if (fingers.has(e.pointerId)) fingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (fingers.size === 2 && pinch) { const [a, b] = [...fingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = rect(); zoomAt((a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top, d / pinch); pinch = d; return; }
  if (drag?.pan) { vt.x += e.clientX - drag.pan[0]; vt.y += e.clientY - drag.pan[1]; drag.pan = [e.clientX, e.clientY]; draw(); } else if (drag?.brush) { dab(D(), drag.brush, hover, tool === 'add'); drag.brush = hover; draw(); } else if (step === 1 && (tool === 'add' || tool === 'sub')) draw();
});
const lift = e => { fingers.delete(e.pointerId); if (fingers.size < 2) pinch = null; const d = drag; drag = null; if (!d || e.type === 'pointercancel') return; const it = D(); if (d.brush) { it.how ||= 'tay'; commit(it); render(); } if (d.tap && Math.hypot(e.clientX - d.from[0], e.clientY - d.from[1]) < 8) tapAt(it, d.tap); };
stage.addEventListener('pointerup', lift); stage.addEventListener('pointercancel', lift); stage.addEventListener('pointerleave', () => { hover = null; draw(); });
const tapAt = guard(async (it, p) => {
  let sel; if (tool === 'nen') sel = floodCut(it, tol, [(p[1] | 0) * it.mw + (p[0] | 0)]).map(v => 255 - v); else sel = refine(it, await segment(it, [{ pts: [[p[0] / it.mw, p[1] / it.mh]] }]), 768);
  remember(it); if (it.how === 'trong') it.alpha = false; const m = it.mask || new Uint8Array(it.mw * it.mh).fill(tool === 'tap' ? 0 : 255); it.mask = m.map((v, i) => tool === 'tap' ? Math.max(v, sel[i]) : Math.min(v, 255 - sel[i])); it.how = it.how === 'trong' ? 'tay' : it.how || 'ai'; commit(it); render();
});

// ---- Bảng điều khiển ----
const seg = (l, v, on) => el('div', { className: 'seg' }, ...l.map(([k, n]) => btn(n, () => on(k), { 'aria-pressed': String(k === v) })));
const num1 = v => String(Math.round(v * 10) / 10).replace('.', ',');
function slide(name, min, max, st, v, on, unit = ' mm') { const o = el('output', { textContent: num1(v) + unit }), r = el('input', { type: 'range', min, max, step: st, value: v }); r.oninput = () => { o.textContent = num1(+r.value) + unit; fast = true; on(+r.value); draw(); }; r.onchange = () => { fast = false; on(+r.value); saved(); step === 3 ? draw() : render(); }; return el('label', { className: 'slide' }, name, r, o); }
const check = (name, v, on) => { const i = el('input', { type: 'checkbox', checked: v }); i.onchange = () => on(i.checked); return el('label', { className: 'check' }, i, el('span', { textContent: name })); };
const field = (name, i) => el('label', { className: 'field' }, name, i);
const number = (v, min, max, st, on) => { const i = el('input', { type: 'number', min, max, step: st, value: v }); i.onchange = () => { const n = +i.value; if (!(n >= min && n <= max)) { toast(`Nhập từ ${num1(min)} đến ${num1(max)}.`); i.value = v; return; } v = n; on(n); }; return i; };
const select = (l, v, on) => { const s = el('select', {}, ...l.map(([k, n]) => el('option', { value: k, textContent: n }))); s.value = v; s.onchange = () => on(s.value); return s; };
const COLORS = ['#ffffff', '#111111', '#e5486d', '#f2b632', '#2f8f83', '#2f6fd6', '#f7a8c4'];
const colors = (name, v, on) => el('fieldset', {}, el('legend', { textContent: name }), el('div', { className: 'mau' }, ...COLORS.map(c => btn('', () => on(c), { 'aria-pressed': String(c === v), ariaLabel: 'Màu ' + c, style: `background:${c}` })), (() => { const i = el('input', { type: 'color', value: v, ariaLabel: 'Màu khác' }); i.onchange = () => on(i.value); return i; })()));
const saved = () => { mem.set('kieu', S); sheets = null; }, set = o => { Object.assign(S, o); saved(); render(); };

function drawItems() { $('items').replaceChildren(...items.map((it, i) => { const b = el('button', { type: 'button', title: it.name, onclick: () => { cur = i; if (step !== 3) { fit(); playLine = step === 2; } render(); } }); if (it.thumb) { const c = cv(120, 120); c.getContext('2d').drawImage(it.thumb, 0, 0); b.append(c); } else { const c = cv(120, 120), k = 120 / Math.max(it.w, it.h); c.getContext('2d').drawImage(it.src, 60 - it.w * k / 2, 60 - it.h * k / 2, it.w * k, it.h * k); b.append(c); } if (step === 3) b.append(el('b', { textContent: it.qty })); b.toggleAttribute('aria-current', i === cur); return b; }), btn('+', () => $('files').click(), { className: 'plus', ariaLabel: 'Thêm ảnh' })); }
function render() { document.querySelectorAll('[data-step]').forEach(b => b.toggleAttribute('aria-current', +b.dataset.step === step)); stage.dataset.tool = step === 1 ? tool : ''; $('pager').hidden = !(step === 3 && sheets?.list.length > 1); label(); drawItems(); const p = $('panel'), y = p.parentElement.scrollTop, open = [...p.querySelectorAll('details[open]')].map(d => d.id); p.replaceChildren(...[null, p1, p2, p3][step]()); open.forEach(i => { const d = $(i); if (d) d.open = true; }); p.parentElement.scrollTop = y; draw(); }
const TOOLS = [['tap', 'Lấy thêm'], ['bo', 'Bỏ bớt'], ['add', 'Cọ thêm'], ['sub', 'Cọ xoá'], ['pan', 'Kéo']], HINT = { tap: 'Chạm vào vật muốn lấy, AI tự khoanh. Phần được lấy hiện rõ màu.', bo: 'Chạm vào phần dư để bỏ ra.', nen: 'Chạm vào vùng nền còn sót, vùng cùng màu liền nhau được xoá.', add: 'Tô thêm phần bị thiếu.', sub: 'Xoá phần dư ở mép.', pan: 'Kéo để di chuyển, lăn chuột để phóng.' };
function p1() {
  const it = D(); if (!it) return []; const flatBg = it.how === 'nen', o = [
    el('div', { className: 'row tight' }, btn('AI tách tự động', guard(async () => { remember(it); await autoCut(it); commit(it); render(); }), { className: 'go' }), btn('Xoá nền một màu', () => { remember(it); it.mask = floodCut(it, tol = guessTol(it)); it.how = 'nen'; commit(it); render(); if (!it.clean) toast('Nền không đều màu. Dùng AI tách tự động nhé.'); })),
    ...(flatBg ? [slide('Độ ăn màu nền', 6, 120, 1, tol, v => { tol = v; it.mask = floodCut(it, v); commit(it); }, '')] : []),
    seg(TOOLS, tool === 'nen' ? 'x' : tool, v => { tool = v; render(); }), ...(flatBg ? [btn('Chạm để xoá nền lọt trong lòng hình', () => { tool = 'nen'; render(); }, { 'aria-pressed': String(tool === 'nen') })] : []), el('p', { className: 'hint', textContent: HINT[tool] })];
  if (tool === 'add' || tool === 'sub') o.push(slide('Cỡ cọ', 3, 90, 1, brush, v => { brush = v; }, ''));
  o.push(el('div', { className: 'row tight' }, btn('Hoàn tác', undo, { disabled: !it.undo.length }), btn('Đảo ngược', () => { if (!it.mask) return; remember(it); it.alpha = false; if (it.how === 'trong') it.how = 'tay'; it.mask = it.mask.map(v => 255 - v); commit(it); render(); }), btn('Bỏ hình này', () => { items.splice(cur, 1); sheets = null; if (!items.length) return home(); cur = Math.min(cur, items.length - 1); fit(); render(); })), btn('Tiếp: viền và đường cắt', () => go(2, true), { className: 'go wide', disabled: !it.clean })); return o;
}
const STY = [['mau', 'Viền màu'], ['kep', 'Viền kép'], ['chi', 'Khâu chỉ'], ['xe', 'Giấy xé'], ['neon', 'Neon'], ['khong', 'Không viền']], SHP = [['dang', 'Theo dáng', '<path d="M12 30c-6-3-7-10-3-14 0-7 7-11 12-7 7-2 12 4 9 10 3 6-1 11-7 11-3 3-8 3-11 0z"/>'], ['tron', 'Tròn', '<circle cx="19" cy="19" r="14"/>'], ['vuong', 'Chữ nhật', '<rect x="5" y="7" width="28" height="24" rx="5"/>'], ['tim', 'Trái tim', '<path d="M19 33S4 24 4 14a8 8 0 0 1 15-4 8 8 0 0 1 15 4c0 10-15 19-15 19z"/>']];
const PRE = { mau: { c1: '#ffffff', b: 3 }, kep: { c1: '#ffffff', c2: '#e5486d', b: 2.5, b2: 1.5 }, chi: { c1: '#2f8f83', c2: '#ffffff', b: 4 }, xe: { c1: '#ffffff', c2: '#f2b632', b: 3 }, neon: { c1: '#ff3fa4', c2: '#15101f', b: 5 }, khong: {} };
function p2() {
  const it = D(); if (!it?.clean) return [el('p', { className: 'hint', textContent: 'Hình này chưa tách xong.' }), btn('Quay lại tách chủ thể', () => go(1), { className: 'go' })]; const g = geoOf(it), st = S.style;
  const o = [field('Cạnh dài thành phẩm, tính theo đường cắt (mm)', number(it.size, 10, 2000, 1, v => { it.size = v; S.size = v; saved(); fit(); render(); })),
    el('fieldset', {}, el('legend', { textContent: 'Kiểu viền' }), el('div', { className: 'kieu' }, ...STY.map(([k, n]) => { const s = { ...S, ...PRE[k], style: k, shape: 'dang', hole: false, base: false, gap: 0, shadow: 0 }; if (k === st) Object.assign(s, S, { shape: 'dang', hole: false, base: false }); const save = S; let c; try { S = s; const q = { ...optOf({ ...it, size: 46 }) }; const h = buildShape(it.clean, q, 150); h.boxN = h.box; c = paintShape(it, s, h, 3.4, { png: k !== 'neon' }).c; } finally { S = save; } const b = el('button', { type: 'button', onclick: () => { if (k !== st) set({ ...PRE[k], style: k }); } }, c, n); b.setAttribute('aria-pressed', String(k === st)); return b; })))];
  if (st !== 'khong') o.push(slide(st === 'kep' ? 'Viền trong' : 'Độ dày viền', .5, 15, .5, S.b, v => { S.b = v; })); if (st === 'kep') o.push(slide('Viền ngoài', .5, 10, .5, S.b2, v => { S.b2 = v; })); if (st === 'khong' && S.shape === 'dang') o.push(slide('Cắt lẹm vào', 0, 2, .1, S.inset, v => { S.inset = v; }));
  if (st !== 'khong' || S.shape !== 'dang') o.push(colors({ mau: 'Màu viền', kep: 'Màu viền trong', chi: 'Màu nền viền', xe: 'Màu giấy xé', neon: 'Màu đèn', khong: 'Màu nền' }[st], S.c1, c => set({ c1: c }))); if (['kep', 'chi', 'xe', 'neon'].includes(st)) o.push(colors({ kep: 'Màu viền ngoài', chi: 'Màu chỉ', xe: 'Màu nền ngoài', neon: 'Màu nền' }[st], S.c2, c => set({ c2: c })));
  o.push(el('fieldset', {}, el('legend', { textContent: 'Hình đường cắt' }), el('div', { className: 'kieu', style: 'grid-template-columns:repeat(4,1fr)' }, ...SHP.map(([k, n, d]) => { const b = el('button', { type: 'button', onclick: () => { playLine = true; S.shape = k; saved(); fit(); render(); } }); b.innerHTML = `<svg viewBox="0 0 38 38">${d}</svg>${n}`; b.setAttribute('aria-pressed', String(k === S.shape)); return b; }))));
  if (S.shape === 'dang') o.push(slide('Độ mượt', 0, 8, .5, S.smooth, v => { S.smooth = v; })); if (S.shape === 'vuong') o.push(slide('Bo góc', 0, 40, 1, S.round, v => { S.round = v; })); if (S.shape !== 'dang') o.push(seg([['mau', 'Nền màu viền'], ['anh', 'Giữ nền ảnh gốc']], S.bg, v => set({ bg: v })));
  const more = el('details', { id: 'them' }, el('summary', { textContent: 'Tuỳ chỉnh đường cắt' }), el('div', {}, slide('Lấn màu ra', 0, 5, .5, S.bleed, v => { S.bleed = v; }), el('p', { className: 'hint', textContent: 'Màu in lấn ra ngoài đường cắt để máy bế lệch nhẹ vẫn không hở trắng.' }), slide('Chừa giấy trắng', 0, 8, .5, S.gap, v => { S.gap = v; }), ...(S.shape === 'dang' ? [check('Nối các mảnh rời thành một miếng', S.join, v => set({ join: v })), check('Bịt lỗ thủng bên trong, chỉ cắt vòng ngoài', S.fill, v => set({ fill: v }))] : [])));
  const extra = el('details', { id: 'phu' }, el('summary', { textContent: 'Móc khoá, standee' }), el('div', {}, check('Thêm lỗ móc khoá', S.hole, v => { set({ hole: v }); fit(); draw(); }), ...(S.hole ? [slide('Đường kính lỗ', 2, 10, .5, S.holeD, v => { S.holeD = v; }), slide('Vị trí ngang', 0, 100, 1, S.holeX, v => { S.holeX = v; }, '%')] : []), check('Thêm chân đế để cắm standee', S.base, v => { set({ base: v }); fit(); draw(); }), ...(S.base ? [slide('Bề ngang chân', 10, 100, 1, S.baseW, v => { S.baseW = v; }, '%'), slide('Chiều cao chân', 3, 60, 1, S.baseH, v => { S.baseH = v; })] : [])));
  const len = lenOf([...g.cut, ...g.holes]) / 10, nodes = g.cut.reduce((a, c) => a + c.length, 0), dpi = Math.round(it.w / it.mw / g.s * 25.4); o.push(more, extra, el('p', { className: 'so', textContent: `Khổ ${num1(g.box.w)} x ${num1(g.box.h)} mm. Đường cắt dài ${num1(len)} cm, ${nodes} điểm uốn${g.pieces > 1 ? `, ${g.pieces} miếng rời` : ''}. Ảnh đạt ${dpi} dpi${dpi < 150 ? ', in ra dễ bị mờ, nên giảm khổ hoặc dùng ảnh lớn hơn' : ''}.` }));
  o.push(el('h2', { textContent: 'Chỉ cần ảnh có viền' }), slide('Bóng đổ', 0, 10, .5, S.shadow, v => { S.shadow = v; }), el('div', { className: 'row tight' }, btn('PNG nền trong', () => outPng(false)), btn('Giữ nguyên ảnh nền', () => outPng(true))), btn('Tiếp: xếp tờ và xuất file', () => go(3), { className: 'go wide' })); return o;
}
const SHEETS = [['a4', 'A4 (21 x 29,7 cm)', 210, 297], ['a3', 'A3 (29,7 x 42 cm)', 297, 420], ['4x6', '10 x 15 cm', 102, 152], ['cuon61', 'Giấy cuộn 61 cm', 610, 0], ['cuon127', 'Decal cuộn 1,27 m', 1270, 0], ['cuon152', 'Decal cuộn 1,52 m', 1520, 0], ['tu', 'Khổ tự nhập', 0, 0]];
const setT = o => { Object.assign(T, o); mem.set('to', T); sheets = null; render(); plan(); };
function p3() {
  const it = D(), o = [], s = sheets; o.push(el('div', { className: 'two' }, field('Số lượng', number(it.qty, 0, 5000, 1, v => { it.qty = v; sheets = null; render(); plan(); })), field('Cạnh dài (mm)', number(it.size, 10, 2000, 1, v => { it.size = v; sheets = null; render(); plan(); }))), btn('Lấp đầy một tờ bằng hình này', fillOne), field('Khổ giấy', select(SHEETS.map(([k, n]) => [k, n]), T.sheet, v => { const q = SHEETS.find(a => a[0] === v); setT({ sheet: v, ...(q[2] ? { w: q[2], h: q[3] } : { h: T.h || 1000 }) }); })));
  if (T.sheet === 'tu') o.push(el('div', { className: 'two' }, field('Rộng (mm)', number(T.w, 40, 1600, 1, v => setT({ w: v }))), field('Dài (mm)', number(T.h || 1000, 40, 3000, 1, v => setT({ h: v })))));
  const sl = (n, a, b, st, k) => { const w = slide(n, a, b, st, T[k], v => { T[k] = v; }), r = w.querySelector('input'); r.addEventListener('change', () => setT({ [k]: T[k] })); return w; }; o.push(sl('Khe giữa hình', 0, 20, .5, 'gap'), sl('Chừa mép giấy', 0, 30, 1, 'mar'), check('Cho xoay hình để xếp kín hơn', T.rot, v => setT({ rot: v })), field('Dấu định vị cho máy bế', select([['khong', 'Không cần (cắt tay, laser)'], ['fine', 'Mimaki: chừa chỗ để FineCut đặt dấu'], ['goc', 'In sẵn 4 dấu góc chữ L']], T.mark, v => setT({ mark: v }))), check('In viền xám mờ để cắt tay', T.guide, v => setT({ guide: v })));
  if (s?.list.length) { const n = s.list.reduce((a, q) => a + q.put.length, 0), m = s.list.reduce((a, q) => a + lenOf(q.lines ||= cutsOf(q, s.geo)), 0) / 1000, mm = s.list.reduce((a, q) => a + q.w * q.h, 0) / 1e6; o.push(el('p', { className: 'so', textContent: `${n} hình trên ${s.list.length} ${T.h ? 'tờ' : 'đoạn'}${T.h ? '' : `, dài ${num1(s.list.reduce((a, q) => a + q.h, 0) / 10)} cm`}. Dùng ${mm.toFixed(2).replace('.', ',')} m², đường cắt ${num1(m)} m.${s.left ? ` Còn ${s.left} hình không xếp vừa, tăng khổ giấy hoặc giảm cỡ hình.` : ''}` })); }
  if (T.mark === 'fine' && s?.B) o.push(el('p', { className: 'hint', textContent: `Mở PDF trong Illustrator có FineCut, đặt cỡ dấu khoảng ${s.B} mm vào phần đã chừa, tắt in lớp cắt, in 100% rồi cho máy dò dấu.` }));
  const off = !s?.list.length; o.push(field('Độ nét hình in', select([[300, '300 dpi'], [200, '200 dpi, khổ lớn'], [600, '600 dpi, tem nhỏ']], T.dpi, v => { T.dpi = +v; mem.set('to', T); })), el('div', { className: 'xuat' }, ...[['pdf', 'PDF hình in và đường cắt', 'Nét cắt tên CutContour, cho máy bế, RIP'], ['jpg', 'JPG hình in', 'Chỉ có hình, không có nét cắt'], ['svg', 'SVG đường cắt', 'Illustrator, CorelDRAW, máy cắt để bàn'], ['dxf', 'DXF đường cắt', 'Máy laser, CNC cắt mica, Fomex']].map(([k, n, d]) => { const b = el('button', { type: 'button', disabled: off, className: k === 'pdf' ? 'go' : '', onclick: () => outSheet(k) }, n, el('small', { textContent: d })); return b; }))); return o;
}

// ---- Xếp tờ ----
const markOf = () => { if (T.mark === 'khong') return { m: T.mar }; const d = Math.max(T.w, T.h || 0), B = d <= 200 ? 5 : d <= 500 ? 10 : d <= 1000 ? 15 : 25; return T.mark === 'fine' ? { m: Math.max(T.mar, B + 5), B } : { m: Math.max(T.mar, B + 10), B, mark: { e: 6, b: B, t: d <= 200 ? .6 : 1 } }; };
let run = 0; const plan = () => { clearTimeout(nestT); nestT = setTimeout(doPlan, 60); };
async function doPlan(only) {
  const id = ++run, use = (only ? [{ it: only, n: 3000 }] : items.filter(i => i.clean && i.qty > 0).map(it => ({ it, n: it.qty }))); if (!use.length) { sheets = { list: [], left: 0, geo: new Map(), id }; render(); return; } busy('Đang xếp tờ…', 0); await new Promise(r => setTimeout(r, 20));
  try {
    const geo = new Map(use.map(({ it }) => [it.k, geoOf(it)])), M = markOf(), w = T.w - 2 * M.m, h = T.h ? T.h - 2 * M.m : 0, gap = Math.max(T.gap, 0) + 2 * S.bleed; if (w < 10 || (T.h && h < 10)) throw new Error('Khổ giấy quá nhỏ so với phần chừa mép.');
    const r = await nest(use.map(({ it, n }) => ({ k: it.k, path: path2d(geo.get(it.k).cut), box: geo.get(it.k).boxN, n })), { w, h, max: 1500, one: !!only }, gap, T.rot ? [0, 180, 90, 270] : [0], v => { if (id !== run) return false; busy('Đang xếp tờ…', v); }); if (!r || id !== run) return;
    if (only) return r.sheets[0]?.put.length || 0;
    const pics = new Map(use.map(({ it }) => { const g = geo.get(it.k); return [it.k, paintShape(it, S, g, Math.min(8, 900 / Math.max(g.boxB.w, g.boxB.h)), { bleed: true })]; })); const g2 = S.bleed; sheets = { id, geo, pics, B: M.B, left: r.left, list: r.sheets.map(s => ({ w: T.w, h: T.h || Math.ceil(s.end + 2 * M.m + g2), mark: M.mark, put: s.put.map(p => ({ ...p, x: p.x + M.m, y: p.y + M.m })) })) }; page = Math.min(page, Math.max(0, sheets.list.length - 1)); playLine = false; if (step === 3) { fit(); render(); }
  } catch (e) { toast(e.message); console.warn(e); } finally { if (id === run) busy(); }
}
async function fillOne() { const n = await doPlan(D()); if (!n) return toast('Hình lớn hơn khổ giấy, giảm cạnh dài hoặc chọn giấy lớn hơn.'); for (const i of items) i.qty = 0; D().qty = n; toast(`Một ${T.h ? 'tờ' : 'đoạn 1,5 m'} xếp được ${n} hình.${items.length > 1 ? ' Các hình khác tạm để số lượng 0.' : ''}`); sheets = null; render(); plan(); }
$('pgPrev').onclick = () => turn(-1); $('pgNext').onclick = () => turn(1); const turn = d => { page = clamp(page + d, 0, sheets.list.length - 1); fit(); label(); draw(); }, label = () => { $('pager').children[1].textContent = `Tờ ${page + 1}/${sheets?.list.length || 1}`; };

// ---- Xuất ----
const safe = s => (s || 'hinh').normalize('NFC').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 50) || 'hinh', down = (b, n) => { const a = el('a', { href: URL.createObjectURL(b), download: n }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); };
const outPng = guard(async keep => {
  const it = D(), g = geoOf(it), K0 = it.w / it.mw / g.s, K = Math.min(Math.max(K0, 300 / 25.4), 8000 / Math.max(g.box.w, g.box.h)); busy('Đang tạo ảnh…'); await new Promise(r => setTimeout(r, 20)); let c;
  if (keep) { const k = K0, p = paintShape(it, S, g, Math.min(k, 6000 / Math.max(g.box.w, g.box.h)), { png: true }); const X = (p.box.x + it.clean.x0 * g.s) * k, Y = (p.box.y + it.clean.y0 * g.s) * k, l = Math.max(0, -X), t = Math.max(0, -Y); c = cv(Math.max(it.w, X + p.box.w * k) + l, Math.max(it.h, Y + p.box.h * k) + t); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(it.src, l, t); x.imageSmoothingQuality = 'high'; x.drawImage(p.c, X + l, Y + t, p.box.w * k, p.box.h * k); } else c = paintShape(it, S, g, K, { png: true }).c;
  const b = await new Promise((y, n) => c.toBlob(v => v ? y(v) : n(new Error('Máy không đủ bộ nhớ')), keep ? 'image/jpeg' : 'image/png', .95)); down(b, `${safe(it.name)} - vien.${keep ? 'jpg' : 'png'}`); toast('Đã lưu ảnh có viền.');
});
const outSheet = guard(async kindOut => {
  if (!sheets?.list.length) return; const s = sheets, base = safe(items.length === 1 ? items[0].name : 'To cat be'), files = [], n = s.list.length, nm = (i, e) => `${base}${n > 1 ? ' - to ' + String(i + 1).padStart(2, '0') : ''}${e}`, need = kindOut === 'pdf' || kindOut === 'jpg', imgs = new Map(), hi = new Map(); let low = 0;
  if (need) for (const [i, k] of [...s.geo.keys()].entries()) { busy(`Đang vẽ hình ${i + 1}/${s.geo.size}`, i / s.geo.size); await new Promise(r => setTimeout(r)); const it = items.find(q => q.k === k), g = s.geo.get(k), K = Math.min(T.dpi / 25.4, 7000 / Math.max(g.boxB.w, g.boxB.h)), p = paintShape(it, S, g, K, { bleed: true }); if (kindOut === 'pdf') { const c = cv(p.c.width, p.c.height), x = c.getContext('2d', { alpha: false }); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(p.c, 0, 0); imgs.set(k, { jpg: await jpgOf(c, T.dpi), W: c.width, H: c.height, box: p.box }); } else hi.set(k, p); }
  if (kindOut === 'pdf') { busy('Đang ghi PDF…'); return down(makePdf(s.list, s.geo, imgs, { print: true, cut: true, guide: false }), `${base} - in va cat.pdf`), toast('Đã xuất PDF. Khi in và bế đều để tỉ lệ 100%.'); }
  for (const [i, q] of s.list.entries()) { busy(`Đang xuất tờ ${i + 1}/${n}`, i / n); await new Promise(r => setTimeout(r)); if (kindOut === 'svg') files.push({ name: nm(i, ' - duong cat.svg'), blob: new Blob([makeSvg(q, s.geo)], { type: 'image/svg+xml' }) }); else if (kindOut === 'dxf') files.push({ name: nm(i, ' - duong cat.dxf'), blob: new Blob([makeDxf(q, s.geo)], { type: 'application/dxf' }) }); else { const dpi = Math.floor(Math.min(T.dpi, 16000 / (Math.max(q.w, q.h) / 25.4), Math.sqrt(2.3e8 / (q.w * q.h / 645.16)))); if (dpi < T.dpi) low = dpi; const c = paintSheet(q, s.geo, hi, dpi / 25.4, { guide: T.guide }); files.push({ name: nm(i, ' - in.jpg'), blob: new Blob([await jpgOf(c, dpi)], { type: 'image/jpeg' }) }); c.width = 0; } }
  files.length === 1 ? down(files[0].blob, files[0].name) : down(await makeZip(files), `${base} - ${kindOut}.zip`); toast(low ? `Đã xuất. Khổ quá lớn nên độ nét còn ${low} dpi, vẫn đúng cỡ thật.` : 'Đã xuất file, đúng cỡ thật ở tỉ lệ 100%.');
});

// ---- Chuyển bước, mở đầu ----
function go(n, play) { if (n > 1 && !items.some(i => i.clean)) return toast('Tách xong ít nhất một hình đã nhé.'); step = n; if (n === 2 && !D().clean) cur = items.findIndex(i => i.clean); playLine = !!play; fast = false; if (n === 3 && !sheets) { render(); plan(); return; } fit(); render(); label(); }
document.querySelectorAll('[data-step]').forEach(b => b.onclick = () => go(+b.dataset.step, +b.dataset.step === 2)); const rend = render;
function open() { $('start').hidden = true; $('work').hidden = $('steps').hidden = false; }
function home() { items = []; sheets = null; step = 1; $('work').hidden = $('steps').hidden = true; $('start').hidden = false; }
$('home').onclick = () => { if (!items.length || confirm('Về màn hình đầu? Các hình đang làm sẽ mất.')) home(); };
addEventListener('beforeunload', e => { if (items.length) e.preventDefault(); });
$('pick').onclick = () => $('files').click(); $('files').onchange = e => { const l = [...e.target.files]; e.target.value = ''; if (l.length) take(l); };
$('sample').onclick = async () => { const l = [bouquet(900), boat(900)]; try { const b = await (await fetch('/img/tach-lop/mau.jpg')).blob(); l.push(new File([b], 'Ly cà phê.jpg', { type: 'image/jpeg' })); } catch (e) { /* mất mạng thì dùng hai hình vẽ */ } take(l); };
let depth = 0; const has = e => e.dataTransfer?.types.includes('Files'); addEventListener('dragenter', e => { if (has(e)) { depth++; $('over').hidden = false; } }); addEventListener('dragleave', e => { if (has(e) && --depth <= 0) { depth = 0; $('over').hidden = true; } }); addEventListener('dragover', e => { if (has(e)) e.preventDefault(); }); addEventListener('drop', e => { if (!has(e)) return; e.preventDefault(); depth = 0; $('over').hidden = true; take(e.dataTransfer.files); });
addEventListener('paste', e => { const f = [...e.clipboardData.files]; if (f.length) take(f); });
addEventListener('keydown', e => { if ($('work').hidden || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range') return; if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && step === 1) { e.preventDefault(); undo(); } });

// Hình mẫu vẽ sẵn, nền trong
function bouquet(n) { const c = cv(n, n * 1.15), x = c.getContext('2d'), k = n / 100; c.dataset.name = 'Bó hoa'; x.scale(k * .86, k * .9); x.translate(8.5, 4); const leaf = (a, l, col) => { x.save(); x.translate(50, 62); x.rotate(a); x.fillStyle = col; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * .28, -l * .5, 0, -l); x.quadraticCurveTo(-l * .28, -l * .5, 0, 0); x.fill(); x.restore(); }; for (let i = 0; i < 11; i++) leaf(-1.75 + i * .35, 47 + (i % 2) * 7, i % 2 ? '#2f6b4f' : '#4d8f69'); const fl = (X, Y, r, a, b) => { for (let i = 0; i < 8; i++) { x.save(); x.translate(X, Y); x.rotate(i * Math.PI / 4 + X); x.fillStyle = a; x.beginPath(); x.ellipse(0, -r * .58, r * .33, r * .52, 0, 0, 7); x.fill(); x.restore(); } x.fillStyle = b; x.beginPath(); x.arc(X, Y, r * .3, 0, 7); x.fill(); }; [[50, 40, 17, '#e5486d', '#ffd36b'], [28, 47, 14, '#ffd9e2', '#e5486d'], [72, 47, 14, '#f8f1e4', '#f2b632'], [38, 24, 12, '#f2b632', '#8a3b1f'], [63, 23, 12, '#f7a8c4', '#fff'], [50, 60, 12, '#fff', '#f2b632']].forEach(a => fl(...a)); x.fillStyle = '#d9b48a'; x.beginPath(); x.moveTo(33, 66); x.lineTo(67, 66); x.lineTo(57, 108); x.lineTo(43, 108); x.fill(); x.fillStyle = '#c2986b'; x.beginPath(); x.moveTo(50, 66); x.lineTo(67, 66); x.lineTo(57, 108); x.fill(); x.fillStyle = '#e5486d'; x.fillRect(38, 78, 24, 5); return c; }
function boat(n) { const c = cv(n * 1.25, n), x = c.getContext('2d'), k = n / 100; c.dataset.name = 'Thuyền thúng'; x.scale(k, k); x.fillStyle = '#ffd36b'; x.beginPath(); x.arc(84, 27, 17, 0, 7); x.fill(); x.fillStyle = '#f6efe2'; x.beginPath(); x.moveTo(58, 8); x.quadraticCurveTo(92, 34, 88, 60); x.lineTo(58, 60); x.fill(); x.fillStyle = '#e5486d'; x.beginPath(); x.moveTo(53, 16); x.quadraticCurveTo(30, 38, 30, 60); x.lineTo(53, 60); x.fill(); x.fillStyle = '#5b3a24'; x.fillRect(53.5, 6, 3.5, 60); x.fillStyle = '#2f6fd6'; x.beginPath(); x.moveTo(16, 63); x.lineTo(108, 63); x.quadraticCurveTo(98, 86, 78, 87); x.lineTo(44, 87); x.quadraticCurveTo(24, 86, 16, 63); x.fill(); x.fillStyle = '#fff'; x.fillRect(19, 68, 86, 4); x.strokeStyle = '#2f8f83'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i <= 60; i++) { const X = 8 + i * 1.8, Y = 90 + Math.sin(i * .5) * 3; i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); return c; }
// Màn hình đầu: hai hình dán được dao chạy quanh rồi nhấc lên
(async () => { const save = S; for (const [c, st, x, y, w] of [[bouquet(520), { ...S0, style: 'mau', b: 3.5, size: 70 }, 30, 57, 58], [boat(520), { ...S0, ...PRE.kep, style: 'kep', size: 60 }, 78, 33, 48]]) { try { const it = await newItem(c); commit(it); S = st; it.size = st.size; const g = geoOf(it), p = paintShape(it, st, g, 8, { png: false }), f = el('figure', { style: `left:${x}%;top:${y}%;width:${w}%` }, p.c); f.insertAdjacentHTML('beforeend', `<svg viewBox="${p.box.x} ${p.box.y} ${p.box.w} ${p.box.h}">${svgD(g.cut).map(d => `<path pathLength="1" d="${d}"/>`).join('')}</svg>`); $('heroMat').append(f); } finally { S = save; } } seq = 0; })();
window.catBe = { get items() { return items; }, get sheets() { return sheets; } };
}
