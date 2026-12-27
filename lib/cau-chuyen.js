/* CHỌN ĐÚNG SỐ TẤM MÀ VẪN ĐỦ CÂU CHUYỆN (27/12/2026) – dùng cho loc-anh.html
   1. Xếp ảnh theo giờ chụp, chia thành từng cảnh (nghỉ lâu, đổi khung cảnh).
   2. Cảnh nào có ảnh dùng được cũng có ít nhất 1 tấm; phần còn lại chia theo độ phong phú của cảnh.
   3. Trong mỗi cảnh: ưu tiên ảnh đẹp, trải đều đầu – giữa – cuối, tránh tấm giống nhau.
   Ảnh vào: { id, time, col, dir, score, auto, group, dupExact, faces, fw, lock }  (lock: 'keep' | 'reject' | null) */
const PHUT = 60000;
const median = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
const colDist = (a, b) => { if (!a || !b) return 0; let d = 0; for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - b[i]); return d / a.length; };
function meanCol(list) {
  const c = list.filter(p => p.col); if (!c.length) return null;
  const o = new Float32Array(c[0].col.length);
  for (const p of c) for (let i = 0; i < o.length; i++) o[i] += p.col[i] / c.length;
  return o;
}

/* Xếp theo giờ chụp; nếu nhiều ảnh mất giờ chụp thì theo tên file */
export function xepThuTu(photos) {
  const co = photos.filter(p => p.time).length, theoGio = photos.length > 0 && co >= photos.length * 0.8;
  if (!theoGio) return { list: [...photos], theoGio };
  let last = null; const t = new Map();
  for (const p of photos) { if (p.time) last = p.time; t.set(p, p.time || last); }   // tấm thiếu giờ: theo tấm liền trước
  const dau = photos.find(p => p.time).time;
  const at = p => t.get(p) || dau;
  return { list: photos.map((p, i) => ({ p, i })).sort((a, b) => at(a.p) - at(b.p) || a.i - b.i).map(x => x.p), theoGio, at };
}

export function chiaCanh(photos) {
  const { list, theoGio, at } = xepThuTu(photos), n = list.length;
  if (!n) return { scenes: [], theoGio };
  const doi = i => colDist(meanCol(list.slice(Math.max(0, i - 4), i)), meanCol(list.slice(i, i + 4)));
  const scenes = []; let cur = [list[0]];
  const cat = () => { scenes.push(cur); cur = []; };
  if (theoGio) {
    const gaps = []; for (let i = 1; i < n; i++) gaps.push(at(list[i]) - at(list[i - 1]));
    const nghi = Math.max(PHUT, Math.min(5 * PHUT, median(gaps) * 12));
    for (let i = 1; i < n; i++) {
      const g = gaps[i - 1];
      if (g >= 10 * PHUT || (g >= nghi && doi(i) > 14) || (g >= 20000 && cur.length >= 8 && doi(i) > 40)) cat();
      cur.push(list[i]);
    }
    cat();
    // Cảnh kéo dài quá 40 phút: tách ở quãng nghỉ dài nhất phần giữa để không bỏ trống đoạn nào
    for (let k = 0; k < scenes.length; k++) {
      const s = scenes[k];
      if (s.length < 8 || at(s[s.length - 1]) - at(s[0]) <= 40 * PHUT) continue;
      let best = -1, bg = -1;
      for (let i = Math.max(1, s.length >> 2); i <= s.length - Math.max(1, s.length >> 2); i++) { const g = at(s[i]) - at(s[i - 1]); if (g > bg) { bg = g; best = i; } }
      scenes.splice(k, 1, s.slice(0, best), s.slice(best)); k--;
    }
  } else {
    for (let i = 1; i < n; i++) {
      if (list[i].dir !== list[i - 1].dir || (cur.length >= 5 && doi(i) > 30)) cat();
      cur.push(list[i]);
    }
    cat();
  }
  return { scenes, theoGio, at };
}

const dungDuoc = p => p.lock !== 'reject' && p.auto !== 'reject' && !p.dupExact;

/* Gom các tấm giống nhau thành một “khoảnh khắc”; nhóm kéo dài thì tách mỗi 3 phút */
function khoanhKhac(scene, at) {
  const map = new Map();
  scene.forEach((p, i) => {
    if (!dungDuoc(p) && p.lock !== 'keep') return;
    const k = p.group ? 'g' + p.group + (at ? ':' + Math.floor((at(p) - at(scene[0])) / (3 * PHUT)) : ':' + Math.floor(i / 25)) : 'i' + p.id;
    if (!map.has(k)) map.set(k, []); map.get(k).push({ p, pos: i });
  });
  return [...map.values()].map(m => m.sort((a, b) => b.p.score - a.p.score || a.pos - b.pos));
}
const coCanh = p => p.faces == null ? 'x' : p.faces === 0 ? 'canh' : (p.faces >= 4 ? 'dong' : p.faces >= 2 ? 'vai' : 'mot') + ((p.fw || 0) > 0.16 ? '-can' : '-xa');

