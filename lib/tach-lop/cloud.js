// Làm nét bằng Gemini hoặc GPT qua API chính thức. Khóa API chỉ nằm trên máy người dùng và chỉ gửi thẳng tới Google hoặc OpenAI
(() => {
const KEEP = 'Giữ nguyên tuyệt đối: nhân dạng, nét mặt, ánh mắt, biểu cảm, tuổi, dáng người, bố cục, khung hình, vị trí từng vật thể và mọi chữ trong ảnh. Không thêm, không bớt, không di chuyển, không cắt cúp.';
const PROMPTS = {
  net: { name: 'Làm nét như ảnh máy ảnh thật', match: true, text: `Phục hồi độ nét cho bức ảnh này như được chụp lại bằng máy ảnh full-frame, ống kính 85mm, lấy nét chuẩn. Khôi phục chi tiết thật: vân da và lỗ chân lông tự nhiên, từng sợi tóc, lông mi, sợi vải, chất liệu đồ vật. Khử mờ, nhiễu và vết nén JPG. Không làm mịn da kiểu nhựa, không viền sáng quanh vật thể, không quá gắt. Giữ nguyên màu sắc và ánh sáng. ${KEEP}` },
  cu: { name: 'Phục chế ảnh cũ', match: false, text: `Phục chế bức ảnh cũ này cho nghề in ảnh: xóa vết xước, nếp gấp, ố vàng, bụi và nhiễu; khôi phục độ nét và chi tiết thật ở mắt, tóc, da và vải; cân lại độ tương phản và màu bị phai cho tự nhiên. Ảnh đen trắng thì giữ đen trắng. Da phải có vân thật, không bóng như nhựa. ${KEEP}` },
  tho: { name: 'Ảnh thờ, chân dung in lớn', match: false, text: `Chỉnh bức chân dung này đạt chất lượng in khổ lớn, trang nghiêm và chân thật. Làm rõ mắt, chân mày, tóc, nếp nhăn và vân da đúng với người trong ảnh, tuyệt đối không làm trẻ đi, không trang điểm thêm. Ánh sáng studio mềm và đều, màu da tự nhiên, sạch nhiễu. ${KEEP}` },
  san: { name: 'Ảnh sản phẩm, món ăn', match: false, text: `Nâng ảnh này lên chất lượng chụp quảng cáo: chi tiết và chất liệu sắc nét, ánh sáng mềm có chiều sâu, màu trung thực, nền sạch. Không đổi hình dáng, nhãn hiệu hay số lượng sản phẩm. ${KEEP}` },
  rieng: { name: 'Tự viết câu lệnh', match: false, text: '' }
};
const RATIOS = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9'].map(s => { const [a, b] = s.split(':'); return { s, r: a / b }; });
const b64 = async blob => { const a = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(s); };
const toBlob = (s, type) => { const q = atob(s), a = new Uint8Array(q.length); for (let i = 0; i < q.length; i++) a[i] = q.charCodeAt(i); return new Blob([a], { type: type || 'image/png' }); };
const jpg = c => new Promise((y, n) => c.toBlob(b => b ? y(b) : n(new Error('Ảnh quá lớn, trình duyệt không gửi được')), 'image/jpeg', .96));

// Vẽ ảnh vào khung W×H, phần dư hai bên lấp bằng mép ảnh kéo ra để AI không vẽ thêm
function frame(bmp, W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  const k = Math.min(W / bmp.width, H / bmp.height), w = bmp.width * k, h = bmp.height * k, X = (W - w) / 2, Y = (H - h) / 2;
  if (X > .5) { x.drawImage(bmp, 0, 0, 1, bmp.height, 0, 0, X + 1, H); x.drawImage(bmp, bmp.width - 1, 0, 1, bmp.height, W - X - 1, 0, X + 1, H); }
  if (Y > .5) { x.drawImage(bmp, 0, 0, bmp.width, 1, 0, 0, W, Y + 1); x.drawImage(bmp, 0, bmp.height - 1, bmp.width, 1, 0, H - Y - 1, W, Y + 1); }
  x.drawImage(bmp, X, Y, w, h); return { c, rect: [X / W, Y / H, w / W, h / H] };
}
async function call(url, init, who) {
  let r; try { r = await fetch(url, init); } catch (e) { if (e.name === 'AbortError') throw e; throw new Error(`Không kết nối được tới ${who}. Kiểm tra mạng hoặc tiện ích chặn quảng cáo`); }
  const j = await r.json().catch(() => ({})); if (r.ok) return j;
  const m = j.error?.message || '', st = r.status;
  if (st === 401 || /api key not valid|incorrect api key/i.test(m)) throw new Error(`Khóa API ${who} không đúng`);
  if (st === 429 || /quota|billing/i.test(m)) throw new Error(`Tài khoản API ${who} hết hạn mức hoặc chưa bật thanh toán`);
  if (st === 403) throw new Error(`Khóa API ${who} chưa được phép dùng mô hình ảnh này`);
  if (st >= 500) throw new Error(`${who} đang quá tải, thử lại sau ít phút`);
  throw new Error(`${who} từ chối: ${m.slice(0, 160) || st}`);
}
async function gemini({ bmp, key, task, prompt, up, signal }) {
  const side = Math.sqrt(bmp.width * bmp.height) * up, imageSize = side <= 2250 ? '2K' : side <= 4500 || task !== 'upscale' ? '4K' : '8K', k = Math.min(1, 4096 / Math.max(bmp.width, bmp.height));
  let f, parts = [], imageConfig = { imageSize };
  if (task === 'upscale') { f = frame(bmp, Math.round(bmp.width * k), Math.round(bmp.height * k)); imageConfig.task = 'UPSCALE'; } // tác vụ này không nhận câu lệnh hay tỉ lệ khung
  else {
    const r = bmp.width / bmp.height, a = RATIOS.reduce((p, q) => Math.abs(Math.log(q.r / r)) < Math.abs(Math.log(p.r / r)) ? q : p), w = bmp.width * k, h = bmp.height * k;
    f = r > a.r ? frame(bmp, Math.round(w), Math.round(w / a.r)) : frame(bmp, Math.round(h * a.r), Math.round(h)); imageConfig.aspectRatio = a.s; parts.push({ text: prompt });
  }
  parts.push({ inlineData: { mimeType: 'image/jpeg', data: await b64(await jpg(f.c)) } });
  const j = await call('https://generativelanguage.googleapis.com/v1beta/models/gemini-nano-banana-3:generateContent', { method: 'POST', signal, headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { responseModalities: ['IMAGE'], imageConfig } }) }, 'Gemini');
  const p = j.candidates?.[0]?.content?.parts?.filter(p => p.inlineData && !p.thought).pop(); // ảnh nháp có cờ thought
  if (!p) throw new Error('Gemini không trả về ảnh' + (/SAFETY|PROHIBITED|BLOCK/.test(j.candidates?.[0]?.finishReason + j.promptFeedback?.blockReason) ? ' vì bộ lọc an toàn' : '') + '. Thử câu lệnh khác');
  return { blob: toBlob(p.inlineData.data, p.inlineData.mimeType), rect: f.rect };
}
async function gpt({ bmp, key, prompt, up, signal }) {
  const r = bmp.width / bmp.height; if (r > 3 || r < 1 / 3) throw new Error('GPT chỉ nhận ảnh có tỉ lệ khung tới 3:1, hãy dùng Gemini hoặc card của máy');
  const area = Math.min(8294400, Math.max(1048576, bmp.width * bmp.height * up * up)); let w = Math.sqrt(area * r), h = w / r; const k = Math.min(1, 3840 / Math.max(w, h)); w = Math.floor(w * k / 16) * 16; h = Math.floor(h * k / 16) * 16;
  const f = frame(bmp, w, h), d = new FormData();
  d.append('model', 'gpt-image-2.6-sunburst'); d.append('image', await jpg(f.c), 'anh.jpg'); d.append('prompt', prompt); d.append('size', `${w}x${h}`); d.append('quality', 'high'); d.append('output_format', 'png');
  const j = await call('https://api.openai.com/v1/images/edits', { method: 'POST', signal, headers: { authorization: 'Bearer ' + key }, body: d }, 'GPT');
  if (!j.data?.[0]?.b64_json) throw new Error('GPT không trả về ảnh. Thử câu lệnh khác');
  return { blob: toBlob(j.data[0].b64_json), rect: f.rect };
}

