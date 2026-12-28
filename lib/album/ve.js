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
const layoutOf = sp => LAYOUTS.get(sp.layout) || LAYOUTS.get('toan-canh');

// Kiểu khung bao quanh ảnh: trả về vùng ảnh thật bên trong ô, góc nghiêng và hình cắt
function frameOf(p, sp, r, i, g) {
  const st = styleOf(p), kind = p.frame ?? st.frame, u = g.u;
  const o = { x: r.x, y: r.y, w: r.w, h: r.h, rot: 0, clip: '', kind: r.bleed ? '' : kind };
  if (r.over) { o.kind = 'inset'; return o; }
  if (!o.kind) return o;
  const n = Math.sin((i + 1) * 12.9898 + sp.seed * 78.233) * 43758.5453, rnd = n - Math.floor(n), s = Math.min(r.w, r.h), inset = (l, t, rr, b) => { o.x += l; o.y += t; o.w -= l + rr; o.h -= t + b; };
  if (kind === 'pola') { const e = s * .055; inset(e * 1.4, e * 1.4, e * 1.4, s * .19); o.rot = (rnd - .5) * 5; }
  if (kind === 'tape') { const e = s * .03; inset(e * 1.6, e * 1.8, e * 1.6, e * 1.6); o.rot = (rnd - .5) * 4.4; }
  if (kind === 'film') { const e = clamp(s * .1, u * 1.6, u * 4); if (r.w >= r.h) inset(u * .5, e, u * .5, e); else inset(e, u * .5, e, u * .5); }
  if (kind === 'sticker') { const e = clamp(s * .03, .5, u * 1.2); inset(e * 1.6, e * 1.6, e * 1.6, e * 1.6); o.rot = (rnd - .5) * 2.4; }
  if (kind === 'line') { const e = clamp(s * .035, u * .5, u * 1.3); inset(e, e, e, e); }
  if (kind === 'arch' || kind === 'gothic') { if (r.h > r.w * 1.12) { o.clip = kind; const e = clamp(s * .03, u * .4, u * 1.1); inset(e, e, e, e); } else o.kind = 'line', inset(...Array(4).fill(clamp(s * .035, u * .5, u * 1.2))); }
  if (kind === 'round') o.clip = 'round';
  return o;
}
function shapePath(ctx, x, y, w, h, clip, rr) {
  ctx.beginPath();
  if (clip === 'arch') { const r = w / 2; ctx.moveTo(x, y + h); ctx.lineTo(x, y + r); ctx.arc(x + r, y + r, r, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath(); }
  else if (clip === 'gothic') { const t = Math.min(w * .8, h * .45); ctx.moveTo(x, y + h); ctx.lineTo(x, y + t); ctx.quadraticCurveTo(x + w * .06, y + t * .32, x + w / 2, y); ctx.quadraticCurveTo(x + w * .94, y + t * .32, x + w, y + t); ctx.lineTo(x + w, y + h); ctx.closePath(); }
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
  const a = p.a.trim(), b = p.b.trim(), d = fmtDate(p.date), names = [a, b].filter(Boolean);
  switch (t.role) {
    case 'names': return names.join(' & ');
    case 'names2': return names.join('\n&\n');
    case 'init': return names.map(initial).join('&');
    case 'date': return d ? d.join('.') : '';
    case 'datebig': return d ? `${d[0]}\n${d[1]}\n${d[2].slice(2)}` : names.map(initial).join('\n');
    case 'place': return p.place.trim();
    case 'small': return [d && d.join('.'), p.place.trim()].filter(Boolean).join(', ') || names.join(' & ');
    case 'quote': { const L = styleOf(p).verse ? VERSES : LINES; return L[(t.q || 0) % L.length]; }
  }
  return '';
}
const ROLE = { names: 'h', names2: 'h', init: 'h', datebig: 'h', title: 'h', quote: 'q', date: 'b', small: 'b', place: 'b', free: 'b' };
function fontOf(p, t) { const f = pairOf(p)[ROLE[t.role] || 'b']; return t.font ? { f: t.font, w: t.w || bestWeight(t.font), i: t.i ?? 0 } : f; }
const bestWeight = f => PAIRS.flatMap(p => [p.h, p.s, p.b, p.q]).find(x => x.f === f)?.w || 400;
const cssFont = (f, px) => `${f.i ? 'italic ' : ''}${f.w} ${px}px "${f.f}", "Be Vietnam Pro", sans-serif`;
// Chữ được dàn ở cỡ lớn rồi thu lại, nhờ vậy xem trước và bản in giống hệt nhau
const TS = 100;
const measurer = document.createElement('canvas').getContext('2d');
function layText(p, sp, t, g, i) {
  let s = textOf(p, t, i); if (!s) return null;
  const f = fontOf(p, t), al = t.al || 'l', x0 = g.X(t.x), w = g.X(t.x + t.w0, true) - x0, y0 = g.Y(t.y), c = measurer;
  let size = t.size * g.u * (t.k || 1);
  const script = /Vibes|Brush|Allura|Wind|Italianno|Ephesis|Script|Ballet|Charm/.test(f.f), track = t.tr ?? (ROLE[t.role] === 'b' && !t.font && t.role !== 'free' ? .06 : 0);
  if (script && ROLE[t.role] === 'h') size *= 1.25; if (/WindSong/.test(f.f)) size *= .8; if (/Unbounded/.test(f.f)) size *= .62; if (/Anton/.test(f.f)) size *= 1.12; if (/Cormorant|Italianno/.test(f.f)) size *= 1.12;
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
function drawText(ctx, o, color, accent, K) {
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
      if (fr.kind === 'tape') for (const [x, a] of r.w > r.h * 1.5 ? [[.12, -.5], [.88, .45]] : [[.5, .06]]) { ctx.save(); ctx.translate(r.x + r.w * x, r.y + u * .2); ctx.rotate(a); ctx.fillStyle = acc; ctx.globalAlpha = .42; const tw = clamp(r.w * .26, 5 * u, 11 * u), th = u * 2.6; ctx.fillRect(-tw / 2, -th / 2, tw, th); ctx.globalAlpha = .12; ctx.fillStyle = '#fff'; for (let q = 0; q < 5; q++) ctx.fillRect(-tw / 2 + q * tw / 5, -th / 2, tw / 10, th); ctx.restore(); }
      ctx.restore();
    }, ph, crop && { ...crop, w: fr.w, h: fr.h });
  });
  texts.forEach(({ t, o }) => add((ctx, _, K) => { const v = (t.f || '').includes('v'); if (v && slots.some(s => s.c)) { ctx.shadowColor = 'rgba(15,8,4,.55)'; ctx.shadowBlur = 2.2 * u * K; } drawText(ctx, o, t.color || (v && slots.some(s => s.c) ? '#ffffff' : t.role === 'date' && !v ? acc : ink), t.color || (v ? '#ffffff' : acc), K); }));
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
  const q = pairOf(p), l = [q.h, q.s, q.b, q.q, F('Be Vietnam Pro', 400), ...more, ...p.spreads.flatMap(s => s.tx.filter(t => t.font).map(t => fontOf(p, t)))];
  await Promise.all(l.map(async f => { const k = cssFont(f, 20); if (fontReady.has(k)) return; try { await document.fonts.load(k, 'Aăđếợ &1'); fontReady.add(k); } catch (e) { /* mất mạng thì dùng chữ thay thế */ } }));
}