/* Chọn thêm cho đủ q tấm trong một cảnh */
function chonTrongCanh(c, q) {
  const len = Math.max(1, c.photos.length - 1);
  while (c.lay.length < q) {
    const vong = Math.min(...c.moments.map(m => m.con.length ? m.da : Infinity)); if (vong === Infinity) break;
    let best = null, bs = -1e9;
    for (const m of c.moments) {
      if (!m.con.length || m.da !== vong) continue;   // mỗi khoảnh khắc 1 tấm trước, hết mới lấy tấm thứ hai
      const x = m.con[0];
      let xa = 1, khac = 1, cung = 0;
      for (const y of c.lay) {
        xa = Math.min(xa, Math.abs(x.pos - y.pos) / len * q);
        khac = Math.min(khac, colDist(x.p.col, y.p.col) / 40);
        if (coCanh(x.p) === coCanh(y.p)) cung++;
      }
      const s = x.p.score / 100 + 0.6 * xa + 0.35 * khac - 0.25 * (c.lay.length ? cung / c.lay.length : 0) - (x.p.auto === 'review' ? 0.15 : 0);
      if (s > bs) { bs = s; best = m; }
    }
    c.lay.push(best.con.shift()); best.da++;
  }
}

export function chonCauChuyen(photos, N) {
  const { scenes, theoGio, at } = chiaCanh(photos);
  const taoCanh = list => {
    const moments = khoanhKhac(list, at).map(m => ({ con: m.filter(x => x.p.lock !== 'keep'), da: m.filter(x => x.p.lock === 'keep').length, khoa: m.filter(x => x.p.lock === 'keep') }));
    const lay = moments.flatMap(m => m.khoa);
    return { photos: list, moments, lay, khoa: lay.length, max: lay.length + moments.reduce((s, m) => s + m.con.length, 0) };
  };
  const goc = scenes.map(taoCanh);
  const trong = goc.filter(c => !c.max).length;                    // cảnh chỉ toàn ảnh lỗi
  const canThiet = goc.filter(c => c.max).length;
  const khoa = goc.reduce((s, c) => s + c.khoa, 0), tong = goc.reduce((s, c) => s + c.max, 0);
  let cs = goc.filter(c => c.max);
  // Số tấm ít hơn số cảnh: gộp hai cảnh sát nhau nhất cho tới khi đủ chia
  const can = () => khoa + cs.filter(c => !c.khoa).length;
  const kc = (a, b) => at ? at(b.photos[0]) - at(a.photos[a.photos.length - 1]) : a.photos.length + b.photos.length;
  while (khoa < N && can() > N && cs.length > 1) {
    let bi = -1, bg = Infinity;
    for (let i = 1; i < cs.length; i++) { if (cs[i - 1].khoa && cs[i].khoa) continue; const g = kc(cs[i - 1], cs[i]); if (g < bg) { bg = g; bi = i; } }
    if (bi < 0) break;
    cs.splice(bi - 1, 2, taoCanh([...cs[bi - 1].photos, ...cs[bi].photos]));
  }
  // Chia chỉ tiêu
  let con = N - khoa;
  for (const c of cs) { c.q = c.khoa; if (con > 0 && !c.q) { c.q = 1; con--; } c.w = Math.pow(c.moments.length, 0.7); }
  for (const vong of [c => c.moments.length, c => c.max]) {        // hết khoảnh khắc riêng mới lấy tới tấm gần giống
    while (con > 0) {
      let b = null, bs = -1;
      for (const c of cs) { if (c.q >= vong(c)) continue; const s = c.w / (c.q + 0.5); if (s > bs) { bs = s; b = c; } }
      if (!b) break; b.q++; con--;
    }
  }
  cs.forEach(c => chonTrongCanh(c, c.q));
  const picked = new Set(cs.flatMap(c => c.lay.map(x => x.p.id)));
  return {
    picked, theoGio, khoa, tong, trong, canThiet, gop: cs.length < canThiet, thieu: Math.max(0, N - picked.size),
    goiY: Math.min(tong, goc.reduce((s, c) => s + (c.max ? Math.max(1, Math.ceil(1.6 * Math.sqrt(c.moments.length))) : 0), 0)),
    scenes: goc.map(c => ({ ids: c.photos.map(p => p.id), dungDuoc: c.max, t0: at ? at(c.photos[0]) : null, t1: at ? at(c.photos[c.photos.length - 1]) : null }))
  };
}
