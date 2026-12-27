// Luồng nền chạy AI để giao diện không bị đứng
const N = 768, WASM = 'https://cdn.jsdelivr.net/npm/@litertjs/core@2.6.0/wasm/';
let loadLiteRt, loadAndCompile, Tensor;
const models = {};
let ready, feats = null;

const say = (type, data) => postMessage({ type, ...data });
const runtime = () => ready ||= (async () => {
  say('stage', { text: 'Đang khởi động AI…' });
  ({ loadLiteRt, loadAndCompile, Tensor } = await import('./litert.js'));
  self.Module = { locateFile: f => WASM + f }; // chỉ đúng chỗ file wasm khi chạy trong luồng nền
  await loadLiteRt(WASM);
})().catch(e => { ready = null; throw new Error('Không khởi động được AI. Kiểm tra mạng rồi thử lại'); });

// Bộ enc + dec nằm chung một gói (zip không nén), chỉ cần cắt đúng đoạn
const BASE = 'https://storage.googleapis.com/mediapipe-models/';
const FILES = {
  tap: { url: BASE + 'interactive_segmenter_v2/magic_touch/int8/1/interactive_segmentation.task', size: 30525312 },
  multi: { url: BASE + 'image_segmenter/selfie_multiclass_256x256/float32/1/selfie_multiclass_256x256.tflite', size: 16371837 }
};
const CUT = { enc: ['tap', 2268152, 28256696], dec: ['tap', 76, 2268000], multi: ['multi', 0, 16371837] };
// Làm nét ảnh thật (RealPLKSR cho card mạnh, Real-ESRGAN general x4v3 cho máy thường), ô 256×256 ra 1024×1024. Ưu tiên card đồ hoạ, không có thì dùng CPU
const nets = {};
function net(kind) {
  return nets[kind] ||= (async () => {
    await runtime();
    say('stage', { text: 'Tải bộ làm nét…' });
    const res = await fetch('./' + kind + '.tflite?v=1'); if (!res.ok) throw new Error('Không tải được bộ làm nét');
    const buf = new Uint8Array(await res.arrayBuffer());
    if (self.navigator.gpu && await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }).catch(() => null)) try {
      const m = await loadAndCompile(buf.slice(), { accelerator: 'webgpu', gpuOptions: { precision: kind === 'net-anh-that' ? 'fp32' : 'fp16' } });
      // Vài card đồ hoạ tính sai: thử một ô chuyển màu có sọc, kết quả phải còn đúng màu đó
      const q = new Uint8ClampedArray(256 * 256 * 4); for (let i = 0; i < 65536; i++) { q[i * 4] = i & 255; q[i * 4 + 1] = i >> 8; q[i * 4 + 2] = i & 32 ? 150 : 100; q[i * 4 + 3] = 255; }
      const o = await tile(m, q); let bad = 0;
      for (let y = 34; y < 1000; y += 32) for (let x = 34; x < 1000; x += 32) { const i = (y * 1024 + x) * 4; if (!(Math.abs(o[i] - x / 4) < 26 && Math.abs(o[i + 1] - y / 4) < 26)) bad++; }
      if (bad < 20) return { m, gpu: true };
    } catch (e) { console.warn('Card đồ hoạ không chạy được bộ làm nét, chuyển sang CPU', e); }
    if (kind === 'net-anh-that') return { gpu: false }; // quá nặng cho CPU, trang sẽ tự chuyển sang bản nhẹ
    return { m: await loadAndCompile(buf, { accelerator: 'wasm' }), gpu: false };
  })().catch(e => { delete nets[kind]; throw e; });
}
async function tile(m, rgba) {
  const t = new Tensor(toFloat(rgba), [1, 256, 256, 3]), out = await m.run([t]); t.delete();
  const c = await out[0].moveTo('wasm'), f = c.toTypedArray(), px = new Uint8ClampedArray(1024 * 1024 * 4);
  for (let i = 0, j = 0; j < px.length; i += 3, j += 4) { px[j] = f[i] * 255 + .5; px[j + 1] = f[i + 1] * 255 + .5; px[j + 2] = f[i + 2] * 255 + .5; px[j + 3] = 255; }
  c.delete(); return px;
}
// Mô hình enc để trống số ảnh mỗi lượt (-1), LiteRT.js không nhận. Đổi thành 1 tại các vị trí này (ghi dạng hiệu số).
const BATCH = [27154712,88,88,88,88,88,104,224,376,256,224,376,256,104,224,376,256,104,224,376,256,104,224,376,256,104,224,376,256,104,224,376,256,104,224,376,256,104,224,376,256,224,376,256,104,224,376,256,104,224,376,256,104,224,376,256,104,224,376,256,104,224,376,256,224,376,256,104,224,376,256,104,224,376,256,104,224,376,256,104,224,376,256,104,224,376,256,224,376,256,104,224,376,256,104,224,376,256,104,224,376,256,224,376,256,104,224,376,252,104,220,376,252,104,220,372,252,220,372,252,104,220,372,220,368,1072000];
const files = {};
// Tải một lần rồi cất trong Cache của trình duyệt, lần sau mở là có ngay
function fetchFile(name) {
  return files[name] ||= (async () => {
    const { url, size } = FILES[name], store = await caches.open('tach-lop-ai-1').catch(() => null);
    const kept = await store?.match(url).catch(() => null);
    if (kept) { const b = new Uint8Array(await kept.arrayBuffer()); if (b.length === size) return b; }
    const res = await fetch(url).catch(() => { throw new Error('Không tải được bộ AI. Kiểm tra mạng rồi thử lại'); });
    if (!res.ok) throw new Error('Không tải được bộ AI (' + res.status + ')');
    const buf = new Uint8Array(size), rd = res.body.getReader(); let at = 0;
    for (;;) {
      const { done, value } = await rd.read(); if (done) break;
      if (at + value.length > size) throw new Error('Bộ AI tải về sai cỡ');
      buf.set(value, at); at += value.length; say('load', { name, got: at, all: size });
    }
    if (at !== size) throw new Error('Mạng bị ngắt khi đang tải bộ AI, bấm lại nhé');
    store?.put(url, new Response(buf.slice())).catch(() => {});
    return buf;
  })().catch(e => { delete files[name]; throw e; });
}
async function model(name) {
  await runtime();
  return models[name] ||= (async () => {
    const [file, at, len] = CUT[name], buf = (await fetchFile(file)).slice(at, at + len);
    if (name === 'enc') { const v = new DataView(buf.buffer); let p = 0; for (const d of BATCH) { p += d; if (v.getInt32(p, true) === -1) v.setInt32(p, 1, true); } }
    return loadAndCompile(buf, { accelerator: 'wasm' });
  })().catch(e => { delete models[name]; throw e; });
}
async function run(m, inputs) {
  const out = await m.run(inputs), arr = [];
  for (const t of out) { arr.push(t.toTypedArray().slice()); t.delete?.(); }
  return arr;
}
function toFloat(rgba, scale = 1 / 255, off = 0) {
  const f = new Float32Array(rgba.length / 4 * 3);
  for (let i = 0, j = 0; i < rgba.length; i += 4) { f[j++] = rgba[i] * scale + off; f[j++] = rgba[i + 1] * scale + off; f[j++] = rgba[i + 2] * scale + off; }
  return f;
}
const shapes = [[1, 384, 384, 16], [1, 192, 192, 24], [1, 96, 96, 40], [1, 48, 48, 80], [1, 24, 24, 192]];

