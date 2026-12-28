// ===== HÌNH HỌC CẮT BẾ (28/12/2026): từ mặt nạ chủ thể ra đường cắt vector, đơn vị mm =====
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Khoảng cách tới điểm "có" gần nhất (Felzenszwalb), đơn vị ô
function edt(on, w, h) {
  const g = new Float32Array(w * h), o = new Float32Array(w * h), BIG = 1e5, v = new Int32Array(w + 1), z = new Float64Array(w + 2), f = new Float64Array(w + 1);
  for (let x = 0; x < w; x++) g[x] = on[x] ? 0 : BIG; // theo cột: đi xuống rồi đi lên
  for (let i = w; i < g.length; i++) g[i] = on[i] ? 0 : g[i - w] + 1;
  for (let i = g.length - w - 1; i >= 0; i--) if (g[i + w] + 1 < g[i]) g[i] = g[i + w] + 1;
  for (let y = 0; y < h; y++) {
    const r = y * w; let k = -1;
    for (let q = 0; q < w; q++) { const d = g[r + q]; if (d >= BIG) continue; const fq = d * d; f[q] = fq; let s = -1e20; while (k >= 0) { const p = v[k]; s = (fq + q * q - f[p] - p * p) / (2 * (q - p)); if (s <= z[k]) k--; else break; } if (k < 0) s = -1e20; k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
    if (k < 0) { for (let x = 0; x < w; x++) o[r + x] = 1e6; continue; }
    let j = 0; for (let x = 0; x < w; x++) { while (z[j + 1] < x) j++; const d = x - v[j]; o[r + x] = Math.sqrt(d * d + f[v[j]]); }
  }
  return o;
}
function blur(a, w, h, r) { // làm mềm 2 lượt, gần như Gauss
  r = Math.round(r); if (r < 1) return a; const n = 1 / (2 * r + 1); let s = a;
  for (let k = 0; k < 2; k++) {
    const t = new Float32Array(a.length), o = new Float32Array(a.length), m = new Float64Array(w);
    for (let y = 0; y < h; y++) { const q = y * w, e = q + w - 1; let c = 0; for (let i = -r; i <= r; i++) c += s[i < 0 ? q : Math.min(e, q + i)]; for (let x = 0; x < w; x++) { t[q + x] = c * n; const p = q + x + r + 1, b = q + x - r; c += s[p > e ? e : p] - s[b < q ? q : b]; } }
    for (let i = -r; i <= r; i++) { const q = (i < 0 ? 0 : Math.min(h - 1, i)) * w; for (let x = 0; x < w; x++) m[x] += t[q + x]; }
    for (let y = 0; y < h; y++) { const q = y * w, p = Math.min(h - 1, y + r + 1) * w, b = Math.max(0, y - r) * w; for (let x = 0; x < w; x++) { o[q + x] = m[x] * n; m[x] += t[p + x] - t[b + x]; } } s = o;
  } return s;
}
// Chia vùng liền nhau; trả nhãn và diện tích từng vùng
function parts(on, w, h, want = 1) {
  const lab = new Int32Array(w * h), size = [0], st = new Int32Array(w * h); let n = 0;
  for (let i = 0; i < on.length; i++) { if (lab[i] || (on[i] ? 1 : 0) !== want) continue; let p = 0, c = 0; st[p++] = i; lab[i] = ++n; while (p) { const q = st[--p], x = q % w; c++; for (const j of [x ? q - 1 : -1, x < w - 1 ? q + 1 : -1, q - w, q + w]) if (j >= 0 && j < on.length && !lab[j] && (on[j] ? 1 : 0) === want) { lab[j] = n; st[p++] = j; } } size.push(c); }
  return { lab, size, n };
}
// Mặt nạ sạch: bỏ đốm vụn. Trả thêm khung bao
function cleanMask(m, w, h) {
  const on = m.map(v => v > 127 ? 1 : 0), { lab, size, n } = parts(on, w, h), big = Math.max(...size), o = new Uint8Array(m); let x0 = w, y0 = h, x1 = -1, y1 = -1;
  if (n > 1) { const near = new Uint8Array(m.length); for (let i = 0; i < on.length; i++) if (on[i] && size[lab[i]] >= big * .004) near[i] = 1; const d = edt(near, w, h); for (let i = 0; i < o.length; i++) if (d[i] > 3) o[i] = 0; }
  for (let i = 0; i < o.length; i++) if (o[i] > 127) { const x = i % w, y = i / w | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 < 0 ? null : { m: o, w, h, x0, y0, bw: x1 - x0 + 1, bh: y1 - y0 + 1 };
}
const smin = (a, b, k) => { const q = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - q * q * k / 4; };
const sdRound = (x, y, cx, cy, hw, hh, r) => { const a = Math.abs(x - cx) - hw + r, b = Math.abs(y - cy) - hh + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; };
const sdLine = (x, y, [ax, ay], [bx, by], r) => { const dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - ax - t * dx, y - ay - t * dy) - r; };

// Đường đồng mức 0 của trường f (âm là bên trong), toạ độ ô, trong luôn nằm bên trái
function march(f, w, h) {
  const next = new Map(), pt = new Map(), H = (x, y) => (y * w + x) * 2, V = (x, y) => (y * w + x) * 2 + 1;
  const cross = (id) => { if (pt.has(id)) return; const i = id >> 1, x = i % w, y = i / w | 0, a = f[i], b = f[id & 1 ? i + w : i + 1], t = a / (a - b || 1e-9); pt.set(id, id & 1 ? [x, y + t] : [x + t, y]); };
  const seg = (a, b) => { cross(a); cross(b); next.set(a, b); };
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
    const i = y * w + x, a = f[i] < 0, b = f[i + 1] < 0, c = f[i + w + 1] < 0, d = f[i + w] < 0, k = a | b << 1 | c << 2 | d << 3; if (!k || k === 15) continue;
    const T = H(x, y), B = H(x, y + 1), L = V(x, y), R = V(x + 1, y);
    if (k === 5) { seg(T, L); seg(B, R); } else if (k === 10) { seg(R, T); seg(L, B); }
    else seg(...{ 1: [T, L], 2: [R, T], 3: [R, L], 4: [B, R], 6: [B, T], 7: [B, L], 8: [L, B], 9: [T, B], 11: [R, B], 12: [L, R], 13: [T, R], 14: [L, T] }[k]);
  }
  const out = []; while (next.size) { const s = next.keys().next().value, l = []; let k = s; while (next.has(k)) { l.push(pt.get(k)); const q = next.get(k); next.delete(k); k = q; } if (l.length > 7) out.push(l); } return out;
}
const areaOf = l => { let s = 0; for (let i = 0; i < l.length; i++) { const [a, b] = l[i], [c, d] = l[(i + 1) % l.length]; s += a * d - c * b; } return s / 2; };