// AI tạo ảnh hay xê dịch vài điểm: dò lại vị trí và tỉ lệ để khớp ảnh gốc. Trả về khung nguồn và độ giống (0..1)
function align(orig, res, rect) {
  const k = 288 / Math.max(orig.width, orig.height), w = Math.max(16, Math.round(orig.width * k)), h = Math.max(16, Math.round(orig.height * k));
  const edges = (src, sx, sy, sw, sh, W, H) => {
    let c = src, a = [sx, sy, sw, sh]; while (a[2] > W * 2 && a[3] > H * 2) { const t = document.createElement('canvas'); t.width = Math.round(a[2] / 2); t.height = Math.round(a[3] / 2); t.getContext('2d').drawImage(c, ...a, 0, 0, t.width, t.height); c = t; a = [0, 0, t.width, t.height]; }
    const t = document.createElement('canvas'); t.width = W; t.height = H; const x = t.getContext('2d', { willReadFrequently: true }); x.drawImage(c, ...a, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data, g = new Float32Array(W * H), o = new Float32Array(W * H);
    for (let i = 0; i < g.length; i++) g[i] = Math.sqrt(d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; o[i] = Math.hypot(g[i + 1] - g[i - 1], g[i + W] - g[i - W]); } return o;
  };
  const A = edges(orig, 0, 0, orig.width, orig.height, w, h), B = edges(res, rect[0] * res.width, rect[1] * res.height, rect[2] * res.width, rect[3] * res.height, w, h);
  const score = ([dx, dy, zx, zy]) => { let ab = 0, aa = 0, bb = 0, a1 = 0, b1 = 0, n = 0;
    for (let y = 6; y < h - 6; y += 1) for (let x = 6; x < w - 6; x += 1) { const u = (x - w / 2) * zx + w / 2 + dx, v = (y - h / 2) * zy + h / 2 + dy, i = Math.floor(u), j = Math.floor(v); if (i < 1 || j < 1 || i > w - 3 || j > h - 3) continue; const p = u - i, q = v - j, e = j * w + i, b = (B[e] * (1 - p) + B[e + 1] * p) * (1 - q) + (B[e + w] * (1 - p) + B[e + w + 1] * p) * q, a = A[y * w + x]; ab += a * b; aa += a * a; bb += b * b; a1 += a; b1 += b; n++; }
    const s = (aa - a1 * a1 / n) * (bb - b1 * b1 / n); return s > 0 ? (ab - a1 * b1 / n) / Math.sqrt(s) : 0; };
  let best = [0, 0, 1, 1], s0 = score(best), base = s0;
  for (let st = 4; st > .06; st /= 2) for (let again = 1, r = 0; again && r < 8; r++) { again = 0;
    for (const m of [[st, 0, 0, 0], [0, st, 0, 0], [0, 0, st * 2 / w, st * 2 / h], [0, 0, st * 2 / w, 0], [0, 0, 0, st * 2 / h]]) for (const sg of [1, -1]) { const t = best.map((v, i) => v + m[i] * sg), s = score(t); if (s > s0 + 1e-5) { best = t; s0 = s; again = 1; } } }
  if (s0 < base + .003) { best = [0, 0, 1, 1]; s0 = base; }
  const [dx, dy, zx, zy] = best, X = ((-w / 2) * zx + w / 2 + dx) / w, Y = ((-h / 2) * zy + h / 2 + dy) / h;
  return { like: s0, src: [(rect[0] + X * rect[2]) * res.width, (rect[1] + Y * rect[3]) * res.height, rect[2] * zx * res.width, rect[3] * zy * res.height] };
}
window.TachLopCloud = { PROMPTS, run: o => (o.who === 'gpt' ? gpt : gemini)(o), align };
})();
