// ===== DỰNG HÌNH TRANG ALBUM =====
// Mọi số đo tính bằng mm, gốc toạ độ ở góc trái trên sau khi xén. Cùng một hàm vẽ cho xem trước lẫn file in.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const isCover = sp => sp.kind === 'bia';

function geoOf(p, sp) {
  const W = p.w, H = p.h, st = styleOf(p), c = isCover(sp), spine = c ? p.spine : 0, bl = c ? p.wrap : p.bleed;
  const min = Math.min(W, H), m = min * .085 * st.mar * (p.mar ?? 1), gap = min / 300 * 3 * st.gap * (p.gap ?? 1);
  const map = (u, L) => u <= 1 ? u * m : u >= 11 ? L - (12 - u) * m : m + (u - 1) * (L - 2 * m) / 10;
  const X = (u, end) => u < 12 || (u === 12 && end) ? map(u, W) : W + spine + map(u - 12, W);
  return { W, H, spine, bl, tw: 2 * W + spine, min, u: min / 100, m, gap, X, Y: v => map(v, H), mid: W + spine / 2 };
}
const EPS = 1e-6, near = (a, b) => Math.abs(a - b) < EPS;
function slotRect(g, s) {
  const [x, y, w, h, f = ''] = s, r = x + w, b = y + h, k = g.gap / 2, tall = near(h, 12);
  const x0 = near(x, 0) ? -g.bl : near(x, 12) ? g.X(12) + (tall ? 0 : k) - (tall && g.spine ? 0 : 0) : g.X(x) + k;
  const x1 = near(r, 24) ? g.tw + g.bl : near(r, 12) ? g.X(12, true) - (tall ? 0 : k) : g.X(r, true) - k;
  const y0 = near(y, 0) ? -g.bl : g.Y(y) + k, y1 = near(b, 12) ? g.H + g.bl : g.Y(b) - k;
  const over = f.includes('o');
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, f, over, bleed: !over && (near(x, 0) || near(r, 24) || near(y, 0) || near(b, 12) || (near(x, 12) && tall) || (near(r, 12) && tall && x < 1)) };
}
// Bố cục tự vẽ nằm ngay trong trang (sp.custom), còn lại tra theo mã
const layoutOf = sp => sp.custom ? { id: 'rieng', n: sp.custom.length, s: sp.custom, t: [], tag: '' } : getLayout(sp.layout) || getLayout('toan-canh');
// Đổi ngược từ mm về lưới 12 x 12, dùng khi kéo khung bằng tay
function unmap(g, v, L) { const m = g.m; return v <= m ? Math.max(0, v / m) : v >= L - m ? Math.min(12, 12 - (L - v) / m) : 1 + (v - m) * 10 / (L - 2 * m); }
const unX = (g, v) => v <= g.W ? unmap(g, v, g.W) : v < g.W + g.spine ? 12 : 12 + unmap(g, v - g.W - g.spine, g.W), unY = (g, v) => unmap(g, v, g.H);