// ---- Dựng đường cong Bézier khít theo điểm (Schneider), dao chạy êm và file nhẹ ----
const V2 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1]], add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1], norm: a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l]; } };
const bez = (c, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, d = 3 * u * t * t, e = t * t * t; return [a * c[0][0] + b * c[1][0] + d * c[2][0] + e * c[3][0], a * c[0][1] + b * c[1][1] + d * c[2][1] + e * c[3][1]]; };
function fitCubic(p, a, b, t1, t2, err, out, depth = 0) {
  const n = b - a + 1; if (n <= 2) { const d = Math.hypot(...V2.sub(p[b], p[a])) / 3; out.push([p[a], V2.add(p[a], t1, d), V2.add(p[b], t2, d), p[b]]); return; }
  let u = [0]; for (let i = a + 1; i <= b; i++) u.push(u[i - a - 1] + Math.hypot(...V2.sub(p[i], p[i - 1]))); const L = u[n - 1] || 1; u = u.map(v => v / L); let c, worst, at;
  for (let it = 0; it < 5; it++) {
    let c00 = 0, c01 = 0, c11 = 0, x0 = 0, x1 = 0;
    for (let i = 0; i < n; i++) { const t = u[i], s = 1 - t, b1 = 3 * t * s * s, b2 = 3 * t * t * s, b0 = s * s * s, b3 = t * t * t, A = [t1[0] * b1, t1[1] * b1], B = [t2[0] * b2, t2[1] * b2], q = p[a + i], r = [q[0] - p[a][0] * (b0 + b1) - p[b][0] * (b2 + b3), q[1] - p[a][1] * (b0 + b1) - p[b][1] * (b2 + b3)]; c00 += V2.dot(A, A); c01 += V2.dot(A, B); c11 += V2.dot(B, B); x0 += V2.dot(A, r); x1 += V2.dot(B, r); }
    const det = c00 * c11 - c01 * c01; let al = det ? (x0 * c11 - x1 * c01) / det : 0, be = det ? (c00 * x1 - c01 * x0) / det : 0; const chord = Math.hypot(...V2.sub(p[b], p[a])); if (!(al > 1e-3 * chord && be > 1e-3 * chord && al < L * 2 && be < L * 2)) al = be = chord / 3;
    c = [p[a], V2.add(p[a], t1, al), V2.add(p[b], t2, be), p[b]]; worst = 0; at = a + (n >> 1); for (let i = 1; i < n - 1; i++) { const d = V2.sub(bez(c, u[i]), p[a + i]), e = d[0] * d[0] + d[1] * d[1]; if (e > worst) { worst = e; at = a + i; } }
    if (worst < err * err) { out.push(c); return; } if (worst > err * err * 30) break;
    for (let i = 1; i < n - 1; i++) { const t = u[i], s = 1 - t, q = V2.sub(bez(c, t), p[a + i]), d1 = [0, 1].map(k => 3 * (s * s * (c[1][k] - c[0][k]) + 2 * s * t * (c[2][k] - c[1][k]) + t * t * (c[3][k] - c[2][k]))), d2 = [0, 1].map(k => 6 * (s * (c[2][k] - 2 * c[1][k] + c[0][k]) + t * (c[3][k] - 2 * c[2][k] + c[1][k]))), de = V2.dot(d1, d1) + V2.dot(q, d2); if (de) u[i] = clamp(t - V2.dot(q, d1) / de, 0, 1); }
  }
  const k = Math.min(3, at - a, b - at), tc = V2.norm(V2.sub(p[at - k], p[at + k])); if (depth > 40) { out.push(c); return; } fitCubic(p, a, at, t1, tc, err, out, depth + 1); fitCubic(p, at, b, [-tc[0], -tc[1]], t2, err, out, depth + 1);
}
function fitLoop(l, err) { // l: vòng kín, mm
  const n = l.length, k = Math.max(2, Math.min(6, n / 30 | 0)), at = i => l[(i + n * 9) % n], turn = l.map((p, i) => { const a = V2.norm(V2.sub(p, at(i - k))), b = V2.norm(V2.sub(at(i + k), p)); return Math.acos(clamp(V2.dot(a, b), -1, 1)); });
  let cs = []; for (let i = 0; i < n; i++) if (turn[i] > 1.05) { let top = true; for (let j = -k; j <= k; j++) if (turn[(i + j + n) % n] > turn[i] || (j < 0 && turn[(i + j + n) % n] === turn[i])) top = false; if (top) cs.push(i); }
  const out = [], smooth = !cs.length; if (smooth) cs = [turn.indexOf(Math.min(...turn))];
  cs.forEach((s, q) => { const e = q + 1 < cs.length ? cs[q + 1] : cs[0] + n, p = []; for (let i = s; i <= e; i++) p.push(at(i)); const m = p.length - 1, j = Math.min(3, m); let a = V2.norm(V2.sub(p[j], p[0])), b = V2.norm(V2.sub(p[m - j], p[m])); if (smooth) { a = V2.norm(V2.sub(at(s + 2), at(s - 2))); b = [-a[0], -a[1]]; } fitCubic(p, 0, m, a, b, err, out); });
  return out;
}
const circleLoop = (x, y, r, cw) => { const k = r * .5522848, q = [[x + r, y], [x, y + r], [x - r, y], [x, y - r]], t = [[0, 1], [-1, 0], [0, -1], [1, 0]]; const c = q.map((p, i) => { const e = q[(i + 1) % 4], a = t[i], b = t[(i + 1) % 4]; return [p, [p[0] + a[0] * k, p[1] + a[1] * k], [e[0] - b[0] * k, e[1] - b[1] * k], e]; }); return cw ? c.reverse().map(s => [...s].reverse()) : c; };