// Phân tích ảnh một lần duy nhất, các lần chạm sau dùng lại kết quả này
async function encode(rgba) {
  feats?.forEach(t => t.delete()); feats = null;
  const m = await model('enc');
  say('stage', { text: 'Đang phân tích ảnh…' });
  const t = new Tensor(toFloat(rgba), [1, N, N, 3]);
  const out = await run(m, [t]); t.delete();
  feats = out.map(o => new Tensor(o, shapes.find(s => s[1] * s[2] * s[3] === o.length)));
  feats.sort((a, b) => b.type.layout.dimensions[1] - a.type.layout.dimensions[1]);
}
// strokes: [{neg, pts:[[x,y]…]}] toạ độ 0..1
async function decode(strokes) {
  const m = await model('dec'), g = new Float32Array(N * N * 3), r = 7;
  const dot = (x, y, c) => {
    for (let j = Math.max(0, y - r | 0); j <= Math.min(N - 1, y + r); j++)
      for (let i = Math.max(0, x - r | 0); i <= Math.min(N - 1, x + r); i++)
        if ((i - x) ** 2 + (j - y) ** 2 <= r * r) g[(j * N + i) * 3 + c] = 1;
  };
  for (const s of strokes) s.pts.forEach(([x, y], k) => {
    const [px, py] = s.pts[k - 1] || [x, y], n = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) * N / 4));
    for (let i = 0; i <= n; i++) dot((px + (x - px) * i / n) * N, (py + (y - py) * i / n) * N, s.neg ? 1 : 0);
  });
  const t = new Tensor(g, [1, N, N, 3]);
  const [o] = await run(m, [t, ...feats]); t.delete();
  const u = new Uint8Array(o.length);
  for (let i = 0; i < o.length; i++) u[i] = Math.max(0, Math.min(255, o[i] * 255 + .5));
  return u;
}
// Phân vùng chân dung: nền, tóc, da, mặt, trang phục, phụ kiện
async function portrait(rgba) {
  const m = await model('multi'), t = new Tensor(toFloat(rgba, 1 / 127.5, -1), [1, 256, 256, 3]);
  const [o] = await run(m, [t]); t.delete();
  const n = 65536, out = Array.from({ length: 6 }, () => new Uint8Array(n));
  for (let i = 0; i < n; i++) {
    let s = 0; const e = [];
    for (let c = 0; c < 6; c++) s += e[c] = Math.exp(o[i * 6 + c]);
    for (let c = 0; c < 6; c++) out[c][i] = e[c] / s * 255 + .5;
  }
  return out;
}
const jobs = {
  warm: async d => (await net(d.kind)).gpu,
  sharpen: async d => tile((await net(d.kind)).m, d.rgba),
  encode: d => encode(d.rgba), decode: d => decode(d.strokes), portrait: d => portrait(d.rgba) };
let chain = Promise.resolve();
onmessage = ({ data }) => {
  chain = chain.then(() => jobs[data.job](data)).then(
    r => postMessage({ id: data.id, r }), e => postMessage({ id: data.id, err: String(e?.message || e) }));
};
say('up', {});
