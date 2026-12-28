// ===== ĐỌC FILE PSD / PSB (28/12/2026): dùng chung cho mọi công cụ. Phần giải mã nặng chạy ở /lib/doc-psd-luong.js =====
(function () {
  const isPsd = f => /\.ps[db]$/i.test(f?.name || '') || /photoshop|x-psd/i.test(f?.type || ''), cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const run = (file, max, tell) => new Promise((y, n) => { const w = new Worker('/lib/doc-psd-luong.js?v=20261228b'), end = f => { w.terminate(); f(); }; w.onmessage = ({ data: d }) => { if (d.tell) tell?.(d.tell); else if (d.ok) end(() => y(d.ok)); else end(() => n(new Error(d.err))); }; w.onerror = () => end(() => n(new Error('Không đọc được file PSD này.'))); w.postMessage({ file, max }); });
  const image = (buf, w, h) => { const c = cv(w, h); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(buf), w, h), 0, 0); return c; };
  const BLEND = { 'mul ': 'multiply', 'scrn': 'screen', 'over': 'overlay', 'dark': 'darken', 'lite': 'lighten', 'div ': 'color-dodge', 'idiv': 'color-burn', 'hLit': 'hard-light', 'sLit': 'soft-light', 'diff': 'difference', 'smud': 'exclusion', 'hue ': 'hue', 'sat ': 'saturation', 'colr': 'color', 'lum ': 'luminosity', 'lddg': 'lighter' };
  // Tự chồng các lớp (file không kèm ảnh gộp). Lớp hiệu chỉnh màu và hiệu ứng lớp được bỏ qua
  function stack(d) {
    const { w, h, layers: L } = d, over = (g, src, l, blend) => { g.globalAlpha = l.op; g.globalCompositeOperation = BLEND[blend || l.blend] || 'source-over'; g.drawImage(src, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
    const masked = (c, l) => { if (!l.mask) return c; const m = l.mask, k = cv(w, h), x = k.getContext('2d'); if (m.def) { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.clearRect(m.x, m.y, m.w, m.h); } if (m.px) { const q = new Uint8ClampedArray(m.px.length * 4); for (let i = 0; i < m.px.length; i++) q[i * 4 + 3] = m.px[i]; x.drawImage(image(q.buffer, m.w, m.h), m.x, m.y); } const g = c.getContext('2d'); g.globalCompositeOperation = 'destination-in'; g.drawImage(k, 0, 0); g.globalCompositeOperation = 'source-over'; return c; };
    const root = { c: cv(w, h), kids: [] }, open = [root]; let skip = false; // lớp ghi từ dưới lên: dấu đóng nhóm (3) gặp trước, tên nhóm (1, 2) gặp sau
    for (const l of L) { if (l.sec === 3) { const g = { kids: [] }; open.push(g); } else if (l.sec === 1 || l.sec === 2) { const g = open.length > 1 ? open.pop() : { kids: [] }; Object.assign(g, l, { group: true, blend: l.gblend || l.blend }); open.at(-1).kids.push(g); } else { if (l.adj || l.fx) skip = !l.hide || skip; open.at(-1).kids.push(l); } }
    const draw = (g, kids) => { for (let i = 0; i < kids.length; i++) {
      const b = kids[i], top = []; while (kids[i + 1]?.clip) top.push(kids[++i]); if (b.hide) continue;
      const make = l => { const c = cv(w, h), x = c.getContext('2d'); if (l.group) draw(x, l.kids); else if (l.px) x.drawImage(image(l.px, l.w, l.h), l.x, l.y); else return null; return masked(c, l); }; if (b.group && b.blend === 'pass' && b.op === 1 && !b.mask && !top.length) { draw(g, b.kids); continue; } const c = make(b); if (!c) continue;
      for (const t of top) { if (t.hide) continue; const q = make(t); if (!q) continue; const z = cv(w, h), y = z.getContext('2d'); y.drawImage(c, 0, 0); over(y, q, t); y.globalCompositeOperation = 'destination-in'; y.drawImage(c, 0, 0); c.getContext('2d').clearRect(0, 0, w, h); c.getContext('2d').drawImage(z, 0, 0); } over(g, c, b);
    } }; while (open.length > 1) { const g = open.pop(); open.at(-1).kids.push(...g.kids); } draw(root.c.getContext('2d'), root.kids); return { c: root.c, skip };
  }
  let box, boxT; const note = t => { if (!box) { box = document.createElement('div'); box.setAttribute('role', 'alert'); box.style.cssText = 'position:fixed;z-index:2147483000;left:50%;top:16px;transform:translateX(-50%);width:min(560px,92vw);background:#21150A;color:#F6D9A8;border:1px solid #E5B97A;border-radius:12px;padding:12px 18px;font:500 15px/1.5 "Plus Jakarta Sans",system-ui,sans-serif;box-shadow:0 14px 34px rgba(0,0,0,.5)'; } box.textContent = t; (document.querySelector('dialog[open]') || document.body).append(box); clearTimeout(boxT); boxT = setTimeout(() => box.remove(), 9000); };
  // clear: giữ nền trong; side: cạnh dài tối đa. Trả { canvas, w, h (cỡ gốc), dpi, mode, clear, skip }
  async function open(file, { clear = false, side = 8000, tell } = {}) {
    const d = await run(file, side, tell); let c, skip = false, hollow = d.clear; if (d.layers) { ({ c, skip } = stack(d)); hollow = true; if (skip) note(`${file.name}: file không kèm ảnh gộp nên đã tự ghép lớp, hiệu ứng và lớp chỉnh màu có thể thiếu. Muốn đúng hẳn, bật Maximize Compatibility trong Photoshop rồi lưu lại.`); } else { c = image(d.px, d.tw, d.th); d.px = null; }
    const k = Math.min(1, side / Math.max(c.width, c.height)); if (k < 1 || hollow && !clear) { const o = cv(c.width * k, c.height * k), x = o.getContext('2d'); if (!clear) { x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height); } x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, o.width, o.height); c.width = 0; c = o; } return { canvas: c, w: d.w, h: d.h, dpi: d.dpi, mode: d.mode, via: d.layers ? 'lop' : 'gop', clear: hollow && clear, skip };
  }
  // Đổi PSD thành file ảnh thường: PNG nếu giữ nền trong, còn lại JPG
  async function toFile(file, o = {}) {
    const r = await open(file, o), png = r.clear, b = await new Promise(y => r.canvas.toBlob(y, png ? 'image/png' : 'image/jpeg', .96)); r.canvas.width = 0; if (!b) throw new Error('Máy không đủ bộ nhớ cho file PSD này.');
    const f = new File([b], file.name.replace(/\.[^.]+$/, '') + (png ? '.png' : '.jpg'), { type: b.type, lastModified: file.lastModified || Date.now() }), dir = (file.webkitRelativePath || '').replace(/[^/]*$/, ''); if (dir) Object.defineProperty(f, 'webkitRelativePath', { value: dir + f.name }); return f;
  }
  async function expand(list, o = {}) { const out = []; for (const f of [...list]) { if (!isPsd(f)) { out.push(f); continue; } o.say?.(`Đang đọc ${f.name}…`); try { out.push(await toFile(f, o)); } catch (e) { console.warn(e); o.warn?.(`${f.name}: ${e.message}`); } } return out; }
  window.docPsd = { isPsd, open, toFile, expand };
})();