// ---- Dựng toàn bộ đường của một hình ----
// c: mặt nạ sạch; o: tuỳ chọn. Gốc toạ độ: góc trái trên khung bao chủ thể, mm. s = mm trên mỗi điểm mặt nạ
function buildShape(c, o, res = 620) {
  let s = Math.max(.5, o.size - 2 * o.off) / Math.max(c.bw, c.bh), r; const pass = o.shape === 'dang' ? 1 : 4;
  for (let i = 0; i < pass; i++) { const fast = i < pass - 1; r = shapeAt(c, o, s, fast ? 200 : res); if (fast) { const l = Math.max(r.box.w, r.box.h); s *= Math.max(.2, o.size / l); } } return r;
}
function shapeAt(c, o, s, res) {
  const bw = c.bw * s, bh = c.bh * s, R = o.shape === 'dang' ? o.smooth : 0, off = o.off, keep = o.shape === 'dang' ? 0 : Math.max(bw, bh) * .75, pad = Math.max(off, 0) + o.bleed + R + 3 + keep + (o.hole ? o.holeD + 6 : 0) + (o.base ? o.baseH : 0), W = bw + 2 * pad, H = bh + 2 * pad, q = Math.max(W, H) / res, w = Math.ceil(W / q) + 1, h = Math.ceil(H / q) + 1, N = w * h, X = i => (i % w) * q - pad, Y = i => (i / w | 0) * q - pad;
  let A = new Uint8Array(N); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const mx = c.x0 + (x * q - pad) / s, my = c.y0 + (y * q - pad) / s; if (mx < 0 || my < 0 || mx > c.w - 1 || my > c.h - 1) continue; const a = mx | 0, b = my | 0, tx = mx - a, ty = my - b, i = b * c.w + a, e = a < c.w - 1 ? 1 : 0, d = b < c.h - 1 ? c.w : 0;
    if ((c.m[i] * (1 - tx) + c.m[i + e] * tx) * (1 - ty) + (c.m[i + d] * (1 - tx) + c.m[i + d + e] * tx) * ty > 127) A[y * w + x] = 1;
  }
  const inner = []; if (o.fill !== false) { const { lab } = parts(A, w, h, 0), out = lab[0]; A = A.map((v, i) => v || lab[i] !== out ? 1 : 0); }
  const dOut = edt(A, w, h), not = a => a.map(v => v ? 0 : 1); let dIn = null;
  // Trường khoảng cách có dấu của viền nở ra "off" mm, đã bít khe hẹp hơn 2R
  const grow = (off, full) => {
    let F = new Float32Array(N); if (off < 0) { dIn ||= edt(not(A), w, h); for (let i = 0; i < N; i++) F[i] = (A[i] ? -(dIn[i] - .5) : dOut[i] - .5) * q - off; }
    else { const B = new Uint8Array(N), lim = (off + R) / q + .5; for (let i = 0; i < N; i++) B[i] = dOut[i] <= lim ? 1 : 0; const a = edt(not(B), w, h), b = full ? edt(B, w, h) : null; for (let i = 0; i < N; i++) F[i] = B[i] ? R - (a[i] - .5) * q : R + (b ? (b[i] - .5) * q : q); }
    return F;
  };
  let F, links = []; const cx = bw / 2, cy = bh / 2;
  if (o.shape === 'dang') {
    F = grow(off, true);
    if (o.join) { // nối các mảnh rời bằng một cầu nhỏ để bế ra một miếng
      const p = parts(F.map(v => v < 0 ? 1 : 0), w, h); if (p.n > 1) { const big = p.size.indexOf(Math.max(...p.size)), edge = k => { const l = []; for (let i = w; i < N - w; i++) if (p.lab[i] === k && (p.lab[i - 1] !== k || p.lab[i + 1] !== k || p.lab[i - w] !== k || p.lab[i + w] !== k)) l.push(i); const z = Math.ceil(l.length / 260); return l.filter((_, i) => i % z === 0); }; const base = edge(big), left = []; for (let k = 1; k <= p.n; k++) if (k !== big && p.size[k] * q * q > 2) left.push(edge(k)); let done = base;
        while (left.length) { let m = [1e9]; left.forEach((l, j) => { for (const a of l) for (const b of done) { const d = Math.hypot(X(a) - X(b), Y(a) - Y(b)); if (d < m[0]) m = [d, j, a, b]; } }); const [, j, a, b] = m; links.push([[X(a), Y(a)], [X(b), Y(b)]]); done = done.concat(left.splice(j, 1)[0]); } }
      const lr = Math.max(1.2, Math.min(3, off)); for (const [a, b] of links) for (let i = 0; i < N; i++) F[i] = smin(F[i], sdLine(X(i), Y(i), a, b, lr), 2);
    }
  } else {
    F = new Float32Array(N); let far = 0; for (let i = 0; i < N; i++) if (A[i]) far = Math.max(far, Math.hypot(X(i) - cx, Y(i) - cy)); const g = Math.max(off, 0);
    if (o.shape === 'tron') for (let i = 0; i < N; i++) F[i] = Math.hypot(X(i) - cx, Y(i) - cy) - far - g;
    if (o.shape === 'vuong') { const hw = bw / 2 + g, hh = bh / 2 + g, r = Math.min(o.round, hw, hh); for (let i = 0; i < N; i++) F[i] = sdRound(X(i), Y(i), cx, cy, hw, hh, r); }
    if (o.shape === 'tim') { // tìm trái tim nhỏ nhất còn ôm trọn chủ thể
      const pts = [], hv = (a, b) => { const k = a * a + b * b - .72; return k * k * k - a * a * b * b * b * 1.25 < 0; }; for (let y = 0; y < h; y += 2) { let l = -1, r = -1; for (let x = 0; x < w; x++) if (A[y * w + x]) { if (l < 0) l = x; r = x; } if (l >= 0) for (const x of [l, r]) { const X0 = x * q - pad - cx, Y0 = y * q - pad - cy, d = Math.hypot(X0, Y0) || 1; pts.push([X0 * (1 + g / d), Y0 * (1 + g / d)]); } }
      let z = 1e9, up = .12; for (let t = -.2; t <= .45; t += .05) { let lo = 1, hi = (bw + bh + 4 * g) * 3; for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2; pts.every(([a, b]) => hv(a / m * 1.25, -b / m * 1.25 + t)) ? hi = m : lo = m; } if (hi < z) { z = hi; up = t; } } const B = new Uint8Array(N); for (let i = 0; i < N; i++) { const a = (X(i) - cx) / z * 1.25, b = -(Y(i) - cy) / z * 1.25 + up, k = a * a + b * b - .72; if (k * k * k - a * a * b * b * b * 1.25 < 0) B[i] = 1; } const a = edt(not(B), w, h), b = edt(B, w, h); for (let i = 0; i < N; i++) F[i] = (B[i] ? -(a[i] - .5) : b[i] - .5) * q; }
  }
  const holes = [];
  if (o.base) { let yb = -1e9; for (let i = 0; i < N; i++) if (F[i] < 0) yb = Math.max(yb, Y(i)); const hw = Math.max(3, bw * o.baseW / 200), top = yb - Math.min(4, bh * .08), bot = yb + o.baseH; for (let i = 0; i < N; i++) F[i] = smin(F[i], sdRound(X(i), Y(i), cx, (top + bot) / 2, hw, (bot - top) / 2, .8), 1.5); }
  if (o.hole) { const hx = bw * o.holeX / 100, col = clamp(Math.round((hx + pad) / q), 0, w - 1); let yt = null; for (let y = 0; y < h; y++) if (F[y * w + col] < 0) { yt = y * q - pad; break; } if (yt == null) yt = 0; const r = o.holeD / 2, hy = yt - r * .35; for (let i = 0; i < N; i++) F[i] = smin(F[i], Math.hypot(X(i) - hx, Y(i) - hy) - r - 2.2, 2.5); holes.push([hx, hy, r]); }
  const soft = Math.max(1, Math.min(4, R * .35 / q)), loops = (G, lv = 0, tol = clamp(q * .5, .03, .2), rough) => {
    let g = new Float32Array(N); const M = 40 * q; for (let i = 0; i < N; i++) { const v = G[i] - lv; g[i] = v > M ? M : v < -M ? -M : v; } g = blur(g, w, h, rough ? 1 : soft); if (rough) for (let i = 0; i < N; i++) g[i] += rough(X(i), Y(i));
    return march(g, w, h).map(l => l.map(([x, y]) => [x * q - pad, y * q - pad])).map(l => ({ l, a: areaOf(l) })).filter(z => Math.abs(z.a) > Math.max(1.5, bw * bh * .0004)).sort((a, b) => Math.abs(a.a) - Math.abs(b.a)).map(z => fitLoop(z.l, tol));
  };
  const cut = loops(F), out = { s, bw, bh, cut, holes: holes.map(([x, y, r]) => circleLoop(x, y, r, true)), pieces: cut.filter(c => areaOf(flat(c, .5)) > 0).length, links: links.length };
  out.bleed = o.bleed > .01 ? loops(F, o.bleed, .1) : cut; out.box = boxOf(cut); out.boxB = boxOf(out.bleed);
  out.layers = (o.layers || []).map(l => o.shape === 'dang' || l.sub ? loops(grow(l.off, false), 0, .06, l.rough) : loops(F, -Math.max(0, off - l.off), .06, l.rough));
  if (o.stitch) out.stitch = loops(F, -o.stitch, .1);
  return out;
}
function flat(c, tol = .05) { const o = []; for (const b of c) { const L = Math.hypot(b[3][0] - b[0][0], b[3][1] - b[0][1]) + Math.hypot(b[1][0] - b[0][0], b[1][1] - b[0][1]) + Math.hypot(b[2][0] - b[3][0], b[2][1] - b[3][1]), n = clamp(Math.ceil(Math.sqrt(L / tol) * .7), 1, 60); for (let i = 0; i < n; i++) o.push(bez(b, i / n)); } return o; }
function boxOf(ls) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const c of ls) for (const [x, y] of flat(c, .3)) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; }
function path2d(ls) { const p = new Path2D(); for (const c of ls) { p.moveTo(...c[0][0]); for (const b of c) p.bezierCurveTo(...b[1], ...b[2], ...b[3]); p.closePath(); } return p; }
const lenOf = ls => ls.reduce((s, c) => { const l = flat(c, .2); return s + l.reduce((a, p, i) => a + Math.hypot(...V2.sub(l[(i + 1) % l.length], p)), 0); }, 0);
// Nhiễu mềm cho viền giấy xé
const rnd2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, U = u * u * (3 - 2 * u), Q = v * v * (3 - 2 * v); return (rnd2(a, b) * (1 - U) + rnd2(a + 1, b) * U) * (1 - Q) + (rnd2(a, b + 1) * (1 - U) + rnd2(a + 1, b + 1) * U) * Q - .5; };

