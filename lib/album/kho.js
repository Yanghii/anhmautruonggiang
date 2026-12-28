// ===== KHO ẢNH: đọc ảnh, tạo bản xem trước, nhớ album trên máy (IndexedDB), nhận diện khuôn mặt =====
const store = new Map();            // id -> { blob, prev, thumb }
const live = new Map();             // id -> ảnh xem trước đã giải nén (chỉ giữ vài chục ảnh gần nhất)
const LIVE_MAX = 48;
let onImage = () => {};
const toBlob = (c, q = .95, type = 'image/jpeg') => new Promise((y, n) => c.toBlob(b => b ? y(b) : n(new Error('Máy không đủ bộ nhớ để tạo ảnh cỡ này')), type, q));
function fitCanvas(src, w, h, side) { const s = Math.min(1, side / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s)); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, c.width, c.height); return c; }

let dbp = null;
const db = () => dbp ||= new Promise((y, n) => { const r = indexedDB.open('tg-album', 1); r.onupgradeneeded = () => { r.result.createObjectStore('duan', { keyPath: 'id' }); r.result.createObjectStore('anh', { keyPath: 'id' }).createIndex('pid', 'pid'); }; r.onsuccess = () => y(r.result); r.onerror = () => n(r.error); });
async function tx(name, mode, fn) { const d = await db(); return new Promise((y, n) => { const t = d.transaction(name, mode), r = fn(t.objectStore(name)); t.oncomplete = () => y(r?.result); t.onerror = t.onabort = () => n(t.error || new Error('Không lưu được')); }); }

let heicLib = null;
async function fromHeic(blob) {
  await (heicLib ||= new Promise((y, n) => { const s = document.createElement('script'); s.src = '/lib/heic2any.min.js'; s.onload = y; s.onerror = () => { heicLib = null; n(new Error('Không tải được bộ đọc ảnh iPhone')); }; document.head.append(s); }));
  const r = await window.heic2any({ blob, toType: 'image/jpeg', quality: .96 }); return Array.isArray(r) ? r[0] : r;
}
// Giờ chụp trong EXIF, để xếp ảnh theo đúng diễn biến ngày cưới
async function shotTime(file) {
  try {
    const v = new DataView(await file.slice(0, 131072).arrayBuffer()); if (v.getUint16(0) !== 0xFFD8) return 0;
    let p = 2; while (p < v.byteLength - 10) {
      const m = v.getUint16(p), len = v.getUint16(p + 2);
      if (m === 0xFFE1 && v.getUint32(p + 4) === 0x45786966) {
        const o = p + 10, le = v.getUint16(o) === 0x4949, u16 = a => v.getUint16(a, le), u32 = a => v.getUint32(a, le);
        const find = (d, tag) => { for (let i = 0, n = u16(d); i < n; i++) if (u16(d + 2 + i * 12) === tag) return d + 2 + i * 12; return 0; };
        const i0 = o + u32(o + 4), ex = find(i0, 0x8769); let e = ex && find(o + u32(ex + 8), 0x9003) || find(i0, 0x0132); if (!e) return 0;
        let s = ''; for (let i = 0, a = o + u32(e + 8); i < 19; i++) s += String.fromCharCode(v.getUint8(a + i));
        const q = s.match(/\d+/g); return q?.length === 6 && +q[0] > 1990 ? new Date(q[0], q[1] - 1, q[2], q[3], q[4], q[5]).getTime() : 0;
      }
      if ((m & 0xFF00) !== 0xFF00 || m === 0xFFDA) return 0; p += 2 + len;
    }
  } catch (e) { /* ảnh không có thông tin chụp */ } return 0;
}
async function readPhoto(file, pid) {
  let blob = file; const time = await shotTime(file) || file.lastModified || 0;
  if (/\.hei[cf]$/i.test(file.name) || /hei[cf]/.test(file.type)) { try { (await createImageBitmap(file)).close(); } catch (e) { blob = await fromHeic(file); } }
  const bmp = await createImageBitmap(blob), w = bmp.width, h = bmp.height, big = fitCanvas(bmp, w, h, 1500); bmp.close();
  const thumb = fitCanvas(big, big.width, big.height, 240), prev = await toBlob(big, .88), id = uid() + uid();
  store.set(id, { blob, prev, thumb });
  const ph = { id, name: file.name, w, h, time, fx: .5, fy: h > w ? .42 : .47 };
  const saved = tx('anh', 'readwrite', s => s.put({ id, pid, blob, prev }));
  return { ph, big, saved };
}
// Ảnh cho màn hình: có ngay bản nhỏ, bản rõ tải sau rồi vẽ lại
function screenImage(ph) {
  const s = store.get(ph.id); if (!s) return null;
  const l = live.get(ph.id); if (l) { live.delete(ph.id); live.set(ph.id, l); return l; }
  if (!s.loading) { s.loading = true; createImageBitmap(s.prev).then(b => { live.set(ph.id, b); while (live.size > LIVE_MAX) { const [k, v] = live.entries().next().value; live.delete(k); v.close(); } onImage(ph.id); }).catch(() => {}).finally(() => { s.loading = false; }); }
  return s.thumb;
}
const thumbImage = ph => live.get(ph.id) || store.get(ph.id)?.thumb || null;

// ---- Khuôn mặt: cùng bộ AI với trang Lọc ảnh, chạy ngay trên máy ----
const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
let facer = null;
const loadFacer = () => facer ||= (async () => {
  const { FilesetResolver, FaceLandmarker } = await import(MP + '/vision_bundle.mjs'), fs = await FilesetResolver.forVisionTasks(MP + '/wasm');
  const o = d => ({ baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task', delegate: d }, runningMode: 'IMAGE', numFaces: 8, minFaceDetectionConfidence: .5 });
  try { return await FaceLandmarker.createFromOptions(fs, o('GPU')); } catch (e) { return await FaceLandmarker.createFromOptions(fs, o('CPU')); }
})().catch(e => { console.warn('Không tải được bộ nhận diện khuôn mặt', e); return null; });
const facerSoon = ms => Promise.race([loadFacer(), new Promise(r => setTimeout(r, ms, null))]);
function findFaces(f, ph, img) {
  try {
    ph.faces = (f.detect(img).faceLandmarks || []).map(lm => { let a = 1, b = 1, c = 0, d = 0; for (const q of lm) { a = Math.min(a, q.x); b = Math.min(b, q.y); c = Math.max(c, q.x); d = Math.max(d, q.y); } const h = d - b; return [a, b - h * .28, c - a, h * 1.32].map(v => +v.toFixed(4)); }); aim(ph);
  } catch (e) { /* bỏ qua ảnh này */ }
}
function aim(ph) { // canh khung vào giữa các khuôn mặt, chừa thêm phần thân
    if (ph.faces?.length) { const l = Math.min(...ph.faces.map(q => q[0])), r = Math.max(...ph.faces.map(q => q[0] + q[2])), t = Math.min(...ph.faces.map(q => q[1])), b = Math.max(...ph.faces.map(q => q[1] + q[3])); ph.fx = (l + r) / 2; ph.fy = clamp((t + b) / 2 + (b - t) * .5, 0, 1); }
}
