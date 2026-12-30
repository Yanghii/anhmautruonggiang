// ===== GIAO DIỆN CÔNG CỤ DÀN TRANG ALBUM CƯỚI =====
const $ = id => document.getElementById(id), el = (t, o = {}, ...c) => { const e = Object.assign(document.createElement(t), o); e.append(...c); return e; };
let P = null, photos = [], cur = 0, sel = null, tab = 'mau', plan = null, view = null, K = 1, past = [], future = [], touched = false, traySort = 'all', loading = false;
const byId = id => photos.find(a => a.id === id), sp = () => P.spreads[cur];
const newProject = o => ({ id: uid(), a: '', b: '', date: '', place: '', w: 250, h: 250, spine: 0, wrap: 15, bleed: 3, style: 'tapchi', pair: 'didot', tone: '', gap: 1, mar: 1, pages: 0, order: 'time', spreads: [], ...o });
const btn = (text, on, o = {}) => { const b = el('button', { type: 'button', textContent: text, onclick: on }); for (const [k, v] of Object.entries(o)) k in b ? b[k] = v : b.setAttribute(k, v); return b; };

let toastT; function toast(s, act, fn) { const t = $('toast'); t.firstChild.textContent = s; const b = t.lastChild; b.hidden = !act; b.textContent = act || ''; b.onclick = () => { t.classList.remove('on'); fn(); }; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), act ? 8000 : 4200); (document.querySelector('dialog[open]') || document.body).append(t); }

// ---- Lưu, hoàn tác ----
const snap = () => JSON.stringify({ P, photos }); let last = null, lastTag = '', lastAt = 0, saveT;
function commit(tag = '') { // gọi sau khi đã sửa
  const now = snap(); if (now === last) return; if (!(tag && tag === lastTag && Date.now() - lastAt < 900)) { past.push(last); if (past.length > 80) past.shift(); }
  future = []; last = now; lastTag = tag; lastAt = Date.now(); refresh();
}
function travel(a, b) { if (!a.length) return; b.push(last); last = a.pop(); ({ P, photos } = JSON.parse(last)); shape = false; cur = Math.min(cur, P.spreads.length - 1); sel = null; lastTag = ''; needFonts().then(() => refresh(true)); }
function refresh(panel = true) { draw(); drawStrip(); if (panel) drawPanel(); $('undo').disabled = !past.length; $('redo').disabled = !future.length; drawCtx(); save(); }
function save() { clearTimeout(saveT); $('saved').textContent = 'Đang lưu…'; saveT = setTimeout(saveNow, 700); }
async function saveNow() { if (!P) return; clearTimeout(saveT); try { const c = document.createElement('canvas'); paintSpread(c.getContext('2d'), P, P.spreads[0], 0, byId, thumbImage, null, 220); await tx('duan', 'readwrite', s => s.put({ id: P.id, P: JSON.parse(JSON.stringify(P)), photos, at: Date.now(), img: c.toDataURL('image/jpeg', .7) })); $('saved').textContent = 'Đã lưu trên máy'; } catch (e) { $('saved').textContent = 'Chưa lưu được'; } }
const needFonts = () => loadFonts(P);

// ---- Vẽ trang đang mở ----
let raf = 0; const draw = () => { raf ||= requestAnimationFrame(() => { raf = 0; drawNow(); }); };
function drawNow() {
  if (!P || $('work').hidden) return; const s = sp(), g = geoOf(P, s), box = $('stage').getBoundingClientRect(), b = isCover(s) ? 0 : 0, pad = innerWidth < 821 ? 12 : 58;
  view = { x: -b, y: -b, w: g.tw + 2 * b, h: g.H + 2 * b }; K = Math.min((box.width - pad * 2) / view.w, (box.height - Math.min(pad, 34) * 2) / view.h); if (!(K > 0)) return;
  const c = $('view'), W = view.w * K, H = view.h * K, dpr = Math.min(2, devicePixelRatio || 1); c.style.cssText = `width:${W}px;height:${H}px;left:${(box.width - W) / 2}px;top:${(box.height - H) / 2}px`;
  plan = paintSpread(c.getContext('2d'), P, s, cur, byId, screenImage, view, W * dpr, true); plan.off = { x: (box.width - W) / 2, y: (box.height - H) / 2 };
  const f = $('fold'); f.hidden = !(g.spine || drag); f.style.cssText = `left:${plan.off.x + g.W * K}px;top:${plan.off.y}px;height:${H}px`; f.style.width = g.spine * K + 'px'; f.style.borderRight = g.spine ? '1px dashed rgba(229,185,122,.9)' : '';
  drawSel();
}
function drawSel(over) {
  const d = $('sel'), t = over || sel, r = t && (t.type === 'slot' ? plan.slots.find(s => s.k === t.k)?.r : plan.texts.find(s => s.k === t.k)?.o.box); d.hidden = !r; if (!r) return; d.classList.toggle('drop', !!over); d.classList.toggle('shape', shape && !over && t.type === 'slot');
  const g = plan.g, e = t.type === 'text' ? g.u : 0, x0 = Math.max(r.x - e, 0), y0 = Math.max(r.y - e, 0), x1 = Math.min(r.x + r.w + e, g.tw), y1 = Math.min(r.y + r.h + e, g.H); d.style.cssText = `left:${plan.off.x + x0 * K}px;top:${plan.off.y + y0 * K}px;width:${(x1 - x0) * K}px;height:${(y1 - y0) * K}px`;
}
onImage = id => { if (P && !$('work').hidden && sp()?.ph.some(c => c?.p === id)) draw(); };
new ResizeObserver(draw).observe($('stage'));

const stripKeys = new WeakMap();
function drawStrip() {
  const box = $('strip'), n = P.spreads.length; while (box.children.length > n) box.lastChild.remove();
  P.spreads.forEach((s, i) => {
    let b = box.children[i]; if (!b) { b = el('button', { type: 'button', draggable: true }, el('canvas'), el('span')); box.append(b); b.onclick = () => go(+b.dataset.i);
      b.ondragstart = e => { if (!+b.dataset.i) return e.preventDefault(); e.dataTransfer.setData('text/trang', b.dataset.i); }; b.ondragover = e => { if (+b.dataset.i && e.dataTransfer.types.includes('text/trang')) { e.preventDefault(); b.classList.add('into'); } }; b.ondragleave = () => b.classList.remove('into');
      b.ondrop = e => { b.classList.remove('into'); const a = +e.dataTransfer.getData('text/trang'), z = +b.dataset.i; if (!a || a === z) return; e.preventDefault(); e.stopPropagation(); P.spreads.splice(z, 0, ...P.spreads.splice(a, 1)); cur = z; sel = null; commit(); }; }
    b.dataset.i = i; b.toggleAttribute('aria-current', i === cur); b.lastChild.textContent = i ? `${i * 2 - 1}-${i * 2}` : 'Bìa';
    const key = JSON.stringify([s, { ...P, spreads: 0, pages: 0 }, i]); if (stripKeys.get(b) === key) return; stripKeys.set(b, key);
    const g = geoOf(P, s), h = innerWidth < 821 ? 46 : 68; paintSpread(b.firstChild.getContext('2d'), P, s, i, byId, thumbImage, null, g.tw / g.H * h * 2, true); b.firstChild.style.width = g.tw / g.H * h + 'px';
  });
}
function go(i) { i = clamp(i, 0, P.spreads.length - 1); if (i === cur) return; const c = $('view'); c.style.setProperty('--dx', i > cur ? '26px' : '-26px'); cur = i; sel = null; shape = false; layN = null; drawNow(); c.style.setProperty('--dx', '26px'); c.classList.remove('swap'); void c.offsetWidth; c.classList.add('swap'); [...$('strip').children].forEach((b, k) => b.toggleAttribute('aria-current', k === cur)); $('strip').children[cur]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); drawCtx(); if (tab !== 'mau' && tab !== 'kho') drawPanel(); }
$('prev').onclick = () => go(cur - 1); $('next').onclick = () => go(cur + 1);