// Kiểu khung bao quanh ảnh: trả về vùng ảnh thật bên trong ô, góc nghiêng và hình cắt
function frameOf(p, sp, r, i, g) {
  const st = styleOf(p), kind = p.frame ?? st.frame, u = g.u;
  const o = { x: r.x, y: r.y, w: r.w, h: r.h, rot: 0, clip: '', kind: r.bleed ? '' : kind };
  if (/[ce]/.test(r.f)) { // khung tròn, bầu dục
    if (r.f.includes('c')) { const d = Math.min(r.w, r.h); o.x += (r.w - d) / 2; o.y += (r.h - d) / 2; o.w = o.h = d; } o.clip = 'oval'; o.kind = 'ring'; o.ring = { x: o.x, y: o.y, w: o.w, h: o.h }; const e = u * 1.1; if (st.frame) { o.x += e; o.y += e; o.w -= 2 * e; o.h -= 2 * e; } else o.ring = null; return o;
  }
  if (r.over) { o.kind = 'inset'; return o; }
  if (/[uar]/.test(r.f)) { o.kind = ''; o.clip = r.f.includes('u') ? 'vien' : r.f.includes('a') ? 'arch' : 'bo'; return o; } // viên thuốc, vòm, bo góc lớn
  if (!o.kind) return o;
  const n = Math.sin((i + 1) * 12.9898 + sp.seed * 78.233) * 43758.5453, rnd = n - Math.floor(n), s = Math.min(r.w, r.h), inset = (l, t, rr, b) => { o.x += l; o.y += t; o.w -= l + rr; o.h -= t + b; };
  if (kind === 'pola') { const e = s * .055; inset(e * 1.4, e * 1.4, e * 1.4, s * .19); o.rot = (rnd - .5) * 5; }
  if (kind === 'tape') { const e = s * .03; inset(e * 1.6, e * 1.8, e * 1.6, e * 1.6); o.rot = (rnd - .5) * 4.4; }
  if (kind === 'film') { const e = clamp(s * .1, u * 1.6, u * 4); if (r.w >= r.h) inset(u * .5, e, u * .5, e); else inset(e, u * .5, e, u * .5); }
  if (kind === 'sticker') { const e = clamp(s * .03, .5, u * 1.2); inset(e * 1.6, e * 1.6, e * 1.6, e * 1.6); o.rot = (rnd - .5) * 2.4; }
  if (kind === 'line') { const e = clamp(s * .035, u * .5, u * 1.3); inset(e, e, e, e); }
  if (kind === 'arch' || kind === 'gothic') { if (r.h > r.w * 1.12) { o.clip = kind; const e = clamp(s * .03, u * .4, u * 1.1); inset(e, e, e, e); } else o.kind = 'line', inset(...Array(4).fill(clamp(s * .035, u * .5, u * 1.2))); }
  if (kind === 'round') o.clip = 'round';
  if (kind === 'mat') { const e = clamp(s * .13, u * 2, u * 7); inset(e, e, e, e); }
  if (kind === 'goc') { const e = u * .7; inset(e, e, e, e); }
  if (kind === 'stamp') { const e = clamp(s * .06, u * 1.5, u * 3); inset(e, e, e, e); }
  if (kind === 'scallop') { const e = clamp(s * .05, u * 1.3, u * 2.6); inset(e, e, e, e); }
  return o;
}
function shapePath(ctx, x, y, w, h, clip, rr) {
  ctx.beginPath();
  if (clip === 'arch') { const r = w / 2; ctx.moveTo(x, y + h); ctx.lineTo(x, y + r); ctx.arc(x + r, y + r, r, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath(); }
  else if (clip === 'gothic') { const t = Math.min(w * .8, h * .45); ctx.moveTo(x, y + h); ctx.lineTo(x, y + t); ctx.quadraticCurveTo(x + w * .06, y + t * .32, x + w / 2, y); ctx.quadraticCurveTo(x + w * .94, y + t * .32, x + w, y + t); ctx.lineTo(x + w, y + h); ctx.closePath(); }
  else if (clip === 'vien') ctx.roundRect(x, y, w, h, Math.min(w, h) / 2);
  else if (clip === 'bo') ctx.roundRect(x, y, w, h, rr * 1.5);
  else if (clip === 'oval') ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  else if (clip === 'round') ctx.roundRect(x, y, w, h, rr);
  else ctx.rect(x, y, w, h);
}
// Vùng ảnh gốc nhìn thấy trong ô
function cropOf(ph, w, h, c) {
  const z = c?.z || 1, s = Math.max(w / ph.w, h / ph.h) * z, sw = Math.min(ph.w, w / s), sh = Math.min(ph.h, h / s);
  const fx = c?.fx ?? ph.fx ?? .5, fy = c?.fy ?? ph.fy ?? .5;
  return { sx: clamp(fx * ph.w - sw / 2, 0, ph.w - sw), sy: clamp(fy * ph.h - sh / 2, 0, ph.h - sh), sw, sh, s };
}

// ---- Màu ảnh theo phong cách: chỉ dùng phép hoà trộn nên trình duyệt nào cũng ra giống nhau ----
let grain = null;
function grainTile() {
  if (grain) return grain;
  grain = document.createElement('canvas'); grain.width = grain.height = 256; const x = grain.getContext('2d'), d = x.createImageData(256, 256);
  let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = 128 + ((s / 2147483647) - .5) * 210; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0); return grain;
}
function toneOver(ctx, tone, x, y, w, h) {
  const fill = (op, c, a = 1) => { ctx.globalCompositeOperation = op; ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const noise = a => { const t = ctx.createPattern(grainTile(), 'repeat'); t.setTransform(new DOMMatrix().scale(.11)); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = a; ctx.fillStyle = t; ctx.fillRect(x, y, w, h); };
  if (tone === 'bw') { fill('saturation', '#808080'); fill('soft-light', '#8a8a8a', .5); noise(.1); }
  if (tone === 'film') { fill('soft-light', '#ffb46b', .28); fill('lighten', '#1c1710'); noise(.16); }
  if (tone === 'fade') { fill('saturation', '#808080', .28); fill('soft-light', '#ffcf9a', .3); fill('lighten', '#2a241d', .9); }
  if (tone === 'cine') { fill('soft-light', '#2b6f86', .22); fill('soft-light', '#f0b070', .16); noise(.07); }
  if (tone === 'cyan') { fill('saturation', '#808080'); fill('color', '#1d649c'); fill('lighten', '#0f3557'); noise(.09); }
  if (tone === 'sepia') { fill('saturation', '#808080'); fill('color', '#a58058', .75); fill('lighten', '#2b2118'); noise(.14); }
  if (tone === 'warm') fill('soft-light', '#ffd9a6', .3);
  if (tone === 'flash') { fill('soft-light', '#ffffff', .22); fill('overlay', '#8a86a0', .22); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
const toneOf = (p, c) => c?.tone ? (c.tone === 'goc' ? '' : c.tone) : p.tone === 'goc' ? '' : p.tone || styleOf(p).tone;

// ---- Chữ ----
const fmtDate = d => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d || ''); return m ? [m[3], m[2], m[1]] : null; };
const initial = s => (s || '').trim().split(/\s+/).pop()?.[0]?.toUpperCase() || '';
function textOf(p, t, i) {
  if (t.s != null) return t.s;
  if (TYPO[t.role]) return TYPO[t.role].s(p);
  const a = p.a.trim(), b = p.b.trim(), d = fmtDate(p.date), names = [a, b].filter(Boolean);
  switch (t.role) {
    case 'names': return names.join(' & ');
    case 'names2': return names.join('\n&\n');
    case 'init': return names.map(initial).join('&');
    case 'date': return d ? d.join('.') : '';
    case 'datebig': return d ? `${d[0]}\n${d[1]}\n${d[2].slice(2)}` : names.map(initial).join('\n');
    case 'place': return p.place.trim();
    case 'small': return [d && d.join('.'), p.place.trim()].filter(Boolean).join(', ') || names.join(' & ');
    case 'lich': return d ? 'lich' : '';
    case 'quote': { const L = styleOf(p).verse ? VERSES : LINES; return L[(t.q || 0) % L.length]; }
  }
  return '';
}
const ROLE = { names: 'h', names2: 'h', init: 'h', datebig: 'h', title: 'h', lich: 'b', quote: 'q', date: 'b', small: 'b', place: 'b', free: 'b' };
function fontOf(p, t) { const f = pairOf(p)[ROLE[t.role] || 'b']; return t.font ? { f: t.font, w: t.w || bestWeight(t.font), i: t.i ?? 0 } : f; }
const bestWeight = f => PAIRS.flatMap(p => [p.h, p.s, p.b, p.q]).find(x => x.f === f)?.w || 400;
const cssFont = (f, px) => `${f.i ? 'italic ' : ''}${f.w} ${px}px "${f.f}", "Be Vietnam Pro", sans-serif`;
// Chữ được dàn ở cỡ lớn rồi thu lại, nhờ vậy xem trước và bản in giống hệt nhau
const TS = 100;
const measurer = document.createElement('canvas').getContext('2d');
function layText(p, sp, t, g, i) {
  if (TYPO[t.role]) return layTypo(p, sp, t, g, i);
  let s = textOf(p, t, i); if (!s) return null;
  const f = fontOf(p, t), al = t.al || 'l', x0 = g.X(t.x), w = g.X(t.x + t.w0, true) - x0, y0 = g.Y(t.y), c = measurer;
  let size = t.size * g.u * (t.k || 1);
  if (t.role === 'lich') return layCalendar(p, t, g, f, x0, y0, w);
  const script = isScript(f), track = t.tr ?? (ROLE[t.role] === 'b' && !t.font && t.role !== 'free' ? .06 : 0);
  if (script && ROLE[t.role] === 'h') size *= 1.25; if (/WindSong/.test(f.f)) size *= .8; if (/Unbounded/.test(f.f)) size *= .62; if (/Anton/.test(f.f)) size *= 1.12; if (/Dela Gothic/.test(f.f)) size *= .66; if (/Bricolage|Tilt Warp|Space Grotesk/.test(f.f)) size *= .84; if (/Big Shoulders|Saira|Grenze/.test(f.f)) size *= 1.2; if (/Square Peg/.test(f.f)) size *= 1.25; if (/Cormorant|Italianno/.test(f.f)) size *= 1.12;
  if (script && t.role === 'datebig') size *= .55; if (script && t.role === 'init') s = s.replace('&', ' & ');
  const sc = size / TS, amp = pairOf(p).s;
  const setF = (ff, m = 1) => { c.font = cssFont(ff, TS * m); c.letterSpacing = track * TS + 'px'; };
  setF(f);
  let lines = [];
  for (const raw of s.split('\n')) { // tự xuống dòng khi câu dài
    if (ROLE[t.role] === 'h' || c.measureText(raw).width * sc <= w) { lines.push(raw); continue; }
    let cur = ''; for (const word of raw.split(' ')) { const n = cur ? cur + ' ' + word : word; if (cur && c.measureText(n).width * sc > w) { lines.push(cur); cur = word; } else cur = n; } lines.push(cur);
  }
  const lh = t.lh || (t.role === 'datebig' ? .92 : ROLE[t.role] === 'h' ? 1.08 : 1.45);
  let max = 0; const L = lines.map(q => { const isAmp = q === '&' && t.role === 'names2', ref = t.role === 'quote' && /^(\d )?\S.* \d+:\d+$/.test(q), m = isAmp ? .62 : ref ? .62 : 1; setF(isAmp ? amp : f, m); const wd = c.measureText(q).width; max = Math.max(max, wd); return { q, m, f: isAmp ? amp : f, wd, isAmp }; });
  const fit = Math.min(1, w / (max * sc || 1)), k = sc * fit; let h = 0;
  for (const q of L) { q.y = h; h += TS * lh * (q.isAmp ? .7 : q.m) * k; }
  const y = (t.f || '').includes('m') ? y0 - h / 2 : y0, dx = (t.dx || 0) * g.u, dy = (t.dy || 0) * g.u;
  const bw = max * k, bx = al === 'c' ? x0 + (w - bw) / 2 : al === 'r' ? x0 + w - bw : x0;
  return { L, k, lh, track, al, x: x0 + dx, w, y: y + dy, h, box: { x: bx + dx, y: y + dy, w: bw, h } };
}
// Tờ lịch tháng cưới, ngày cưới nằm trong trái tim
function layCalendar(p, t, g, f, x0, y0, w0) {
  const [d, m, y] = fmtDate(p.date).map(Number), first = (new Date(y, m - 1, 1).getDay() + 6) % 7, days = new Date(y, m, 0).getDate(), rows = Math.ceil((first + days) / 7), c = Math.min(w0 / 7, g.H * .56 / (rows * .92 + 2.1)) * (t.k || 1), w = c * 7, h = c * (rows * .92 + 2.1), x = x0 + (w0 - w) / 2 + (t.dx || 0) * g.u, yy = y0 + (t.dy || 0) * g.u;
  return { cal: { d, m, yr: y, c, first, days, x, y: yy, f, h: pairOf(p).h }, box: { x, y: yy, w, h } };
}
function drawCalendar(ctx, { d, m, yr, c, first, days, x, y: y0, f, h }, color, accent) {
  const put = (s, px, py, z, ff, col) => { ctx.save(); ctx.translate(px, py); ctx.scale(z / TS, z / TS); ctx.font = cssFont(ff, TS); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, 0, 0); ctx.restore(); };
  put(`Tháng ${m}, ${yr}`, x + c * 3.5, y0 + c * .55, c * .62, h, color); ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach((s, i) => put(s, x + c * (i + .5), y0 + c * 1.6, c * .3, f, accent));
  for (let i = 1; i <= days; i++) { const k = first + i - 1, px = x + c * (k % 7 + .5), py = y0 + c * (2.45 + (k / 7 | 0) * .92); if (i === d) { const s = c * .5; ctx.fillStyle = accent; ctx.beginPath(); ctx.moveTo(px, py + s * .86); ctx.bezierCurveTo(px - s * 1.5, py - s * .1, px - s * .75, py - s * 1.05, px, py - s * .42); ctx.bezierCurveTo(px + s * .75, py - s * 1.05, px + s * 1.5, py - s * .1, px, py + s * .86); ctx.fill(); } put(i, px, py, c * .36, f, i === d ? (lum(accent) > 150 ? '#1d1b19' : '#fff') : color); }
}
const lum = h => { const n = parseInt(h.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; };
function drawText(ctx, o, color, accent, K) {
  if (o.ty) return drawTypo(ctx, o, color, accent, K);
  if (o.cal) return drawCalendar(ctx, o.cal, color, accent);
  ctx.save(); ctx.textBaseline = 'alphabetic';
  for (const q of o.L) {
    ctx.save(); ctx.font = cssFont(q.f, TS * q.m); ctx.letterSpacing = o.track * TS + 'px'; ctx.fillStyle = q.isAmp ? accent : color;
    const w = q.wd * o.k, x = o.al === 'c' ? o.x + (o.w - w) / 2 : o.al === 'r' ? o.x + o.w - w : o.x;
    ctx.translate(x, o.y + q.y + TS * (q.isAmp ? .62 : .8 * q.m + (o.lh - 1) / 2) * o.k); ctx.scale(o.k, o.k); ctx.fillText(q.q, 0, 0); ctx.restore();
  }
  ctx.restore();
}

// ---- Hoạ tiết ----
const DECO = {
  leaf(ctx, x, y, s, a, c) { // nhánh lá mảnh
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.strokeStyle = ctx.fillStyle = c; ctx.lineWidth = s * .012; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * .45, -s * .06, s, s * .16); ctx.stroke();
    for (let i = 1; i < 9; i++) { const t = i / 9, px = 2 * (1 - t) * t * s * .45 + t * t * s, py = -2 * (1 - t) * t * s * .06 + t * t * s * .16, d = i % 2 ? 1 : -1, l = s * (.25 - t * .13); ctx.save(); ctx.translate(px, py); ctx.rotate(d * .85 + t * .35); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(l * .5, -l * .26, l, 0); ctx.quadraticCurveTo(l * .5, l * .26, 0, 0); i % 3 ? ctx.fill() : ctx.stroke(); ctx.restore(); }
    ctx.restore();
  },
  wave(ctx, x, y, w, s, c) { ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = s * .07; ctx.lineCap = 'round'; for (let r = 0; r < 3; r++) { ctx.beginPath(); for (let q = 0; q <= 60; q++) { const px = x + w * q / 60, py = y + r * s * .5 + Math.sin(q / 60 * w / s * 2.6 + r) * s * .16; q ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); } ctx.restore(); },
  hy(ctx, x, y, s, c) { // chữ song hỷ dựng từ nét thẳng, trong khung vuông s x s
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100); ctx.fillStyle = c; const b = (X, Y, W, H) => ctx.fillRect(X, Y, W, H);
    for (const o of [0, 51]) { b(o + 5, 7, 39, 5); b(o + 22, 0, 5, 20); b(o + 9, 18, 31, 5); b(o + 9, 28, 31, 4.5); b(o + 9, 42, 31, 4.5); b(o + 9, 28, 4.5, 18); b(o + 35.5, 28, 4.5, 18); b(o + 14, 47, 4.5, 8); b(o + 31, 47, 4.5, 8); b(o + 9, 68, 31, 5); b(o + 9, 93, 31, 5); b(o + 9, 68, 5, 30); b(o + 35, 68, 5, 30); }
    b(0, 55, 100, 5.5); ctx.restore();
  },
  tile(ctx, x, y, s, c, c2) { // gạch bông
    ctx.save(); ctx.translate(x + s / 2, y + s / 2); ctx.strokeStyle = c; ctx.lineWidth = s * .025; ctx.strokeRect(-s / 2, -s / 2, s, s);
    for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * .2, -s * .2, 0, -s * .42); ctx.quadraticCurveTo(-s * .2, -s * .2, 0, 0); ctx.fill(); ctx.fillStyle = c2; ctx.beginPath(); ctx.moveTo(-s / 2, -s / 2); ctx.lineTo(-s * .2, -s / 2); ctx.arc(-s / 2, -s / 2, s * .3, 0, Math.PI / 2); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(0, 0, s * .07, 0, 7); ctx.fill(); ctx.restore();
  },
  window(ctx, x, y, s, c) { ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = s * .02; for (const k of [0, .1]) { shapePath(ctx, x + s * k * .5, y + s * k, s * (1 - k), s * 1.7 - s * k * 1.5, 'gothic'); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(x + s / 2, y + s * .25); ctx.lineTo(x + s / 2, y + s * 1.6); ctx.moveTo(x + s * .22, y + s * .78); ctx.lineTo(x + s * .78, y + s * .78); ctx.stroke(); ctx.restore(); },
  corner(ctx, x, y, s, fx, fy, c) { ctx.save(); ctx.translate(x, y); ctx.scale(fx, fy); ctx.strokeStyle = c; ctx.lineWidth = s * .025; ctx.beginPath(); ctx.moveTo(0, s); ctx.lineTo(0, 0); ctx.lineTo(s, 0); ctx.moveTo(s * .12, s * .8); ctx.lineTo(s * .12, s * .12); ctx.lineTo(s * .8, s * .12); ctx.moveTo(s * .12, s * .4); ctx.quadraticCurveTo(s * .4, s * .4, s * .4, s * .12); ctx.stroke(); ctx.restore(); },
  lotus(ctx, x, y, s, c) { // sen nhìn nghiêng, gốc ở giữa đáy
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = c; ctx.lineWidth = s * .014; ctx.lineJoin = 'round'; const pet = (a, l, w, f) => { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-w, -l * .35, -w * .8, -l * .8, 0, -l); ctx.bezierCurveTo(w * .8, -l * .8, w, -l * .35, 0, 0); ctx.globalAlpha = f; ctx.fillStyle = c; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke(); ctx.restore(); };
    for (const a of [1.25, .85, .45]) { pet(a, s * (.6 - a * .08), s * .15, .1); pet(-a, s * (.6 - a * .08), s * .15, .1); } pet(0, s * .64, s * .17, .22); ctx.beginPath(); ctx.moveTo(-s * .5, s * .06); ctx.quadraticCurveTo(0, s * .17, s * .5, s * .06); ctx.moveTo(-s * .3, s * .14); ctx.quadraticCurveTo(0, s * .22, s * .3, s * .14); ctx.stroke(); ctx.restore();
  },
  cloud(ctx, x, y, s, c) { // mây cuộn
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = c; ctx.lineWidth = s * .03; ctx.lineCap = 'round'; for (const [a, b, r, m] of [[.2, .3, .17, 1], [.5, .2, .2, 1], [.8, .3, .17, -1]]) for (let q = 0; q < 3; q++) { const e = r * s * (1 - q * .32); ctx.beginPath(); ctx.arc(a * s, b * s, e, m > 0 ? Math.PI * .85 : Math.PI * .1, m > 0 ? Math.PI * (2.05 - q * .1) : Math.PI * (-1.05 + q * .1), m < 0); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-s * .12, s * .48); ctx.lineTo(s * 1.12, s * .48); ctx.moveTo(s * .1, s * .56); ctx.lineTo(s * .9, s * .56); ctx.stroke(); ctx.restore();
  },
  bow(ctx, x, y, s, c) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineWidth = s * .02; for (const k of [-1, 1]) { ctx.save(); ctx.scale(k, 1); ctx.globalAlpha = .85; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(s * .18, -s * .34, s * .52, -s * .34, s * .5, -s * .06); ctx.bezierCurveTo(s * .52, s * .2, s * .2, s * .14, 0, 0); ctx.fill(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * .16, s * .3, s * .36, s * .62); ctx.lineTo(s * .24, s * .58); ctx.lineTo(s * .2, s * .68); ctx.quadraticCurveTo(s * .06, s * .34, 0, 0); ctx.fill(); ctx.restore(); } ctx.beginPath(); ctx.ellipse(0, 0, s * .07, s * .085, 0, 0, 7); ctx.fill(); ctx.restore(); },
  sun(ctx, x, y, s, c) { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = c; ctx.lineWidth = s * .03; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, s * .34, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, s * .25, 0, 7); ctx.stroke(); for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14, r = i % 2 ? .72 : .96; ctx.beginPath(); ctx.moveTo(Math.cos(a) * s * .44, Math.sin(a) * s * .44); ctx.lineTo(Math.cos(a) * s * r, Math.sin(a) * s * r); ctx.stroke(); } ctx.restore(); },
  postmark(ctx, x, y, s, c, txt, f) { ctx.save(); ctx.translate(x, y); ctx.rotate(-.22); ctx.globalAlpha = .75; ctx.strokeStyle = ctx.fillStyle = c; ctx.lineWidth = s * .025; ctx.beginPath(); ctx.arc(0, 0, s * .5, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, s * .36, 0, 7); ctx.stroke(); for (let r = -2; r < 3; r++) { ctx.beginPath(); for (let q = 0; q <= 20; q++) { const px = s * (.54 + q * .035), py = r * s * .15 + Math.sin(q * .9) * s * .03; q ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); } ctx.scale(s * .15 / TS, s * .15 / TS); ctx.font = cssFont(f, TS); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; txt.forEach((q, i) => ctx.fillText(q, 0, (i - (txt.length - 1) / 2) * TS * 1.1)); ctx.restore(); },
  star(ctx, x, y, s, c) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * .13 : s, a = i * Math.PI / 4; ctx.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } ctx.fill(); ctx.restore(); }
};
const hits = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
function drawDeco(ctx, p, sp, i, g, busy, bg) {
  const d = p.deco === false ? '' : styleOf(p).deco, u = g.u, [, ink, acc] = bg; if (!d) return;
  const pad = d === 'folio' ? 0 : 2.5 * u, free = (x, y, w, h) => !busy.some(b => hits({ x: x - pad, y: y - pad, w: w + 2 * pad, h: h + 2 * pad }, b));
  const C = [[0, 0, 1, 1], [g.tw, 0, -1, 1], [0, g.H, 1, -1], [g.tw, g.H, -1, -1]];
  const corner = s => C.filter(([x, y, a, b]) => free(a > 0 ? 0 : x - s, b > 0 ? 0 : y - s, s, s)), pick = (l, k) => l.length ? l[(sp.seed * 97 + k | 0) % l.length] : null;
  if (d === 'folio' && !isCover(sp)) { const y = g.H - g.m * .62, n = [g.X(1), g.tw - g.X(1)]; ctx.font = cssFont(pairOf(p).b, TS); n.forEach((x, k) => { const w = 9 * u; if (!free(k ? x - w : x, y - 2 * u, w, 3 * u)) return; ctx.save(); ctx.translate(x, y); const z = 1.9 * u / TS; ctx.scale(z, z); ctx.fillStyle = ink; ctx.textAlign = k ? 'right' : 'left'; ctx.fillText(String(i * 2 - 1 + k).padStart(2, '0'), 0, 0); ctx.restore(); }); }
  if (d === 'leaf') { const s = 34 * u; [0, 1].forEach(k => { const l = corner(s * .55), c = l[(k * 3 + i) % (l.length || 1)]; if (c && !(k && l.length < 2)) { ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(c[2], c[3]); DECO.leaf(ctx, -2 * u, s * .62, s, -.72, acc); ctx.restore(); } }); }
  if (d === 'wave') { const w = 24 * u, h = 8 * u; for (const [x, y] of [[g.X(1), g.H - g.m - h * .6], [g.tw - g.X(1) - w, g.H - g.m - h * .6], [g.tw - g.X(1) - w, g.m]]) if (free(x, y, w, h)) { DECO.wave(ctx, x, y, w, 4 * u, acc); break; } }
  if (d === 'hy') { const s = 15 * u; for (const x of [g.W / 2 - s / 2, g.tw - g.W / 2 - s / 2]) for (const y of [g.m * 1.3, g.H - g.m * 1.3 - s]) if (free(x - u, y - u, s + 2 * u, s + 2 * u)) { DECO.hy(ctx, x, y, s, acc); return; } }
  if (d === 'tile') { const s = 7.5 * u; for (const y of [0, g.H - s]) for (const [a, b] of [[0, g.W], [g.tw - g.W, g.tw]]) if (free(a, y, b - a, s)) { const n = Math.round((b - a) / s), q = (b - a) / n; for (let k = 0; k < n; k++) DECO.tile(ctx, a + k * q, y ? g.H - q : 0, q, acc, ink); return; } }
  if (d === 'window') { const s = 17 * u; for (const x of [g.W / 2 - s / 2, g.tw - g.W / 2 - s / 2]) for (const y of [g.m * 1.2, g.H - g.m * 1.2 - s * 1.7]) if (free(x, y, s, s * 1.7)) { DECO.window(ctx, x, y, s, acc); return; } }
  if (d === 'corner') { const s = 9 * u, m = g.m * .45; for (const [x, y, a, b] of C) if (free(a > 0 ? m : x - m - s, b > 0 ? m : y - m - s, s, s)) DECO.corner(ctx, x + a * m, y + b * m, s, a, b, acc); }
  if (d === 'star') { const c = pick(corner(13 * u), i); if (c) { DECO.star(ctx, c[0] + c[2] * 7 * u, c[1] + c[3] * 7 * u, 5.5 * u, acc); DECO.star(ctx, c[0] + c[2] * 12.5 * u, c[1] + c[3] * 4 * u, 2.2 * u, ink); } }
  if (d === 'dot') { const c = pick(corner(10 * u), i); if (c) { ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(c[0] + c[2] * 5 * u, c[1] + c[3] * 5 * u, 2.6 * u, 0, 7); ctx.fill(); } }
  const R = rng(1 + Math.floor(sp.seed * 1e6)), inPage = (w, h) => { const l = []; for (const x of [g.W / 2, g.tw - g.W / 2]) for (const y of [g.m * 1.2 + h / 2, g.H - g.m * 1.2 - h / 2]) if (free(x - w / 2, y - h / 2, w, h)) l.push([x, y]); return l; };
  if (d === 'lotus') { const s = 30 * u, c = inPage(s, s * .8)[0]; if (c) DECO.lotus(ctx, c[0], c[1] + s * .3, s, acc); else { const k = pick(corner(13 * u), i); if (k) DECO.lotus(ctx, k[0] + k[2] * 7.5 * u, k[1] + (k[3] > 0 ? 9 : -3.5) * u, 11 * u, acc); } }
  if (d === 'cloud') { const s = 16 * u; for (const [x, y, a, b] of C) if (free(a > 0 ? 0 : x - s * 1.2, b > 0 ? 0 : y - s * .8, s * 1.2, s * .8)) DECO.cloud(ctx, a > 0 ? 1.5 * u : x - s - 1.5 * u, b > 0 ? 1.5 * u : y - s * .6 - 1.5 * u, s, acc); }
  if (d === 'bow') { const s = 17 * u, c = inPage(s * 1.1, s * 1.1)[0]; if (c) DECO.bow(ctx, c[0], c[1] - s * .15, s, acc); else for (const b of busy.filter(b => b.w && b.over === false && !b.bleed).slice(0, 1)) DECO.bow(ctx, b.x + b.w / 2, Math.max(b.y - 2 * u, 3 * u), 7 * u, acc); }
  if (d === 'sun') { const c = pick(corner(20 * u), i); if (c) DECO.sun(ctx, c[0], c[1], 19 * u, acc); }
  if (d === 'postmark') { const s = 17 * u, c = inPage(s * 1.5, s)[i % 2 ? 0 : 1] || inPage(s * 1.5, s)[0], q = fmtDate(p.date); if (c) DECO.postmark(ctx, c[0] - s * .3, c[1], s, acc, [q ? q.slice(0, 2).join('.') : 'CƯỚI', q ? q[2] : ''].filter(Boolean), pairOf(p).b); }
  if (d === 'rules' && !isCover(sp)) { ctx.fillStyle = ink; const y = g.m * .5; for (const [a, b] of [[g.X(1), g.X(11, true)], [g.X(13), g.X(23, true)]]) { if (free(a, y - 2.5 * u - pad, b - a, .1)) { ctx.fillRect(a, y, b - a, .45 * u); ctx.fillRect(a, y + .9 * u, b - a, .12 * u); } if (free(a, g.H - y + pad, b - a, .1)) ctx.fillRect(a, g.H - y, b - a, .12 * u); } }
  if (d === 'gold') { ctx.fillStyle = acc; const c = C[(sp.seed * 97 + i | 0) % 4], n = 90; for (let k = 0; k < n; k++) { const t = Math.pow(R(), 1.8) * 46 * u, a = R() * Math.PI / 2, z = (.25 + R() * 1.5) * u * (1 - t / (70 * u)); ctx.save(); ctx.globalAlpha = .35 + R() * .6; ctx.translate(c[0] + c[2] * Math.cos(a) * t, c[1] + c[3] * Math.sin(a) * t); ctx.rotate(R() * 6); ctx.beginPath(); for (let q = 0; q < 5; q++) ctx.lineTo(Math.cos(q * 1.26) * z * (.5 + R() * .7), Math.sin(q * 1.26) * z * (.5 + R() * .7)); ctx.fill(); ctx.restore(); } }
  if (d === 'sky') { ctx.fillStyle = ctx.strokeStyle = acc; for (let k = 0; k < 70; k++) { ctx.globalAlpha = .25 + R() * .6; ctx.beginPath(); ctx.arc(R() * g.tw, R() * g.H, (.1 + R() * R() * .4) * u, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; const c = inPage(30 * u, 20 * u)[0]; if (c) { const pts = Array.from({ length: 6 }, (_, k) => [c[0] + (k * 6 - 15) * u, c[1] + (R() - .5) * 18 * u]); ctx.lineWidth = .14 * u; ctx.beginPath(); pts.forEach(q => ctx.lineTo(...q)); ctx.stroke(); pts.forEach((q, k) => DECO.star(ctx, ...q, (k % 2 ? 1.3 : 2) * u, acc)); } }
  if (d === 'stripes') { const c = pick(corner(26 * u), i); if (c) ['#d5682a', '#e9a23b', '#8c3b1f'].forEach((q, k) => { ctx.strokeStyle = q; ctx.lineWidth = 3.1 * u; ctx.beginPath(); ctx.arc(c[0], c[1], (21.5 - k * 4.4) * u, 0, 7); ctx.stroke(); }); }
  if (d === 'stones') { const l = corner(24 * u).slice(0, 2), cs = ['#e07a5f', '#3d8b7d', '#f2b84b', '#2f3a3a', '#8fb8c9', '#d9a5a0']; for (const c of l) for (let k = 0; k < 13; k++) { const a = .1 + (k % 4) * .43 + R() * .15, t = (3 + (k / 4 | 0) * 6.5 + R() * 3) * u, z = (1.2 + R() * 1.9) * u; ctx.save(); ctx.translate(c[0] + c[2] * Math.cos(a) * t, c[1] + c[3] * Math.sin(a) * t); ctx.rotate(R() * 6); ctx.fillStyle = cs[k % 6]; ctx.beginPath(); for (let q = 0; q < 5; q++) { const e = q * 1.257, y = z * (.65 + R() * .5); ctx.lineTo(Math.cos(e) * y, Math.sin(e) * y); } ctx.fill(); ctx.restore(); } }
  if (d === 'dash') { const c = pick(corner(16 * u), i); if (c) { ctx.save(); ctx.strokeStyle = acc; ctx.lineWidth = .35 * u; ctx.lineCap = 'round'; ctx.setLineDash([1.4 * u, 1.3 * u]); ctx.beginPath(); ctx.arc(c[0], c[1], 13 * u, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(c[0], c[1], 10 * u, 0, 7); ctx.stroke(); ctx.restore(); } }
}

const bgOf = (p, sp, i) => {
  const st = styleOf(p), b = st.bg[sp.bg != null && sp.bg < st.bg.length ? sp.bg : isCover(sp) ? 0 : st.alt[Math.max(0, i - 1) % st.alt.length]];
  if (!sp.paper) return b;
  const n = parseInt(sp.paper.slice(1), 16), lum = ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11);
  return [sp.paper, lum > 140 ? '#1d1b19' : '#ffffff', b[2]];
};

// Danh sách bước vẽ. Bước có "ph" cần ảnh gốc, khi xuất file thì giải nén từng ảnh rồi bỏ ngay cho nhẹ máy.
function planSpread(p, sp, i, photoOf, ghost) {
  const g = geoOf(p, sp), l = layoutOf(sp), bg = bgOf(p, sp, i), [paper, ink, acc] = bg, steps = [], slots = [], texts = [], u = g.u;
  const add = (run, ph, crop) => steps.push({ run, ph, crop });
  l.s.forEach((s, k) => { const r = slotRect(g, s), fr = frameOf(p, sp, r, k, g); slots.push({ r, fr, k, c: sp.ph[k] || null }); });
  sp.tx.forEach((t, k) => { if (t.off) return; const o = layText(p, sp, t, g, i); if (o) texts.push({ t, k, o }); });
  add(ctx => {
    ctx.fillStyle = paper; ctx.fillRect(-g.bl, -g.bl, g.tw + 2 * g.bl, g.H + 2 * g.bl);
    drawDeco(ctx, p, sp, i, g, [...slots.map(s => s.r), ...texts.map(t => t.o.box)], bg);
    if (isCover(sp) && g.spine >= 8 && !slots.some(s => s.r.x < g.W && s.r.x + s.r.w > g.W + g.spine)) { // tên trên gáy
      const s = [p.a, p.b].filter(Boolean).join(' & '); if (s) { const f = pairOf(p).b, z = Math.min(g.spine * .42, 3.2 * u) / TS; ctx.save(); ctx.translate(g.mid, g.H / 2); ctx.rotate(Math.PI / 2); ctx.scale(z, z); ctx.font = cssFont(f, TS); ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, 0); ctx.restore(); }
    }
  });
  const mo = l.mo && slots.map(s => s.c && photoOf(s.c.p)).find(Boolean); // nền mờ: phóng ảnh đầu tiên lên cả trang, thu rất nhỏ rồi kéo to nên máy nào cũng ra giống nhau
  if (mo) steps.push({ nen: 1, ph: mo, run: (ctx, img) => { if (!img) return; const W = g.tw + 2 * g.bl, H = g.H + 2 * g.bl, q = cropOf(mo, W, H), k = img.width / mo.w; let a = document.createElement('canvas'); a.width = 24; a.height = Math.max(2, Math.round(24 * H / W)); let x = a.getContext('2d'); x.imageSmoothingQuality = 'high'; const m = document.createElement('canvas'); m.width = 192; m.height = a.height * 8; const y = m.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(img, q.sx * k, q.sy * k, q.sw * k, q.sh * k, 0, 0, m.width, m.height); x.drawImage(m, 0, 0, a.width, a.height); for (const z of [2, 2, 2, 2]) { const b = document.createElement('canvas'); b.width = a.width * z; b.height = a.height * z; const c = b.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(a, 0, 0, b.width, b.height); a = b; } ctx.imageSmoothingQuality = 'high'; ctx.drawImage(a, -g.bl, -g.bl, W, H); ctx.fillStyle = 'rgba(24,18,14,.36)'; ctx.fillRect(-g.bl, -g.bl, W, H); } });
  const viet = ({ t, o }) => (ctx, _, K) => { if ((t.f || '').includes('x') && slots.some(s => s.c)) { const T = lum(paper) > 128; ctx.globalCompositeOperation = 'difference'; return drawText(ctx, o, t.color || (T ? '#f4f4f4' : '#ffffff'), '#ffffff', K); } const v = (t.f || '').includes('v'); if (v && slots.some(s => s.c)) { ctx.shadowColor = 'rgba(15,8,4,.55)'; ctx.shadowBlur = 2.2 * u * K; } drawText(ctx, o, t.color || (v && slots.some(s => s.c) ? '#ffffff' : t.role === 'date' && !v ? acc : ink), t.color || (v ? '#ffffff' : acc), K); };
  texts.forEach(q => { if ((q.t.f || '').includes('d')) add(viet(q)); }); // chữ nằm dưới ảnh
  slots.forEach(({ r, fr, k, c }) => {
    const ph = c && photoOf(c.p), crop = ph && cropOf(ph, fr.w, fr.h, c);
    add((ctx, img, K) => {
      const cx = r.x + r.w / 2, cy = r.y + r.h / 2, shadow = (b, y, a) => { ctx.shadowColor = `rgba(20,14,8,${a})`; ctx.shadowBlur = b * u * K; ctx.shadowOffsetY = y * u * K; }, clear = () => { ctx.shadowColor = 'transparent'; };
      ctx.save(); if (fr.rot) { ctx.translate(cx, cy); ctx.rotate(fr.rot * Math.PI / 180); ctx.translate(-cx, -cy); }
      if (fr.kind === 'pola') { shadow(1.6, .5, .3); ctx.fillStyle = '#fdfcf9'; ctx.fillRect(r.x, r.y, r.w, r.h); clear(); }
      if (fr.kind === 'tape') { shadow(1.1, .35, .28); ctx.fillStyle = '#fffdf8'; ctx.fillRect(r.x, r.y, r.w, r.h); clear(); }
      if (fr.kind === 'film') { ctx.fillStyle = '#0b0a09'; ctx.fillRect(r.x, r.y, r.w, r.h); filmHoles(ctx, r, fr, bg); }
      if (fr.kind === 'sticker') { shadow(.9, .3, .3); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, u * 1.1); ctx.fill(); clear(); }
      if (fr.kind === 'inset') { const e = u * .9; shadow(1.2, .3, .3); ctx.fillStyle = '#fff'; ctx.fillRect(r.x - e, r.y - e, r.w + 2 * e, r.h + 2 * e); clear(); }
      if (fr.kind === 'mat') { shadow(1.6, .7, .32); ctx.fillStyle = '#17161a'; ctx.fillRect(r.x, r.y, r.w, r.h); clear(); const e = clamp(Math.min(r.w, r.h) * .018, .35 * u, .9 * u); ctx.fillStyle = '#fdfdfb'; ctx.fillRect(r.x + e, r.y + e, r.w - 2 * e, r.h - 2 * e); ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.fillRect(fr.x - .18 * u, fr.y - .18 * u, fr.w + .36 * u, fr.h + .36 * u); }
      if (fr.kind === 'goc') { shadow(.8, .3, .4); ctx.fillStyle = '#fbf6ea'; ctx.fillRect(r.x, r.y, r.w, r.h); clear(); }
      if (fr.kind === 'ring' && fr.ring) { ctx.strokeStyle = acc; ctx.lineWidth = u * .18; shapePath(ctx, fr.ring.x, fr.ring.y, fr.ring.w, fr.ring.h, 'oval'); ctx.stroke(); }
      if (fr.kind === 'stamp' || fr.kind === 'scallop') { // viền răng cưa con tem, viền lượn sóng
        const st = fr.kind === 'stamp', e = fr.x - r.x, q = st ? e * .95 : e * 1.5, nx = Math.max(3, Math.round((r.w - (st ? 0 : e)) / q)), ny = Math.max(3, Math.round((r.h - (st ? 0 : e)) / q)); ctx.fillStyle = st ? '#fdfaf2' : lum(paper) > 235 ? '#f7dcdc' : '#fffdfa'; shadow(.8, .25, .2); ctx.beginPath();
        if (st) { ctx.fillRect(r.x, r.y, r.w, r.h); clear(); const h = e * .3; ctx.fillStyle = paper; ctx.beginPath(); for (let i = 0; i <= nx; i++) for (const Y of [r.y, r.y + r.h]) { const X = r.x + r.w * i / nx; ctx.moveTo(X + h, Y); ctx.arc(X, Y, h, 0, Math.PI * 2); } for (let i = 1; i < ny; i++) for (const X of [r.x, r.x + r.w]) { const Y = r.y + r.h * i / ny; ctx.moveTo(X + h, Y); ctx.arc(X, Y, h, 0, Math.PI * 2); } ctx.fill(); }
        else { const z = e / 2, W = r.w - e, H = r.h - e, a = W / nx, b = H / ny; ctx.rect(r.x + z, r.y + z, W, H); for (let i = 0; i < nx; i++) for (const Y of [r.y + z, r.y + z + H]) { const X = r.x + z + a * (i + .5); ctx.moveTo(X + a / 2, Y); ctx.ellipse(X, Y, a / 2, z, 0, 0, Math.PI * 2); } for (let i = 0; i < ny; i++) for (const X of [r.x + z, r.x + z + W]) { const Y = r.y + z + b * (i + .5); ctx.moveTo(X + z, Y); ctx.ellipse(X, Y, z, b / 2, 0, 0, Math.PI * 2); } ctx.fill(); clear(); }
      }
      if (['line', 'arch', 'gothic'].includes(fr.kind)) { ctx.strokeStyle = acc; ctx.lineWidth = u * .16; shapePath(ctx, r.x, r.y, r.w, r.h, fr.clip); ctx.stroke(); }
      ctx.save(); shapePath(ctx, fr.x, fr.y, fr.w, fr.h, fr.clip, u * 1.8); ctx.clip();
      if (img) { const q = img.width / ph.w; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, crop.sx * q, crop.sy * q, crop.sw * q, crop.sh * q, fr.x, fr.y, fr.w, fr.h); toneOver(ctx, toneOf(p, c), fr.x, fr.y, fr.w, fr.h); }
      else if (ghost) { ctx.fillStyle = ink; ctx.globalAlpha = .1; ctx.fillRect(fr.x, fr.y, fr.w, fr.h); ctx.globalAlpha = .45; ctx.lineWidth = u * .3; ctx.strokeStyle = ink; const z = Math.min(fr.w, fr.h) * .08, mx = fr.x + fr.w / 2, my = fr.y + fr.h / 2; ctx.beginPath(); ctx.moveTo(mx - z, my); ctx.lineTo(mx + z, my); ctx.moveTo(mx, my - z); ctx.lineTo(mx, my + z); ctx.stroke(); ctx.globalAlpha = 1; }
      if (img && texts.some(t => (t.t.f || '').includes('v'))) for (const m of r.f) { // phủ tối cho chữ dễ đọc
        if (!'btf'.includes(m)) continue; const gr = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
        if (m === 'b') { gr.addColorStop(.5, 'rgba(12,8,5,0)'); gr.addColorStop(1, 'rgba(12,8,5,.68)'); } if (m === 't') { gr.addColorStop(0, 'rgba(12,8,5,.42)'); gr.addColorStop(.55, 'rgba(12,8,5,0)'); } if (m === 'f') { gr.addColorStop(0, 'rgba(12,8,5,.3)'); gr.addColorStop(1, 'rgba(12,8,5,.42)'); }
        ctx.fillStyle = gr; ctx.fillRect(r.x, r.y, r.w, r.h);
      }
      ctx.restore();
      if (fr.kind === 'goc') for (const [X, Y, a, b] of [[r.x, r.y, 1, 1], [r.x + r.w, r.y, -1, 1], [r.x, r.y + r.h, 1, -1], [r.x + r.w, r.y + r.h, -1, -1]]) { const z = clamp(Math.min(r.w, r.h) * .12, 2.4 * u, 5 * u), e = .5 * u; ctx.fillStyle = acc; ctx.beginPath(); ctx.moveTo(X - a * e, Y - b * e); ctx.lineTo(X + a * z, Y - b * e); ctx.lineTo(X - a * e, Y + b * z); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = .1 * u; ctx.beginPath(); ctx.moveTo(X + a * z * .72, Y - b * e); ctx.lineTo(X - a * e, Y + b * z * .72); ctx.stroke(); }
      if (fr.kind === 'tape') for (const [x, a] of r.w > r.h * 1.5 ? [[.12, -.5], [.88, .45]] : [[.5, .06]]) { ctx.save(); ctx.translate(r.x + r.w * x, r.y + u * .2); ctx.rotate(a); ctx.fillStyle = acc; ctx.globalAlpha = .42; const tw = clamp(r.w * .26, 5 * u, 11 * u), th = u * 2.6; ctx.fillRect(-tw / 2, -th / 2, tw, th); ctx.globalAlpha = .12; ctx.fillStyle = '#fff'; for (let q = 0; q < 5; q++) ctx.fillRect(-tw / 2 + q * tw / 5, -th / 2, tw / 10, th); ctx.restore(); }
      ctx.restore();
    }, ph, crop && { ...crop, w: fr.w, h: fr.h });
  });
  if (styleOf(p).stamp && fmtDate(p.date) && !isCover(sp)) add(ctx => { // dấu ngày màu cam như máy phim, đóng ở ảnh lớn nhất trong trang
    const s = slots.filter(q => q.c && !q.fr.clip).sort((a, b) => b.fr.w * b.fr.h - a.fr.w * a.fr.h)[0]; if (!s) return; const [d, m, y] = fmtDate(p.date), z = clamp(Math.min(s.fr.w, s.fr.h) * .045, 1.6 * u, 3 * u), x = Math.min(s.fr.x + s.fr.w, g.tw) - z * 1.3, Y = Math.min(s.fr.y + s.fr.h, g.H) - z * 1.2;
    ctx.translate(x, Y); ctx.scale(z / TS, z / TS); ctx.font = `700 ${TS}px "Cousine", monospace`; ctx.textAlign = 'right'; ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(120,30,0,.5)'; ctx.strokeText(`${+d} ${+m} '${y.slice(2)}`, 0, 0); ctx.fillStyle = '#ffb45c'; ctx.fillText(`${+d} ${+m} '${y.slice(2)}`, 0, 0);
  });
  texts.forEach(q => { if (!(q.t.f || '').includes('d')) add(viet(q)); });
  return { g, slots, texts, steps, bg };
}
function filmHoles(ctx, r, fr, bg) {
  const land = r.w >= r.h, e = land ? fr.y - r.y : fr.x - r.x, L = land ? r.w : r.h, n = Math.max(4, Math.round(L / (e * 1.05))), q = L / n, a = e * .5, b = e * .42; ctx.fillStyle = parseInt(bg[0].slice(1, 3), 16) < 90 ? '#d8d1c4' : bg[0]; ctx.beginPath();
  for (let i = 0; i < n; i++) { const t = (i + .5) * q - b / 2, d = (e - a) / 2; if (land) { ctx.roundRect(r.x + t, r.y + d, b, a, b * .25); ctx.roundRect(r.x + t, r.y + r.h - d - a, b, a, b * .25); } else { ctx.roundRect(r.x + d, r.y + t, a, b, b * .25); ctx.roundRect(r.x + r.w - d - a, r.y + t, a, b, b * .25); } }
  ctx.fill();
}
// Vẽ nhanh để xem trước: rect = vùng cần thấy (mm), imgOf(ph) trả ảnh có sẵn
function paintSpread(ctx, p, sp, i, photoOf, imgOf, view, pxW, ghost) {
  const pl = planSpread(p, sp, i, photoOf, ghost), v = view || { x: 0, y: 0, w: pl.g.tw, h: pl.g.H }, K = pxW / v.w;
  ctx.canvas.width = Math.round(pxW); ctx.canvas.height = Math.round(v.h * K);
  ctx.setTransform(K, 0, 0, K, -v.x * K, -v.y * K);
  for (const s of pl.steps) { ctx.save(); s.run(ctx, s.ph ? imgOf(s.ph) : null, K); ctx.restore(); }
  return pl;
}
const fontReady = new Set();
async function loadFonts(p, more = []) { // tải đúng những kiểu chữ album đang dùng
  const q = pairOf(p), l = [q.h, q.s, q.b, q.q, F('Be Vietnam Pro', 400), ...more, ...p.spreads.flatMap(s => [...typoFonts(s.tx), ...s.tx.filter(t => t.font).map(t => fontOf(p, t))])];
  await Promise.all(l.map(async f => { const k = cssFont(f, 20); if (fontReady.has(k)) return; try { await document.fonts.load(k, 'Aăđếợ &1'); fontReady.add(k); } catch (e) { /* mất mạng thì dùng chữ thay thế */ } }));
}