// ---- Xếp hình lên tờ theo đúng dáng, hình lõm lọt vào nhau được ----
// items: [{k, path, box, n}], sheet {w,h (0 = cuộn dài tự do), max}, trả [{k,x,y,r}] theo từng tờ
async function nest(items, sh, gap, rots, tick) {
  const q = Math.max(.8, Math.sqrt(sh.w * Math.min(sh.h || sh.max, sh.max) / 3e5)), W = Math.floor(sh.w / q), H = Math.floor((sh.h || sh.max) / q), sheets = []; if (W < 1 || H < 1) return { sheets, left: items.reduce((a, i) => a + i.n, 0) };
  const shapes = items.map(it => rots.map(r => {
    const turn = r % 180 !== 0, bw = turn ? it.box.h : it.box.w, bh = turn ? it.box.w : it.box.h, w = Math.ceil((bw + gap) / q) + 2, h = Math.ceil((bh + gap) / q) + 2, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true });
    x.setTransform(1 / q, 0, 0, 1 / q, w / 2, h / 2); x.rotate(r * Math.PI / 180); x.translate(-it.box.x - it.box.w / 2, -it.box.y - it.box.h / 2); x.fill(it.path); x.lineWidth = gap; x.lineJoin = 'round'; if (gap > 0) x.stroke(it.path);
    const d = x.getImageData(0, 0, w, h).data, on = new Uint8Array(w * h), cells = [], edge = []; let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let i = 0; i < on.length; i++) if (d[i * 4 + 3] > 8) { on[i] = 1; const a = i % w, b = i / w | 0; cells.push([a, b]); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
    cells.forEach(([a, b]) => { if (!a || !b || a === w - 1 || b === h - 1 || !on[b * w + a - 1] || !on[b * w + a + 1] || !on[(b - 1) * w + a] || !on[(b + 1) * w + a]) edge.push([a, b]); }); for (let i = edge.length - 1; i > 0; i--) { const j = (i * 7919) % (i + 1); [edge[i], edge[j]] = [edge[j], edge[i]]; }
    const g = Math.floor(gap / 2 / q); return { r, w, h, cells, edge, x0: x0 + g, x1: x1 - g, y0: y0 + g, y1: y1 - g };
  }));
  const queue = items.map((it, i) => ({ i, a: it.box.w * it.box.h, n: it.n })).sort((a, b) => b.a - a.a); let left = 0, done = 0; const total = queue.reduce((a, z) => a + z.n, 0), fresh = () => { const s = { occ: new Uint8Array(W * H), put: [], from: new Map(), end: 0 }; sheets.push(s); return s; };
  const place = (S, i) => { let best = null; shapes[i].forEach((s, ri) => { const key = i + '.' + ri, st = S.from.get(key) || 0; if (st < 0) return; const yMax = H - 1 - s.y1, xMax = W - 1 - s.x1, lim = best ? Math.min(yMax, best.y + best.s.y1 - s.y1) : yMax;
      for (let y = Math.max(st, -s.y0); y <= lim; y++) for (let x = -s.x0; x <= xMax; x++) { let ok = true; for (const [a, b] of s.edge) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < W && Y < H && S.occ[Y * W + X]) { ok = false; break; } } if (ok) { S.from.set(key, y); if (!best || y + s.y1 < best.y + best.s.y1) best = { x, y, s }; return; } }
      if (lim === yMax) S.from.set(key, -1); }); return best; };
  let S = fresh(); for (const z of queue) for (let n = 0; n < z.n; n++) {
    let b = null, T = null; for (const s of sheets) { b = place(s, z.i); if (b) { T = s; break; } } if (!b) { if (sheets.length >= (sh.one ? 1 : 40) || !S.put.length) { left += z.n - n; break; } T = S = fresh(); b = place(S, z.i); if (!b) { left += z.n - n; sheets.pop(); S = sheets.at(-1); break; } }
    for (const [a, c] of b.s.cells) { const X = b.x + a, Y = b.y + c; if (X >= 0 && Y >= 0 && X < W && Y < H) T.occ[Y * W + X] = 1; } T.put.push({ k: items[z.i].k, x: (b.x + b.s.w / 2) * q, y: (b.y + b.s.h / 2) * q, r: b.s.r }); T.end = Math.max(T.end, (b.y + b.s.y1 + 1) * q); if (++done % 12 === 0) { if (tick?.(done / total) === false) return null; await new Promise(r => setTimeout(r)); }
  }
  return { sheets: sheets.filter(s => s.put.length).map(s => ({ put: s.put, end: s.end })), left };
}