// ---- Thanh lệnh dưới trang ----
function drawCtx() {
  const c = $('ctx'), s = sp(); c.replaceChildren();
  if (shape && s.custom) {
    const on = sel?.type === 'slot' && s.custom[sel.k], round = on && /[ce]/.test(on[4] || '');
    c.append(btn('Thêm khung', addFrame), btn('Nhân đôi', () => editShape((q, ph, k) => { const a = [...q[k]]; a[0] = clamp(a[0] + .8, 0, 24 - a[2]); a[1] = clamp(a[1] + .8, 0, 12 - a[3]); q.push(a); ph.push(null); sel = { type: 'slot', k: q.length - 1 }; }), { disabled: !on }), btn(round ? 'Đổi sang vuông' : 'Đổi sang tròn', () => editShape((q, ph, k) => { q[k] = q[k].slice(0, 4); if (!round) q[k].push('e'); }), { disabled: !on }), btn('Đưa lên trên', () => editShape((q, ph, k) => { q.push(q.splice(k, 1)[0]); ph.push(ph.splice(k, 1)[0]); sel = { type: 'slot', k: q.length - 1 }; }), { disabled: !on }), btn('Xoá khung', dropFrame, { disabled: !on }), el('span', { className: 'grow' }), btn('Lưu bố cục', saveMine, { disabled: !s.custom.length }), btn('Xong', () => { shape = false; sel = null; drawSel(); drawCtx(); drawPanel(); }, { className: 'go' })); return;
  }
  if (sel?.type === 'slot') {
    const q = s.ph[sel.k]; if (!q) { c.append(el('span', { className: 'hint', textContent: 'Ô trống. Kéo ảnh từ khay vào, hoặc bấm một ảnh trong khay.' }), btn('Mở khay ảnh', () => setTab('anh')), ...(unused().length ? [btn('Điền ảnh vào ô trống', () => { sel = null; fillEmpty([s]); }, { className: 'go' })] : [])); return; }
    const o = el('output', { textContent: Math.round((q.z || 1) * 100) + '%' }), r = el('input', { type: 'range', min: 100, max: 300, value: (q.z || 1) * 100 }); r.oninput = () => { q.z = r.value / 100; o.textContent = r.value + '%'; draw(); }; r.onchange = () => { touched = true; commit(); };
    const t = el('select', { ariaLabel: 'Màu ảnh này' }, ...[['', 'Màu theo mẫu'], ['goc', 'Giữ màu gốc'], ['bw', 'Đen trắng'], ['film', 'Màu phim'], ['fade', 'Màu cũ'], ['warm', 'Nắng ấm']].map(([v, n]) => el('option', { value: v, textContent: n }))); t.value = q.tone || ''; t.onchange = () => { q.tone = t.value || undefined; commit(); };
    c.append(el('label', { className: 'slide' }, 'Phóng', r, o), t, btn('Đặt lại vị trí', () => { delete q.fx; delete q.fy; delete q.z; commit(); }), btn('Đổi ảnh khác', () => setTab('anh')), btn('Bỏ ảnh khỏi trang', dropPhoto)); return;
  }
  if (sel?.type === 'text') { c.append(btn('Sửa chữ', () => setTab('chu')), btn('Chữ nhỏ hơn', () => { const t = s.tx[sel.k]; t.k = +((t.k || 1) / 1.12).toFixed(3); commit('k'); }), btn('Chữ lớn hơn', () => { const t = s.tx[sel.k]; t.k = +((t.k || 1) * 1.12).toFixed(3); commit('k'); }), btn('Ẩn chữ này', dropText)); return; }
  if (cur && emptyAt(s).length && unused().length) c.append(btn('Điền ảnh vào ô trống', () => fillEmpty([s]), { className: 'go' }));
  c.append(btn('Bố cục khác', otherLayout), btn('Lật trái phải', mirror), btn('Tự vẽ khung', startShape));
  if (cur) c.append(btn('Thêm trang sau', addSpread), btn('Xoá trang này', delSpread)); else c.append(btn('Thêm trang sau', addSpread));
  c.append(el('span', { className: 'grow' }), btn('Dàn lại cả album', rebuild));
}
const dropFrame = () => editShape((q, ph, k) => { if (k < 0) return; q.splice(k, 1); ph.splice(k, 1); sel = q.length ? { type: 'slot', k: Math.min(k, q.length - 1) } : null; });
function saveMine() { const l = mine(); l.unshift({ s: sp().custom.map(a => a.map(v => typeof v === 'number' ? +v.toFixed(4) : v)) }); if (setMine(l)) { layMode = 'toi'; tab = 'bocuc'; drawPanel(); toast('Đã lưu. Bố cục nằm trong mục Của tôi, dùng lại được cho album khác.'); } else toast('Trình duyệt không cho lưu bố cục.'); }
function rebuild() { shape = false; const l = [...photos]; P.spreads = autoBuild(P, l); cur = Math.min(cur, P.spreads.length - 1); sel = null; touched = false; needFonts().then(() => commit()); toast('Đã dàn lại với cách xếp mới.', 'Hoàn tác', () => travel(past, future)); }
const phOf = s => s.ph.slice(0, layoutOf(s).n).filter(Boolean).map(c => byId(c.p)).filter(Boolean);
function layoutChoices(n = layoutOf(sp()).n) { const s = sp(); if (isCover(s)) return Object.keys(COVERS).map(k => ({ l: getLayout('bia:' + k), o: null })); const l = phOf(s); return n && n === l.length ? rankLayouts(P, l) : (BY_N[n] || []).map(l => ({ l, o: null })); }
function applyLayout(id, order) { const s = sp(); if (isCover(s)) { P.coverLayout = id; const n = getLayout(id).n, have = s.ph.filter(Boolean); if (have.length < n) for (const a of pickCover(P, photos)) if (have.length < n && !have.some(h => h.p === a.id)) have.push({ p: a.id }); s.ph = have; } else if (order) s.ph = order.map(a => { const o = s.ph.find(c => c?.p === a.id); return { p: a.id, tone: o?.tone }; }); else { const n = getLayout(id).n, c = s.ph.slice(0, layoutOf(s).n); while (c.length > n && c.includes(null)) c.splice(c.lastIndexOf(null), 1); s.ph = c; } setLayout(s, id, cur); if (isCover(s)) s.ph.length = Math.max(getLayout(id).n, 0); sel = null; shape = false; touched = true; commit(); }
// ---- Tự chọn: ghép riêng trang trái, trang phải ----
function pageParts(s) { const l = layoutOf(s), c = s.ph.slice(0, l.n); if (!s.custom && l.id.includes('+')) { const [a, b] = l.id.split('+'), k = PAGES[a].s.length; return { a, b, L: c.slice(0, k), R: c.slice(k) }; } const f = c.filter(Boolean); return { a: 'khung', b: 'khung', L: f.slice(0, 1), R: f.slice(1, 2) }; }
function withPage(s, side, name) { const q = pageParts(s), n = PAGES[name].s.length, k = side ? 'R' : 'L', l = q[k].filter(Boolean).slice(0, n); while (l.length < n) l.push(null); q[k] = l; q[side ? 'b' : 'a'] = name; const o = side ? 'L' : 'R', on = PAGES[side ? q.a : q.b].s.length; while (q[o].length < on) q[o].push(null); const d = { ...s, ph: [...q.L, ...q.R], tx: s.tx.map(t => ({ ...t })) }; setLayout(d, q.a + '+' + q.b, cur); return d; }
// Đặt ảnh chưa dùng vào các ô còn trống, chọn ảnh hợp dáng ô nhất trong số ảnh kế tiếp
const emptyAt = s => Array.from({ length: layoutOf(s).n }, (_, i) => i).filter(i => !s.ph[i]);
function fillEmpty(list) { let n = 0, left = unused(); for (const s of list) { const e = emptyAt(s), g = geoOf(P, s), l = layoutOf(s), pool = left.slice(0, e.length); for (const k of e) { if (!pool.length) break; const r = slotRect(g, l.s[k]), b = pool.map((a, i) => [fitCost(a, r, g, P.w * P.h * 2), i]).sort((x, y) => x[0] - y[0])[0][1], a = pool.splice(b, 1)[0]; s.ph[k] = { p: a.id }; left = left.filter(x => x !== a); n++; } } if (n) { touched = true; commit(); toast(`Đã đặt ${n} ảnh vào ô trống.`, 'Hoàn tác', () => travel(past, future)); } else toast('Không còn ảnh nào chưa dùng.'); }
// ---- Tự vẽ khung ----
let shape = false; const MINE = 'tg-album-bocuc', mine = () => { try { return JSON.parse(localStorage.getItem(MINE)) || []; } catch (e) { return []; } }, setMine = l => { try { localStorage.setItem(MINE, JSON.stringify(l.slice(0, 60))); return true; } catch (e) { return false; } };
function startShape() { const s = sp(); if (!s.custom) { s.custom = layoutOf(s).s.map(a => [...a]); s.ph.length = Math.max(s.custom.length, 0); while (s.ph.length < s.custom.length) s.ph.push(null); for (let i = 0; i < s.ph.length; i++) s.ph[i] ??= null; } shape = true; sel = s.custom.length ? { type: 'slot', k: 0 } : null; draw(); drawCtx(); drawPanel(); }
function editShape(f) { const s = sp(), k = sel?.type === 'slot' ? sel.k : -1; f(s.custom, s.ph, k); touched = true; commit(); draw(); }
function addFrame() { editShape((c, ph) => { const n = c.length % 4, right = !c.some(q => q[0] >= 12) && c.length; c.push([(right ? 13 : 2) + n * .8, 2 + n * .8, 5.6, 5.6]); ph.push(null); sel = { type: 'slot', k: c.length - 1 }; }); }
function shapeTo(g, k, x0, y0, x1, y1) { // mm đang thấy trên trang -> toạ độ lưới
  const h = g.gap / 2, R = g.W + g.spine, t = .02, c = sp().custom[k];
  const a = x0 <= t ? 0 : Math.abs(x0 - R) < t ? 12 : x0 > R ? Math.max(12.001, unX(g, x0 - h)) : unX(g, x0 - h), b = x1 >= g.tw - t ? 24 : Math.abs(x1 - g.W) < t ? 12 : x1 < g.W ? Math.min(11.999, unX(g, x1 + h)) : unX(g, x1 + h);
  const e = y0 <= t ? 0 : unY(g, y0 - h), f = y1 >= g.H - t ? 12 : unY(g, y1 + h); sp().custom[k] = [a, e, b - a, f - e, ...(c[4] ? [c[4]] : [])];
}
function dragShape(m) {
  const g = plan.g, d = drag, h = g.gap / 2, tol = 7 / K, o = plan.slots.filter(s => s.k !== sel.k).map(s => s.r), R = g.W + g.spine; let [x0, y0, x1, y1] = d.r; const dx = m.x - d.m.x, dy = m.y - d.m.y, mv = d.shape === 'move';
  const sx0 = [0, g.X(1) + h, g.W / 2, R, g.X(13) + h, ...o.flatMap(r => [r.x, r.x + r.w + 2 * h])], sx1 = [g.X(11, true) - h, g.W, R + g.W / 2, g.X(23, true) - h, g.tw, ...o.flatMap(r => [r.x + r.w, r.x - 2 * h])], sy0 = [0, g.Y(1) + h, g.H / 2, ...o.flatMap(r => [r.y, r.y + r.h + 2 * h])], sy1 = [g.Y(11) - h, g.H / 2, g.H, ...o.flatMap(r => [r.y + r.h, r.y - 2 * h])];
  const near1 = (v, l) => l.reduce((b, c) => Math.abs(c - v) < Math.abs(b) ? c - v : b, tol), snap = (v, l) => { const q = near1(v, l); return q === tol ? 0 : q; }, min = g.min * .07;
  if (mv) { const w = x1 - x0, H = y1 - y0; x0 = clamp(x0 + dx, 0, g.tw - w); y0 = clamp(y0 + dy, 0, g.H - H); x0 = clamp(x0 + (snap(x0, sx0) || snap(x0 + w, sx1)), 0, g.tw - w); y0 = clamp(y0 + (snap(y0, sy0) || snap(y0 + H, sy1)), 0, g.H - H); x1 = x0 + w; y1 = y0 + H; }
  else { if (d.shape.includes('w')) { x0 += dx; x0 = clamp(x0 + snap(x0, sx0), 0, x1 - min); } if (d.shape.includes('e')) { x1 += dx; x1 = clamp(x1 + snap(x1, sx1), x0 + min, g.tw); } if (d.shape.includes('n')) { y0 += dy; y0 = clamp(y0 + snap(y0, sy0), 0, y1 - min); } if (d.shape.includes('s')) { y1 += dy; y1 = clamp(y1 + snap(y1, sy1), y0 + min, g.H); } }
  shapeTo(g, sel.k, x0, y0, x1, y1); draw();
}
let cycle = { id: '', at: 0 };
function otherLayout() { const l = layoutChoices(), s = sp(); if (!l.length) return setTab('bocuc'); if (cycle.id !== s.id) cycle = { id: s.id, at: -1 }; do cycle.at = (cycle.at + 1) % l.length; while (l[cycle.at].l.id === s.layout && l.length > 1); const q = l[cycle.at]; applyLayout(q.l.id, q.o); }
function mirror() { const s = sp(); if (isCover(s)) return toast('Bìa không lật trái phải được.'); if (s.custom) { s.custom = s.custom.map(([x, y, w, h, f]) => [24 - x - w, y, w, h, ...(f ? [f] : [])]); touched = true; sel = null; return commit(); } const id = s.layout; let n = id.includes('+') ? id.split('+').reverse().join('+') : id.endsWith('~') ? id.slice(0, -1) : id + '~'; if (!getLayout(n)) n = id; if (n === id) return toast('Bố cục này hai bên giống nhau.'); if (id.includes('+')) { const k = PAGES[id.split('+')[0]].s.length, a = layoutOf(s).n; s.ph = [...s.ph.slice(k, a), ...s.ph.slice(0, k)]; } setLayout(s, n, cur); touched = true; sel = null; commit(); }
function addSpread() { const free = unused().slice(0, 3), s = newSpread(), n = free.length || 2, r = free.length ? rankLayouts(P, free, { text: false })[0] : { l: LAYOUTS.get('khung+khung'), o: [] }; setLayout(s, r.l.id); s.ph = put(r.o); while (s.ph.length < n) s.ph.push(null); P.spreads.splice(cur + 1, 0, s); touched = true; const to = cur + 1; commit(); go(to); }
function delSpread() { if (!cur) return; P.spreads.splice(cur, 1); cur = Math.min(cur, P.spreads.length - 1); sel = null; touched = true; commit(); toast('Đã xoá trang. Ảnh vẫn còn trong khay.', 'Hoàn tác', () => travel(past, future)); }
function dropPhoto() { sp().ph[sel.k] = null; touched = true; commit(); }
function dropText() { const s = sp(), t = s.tx[sel.k]; if (t.role === 'free' || t.role === 'title' || t.them) s.tx.splice(sel.k, 1); else t.off = 1; sel = null; touched = true; commit(); }
const usedIds = () => new Set(P.spreads.slice(1).flatMap(s => s.ph.slice(0, layoutOf(s).n)).filter(Boolean).map(c => c.p)), unused = () => { const u = usedIds(); return photos.filter(a => !u.has(a.id)); };
function placePhoto(id, k) { const s = sp(); if (s.ph[k]?.p === id) return; const was = s.ph[k]; s.ph[k] = { p: id }; const e = emptyAt(s); sel = was ? { type: 'slot', k } : e.length ? { type: 'slot', k: e.find(i => i > k) ?? e[0] } : null; touched = true; commit(); }

