// ===== TỰ DÀN ALBUM: chia ảnh vào từng trang đôi và chọn bố cục ít cắt ảnh nhất =====
const uid = () => Math.random().toString(36).slice(2, 10);
function txOf(l, q) { return (l.t || []).map(([role, x, y, w0, size, al, f = '', h0]) => ({ role, x, y, w0, size, al, f, ...(h0 ? { h0 } : {}), ...(role === 'quote' ? { q } : {}) })); }
// Đổi bố cục mà giữ lại câu chữ đã sửa tay
function setLayout(sp, id, q = 0) {
  const old = sp.tx, l = getLayout(id); sp.layout = id; delete sp.custom;
  sp.tx = [...txOf(l, old.find(t => t.role === 'quote')?.q ?? q).map(t => { const o = old.find(x => x.role === t.role && (x.s != null || x.font || x.color) && !x.them); return o ? { ...t, s: o.s, font: o.font, w: o.w, i: o.i, color: o.color } : t; }), ...old.filter(t => t.role === 'free' || t.role === 'title' || t.them)];
  while (sp.ph.length < l.n) sp.ph.push(null);
}
const rectCache = new Map();
function rectsOf(p, kind, l) {
  const k = [p.w, p.h, p.spine, p.wrap, p.bleed, p.style, p.gap, p.mar, kind, l.id].join();
  if (!rectCache.has(k)) { if (rectCache.size > 9000) rectCache.clear(); const g = geoOf(p, { kind }); rectCache.set(k, l.s.map(s => slotRect(g, s))); }
  return rectCache.get(k);
}
function facesHurt(ph, r, g, c) { // mặt bị cắt mất hoặc nằm đúng gáy
  if (!ph.faces?.length) return 0; const q = cropOf(ph, r.w, r.h, c); let bad = 0;
  for (const [x, y, w, h] of ph.faces) {
    const a = (x * ph.w - q.sx) * q.s, b = (y * ph.h - q.sy) * q.s, fw = w * ph.w * q.s, fh = h * ph.h * q.s;
    if (a < -fw * .1 || b < -fh * .15 || a + fw > r.w + fw * .1 || b + fh > r.h + fh * .1) bad += 1;
    const L = r.x + a, R = L + fw; if (r.x < g.W && r.x + r.w > g.W + g.spine && L < g.W + g.spine + 2 && R > g.W - 2) bad += 1.4;
  }
  return bad;
}
function fitCost(ph, r, g, page) {
  const a = ph.w / ph.h, b = r.w / r.h, loss = 1 - Math.min(a / b, b / a), dpi = ph.w && Math.min(ph.w / r.w, ph.h / r.h) * 25.4;
  return loss * loss * 3.4 + loss * .5 + Math.max(0, loss - .48) * 9 + facesHurt(ph, r, g) + (dpi < 130 ? (130 - dpi) / 90 : 0) - (ph.heart ? 1.5 * r.w * r.h / page : 0);
}
function assign(p, kind, l, phs) {
  const g = geoOf(p, { kind }), R = rectsOf(p, kind, l), page = p.w * p.h * 2, n = phs.length, C = phs.map(a => R.map(r => fitCost(a, r, g, page))), o = phs.map((_, i) => i);
  for (let pass = 0; pass < 3; pass++) { let ch = false; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (C[o[i]][j] + C[o[j]][i] < C[o[i]][i] + C[o[j]][j] - 1e-6) { [o[i], o[j]] = [o[j], o[i]]; ch = true; } if (!ch) break; }
  return { o: o.map(i => phs[i]), cost: o.reduce((s, x, i) => s + C[x][i], 0) / (n || 1) };
}
// Ảnh nhỏ đè lên ảnh lớn: tránh che mặt người ở ảnh bên dưới
function coverFaces(p, l, o) {
  const top = l.s.map((s, i) => (s[4] || '').includes('o') ? i : -1).filter(i => i >= 0), ty = l.t.filter(t => /[vx]/.test(t[6] || '') || t[0] === 'ty-bang'); if (!top.length && !ty.length) return 0;
  const R = rectsOf(p, 'trang', l), g = ty.length && geoOf(p, { kind: 'trang' }), chu = ty.map(t => { const x = g.X(t[1]), y = g.Y(t[2]); return { x, y, w: g.X(t[1] + t[3], true) - x, h: t[7] ? g.Y(t[2] + t[7]) - y : t[4] * g.u * 1.6 }; }); let bad = 0;
  o.forEach((a, i) => { if (top.includes(i) || !a.faces?.length) return; const r = R[i], q = cropOf(a, r.w, r.h); for (const [x, y, w, h] of a.faces) { const f = { x: r.x + (x * a.w - q.sx) * q.s, y: r.y + (y * a.h - q.sy) * q.s, w: w * a.w * q.s, h: h * a.h * q.s }; if (top.some(t => hits(f, R[t]))) bad++; if (chu.some(q => hits({ x: f.x + f.w * .2, y: f.y + f.h * .25, w: f.w * .6, h: f.h * .5 }, q))) bad += .8; } });
  return bad;
}
// Xếp hạng bố cục cho một nhóm ảnh
function rankLayouts(p, phs, { recent = [], text = null, rnd = null } = {}) {
  const { like, story, chu } = styleOf(p), out = [], daDung = recent.flatMap(id => LAYOUTS.get(id)?.t.map(t => t[0]).filter(r => TYPO[r]) || []);
  for (const l of BY_N[phs.length] || []) {
    const hasPageText = l.tag.includes('t'), hasText = l.t.length > 0;
    if (text === true && !hasPageText || text === false && hasText) continue;
    const a = assign(p, 'trang', l, phs); let c = a.cost + coverFaces(p, l, a.o) * 1.5;
    for (const f of like) if (l.tag.includes(f)) c -= f === 'n' ? .55 : 'jmdv'.includes(f) ? .6 : f === 'k' ? .24 : .07;
    if (story && l.s.some(q => /[ceo]/.test(q[4] || ''))) c += .8; // phóng sự không dùng khung tròn, ảnh chồng
    const ty = l.t.filter(t => TYPO[t[0]]); if (ty.length && !chu) c += 1.4; else for (const t of ty) c += daDung.filter(r => r === t[0]).length * .55; // chữ trang trí chỉ tự chọn cho mẫu hiện đại, tránh lặp kiểu
    if (l.tag.includes('k')) c += !chu ? .5 : l.id.includes('+') ? 0 : -.2;
    if (/^(.+)\+\1$/.test(l.id)) c -= .03;
    const at = recent.lastIndexOf(l.id); if (at >= 0) c += .5; else if (recent.slice(-3).some(q => q.split('+').some(k => l.id.split('+').includes(k)))) c += .12;
    if (rnd) c += rnd() * .16;
    out.push({ l, c, o: a.o });
  }
  return out.sort((x, y) => x.c - y.c);
}
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function newSpread(kind = 'trang') { return { id: uid(), kind, layout: 'toan-canh', seed: Math.random(), ph: [], tx: [] }; }
const put = phs => phs.map(a => ({ p: a.id }));

