// ===== XẾP ẢNH THẺ KÍN VỈ: thử cả hai chiều giấy, cho xoay ảnh, chọn cách xếp được nhiều nhất =====
const ID_SIZES = [['3x4', '3x4', 30, 40], ['4x6', '4x6', 40, 60], ['2x3', '2x3', 20, 30], ['35x45', '3,5x4,5', 35, 45], ['5x5', '5x5', 50, 50]];
const PAPERS = [['4x6in', 'DNP 4x6 inch (10x15)', 101.6, 152.4], ['5x7in', 'DNP 5x7 inch (13x18)', 127, 177.8], ['a4', 'A4', 210, 297]];
function fillSheet(list, W, H, gap, rule) { // list: [{id,w,h}], trả về { put, rest }
  const E = .01; let free = [[0, 0, W + gap, H + gap]]; const put = [], rest = [];
  for (const it of list) {
    let best = null; for (const [x, y, w, h] of free) for (const rot of it.w === it.h ? [0] : [0, 1]) {
      const a = (rot ? it.h : it.w) + gap, b = (rot ? it.w : it.h) + gap; if (a > w + E || b > h + E) continue;
      const s = rule === 0 ? [Math.min(w - a, h - b), Math.max(w - a, h - b)] : rule === 1 ? [y + b, x] : rule === 2 ? [x + a, y] : [w * h - a * b, Math.min(w - a, h - b)]; if (!best || s[0] < best.s[0] - E || Math.abs(s[0] - best.s[0]) <= E && s[1] < best.s[1] - E) best = { s, x, y, a, b, rot };
    }
    if (!best) { rest.push(it); continue; } put.push({ id: it.id, w: it.w, h: it.h, x: best.x, y: best.y, rot: best.rot }); const { x, y, a, b } = best, n = [];
    for (const f of free) { const [fx, fy, fw, fh] = f; if (x >= fx + fw - E || x + a <= fx + E || y >= fy + fh - E || y + b <= fy + E) { n.push(f); continue; } if (x > fx + E) n.push([fx, fy, x - fx, fh]); if (x + a < fx + fw - E) n.push([x + a, fy, fx + fw - x - a, fh]); if (y > fy + E) n.push([fx, fy, fw, y - fy]); if (y + b < fy + fh - E) n.push([fx, y + b, fw, fy + fh - y - b]); }
    free = n.filter((f, i) => !n.some((g, j) => i !== j && g[0] <= f[0] + E && g[1] <= f[1] + E && g[0] + g[2] >= f[0] + f[2] - E && g[1] + g[3] >= f[1] + f[3] - E && (j < i || g[2] * g[3] > f[2] * f[3] + E)));
  }
  return { put, rest };
}
function packIds(count, paper, gap = 0) { // count: { '4x6': 4, ... } -> [{ W, H, put }]
  const [, , pw, ph] = PAPERS.find(p => p[0] === paper), all = ID_SIZES.flatMap(([id, , w, h]) => Array.from({ length: count[id] || 0 }, () => ({ id, w, h }))), out = []; let left = all.sort((a, b) => b.w * b.h - a.w * a.h);
  while (left.length && out.length < 20) {
    let best = null; for (const [W, H] of [[pw, ph], [ph, pw]]) for (const list of [left, [...left].reverse()]) for (let r = 0; r < 4; r++) { const q = fillSheet(list, W, H, gap, r), a = q.put.reduce((s, p) => s + p.w * p.h, 0) - q.put.reduce((s, p) => s + p.rot, 0) * .01; if (!best || a > best.a) best = { ...q, a, W, H }; }
    if (!best.put.length) break; const x1 = Math.max(...best.put.map(p => p.x + (p.rot ? p.h : p.w))), y1 = Math.max(...best.put.map(p => p.y + (p.rot ? p.w : p.h))); for (const p of best.put) { p.x += (best.W - x1) / 2; p.y += (best.H - y1) / 2; } out.push(best); left = best.rest;
  }
  return out;
}
const maxOf = (id, paper, gap) => { let n = 1; while (n < 80 && packIds({ [id]: n + 1 }, paper, gap).length === 1) n++; return n; };