// ---- Chạm, kéo trên trang ----
let drag = null;
const at = e => { const b = $('stage').getBoundingClientRect(); return { x: (e.clientX - b.left - plan.off.x) / K, y: (e.clientY - b.top - plan.off.y) / K }; };
const inR = (m, r, e = 0) => m.x >= r.x - e && m.x <= r.x + r.w + e && m.y >= r.y - e && m.y <= r.y + r.h + e;
const slotAt = m => [...plan.slots].reverse().find(s => inR(m, s.r)), textAt = m => [...plan.texts].reverse().find(t => inR(m, t.o.box, plan.g.u));
$('stage').addEventListener('pointerdown', e => {
  if (e.target.closest('.nav') || !plan || e.button) return;
  if (shape) { const m = at(e), h = e.target.dataset?.h, s = h ? plan.slots.find(q => q.k === sel.k) : slotAt(m); $('stage').setPointerCapture(e.pointerId); sel = s ? { type: 'slot', k: s.k } : null; drag = s && { shape: h || 'move', m, r: [Math.max(0, s.r.x), Math.max(0, s.r.y), Math.min(plan.g.tw, s.r.x + s.r.w), Math.min(plan.g.H, s.r.y + s.r.h)] }; drawSel(); drawCtx(); draw(); return; }
  const m = at(e), t = textAt(m), s = slotAt(m); $('stage').setPointerCapture(e.pointerId);
  if (t) { sel = { type: 'text', k: t.k }; const q = sp().tx[t.k]; drag = { t: q, m, dx: q.dx || 0, dy: q.dy || 0 }; }
  else if (s) { sel = { type: 'slot', k: s.k }; const c = sp().ph[s.k], ph = c && byId(c.p); drag = ph ? { s, c, ph, m, q: cropOf(ph, s.fr.w, s.fr.h, c), id: ph.id } : null; }
  else { sel = null; drag = null; } drawSel(); drawCtx(); if (tab === 'chu') drawPanel(); if (drag) draw();
});
$('stage').addEventListener('pointermove', e => {
  if (!drag) return; const m = at(e), dx = m.x - drag.m.x, dy = m.y - drag.m.y; if (!drag.on && Math.hypot(dx, dy) * K < 4) return; drag.on = true; if (drag.shape) return dragShape(m);
  if (drag.t) { const u = plan.g.u, o = plan.texts.find(t => t.k === sel.k)?.o; let nx = drag.dx + dx / u, ny = drag.dy + dy / u; if (o) { const c = o.box.x + o.box.w / 2 + (nx - (drag.t.dx || 0)) * u; for (const z of [plan.g.W / 2, plan.g.tw - plan.g.W / 2]) if (Math.abs(c - z) * K < 6) nx += (z - c) / u; } drag.t.dx = nx; drag.t.dy = ny; draw(); return; }
  const to = slotAt(m), g = $('ghost');
  if (to && to.k !== drag.s.k || !inR(m, drag.s.r)) { if (!drag.out) { drag.out = true; g.replaceChildren(copyThumb(drag.ph)); g.hidden = false; delete drag.c.fx; delete drag.c.fy; Object.assign(drag.c, drag.keep || {}); draw(); } g.style.left = e.clientX + 'px'; g.style.top = e.clientY + 'px'; drawSel(to && to.k !== drag.s.k ? { type: 'slot', k: to.k } : null); return; }
  if (drag.out) { drag.out = false; g.hidden = true; } drag.keep ||= { fx: drag.c.fx, fy: drag.c.fy };
  const { q, ph } = drag; drag.c.fx = clamp((q.sx + q.sw / 2 - dx / q.s) / ph.w, q.sw / 2 / ph.w, 1 - q.sw / 2 / ph.w); drag.c.fy = clamp((q.sy + q.sh / 2 - dy / q.s) / ph.h, q.sh / 2 / ph.h, 1 - q.sh / 2 / ph.h); draw();
});
const endDrag = e => {
  if (!drag) return; const d = drag; drag = null; $('ghost').hidden = true; if (!d.on) { draw(); return; }
  if (d.out) { const to = e.type === 'pointerup' && slotAt(at(e)); if (to && to.k !== d.s.k) { const a = sp().ph, x = a[to.k]; a[to.k] = { p: d.c.p, tone: d.c.tone }; a[d.s.k] = x ? { p: x.p, tone: x.tone } : null; sel = { type: 'slot', k: to.k }; } }
  touched = true; commit(); draw();
};
$('stage').addEventListener('pointerup', endDrag); $('stage').addEventListener('pointercancel', endDrag);
$('stage').addEventListener('dblclick', e => { if (plan && textAt(at(e))) { setTab('chu'); $('panel').querySelector('textarea')?.select(); } });
$('stage').addEventListener('wheel', e => { if (sel?.type !== 'slot' || shape) return; const c = sp().ph[sel.k]; if (!c) return; e.preventDefault(); c.z = clamp(+((c.z || 1) * Math.exp(-e.deltaY * .0012)).toFixed(3), 1, 3); touched = true; commit('z'); }, { passive: false });
$('stage').addEventListener('dragover', e => { if (!e.dataTransfer.types.includes('text/anh')) return; e.preventDefault(); const s = slotAt(at(e)); drawSel(s ? { type: 'slot', k: s.k } : null); });
$('stage').addEventListener('dragleave', () => drawSel());
$('stage').addEventListener('drop', e => { const id = e.dataTransfer.getData('text/anh'); if (!id) return; e.preventDefault(); e.stopPropagation(); const s = slotAt(at(e)); s ? placePhoto(id, s.k) : drawSel(); });
const copyThumb = ph => { const t = store.get(ph.id)?.thumb, c = document.createElement('canvas'); if (t) { c.width = t.width; c.height = t.height; c.getContext('2d').drawImage(t, 0, 0); } return c; };

addEventListener('keydown', e => {
  if (!P || $('work').hidden || document.querySelector('dialog[open]')) return; const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName), z = (e.ctrlKey || e.metaKey) && e.key.toLowerCase();
  if (typing && !(e.target.type === 'range' && z)) return;
  if (z === 'z') { e.preventDefault(); e.shiftKey ? travel(future, past) : travel(past, future); } else if (z === 'y') { e.preventDefault(); travel(future, past); }
  else if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(cur + 1); } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(cur - 1); }
  else if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); shape ? dropFrame() : sel.type === 'slot' ? dropPhoto() : dropText(); } else if (e.key === 'Escape') { sel = null; drawSel(); drawCtx(); }
});
$('undo').onclick = () => travel(past, future); $('redo').onclick = () => travel(future, past);