function pickCover(p, photos) {
  const id = p.coverLayout || 'bia:' + styleOf(p).cv, l = LAYOUTS.get(id), g = geoOf(p, { kind: 'bia' });
  const R = l.s.length ? slotRect(g, l.s[0]) : { x: 0, y: 0, w: p.w, h: p.h }, page = p.w * p.h;
  const sc = a => fitCost(a, R, g, page) - (a.faces?.length === 2 ? .7 : a.faces?.length === 1 ? .2 : 0) + (a.faces?.length > 4 ? .5 : 0) - (a.heart ? 1 : 0);
  return [...photos].sort((a, b) => sc(a) - sc(b));
}
function makeCover(p, photos) {
  const sp = newSpread('bia'), id = p.coverLayout || 'bia:' + styleOf(p).cv; setLayout(sp, id); sp.ph = put(pickCover(p, photos).slice(0, LAYOUTS.get(id).n)); headroom(p, sp, photos); return sp;
}
// Bìa tạp chí có tên to ở nửa trên: kéo ảnh xuống để chữ không đè lên mặt
function headroom(p, sp, photos) {
  const c = sp.ph[0], a = c && photos.find(x => x.id === c.p); if (sp.layout !== 'bia:tapchi' || !a?.faces?.length) return;
  const r = slotRect(geoOf(p, sp), layoutOf(sp).s[0]), q = cropOf(a, r.w, r.h), top = Math.min(...a.faces.map(f => f[1])) * a.h; c.fy = clamp((top - q.sh * .5 + q.sh / 2) / a.h, q.sh / 2 / a.h, 1);
}
function autoBuild(p, photos, seed = Math.floor(Math.random() * 1e6) + 1) {
  const rnd = rng(seed), list = [...photos], out = [makeCover(p, list)], recent = [];
  const add = (phs, o = {}) => { let r = rankLayouts(p, phs, { recent, rnd, ...o })[0] || rankLayouts(p, phs, { recent, rnd })[0]; if (!r) return; const sp = newSpread(); sp.seed = rnd(); setLayout(sp, r.l.id, out.length); sp.ph = put(r.o); recent.push(r.l.id); out.push(sp); };
  if (!list.length) return out;
  let S = clamp(Math.round(p.pages || list.length / styleOf(p).per), 1, 80);
  const intro = S > 3 && list.length > 6, last = intro ? [list.pop()] : null;
  if (intro) { add([list.shift()], { text: true }); S -= 2; }
  S = Math.max(Math.min(S, list.length), Math.ceil(list.length / 12));
  // Nhịp dày thưa xen kẽ để album có lúc dồn dập, có lúc nghỉ
  const beat = [1.1, .5, 1.4, .9, 1.6, .45, 1.2, 1], ws = Array.from({ length: S }, (_, i) => beat[(i + seed) % 8]), W = ws.reduce((a, b) => a + b, 0), hw = list.map(a => a.heart ? 2 : 1), T = hw.reduce((a, b) => a + b, 0);
  let at = 0, want = 0, used = 0, quoteEvery = 0;
  for (let i = 0; i < S; i++) {
    want += ws[i] / W * T; let end = at, left = S - i - 1; const lo = Math.max(at + 1, list.length - left * 12), hi = Math.min(at + 12, list.length - left);
    while (end < hi && (end < lo || used + hw[end] / 2 < want)) used += hw[end++];
    // Nếu gần đó có quãng nghỉ dài giữa hai lần bấm máy thì ngắt trang ở đó
    let best = end, gap = 0; for (let e = Math.max(lo, end - 1); e <= Math.min(hi, end + 1); e++) { const d = e < list.length ? (list[e].time || 0) - (list[e - 1].time || 0) : 0; if (d > 6e5 && d > gap) { gap = d; best = e; } }
    if (!left) best = list.length; while (end < best) used += hw[end++]; while (end > best) used -= hw[--end];
    const say = styleOf(p).chu ? ++quoteEvery % 2 === 1 && end - at < 8 : ++quoteEvery % 4 === 3 && end - at < 4; add(list.slice(at, end), { text: say && styleOf(p).chu ? true : say || end - at === 1 ? null : false }); at = end;
  }
  if (last) add(last, { text: true });
  let q = 0; for (const sp of out) for (const t of sp.tx) if (t.role === 'quote') t.q = q++;
  return out;
}
// Những điều cần xem lại trước khi in
function checkAlbum(p, photoOf, photos) {
  const w = [], used = new Map();
  p.spreads.forEach((sp, i) => {
    const pl = planSpread(p, sp, i, photoOf), name = i ? `Trang ${i * 2 - 1}-${i * 2}` : 'Bìa';
    for (const s of pl.slots) {
      const ph = s.c && photoOf(s.c.p); if (!ph) { w.push({ i, k: s.k, t: `${name}: còn ô trống` }); continue; }
      if (i) used.set(ph.id, (used.get(ph.id) || 0) + 1);
      const q = cropOf(ph, s.fr.w, s.fr.h, s.c), dpi = Math.round(q.sw / s.fr.w * 25.4); if (dpi < 150) w.push({ i, k: s.k, t: `${name}: ảnh ${ph.name} chỉ còn ${dpi} dpi, in ra dễ bị mờ` });
      if (facesHurt(ph, { x: s.fr.x, y: s.fr.y, w: s.fr.w, h: s.fr.h }, pl.g, s.c) >= 1) w.push({ i, k: s.k, t: `${name}: có khuôn mặt nằm ở gáy hoặc bị cắt` });
    }
  });
  const un = photos.filter(a => !used.has(a.id)).length, dup = [...used.values()].filter(n => n > 1).length;
  if (un) w.push({ t: `${un} ảnh chưa được xếp vào trang nào` }); if (dup) w.push({ t: `${dup} ảnh xuất hiện nhiều hơn một lần trong ruột album` });
  return w;
}