// ---- Bảng bên trái ----
document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => setTab(b.dataset.tab));
function setTab(t) { tab = t; drawPanel(); $('panel').scrollTop = 0; }
function drawPanel() { document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab)); const p = $('panel'), y = p.scrollTop; ({ anh: pAnh, mau: pMau, bocuc: pBoCuc, chu: pChu, kho: pKho })[tab](p); p.scrollTop = y; }
const HEART = '<svg viewBox="0 0 24 24"><path d="M12 20S4 15 4 9a4.200 4.200 0 0 1 8-2 4.200 4.200 0 0 1 8 2c0 6-8 11-8 11Z"/></svg>';
function seg(list, val, on) { return el('div', { className: 'seg' }, ...list.map(([v, n]) => btn(n, () => on(v), { 'aria-pressed': String(v === val) }))); }
function slider(name, min, max, step, val, on, fmt = v => v) { const o = el('output', { textContent: fmt(val) }), r = el('input', { type: 'range', min, max, step, value: val }); r.oninput = () => { o.textContent = fmt(+r.value); on(+r.value, false); }; r.onchange = () => on(+r.value, true); return el('label', { className: 'slide' }, name, r, o); }
function pAnh(p) {
  const u = usedIds(), l = traySort === 'left' ? photos.filter(a => !u.has(a.id)) : photos;
  const g = el('div', { className: 'tray' }, ...l.map(a => { const h = btn('', e => { e.stopPropagation(); a.heart = a.heart ? undefined : 1; commit(); }, { 'aria-pressed': String(!!a.heart), title: 'Ảnh chính: được xếp ô lớn', ariaLabel: 'Ảnh chính' }); h.innerHTML = HEART; const d = el('div', { className: u.has(a.id) ? 'used' : '', title: a.name, draggable: true }, copyThumb(a), h); d.ondragstart = e => e.dataTransfer.setData('text/anh', a.id); d.onclick = () => { if (sel?.type === 'slot') return placePhoto(a.id, sel.k); const s = sp(), k = Array.from({ length: layoutOf(s).n }, (_, i) => i).find(i => !s.ph[i]); if (k != null) return placePhoto(a.id, k); const at = P.spreads.findIndex((q, i) => i && q.ph.slice(0, layoutOf(q).n).some(c => c?.p === a.id)); if (at > 0) go(at); else toast('Bấm chọn một ô trên trang trước, rồi bấm ảnh để thay.'); }; return d; }), btn('Thêm ảnh', () => $('files').click(), { className: 'add' }));
  p.replaceChildren(seg([['all', `Tất cả ${photos.length}`], ['left', `Chưa dùng ${photos.length - photos.filter(a => u.has(a.id)).length}`]], traySort, v => { traySort = v; drawPanel(); }), ...(photos.some(a => !u.has(a.id)) && P.spreads.some((q, i) => i && emptyAt(q).length) ? [btn('Điền ảnh vào mọi ô trống', () => fillEmpty(P.spreads.slice(1)), { className: 'go' })] : []), el('p', { className: 'hint', textContent: 'Kéo ảnh vào ô trên trang. Bấm tim cho ảnh chính rồi dàn lại, ảnh đó sẽ được ô lớn.' }), g);
}
const sampleSet = () => { const o = [...photos].sort((a, b) => (b.heart || 0) - (a.heart || 0)), l = o.filter(a => a.w > a.h).slice(0, 2), d = o.filter(a => a.w <= a.h).slice(0, 2); return [...d, ...l, ...o].filter((a, i, z) => z.indexOf(a) === i).slice(0, 3); };
const PREF = { tapchi: 'tran+chu-ten', lang: 'cao+chu-cau', phim: 'hai-hang+cao', dienanh: 'dai-tren-2', phongsu: 'ps-dan-chuyen', psmau: 'ps-dan-chuyen', psflash: 'ps-lon-chuoi-4', pstapsan: 'ps-hai-nhip', dantay: 'khung+hai-so-le', polaroid: 'hai-so-le+cao', songhy: 'hai-hang+cao', dongduong: 'cao+hai-cot', vuonxanh: 'chu-ten+cao', seoul: 'cao+hai-hang', nangbien: 'tran+hai-lon-nho', thanhduong: 'chu-cau+cao', flash: 'hai-so-le+khung', hoangkim: 'khung+chu-tat', luoi: 'ba-cot-trai+chu-ngay', trienlam: 'cao+hai-hang', soanh: 'khung+hai-so-le', baocu: 'ngang-cau+cao', temthu: 'hai-so-le+cao', lam: 'tran+chu-lich', nobuoc: 'oval+chu-ten', hoasen: 'chu-cau+cao', maygam: 'tron+hai-hang', sonmai: 'tran+chu-ten', demsao: 'chu-lich+cao', diathan: 'hai-so-le+khung', datnung: 'cao+hai-cot', terrazzo: 'vuong+ba-1-2', chithan: 'hai-so-le+cao', khoichu: 'k-khoi+tran', bento: 'k-bento-chu+k-vien', nenmo: 'kx-mo-3', cherry: 'k-lap+hai-so-le', matcha: 'kx-vien-3', cobalt: 'kx-nguoc', poster: 'kx-poster-doi', gothic: 'k-khoi+cao', dump: 'kx-dump-4', netco: 'k-mix+cao' };
// Chỉ vẽ ô nào đang nằm trong khung nhìn, nhờ vậy danh sách dài vẫn nhẹ
const paintLater = new WeakMap(), lazyIO = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { lazyIO.unobserve(e.target); paintLater.get(e.target)?.(); } }, { rootMargin: '160px' });
function lazy(c, ratio, fn) { c.style.aspectRatio = ratio; paintLater.set(c, fn); lazyIO.observe(c); return c; }
let grp = '';
function styleCards(box, val, on) { // mỗi mẫu được vẽ thật bằng ảnh của khách
  const set = sampleSet(), list = STYLES.filter(s => !grp || GROUPS[grp].split(' ').includes(s.id)), pick = g => { grp = g; styleCards(box, val, on); };
  box.replaceChildren(el('div', { className: 'chips' }, ...['', ...Object.keys(GROUPS)].map(g => btn(g || `Tất cả ${STYLES.length}`, () => pick(g), { 'aria-pressed': String(g === grp) }))), ...list.map(s => {
    const c = lazy(el('canvas'), 2 * P.w / P.h, async () => { const q = { ...P, style: s.id, pair: s.pair, tone: '', gap: 1, mar: 1, frame: undefined, spreads: [] }, d = newSpread(); d.seed = .4; setLayout(d, PREF[s.id]); const l = layoutOf(d), n = l.n; d.ph = put(set.length ? assign(q, 'trang', l, [...set, ...set, ...set].slice(0, n)).o : set); await loadFonts(q); if (c.isConnected) paintSpread(c.getContext('2d'), q, d, 1, byId, thumbImage, null, 440, true); });
    const b = el('button', { type: 'button', onclick: () => { val = s.id; on(s); } }, c, s.name, el('small', { textContent: s.note })); b.dataset.id = s.id; b.setAttribute('aria-pressed', s.id === val); return b;
  }));
}
function pMau(p) {
  const box = el('div', { className: 'styles' }), b = styleOf(P).bg;
  const tone = el('select', {}, ...[['', 'Theo phong cách'], ['goc', 'Giữ nguyên màu gốc'], ['bw', 'Tất cả đen trắng']].map(([v, n]) => el('option', { value: v, textContent: n }))); tone.value = P.tone; tone.onchange = () => { P.tone = tone.value; commit(); };
  const s = sp(), now = bgOf(P, s, cur)[0], sw = el('div', { className: 'sw' }, ...b.map((x, i) => btn('', () => { s.bg = i; delete s.paper; commit(); }, { 'aria-pressed': String(now === x[0]), ariaLabel: 'Nền ' + x[0], style: `background:${x[0]}` }))), pick = el('input', { type: 'color', value: now, ariaLabel: 'Màu nền khác' }); pick.onchange = () => { s.paper = pick.value; commit(); }; sw.append(pick, btn('Cho mọi trang', () => { for (const q of P.spreads) { q.bg = s.bg; q.paper = s.paper || (s.bg == null ? now : undefined); } commit(); }, { style: 'width:auto;border-radius:9px;padding:6px 12px' }));
  p.replaceChildren(box, el('label', {}, 'Màu ảnh cả album', tone), el('fieldset', {}, el('legend', { textContent: 'Nền trang đang mở' }), sw), seg([[true, 'Có hoạ tiết'], [false, 'Bỏ hoạ tiết']], P.deco !== false, v => { P.deco = v; commit(); }));
  styleCards(box, P.style, setStyle);
}
async function setStyle(s) {
  if (s.id === P.style) return; P.style = s.id; P.pair = s.pair; delete P.frame; for (const q of P.spreads) { delete q.bg; delete q.paper; } P.coverLayout = undefined; await needFonts(); const c = P.spreads[0];
  if (!touched) { P.spreads = autoBuild(P, photos); cur = Math.min(cur, P.spreads.length - 1); sel = null; commit(); } else { const keep = c.ph; setLayout(c, 'bia:' + s.cv); c.ph = keep; while (c.ph.length < layoutOf(c).n) c.ph.push({ p: pickCover(P, photos)[0]?.id }); commit(); toast(`Đã đổi sang ${s.name}, giữ nguyên cách xếp ảnh.`, 'Dàn lại theo mẫu này', rebuild); }
}
const KINDS_LAY = { 'Mọi kiểu': () => true, 'Hiện đại': l => l.tag.includes('k'), 'Chữ trang trí': l => l.t.some(t => TYPO[t[0]]), 'Nền mờ': l => !!l.mo, 'Phóng sự': l => l.tag.includes('n'), 'Tràn lề': l => l.tag.includes('b'), 'Thoáng': l => l.tag.includes('w'), 'Lưới': l => l.tag.includes('g'), 'Toàn cảnh': l => l.tag.includes('p'), 'Có chữ': l => l.t.length > 0, 'Khung tròn': l => l.s.some(q => /[ce]/.test(q[4] || '')) };
let layMode = 'doi', layKind = 'Mọi kiểu', layN = null, side = 0;
function layCard(d, on, o = {}) { const g = geoOf(P, d), v = o.view || { x: 0, y: 0, w: g.tw, h: g.H }, c = lazy(el('canvas'), v.w / v.h, () => paintSpread(c.getContext('2d'), P, d, cur, byId, thumbImage, v, 320, true)), b = el('button', { type: 'button', onclick: on, title: o.name || '' }, c, o.name || ''); b.setAttribute('aria-pressed', String(!!o.now)); return b; }
function pBoCuc(p) {
  const s = sp(), cover = isCover(s), out = [], box = el('div', { className: 'lays' }), now = layoutOf(s).n, ghost = (id, o) => { const d = { ...s, ph: o ? put(o) : [...s.ph], tx: s.tx.map(t => ({ ...t })) }; setLayout(d, id, cur); return d; };
  if (cover) { out.push(el('h3', { textContent: 'Kiểu bìa' }), box); box.append(...layoutChoices().map(({ l }) => layCard(ghost(l.id), () => applyLayout(l.id), { name: l.name, now: !s.custom && l.id === s.layout }))); }
  else {
    out.push(seg([['doi', 'Trang đôi'], ['le', 'Từng trang'], ['toi', 'Của tôi']], layMode, v => { layMode = v; drawPanel(); $('panel').scrollTop = 0; }));
    if (layMode === 'doi') {
      const n = layN ?? now, sn = el('select', { ariaLabel: 'Số ảnh' }, ...Object.keys(BY_N).map(k => el('option', { value: k, textContent: `${k} ảnh` }))); if (!n) sn.prepend(el('option', { value: 0, textContent: 'Số ảnh' })); sn.value = n; sn.onchange = () => { layN = +sn.value; drawPanel(); };
      const sk = el('select', { ariaLabel: 'Kiểu bố cục' }, ...Object.keys(KINDS_LAY).map(k => el('option', { value: k, textContent: k }))); sk.value = layKind; sk.onchange = () => { layKind = sk.value; drawPanel(); };
      const ch = layoutChoices(n).filter(q => KINDS_LAY[layKind](q.l)); let shown = 0; const more = btn('Xem thêm', () => page()), page = () => { box.append(...ch.slice(shown, shown += 40).map(({ l, o }) => layCard(ghost(l.id, o), () => { layN = null; applyLayout(l.id, o); }, { now: !s.custom && l.id === s.layout }))); more.hidden = shown >= ch.length; more.textContent = `Xem thêm ${ch.length - shown} bố cục`; };
      out.push(el('div', { className: 'two' }, sn, sk), el('p', { className: 'hint', textContent: ch.length ? ch[0].o ? `${ch.length} bố cục, xếp theo mức hợp với ảnh trên trang.` : `${ch.length} bố cục.` : 'Không có bố cục nào khớp. Thử số ảnh hoặc kiểu khác.' }), box, more); page();
    } else if (layMode === 'le') {
      const q = pageParts(s), g = geoOf(P, s), nowName = !s.custom && s.layout.includes('+') ? (side ? q.b : q.a) : '', view = { x: side ? g.W : 0, y: 0, w: g.W, h: g.H }; box.classList.add('three');
      const by = {}; for (const [k, l] of Object.entries(PAGES)) (by[l.s.length] ||= []).push(k); out.push(seg([[0, 'Trang trái'], [1, 'Trang phải']], side, v => { side = v; drawPanel(); }));
      for (const [n, l] of Object.entries(by)) out.push(el('fieldset', {}, el('legend', { textContent: +n ? `${n} ảnh` : 'Trang chữ, trang trống' }), el('div', { className: 'lays three' }, ...l.map(k => layCard(withPage(s, side, k), () => { Object.assign(s, withPage(s, side, k)); delete s.custom; sel = null; shape = false; touched = true; commit(); }, { view, now: k === nowName })))));
    } else {
      const l = mine(); out.push(btn(s.custom ? 'Sửa khung trang này' : 'Tự vẽ khung cho trang này', startShape, { className: 'go' }), el('p', { className: 'hint', textContent: l.length ? 'Bấm để dùng cho trang đang mở.' : 'Kéo khung tới chỗ bạn thích rồi bấm Lưu bố cục. Bố cục đã lưu nằm ở đây, dùng lại được cho mọi album.' }), box);
      box.append(...l.map((m, i) => { const d = { ...s, custom: m.s, ph: [...s.ph.filter(Boolean), ...Array(m.s.length).fill(null)].slice(0, m.s.length) }; return el('div', { className: 'mine' }, layCard(d, () => { s.custom = m.s.map(a => [...a]); s.ph = d.ph; sel = null; touched = true; commit(); }), btn('Xoá', () => { const c = mine(); c.splice(i, 1); setMine(c); drawPanel(); })); }));
    }
  }
  out.push(slider('Khe giữa ảnh', 0, 3, .1, P.gap, (v, done) => { P.gap = v; done ? commit() : draw(); }, v => Math.round(v * 100) + '%'), slider('Lề trang', 0, 2, .1, P.mar, (v, done) => { P.mar = v; done ? commit() : draw(); }, v => Math.round(v * 100) + '%'));
  const fr = el('select', {}, ...[['', 'Theo phong cách'], ['none', 'Không khung'], ['line', 'Chỉ mảnh'], ['mat', 'Khung tranh bo giấy'], ['round', 'Bo góc'], ['arch', 'Khung vòm'], ['gothic', 'Vòm nhọn'], ['pola', 'Polaroid'], ['tape', 'Dán băng keo'], ['goc', 'Gài bốn góc'], ['stamp', 'Tem thư'], ['scallop', 'Viền lượn sóng'], ['film', 'Khung phim'], ['sticker', 'Viền sticker']].map(([v, t]) => el('option', { value: v, textContent: t }))); fr.value = P.frame ?? ''; fr.onchange = () => { if (fr.value) P.frame = fr.value; else delete P.frame; commit(); };
  p.replaceChildren(...out, el('label', {}, 'Khung ảnh cả album', fr));
}
function pChu(p) {
  const s = sp(), t = sel?.type === 'text' && s.tx[sel.k], out = [];
  if (t) {
    const f = fontOf(P, t), ta = el('textarea', { rows: 3, value: textOf(P, t, cur), ariaLabel: 'Nội dung chữ' }); ta.oninput = () => { t.s = ta.value; draw(); }; ta.onchange = () => { touched = true; commit(); };
    const fs = el('select', {}, el('option', { value: '', textContent: 'Theo cặp chữ của album' }), ...FONTS.map(n => el('option', { value: n, textContent: n }))); fs.value = t.font || ''; fs.onchange = async () => { if (fs.value) { t.font = fs.value; delete t.w; } else delete t.font; await needFonts(); commit(); };
    const col = el('input', { type: 'color', value: /^#/.test(t.color || '') ? t.color : bgOf(P, s, cur)[1], ariaLabel: 'Màu chữ' }); col.onchange = () => { t.color = col.value; commit(); };
    out.push(el('label', {}, 'Nội dung', ta), ...(t.role === 'ty-chat' ? [el('p', { className: 'hint', textContent: 'Dòng bắt đầu bằng dấu > nằm bên phải.' })] : /hoadon|credit/.test(t.role) ? [el('p', { className: 'hint', textContent: 'Dùng dấu | để tách hai vế trên một dòng.' })] : []), el('label', {}, 'Phông chữ', fs), slider('Cỡ chữ', .3, 3, .02, t.k || 1, (v, done) => { t.k = v; done ? commit() : draw(); }, v => Math.round(v * 100) + '%'), seg([['l', 'Trái'], ['c', 'Giữa'], ['r', 'Phải']], t.al || 'l', v => { t.al = v; commit(); }), el('div', { className: 'sw' }, col, btn('Màu theo mẫu', () => { delete t.color; commit(); }, { style: 'width:auto;border-radius:9px;padding:6px 12px' })));
    if (t.role === 'quote') out.push(btn('Câu gợi ý khác', () => { delete t.s; t.q = (t.q || 0) + 1; commit(); }));
    out.push(btn('Xong', () => { sel = null; drawSel(); drawCtx(); drawPanel(); }));
  } else {
    const hidden = s.tx.filter(q => q.off).length;
    const thu = { ...P, spreads: [] }, ds = el('div', { className: 'lays three' }, ...Object.entries(TYPO).map(([k, T]) => { const c = lazy(el('canvas'), 1.2, async () => { await loadFonts(thu, typoFonts([{ role: k }])); if (!c.isConnected) return; const [pa, ink, acc] = bgOf(P, s, cur), x = c.getContext('2d'); c.width = 240; c.height = 200; x.fillStyle = pa; x.fillRect(0, 0, 240, 200); const w = T.w ? T.w * 20 : 208, h = clamp(T.h * 24, 40, 180), q = pairOf(P); T.ve(x, { x: 120 - w / 2, y: 100 - h / 2, w, h }, T.s(P).split('\n'), q, { ink, acc, paper: pa }, { al: 'c' }, P, 1); }); return el('button', { type: 'button', onclick: () => addTypo(k) }, c, T.ten); }));
    out.push(el('div', { className: 'row' }, btn('Thêm chữ', () => addText('free', 'Viết gì đó')), ...(hidden ? [btn('Hiện lại chữ đã ẩn', () => { s.tx.forEach(q => delete q.off); commit(); })] : [])), el('fieldset', {}, el('legend', { textContent: 'Tiêu đề chương' }), el('div', { className: 'chips' }, ...CHAPTERS.map(c => btn(c, () => addText('title', c))))));
    const nm = [P.a, P.b].filter(Boolean).join(' & ') || 'Minh Khang & Thu Hà';
    const list = el('div', { className: 'pairs' }, ...PAIRS.map(q => { const css = f => `font-family:"${f.f}";font-weight:${f.w};font-style:${f.i ? 'italic' : 'normal'}`; const b = el('button', { type: 'button', onclick: async () => { P.pair = q.id; await needFonts(); commit(); } }, el('b', { textContent: nm, style: css(q.h) }), el('small', { textContent: `${q.name}: ngày cưới ở Phước Hải`, style: css(q.b) })); b.setAttribute('aria-pressed', q.id === P.pair); return b; }));
    out.push(el('fieldset', {}, el('legend', { textContent: 'Chữ trang trí' }), ds), el('fieldset', {}, el('legend', { textContent: 'Cặp chữ cả album' }), list));
  }
  p.replaceChildren(...out);
}
async function addTypo(role) { // khối chữ trang trí: tìm chỗ trống vừa nhất, không có thì đặt lên trang phải
  const T = TYPO[role], g = plan.g, w0 = T.w || 9, h0 = Math.min(10, T.h), busy = [...plan.slots.map(q => q.r), ...plan.texts.map(t => t.o.box)]; let best = null; for (const y of [1, 3, 5, 7, 11 - h0]) for (const x of [13, 1, 23 - w0, 11 - w0]) { if (y + h0 > 11.01) continue; const r = { x: g.X(x), y: g.Y(y), w: g.X(x + w0, true) - g.X(x), h: g.Y(y + h0) - g.Y(y) }; if (!best && !busy.some(b => hits(b, r))) best = [x, y]; }
  const [x, y] = best || [18 - w0 / 2, 6 - h0 / 2]; sp().tx.push({ role, x, y, w0, h0, size: 0, al: 'c', f: best || /ve|hoadon|bang|chat|tim|ty-o$/.test(role) ? '' : 'v', them: 1 }); sel = { type: 'text', k: sp().tx.length - 1 }; touched = true; await needFonts(); commit();
}
function addText(role, s) { // đặt vào chỗ trống lớn nhất, không có thì đặt giữa trang phải
  const g = plan.g, sz = role === 'title' ? 9 : 4, busy = [...plan.slots.map(q => q.r), ...plan.texts.map(t => t.o.box)]; let best = null;
  for (const [x, y] of [[1, 5], [13, 5], [1, 9.4], [13, 9.4], [1, 1.2], [13, 1.2]]) { const r = { x: g.X(x), y: g.Y(y), w: g.X(x + 10, true) - g.X(x), h: sz * 1.3 * g.u }; if (!busy.some(b => hits(b, r))) { best = [x, y]; break; } }
  const big = [...plan.slots].sort((a, b) => b.r.w * b.r.h - a.r.w * a.r.h)[0]?.r, [x, y] = best || [1, 5]; sp().tx.push({ role, s, x, y, w0: 10, size: sz, al: 'c', f: best ? '' : 'v', ...(best || !big ? {} : { dx: (clamp(big.x, 0, g.tw) + Math.min(big.x + big.w, g.tw) - 2 * g.X(1) - (g.X(11, true) - g.X(1))) / 2 / g.u, dy: (Math.min(big.y + big.h, g.H) - g.m - g.Y(5)) / g.u - sz * 1.3 }) }); sel = { type: 'text', k: sp().tx.length - 1 }; touched = true; tab = 'chu'; commit(); $('panel').querySelector('textarea')?.select();
}
function sizeButtons(box, on) { box.replaceChildren(...SIZES.map(([w, h]) => { const b = el('button', { type: 'button', onclick: () => on(w * 10, h * 10) }, el('i', { style: `width:${w * .95}px;height:${h * .95}px` }), `${w}x${h}`); b.setAttribute('aria-pressed', P.w === w * 10 && P.h === h * 10); return b; }), (() => { const c = !SIZES.some(([w, h]) => P.w === w * 10 && P.h === h * 10), b = btn('Tự nhập', () => on(null)); b.setAttribute('aria-pressed', c); return b; })()); }
function pKho(p) {
  const box = el('div', { className: 'sizes' }), num = (k, n, min, max) => { const i = el('input', { type: 'number', min, max, step: k === 'w' || k === 'h' ? .1 : .5, value: k === 'w' || k === 'h' ? P[k] / 10 : P[k] }); i.onchange = () => { const v = +i.value; if (!(v >= min && v <= max)) { toast(`Nhập từ ${min} đến ${max}.`); i.value = k === 'w' || k === 'h' ? P[k] / 10 : P[k]; return; } P[k] = k === 'w' || k === 'h' ? v * 10 : v; commit(); }; return el('label', {}, n, i); };
  sizeButtons(box, (w, h) => { if (!w) { $('panel').querySelector('input')?.focus(); return; } const r = Math.abs(Math.log(P.w / P.h * h / w)) > .08; P.w = w; P.h = h; if (r && !touched) P.spreads = autoBuild(P, photos); commit(); if (r && touched) toast('Tỉ lệ trang đã đổi.', 'Dàn lại cho hợp khổ', rebuild); });
  p.replaceChildren(el('fieldset', {}, el('legend', { textContent: 'Khổ một trang (cm)' }), box), el('div', { className: 'two' }, num('w', 'Rộng (cm)', 10, 60), num('h', 'Cao (cm)', 10, 60)), el('p', { className: 'hint', textContent: `Mở ra một trang đôi là ${P.w / 5} x ${P.h / 10} cm.` }), el('div', { className: 'two' }, num('bleed', 'Mép xén ruột (mm)', 0, 10), num('wrap', 'Mép gấp bìa (mm)', 0, 30), num('spine', 'Gáy bìa (mm)', 0, 60)), el('p', { className: 'hint', textContent: 'Gáy đo theo độ dày ruột sau khi ép. Từ 8 mm trở lên, tên cô dâu chú rể được in thêm trên gáy.' }));
}

// ---- Nhận ảnh ----
const isImg = f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|hei[cf]|avif)$/i.test(f.name);
async function takeFiles(list, sample) {
  list = [...list]; if (list.some(docPdf.isPdf)) { if (loading) return toast('Đang đọc ảnh, chờ chút xíu.'); loading = true; toast('Đang mở file…'); try { list = await docPdf.expand(list, { side: 5000, warn: toast, tell: (i, n) => toast(`Đang đọc PDF, trang ${i}/${n}`) }); } finally { loading = false; } if (!list.length) return; } const zip = list.find(f => /\.zip$/i.test(f.name)); if (zip) return openPack(zip);
  const imgs = list.filter(f => isImg(f) && !f.name.startsWith('.')); if (!imgs.length) return toast('Chưa thấy ảnh nào. Hãy chọn file JPG, PNG, PSD, HEIC hoặc PDF.'); if (loading) return toast('Đang đọc ảnh, chờ chút xíu.');
  const fresh = !P || $('work').hidden; if (fresh) { P = newProject(sample ? { a: 'Minh Khang', b: 'Thu Hà', date: '2027-02-14', place: 'Phước Hải' } : {}); photos = []; past = []; future = []; touched = false; openSetup(true); }
  loading = true; navigator.storage?.persist?.().catch(() => {}); const facerP = sample ? null : facerSoon(15000), bars = [$('load')]; let done = 0, bad = 0, unsaved = 0, i = 0; const add = [], pid = P.id;
  const tell = s => { bars[0].hidden = false; bars[0].firstElementChild.textContent = s; bars[0].lastElementChild.value = done / imgs.length; if (!fresh) toast(s); }; tell(`Đang đọc ${imgs.length} ảnh`); $('build').disabled = true;
  await Promise.all(Array.from({ length: Math.min(4, navigator.hardwareConcurrency || 2) }, async () => {
    while (i < imgs.length) { const k = i++, f = imgs[k]; try { const r = await readPhoto(f, pid); r.saved.catch(() => unsaved++); if (facerP) { const fc = await facerP; if (fc) findFaces(fc, r.ph, r.big); } else if (f.faces) { r.ph.faces = f.faces; aim(r.ph); } add[k] = r.ph; } catch (e) { bad++; console.warn(f.name, e); } done++; if (P?.id === pid) tell(`Đã đọc ${done}/${imgs.length} ảnh`); }
  })); loading = false; $('build').disabled = false; $('load').hidden = true; if (P?.id !== pid) return;
  photos.push(...add.filter(Boolean)); sortPhotos(); if (bad) toast(`${bad} ảnh không đọc được nên đã bỏ qua.`);
  if (fresh) { if (!photos.length) { P = null; $('setup').close(); return; } fillSetup(true); } else { tab = 'anh'; traySort = 'left'; commit(); toast(`Đã thêm ${add.filter(Boolean).length} ảnh vào khay.`); }
  setTimeout(() => { if (unsaved) toast('Máy hết chỗ lưu tạm. Xuất file trước khi đóng trang nhé.'); }, 1500);
}
function sortPhotos() { photos.sort(P.order === 'name' ? (a, b) => a.name.localeCompare(b.name, 'vi', { numeric: true }) : (a, b) => a.time - b.time || a.name.localeCompare(b.name, 'vi', { numeric: true })); }
$('pick').onclick = () => $('files').click(); $('pickDir').onclick = () => $('folder').click();
for (const k of ['files', 'folder']) $(k).onchange = e => { const l = [...e.target.files]; e.target.value = ''; if (l.length) takeFiles(l); };
$('sample').onclick = async () => { $('sample').disabled = true; try { const l = []; for (const s of samplePhotos()) { l.push(Object.assign(new File([await toBlob(s.canvas, .92)], s.name, { type: 'image/jpeg', lastModified: s.time }), { faces: s.faces })); s.canvas.width = 0; } await takeFiles(l, true); } finally { $('sample').disabled = false; } };
let depth = 0; const hasFiles = e => e.dataTransfer?.types.includes('Files');
addEventListener('dragenter', e => { if (hasFiles(e)) { depth++; $('over').hidden = false; } }); addEventListener('dragleave', e => { if (hasFiles(e) && --depth <= 0) { depth = 0; $('over').hidden = true; } }); addEventListener('dragover', e => { if (hasFiles(e)) e.preventDefault(); });
addEventListener('drop', async e => { if (!hasFiles(e)) return; e.preventDefault(); depth = 0; $('over').hidden = true; const out = [], walk = async n => { if (n.isFile) out.push(await new Promise((y, x) => n.file(y, x))); else { const r = n.createReader(); for (;;) { const l = await new Promise((y, x) => r.readEntries(y, x)); if (!l.length) break; for (const q of l) await walk(q); } } }; const ns = [...e.dataTransfer.items].map(i => i.webkitGetAsEntry?.()).filter(Boolean), fl = [...e.dataTransfer.files]; if (ns.length) { for (const n of ns) await walk(n); takeFiles(out); } else takeFiles(fl); });

// ---- Thông tin album ----
let manual = false; const drawMode = () => { $('mode').replaceChildren(seg([[false, 'Tự động dàn'], [true, 'Tự chọn từng trang']], manual, v => { manual = v; drawMode(); })); $('modeHint').textContent = manual ? 'Mở ra các trang trống. Bạn chọn bố cục và đặt ảnh vào từng ô.' : 'Ảnh được xếp sẵn vào mọi trang, sau đó vẫn chỉnh được.'; $('build').textContent = manual ? 'Bắt đầu chọn' : 'Dàn album'; };
let setupNew = false; oNgay($('fDate'));
function openSetup(isNew) { setupNew = isNew; fillSetup(false); $('setup').showModal(); }
function fillSetup(ready) {
  $('fA').value ||= P.a; $('fB').value ||= P.b; $('fDate').value ||= P.date; $('fPlace').value ||= P.place; if (!setupNew) for (const [i, k] of [['fA', 'a'], ['fB', 'b'], ['fDate', 'date'], ['fPlace', 'place']]) $(i).value = P[k];
  $('fOrder').value = P.order; $('build').textContent = setupNew ? 'Dàn album' : 'Lưu thông tin'; $('modeRow').hidden = !setupNew; if (setupNew) drawMode(); $('orderRow').hidden = $('fPages').parentElement.hidden = document.querySelector('.pickstyle').hidden = !setupNew; document.querySelector('#setup .cols').style.gridTemplateColumns = setupNew ? '' : '1fr';
  document.querySelector('#setup .fields fieldset').hidden = !setupNew; if (ready || !P.pages) suggestPages(); const sizes = () => { sizeButtons($('sizes'), (w, h) => { if (w) { P.w = w; P.h = h; } else { P.w = 280; P.h = 210; } sizes(); if (photos.length) styleCards($('styles1'), P.style, pickS); }); const c = !SIZES.some(([w, h]) => P.w === w * 10 && P.h === h * 10); $('custom').hidden = !c; $('cW').value = P.w / 10; $('cH').value = P.h / 10; }; sizes(); if (setupNew) styleCards($('styles1'), P.style, pickS);
}
const pickS = s => { P.style = s.id; P.pair = s.pair; $('styles1').querySelectorAll('[data-id]').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === s.id)); suggestPages(); };
function suggestPages() { const n = photos.length, r = $('fPages'); r.max = clamp(n, 2, 60); r.value = clamp(Math.round(n / styleOf(P).per) || 1, 1, 60); showPages(); }
function showPages() { const n = photos.length, v = +$('fPages').value; P.pages = v; $('fPages').nextElementSibling.textContent = v; $('setupNote').textContent = setupNew ? n ? `${n} ảnh trên ${v} trang đôi (${v * 2} trang), trung bình ${(n / v).toFixed(1).replace('.', ',')} ảnh mỗi trang đôi.` : 'Điền thông tin trong lúc chờ ảnh. Bỏ trống ô nào thì chữ đó không hiện.' : 'Chữ trên bìa và các trang tự đổi theo, trừ chỗ bạn đã sửa tay.'; }
$('fPages').oninput = showPages; $('fOrder').onchange = () => { P.order = $('fOrder').value; sortPhotos(); };
for (const [i, k] of [['cW', 'w'], ['cH', 'h']]) $(i).onchange = () => { const v = +$(i).value; if (v >= 10 && v <= 60) P[k] = Math.round(v * 10); else $(i).value = P[k] / 10; };
$('setup').querySelector('form').onsubmit = e => { if (e.submitter?.value !== 'x') { e.preventDefault(); $('build').click(); } };
$('build').onclick = async () => { if (loading) return; P.a = $('fA').value.trim(); P.b = $('fB').value.trim(); P.date = $('fDate').value; P.place = $('fPlace').value.trim(); if (setupNew) { P.spreads = manual ? [makeCover(P, photos), ...Array.from({ length: +$('fPages').value }, (_, i) => { const s = newSpread(); setLayout(s, 'khung+khung', i); return s; })] : autoBuild(P, photos); await needFonts(); $('setup').close(); openWork(); if (manual) { touched = true; layMode = 'doi'; tab = 'bocuc'; go(1); drawPanel(); toast('Chọn bố cục cho từng trang, rồi bấm ảnh trong khay để đặt vào ô.'); } } else { $('setup').close(); await needFonts(); commit(); } };
$('setup').addEventListener('close', () => { for (const k of ['fA', 'fB', 'fDate', 'fPlace']) $(k).value = ''; if (setupNew && P && !P.spreads.length) { const pid = P.id; P = null; photos = []; purge(pid); } setupNew = false; });
$('info').onclick = () => openSetup(false);
function openWork() { $('start').hidden = true; $('work').hidden = $('bar').hidden = false; cur = 0; sel = null; past = []; future = []; last = snap(); $('strip').replaceChildren(); refresh(); hero.stop(); document.title = [P.a, P.b].filter(Boolean).join(' & ') || 'Album cưới'; }

// ---- Danh sách album đã lưu ----
async function purge(pid) { try { await tx('duan', 'readwrite', s => s.delete(pid)); await tx('anh', 'readwrite', s => { s.index('pid').openKeyCursor(IDBKeyRange.only(pid)).onsuccess = e => { const c = e.target.result; if (c) { s.delete(c.primaryKey); c.continue(); } }; }); } catch (e) { /* không có gì để xoá */ } }
// Mỗi album chiếm bao nhiêu chỗ trên máy (ảnh gốc + bản xem trước)
const weigh = () => new Promise((y, n) => db().then(d => { const m = {}, t = d.transaction('anh', 'readonly'); t.objectStore('anh').openCursor().onsuccess = e => { const c = e.target.result; if (!c) return; const v = c.value; m[v.pid] = (m[v.pid] || 0) + (v.blob?.size || 0) + (v.prev?.size || 0); c.continue(); }; t.oncomplete = () => y(m); t.onerror = t.onabort = () => n(t.error); }, n));
const sizeText = b => b >= 1e9 ? (b / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' GB' : Math.max(1, Math.round(b / 1e6)).toLocaleString('vi-VN') + ' MB';
const OLD = 30 * 864e5; let weighAt = 0;
async function showWeight(l) {
  const box = $('room'), run = ++weighAt; if (!l.length) { box.hidden = true; return; }
  let m; try { m = await weigh(); } catch (e) { box.hidden = true; return; } if (run !== weighAt) return;
  const sum = q => q.reduce((a, d) => a + (m[d.id] || 0), 0), all = sum(l), top = Math.max(1, ...l.map(d => m[d.id] || 0)), old = l.filter(d => Date.now() - d.at > OLD);
  l.forEach((d, i) => { const li = $('recent').lastElementChild.children[i]; if (!li) return; li.querySelector('small').append(`, chiếm ${sizeText(m[d.id] || 0)}`); const bar = el('i', { className: 'bar' }); bar.style.setProperty('--k', (m[d.id] || 0) / top); bar.style.animationDelay = Math.min(i, 8) * 60 + 'ms'; li.querySelector('span').append(bar); });
  const e = await navigator.storage?.estimate?.().catch(() => null), tight = e?.quota && e.usage / e.quota > .8; if (run !== weighAt) return;
  box.replaceChildren(el('p', {}, `${l.length} album đang chiếm `, el('b', { textContent: sizeText(all) }), ' trên máy này.'));
  if (tight) box.append(el('p', { className: 'warn', textContent: 'Chỗ lưu của trình duyệt sắp đầy. Hãy xoá bớt album đã giao khách.' }));
  if (old.length) box.append(el('p', { className: 'warn', textContent: `${old.length} album hơn 30 ngày chưa sửa, xoá đi sẽ trống thêm ${sizeText(sum(old))}. Muốn giữ để sửa sau thì xuất Gói album (.zip) trước khi xoá.` }));
  box.hidden = false;
}
async function listAlbums() {
  let l = []; try { l = await tx('duan', 'readonly', s => s.getAll()); } catch (e) { /* trình duyệt chặn lưu */ } l.sort((a, b) => b.at - a.at); $('recent').hidden = !l.length;
  $('recent').lastElementChild.replaceChildren(...l.map(d => el('li', {}, el('button', { type: 'button', onclick: () => openSaved(d) }, el('img', { src: d.img, alt: '' }), el('span', {}, [d.P.a, d.P.b].filter(Boolean).join(' & ') || 'Chưa đặt tên', el('small', { textContent: `${d.photos.length} ảnh, sửa ${new Date(d.at).toLocaleDateString('vi-VN')}` }))), (() => { const b = btn('Xoá', () => { if (b.dataset.sure) purge(d.id).then(listAlbums); else { b.dataset.sure = 1; b.textContent = 'Xoá hẳn?'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Xoá'; }, 3500); } }); return b; })())));
  showWeight(l);
}
async function openSaved(d) {
  toast('Đang mở album…'); const l = await tx('anh', 'readonly', s => s.index('pid').getAll(d.id)); await fillStore(l); P = newProject(d.P); photos = d.photos.filter(a => store.has(a.id)); const miss = d.photos.length - photos.length; touched = true; await needFonts(); openWork(); toast(miss ? `Thiếu ${miss} ảnh gốc trên máy này. Hãy thêm lại các ảnh đó.` : 'Đã mở album.');
}
async function fillStore(l) { let i = 0; await Promise.all(Array.from({ length: 4 }, async () => { while (i < l.length) { const a = l[i++]; try { const b = await createImageBitmap(a.prev); store.set(a.id, { blob: a.blob, prev: a.prev, thumb: fitCanvas(b, b.width, b.height, 240) }); b.close(); } catch (e) { console.warn(a.id, e); } } })); }
$('home').onclick = async () => { if (!P || $('work').hidden) return; await saveNow(); P = null; photos = []; store.clear(); live.clear(); $('work').hidden = $('bar').hidden = true; $('start').hidden = false; document.title = 'Dàn Trang Album Cưới – Trường Giang'; listAlbums(); hero.start(); };
addEventListener('pagehide', () => { if (P && !$('work').hidden) saveNow(); });

// ---- Gói album để chép sang máy khác ----
async function savePack() { const size = photos.reduce((a, p) => a + store.get(p.id).blob.size, 0); if (size > 1.7e9) throw new Error('Ảnh gốc tổng cộng quá 1,7 GB nên không gói lại được. Hãy xuất file in.'); return makeZip([{ name: 'album.json', blob: new Blob([JSON.stringify({ v: 1, P, photos })]) }, ...photos.map(p => ({ name: `anh/${p.id}.jpg`, blob: store.get(p.id).blob }))]); }
async function openPack(f) {
  if (P && !$('work').hidden) return toast('Bấm logo để về màn hình đầu trước khi mở gói album khác.');
  try { toast('Đang mở gói album…'); const z = await readZip(f), j = z.find(q => q.name === 'album.json'); if (!j) throw new Error('Gói này không phải album đã lưu từ công cụ.'); const d = JSON.parse(await j.blob.text()), pid = uid(), rows = [], map = {}; for (const a of d.photos) { const q = z.find(x => x.name === `anh/${a.id}.jpg`); if (!q) continue; const b = await createImageBitmap(q.blob), c = fitCanvas(b, b.width, b.height, 1500); b.close(); const id = uid() + uid(); map[a.id] = id; a.id = id; rows.push({ id, pid, blob: q.blob, prev: await toBlob(c, .88) }); } await fillStore(rows); photos = d.photos.filter(a => store.has(a.id)); P = newProject(JSON.parse(JSON.stringify(d.P), (k, v) => k === 'p' && map[v] ? map[v] : v)); P.id = pid; for (const r of rows) tx('anh', 'readwrite', s => s.put(r)).catch(() => {}); touched = true; await needFonts(); openWork(); } catch (e) { toast(e.message); }
}

// ---- Xem lật sách ----
let book = null, auto = 0;
const bookSize = (box, node, p, k = .82) => { const b = box.getBoundingClientRect(), w = Math.min(b.width * k / 2, b.height * k * p.w / p.h); node.style.setProperty('--pw', Math.floor(w) + 'px'); node.style.setProperty('--ph', Math.floor(Math.floor(w) * p.h / p.w) + 'px'); return Math.floor(w); };
async function sharp(i) { await Promise.all((P.spreads[i]?.ph || []).filter(Boolean).map(async c => { if (live.has(c.p)) return; const s = store.get(c.p); if (s) try { live.set(c.p, await createImageBitmap(s.prev)); } catch (e) { /* dùng bản nhỏ */ } })); }
$('see').onclick = async () => { $('preview').showModal(); $('pvName').textContent = [P.a, P.b].filter(Boolean).join(' & ') || 'Album cưới'; const box = $('preview').querySelector('.table'); let w = bookSize(box, $('book'), P); book = new Book($('book'), { count: () => P.spreads.length, paint: async i => { await sharp(i); return halves(P, P.spreads[i], i, byId, thumbImage, w); }, onTurn: i => { $('pvAt').textContent = i ? `Trang ${i * 2 - 1}-${i * 2}` : 'Bìa trước'; $('pvPrev').disabled = !i; $('pvNext').disabled = i === P.spreads.length - 1; if (i === P.spreads.length - 1) setAuto(false); } }); book.show(cur); $('preview').onresize = null; onresize = () => { if ($('preview').open) { w = bookSize(box, $('book'), P); book.show(book.i); } }; };
const setAuto = on => { clearInterval(auto); auto = on ? setInterval(() => book.go(book.i + 1), 3200) : 0; $('pvAuto').setAttribute('aria-pressed', !!on); };
$('pvPrev').onclick = () => { setAuto(false); book.go(book.i - 1); }; $('pvNext').onclick = () => { setAuto(false); book.go(book.i + 1); }; $('pvAuto').onclick = () => { const on = !auto; if (on && book.i === P.spreads.length - 1) book.show(0); setAuto(on); if (on) book.go(book.i + 1); };
$('book').onclick = e => { const b = $('book').getBoundingClientRect(); setAuto(false); book.go(book.i + (e.clientX > b.left + b.width / 2 || !book.i ? 1 : -1)); };
$('preview').onkeydown = e => { if (e.key === 'ArrowRight') $('pvNext').click(); if (e.key === 'ArrowLeft') $('pvPrev').click(); };
$('preview').addEventListener('close', () => { setAuto(false); const i = book.i; $('book').replaceChildren(); go(i); });
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());

// ---- Xuất ----
const KINDS = [['jpg2', 'JPG từng trang đôi', 'Cho album mở phẳng, in cả tờ rồi gấp giữa'], ['jpg1', 'JPG từng trang lẻ', 'Cho album đóng từng trang, bìa vẫn liền một tờ'], ['pdf2', 'PDF trang đôi', 'Một file duy nhất, đúng khổ thật'], ['pdf1', 'PDF trang lẻ', 'Một file, mỗi trang album là một trang PDF'], ['duyet', 'Bản duyệt gửi khách', 'JPG nhẹ có chữ BẢN DUYỆT, gửi Zalo'], ['goi', 'Gói album (.zip)', 'Kèm ảnh gốc, để sao lưu hoặc sửa tiếp ở máy khác']];
let kind = 'jpg2', stopped = false, busyOut = false; const canDir = !!window.showDirectoryPicker && self === top;
$('kinds').append(...KINDS.map(([k, n, d]) => { const b = el('button', { type: 'button', onclick: () => { kind = k; drawOut(); } }, n, el('small', { textContent: d })); b.setAttribute('role', 'radio'); b.dataset.k = k; return b; }));
function drawOut() { [...$('kinds').children].forEach(b => b.setAttribute('aria-checked', b.dataset.k === kind)); const pack = kind === 'goi', pr = kind === 'duyet'; $('opts').hidden = pack || pr; $('bleed').closest('label').hidden = $('marks').closest('label').hidden = pack || pr; $('toDir').hidden = !canDir || pack || kind.startsWith('pdf'); $('bleedNote').textContent = `Ruột thêm ${P.bleed} mm, bìa thêm ${P.wrap} mm mỗi cạnh`; const g = P.w / 5, B = $('bleed').checked ? P.bleed / 5 : 0, M = $('marks').checked ? 1.6 : 0, w = (kind.endsWith('1') ? g / 2 : g) + B + M, h = P.h / 10 + B + M, f = v => v.toFixed(1).replace('.0', '').replace('.', ','); $('sizeNote').textContent = pack ? '' : pr ? 'Ảnh nhẹ để xem, không dùng để in.' : `Mỗi tờ ruột ${f(w)} x ${f(h)} cm. In ở tỉ lệ 100%.`; }
$('bleed').onchange = $('marks').onchange = drawOut;
$('out').onclick = () => { drawOut(); const w = checkAlbum(P, byId, photos); $('checks').replaceChildren(...(w.length ? w.map(x => el('li', {}, x.i != null ? btn(x.t, () => { $('export').close(); go(x.i); sel = { type: 'slot', k: x.k }; draw(); drawCtx(); }) : el('p', { textContent: x.t, style: 'padding:6px' }))) : [el('li', { textContent: 'Không thấy vấn đề gì. Album sẵn sàng in.' })])); $('export').showModal(); };
function download(blob, name) { const a = el('a', { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); }
async function runExport(dir) {
  if (busyOut) return; busyOut = true; stopped = false; const all = document.querySelectorAll('#export button:not(#stop),#export select,#export input'); all.forEach(b => b.disabled = true); $('prog').hidden = $('stop').hidden = false; const tell = (s, v) => { $('prog').firstElementChild.textContent = s; $('prog').lastElementChild.value = v; }, base = fileSafe([P.a, P.b].filter(Boolean).join(' & ') || 'Album cuoi');
  try {
    await needFonts(); if (kind === 'goi') { tell('Đang gói ảnh gốc', .5); download(await savePack(), `${base} - goi album.zip`); }
    else {
      const proof = kind === 'duyet', pdf = kind.startsWith('pdf'), r = proof ? 'all' : $('range').value, jobs = jobsOf(P, kind.endsWith('1'), i => r === 'all' || (r === 'in' ? i > 0 : r === 'bia' ? i === 0 : i === cur)), o = proof ? { dpi: Math.min(110, Math.round(2000 / (P.w * 2 / 25.4))), proof: true } : { dpi: +$('dpi').value, bleed: $('bleed').checked, marks: $('marks').checked }, files = []; let low = Infinity;
      for (const [n, j] of jobs.entries()) { tell(`Đang tạo ${j.name} (${n + 1}/${jobs.length})`, n / jobs.length); const q = await renderPrint(P, j.i, j.trim, o, byId); low = Math.min(low, q.dpi); if (stopped) throw new Error('Đã dừng xuất file.'); if (pdf) files.push(q); else { const f = { name: `${base} - ${j.name}.jpg`, blob: new Blob([q.jpg], { type: 'image/jpeg' }) }; if (dir) { const h = await (await dir.getFileHandle(f.name, { create: true })).createWritable(); await h.write(f.blob); await h.close(); } else files.push(f); } }
      tell('Đang đóng gói', 1); if (pdf) download(makePdf(files, base), `${base}.pdf`); else if (!dir) files.length === 1 ? download(files[0].blob, files[0].name) : download(await makeZip(files), `${base}${proof ? ' - ban duyet' : ''}.zip`);
      if (!proof && low < o.dpi) return toast(`Đã xuất ${jobs.length} tờ. Khổ quá lớn nên độ nét là ${low} dpi, vẫn đúng cỡ thật.`); toast(`Đã xuất ${jobs.length} tờ${dir ? ' vào thư mục ' + dir.name : ''}.`);
    }
  } catch (e) { toast(e.message || 'Không xuất được file.'); console.warn(e); } finally { busyOut = false; all.forEach(b => b.disabled = false); $('prog').hidden = $('stop').hidden = true; }
}
$('doExport').onclick = () => runExport(); $('stop').onclick = () => { stopped = true; }; $('toDir').onclick = async () => { let d; try { d = await showDirectoryPicker({ id: 'tg-album-xuat', mode: 'readwrite' }); } catch (e) { return; } runExport(d); };
$('export').addEventListener('cancel', e => { if (busyOut) e.preventDefault(); });

// ---- Màn hình đầu: cuốn album mẫu tự lật qua các phong cách ----
const hero = (() => {
  let b, t, imgs, set, w = 0; const show = ['tapchi', 'psmau', 'nobuoc', 'songhy', 'trienlam', 'nangbien', 'demsao', 'dantay', 'maygam', 'temthu', 'thanhduong', 'diathan', 'vuonxanh', 'hoasen', 'phim'], box = document.querySelector('#start .table'), hp = newProject({ a: 'Minh Khang', b: 'Thu Hà', date: '2027-02-14', place: 'Phước Hải', w: 250, h: 300 });
  const size = () => { w = bookSize(box, $('hero'), hp, .8); };
  async function start() {
    if (!imgs) { imgs = new Map(); set = samplePhotos().slice(0, 16).map((s, i) => { imgs.set('m' + i, fitCanvas(s.canvas, s.canvas.width, s.canvas.height, 760)); const a = { id: 'm' + i, w: s.canvas.width, h: s.canvas.height, fx: .5, fy: .55, faces: s.faces }; aim(a); return a; }); }
    size(); b ||= new Book($('hero'), { count: () => 1e9, onTurn: i => { $('heroName').textContent = STYLES.find(s => s.id === show[i % show.length]).name; }, paint: async i => { const s = STYLES.find(x => x.id === show[i % show.length]), p = { ...hp, style: s.id, pair: s.pair }, d = newSpread(); d.seed = .37; setLayout(d, PREF[s.id]); const l = layoutOf(d), k = i * 3 % 13; d.ph = put(assign(p, 'trang', l, [...set, ...set].slice(k, k + 7)).o.slice(0, l.n)); await loadFonts(p); return halves(p, d, 1, id => set.find(a => a.id === id), a => imgs.get(a.id), w); } });
    await b.show(b.i || 0); stop(); t = setInterval(() => { if (!document.hidden && !document.querySelector('dialog[open]') && !$('start').hidden) b.go(b.i + 1); }, 4600);
  }
  const stop = () => clearInterval(t); addEventListener('resize', () => { if (b && !$('start').hidden) { size(); b.show(b.i); } }); return { start, stop };
})();
hero.start(); listAlbums();
