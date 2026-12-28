// ===== ẢNH THẺ (28/12/2026): tách nền, canh đầu đúng cỡ, xếp vỉ =====
{
// Đầu (đỉnh tóc tới cằm) chiếm bao nhiêu chiều cao ảnh, và khoảng trống trên tóc. Hộ chiếu, visa theo quy định riêng nên đầu lớn hơn
const RULE = { '4x6': [.5, .1], '3x4': [.56, .09], '2x3': [.53, .1], '35x45': [.75, .08], '5x5': [.6, .14] };
const BG = [['#1fa9f5', 'Xanh'], ['#ffffff', 'Trắng'], ['#cfe6f7', 'Xanh nhạt']];
const mem = { get() { try { return JSON.parse(localStorage.getItem('tg-anh-the')) || {}; } catch (e) { return {}; } }, set(v) { try { localStorage.setItem('tg-anh-the', JSON.stringify(v)); } catch (e) { /* bỏ qua */ } } }, old = mem.get();
let S = { bg: '#1fa9f5', paper: '4x6in', count: { '4x6': 4 }, line: true, ...old, size: '4x6', zoom: 1, dx: 0, dy: 0, rot: 0, light: 0, contrast: 0, warm: 0, smooth: .25 };
let raw = null, cut = null, pic = null, F = null, wipe = null, name = 'anh-the', keepBg = false, drawT = 0;
const sizeOf = id => ID_SIZES.find(s => s[0] === id), label = id => sizeOf(id)[1];

for (let i = 0; i < 10; i++) $('heroSheet').append(el('i', { style: `--i:${i}` }));

// ---- Đặt đầu vào khung: trả về phép vẽ ảnh vào ô w×h ----
function place(id, w, h) {
  const [fr, top] = RULE[id], b = pic; let s, cx, ty; // ty: đỉnh tóc trên ảnh
  if (F) { s = fr * h / (F.chin - F.top); cx = F.cx; ty = F.top; const low = top * h + (b.height - ty) * s; if (low < h) s = Math.min((h - top * h) / (b.height - ty), s * 1.3); }
  else { s = Math.max(w / b.width, h / b.height); cx = b.width / 2; ty = 0; }
  let t0 = (F ? top : 0) * h; if (keepBg) { s = Math.max(s, w / b.width, h / b.height); cx = clamp(cx, w / 2 / s, b.width - w / 2 / s); t0 = clamp(t0, h - (b.height - ty) * s, ty * s); } // giữ nền gốc thì ảnh phải phủ kín ô
  return { s: s * S.zoom, cx, ty, top: t0 + (1 - S.zoom) * (F ? fr * h / 2 : h / 2) };
}
function paint(x, w, h, id, bg) {
  x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip(); x.fillStyle = bg || S.bg; x.fillRect(0, 0, w, h); if (pic) { const p = place(id, w, h), u = h / 100, piv = F ? (F.chin + F.top) / 2 : pic.height / 2; x.imageSmoothingQuality = 'high'; x.translate(w / 2 + S.dx * u, p.top + (piv - p.ty) * p.s + S.dy * u); x.rotate(S.rot * Math.PI / 180); x.scale(p.s, p.s); x.drawImage(pic, -p.cx, -piv); } x.restore();
}
const cell = (id, dpi) => { const [, , w, h] = sizeOf(id), k = dpi / 25.4, c = cv(Math.round(w * k), Math.round(h * k)); paint(c.getContext('2d'), c.width, c.height, id); return c; };

// ---- Vẽ màn hình ----
function drawOne() {
  const [, , w, h] = sizeOf(S.size), st = $('stage').getBoundingClientRect(), small = innerWidth < 821, H = Math.min(st.height - (small ? 34 : 90), (st.width * (small ? .42 : .4)) * h / w), box = $('oneBox'); box.style.width = H * w / h + 'px'; box.style.height = H + 'px';
  const d = Math.min(2, devicePixelRatio || 1), c = $('one'); c.width = Math.round(H * w / h * d); c.height = Math.round(H * d); const x = c.getContext('2d');
  if (wipe) { const t = clamp((performance.now() - wipe.at) / 620, 0, 1), e = 1 - (1 - t) ** 3; paint(x, c.width, c.height, S.size, wipe.from); x.save(); x.beginPath(); x.arc(c.width / 2, c.height * .36, e * Math.hypot(c.width, c.height) * .8, 0, 7); x.clip(); paint(x, c.width, c.height, S.size); x.restore(); if (t < 1) requestAnimationFrame(drawOne); else wipe = null; } else paint(x, c.width, c.height, S.size);
  if (F) { box.classList.add('canh'); const [fr, top] = RULE[S.size]; box.children[1].style.top = top * 100 + '%'; box.children[2].style.top = (top + fr) * 100 + '%'; }
}
let sheets = [];
function drawSheets(fresh) {
  sheets = packIds(S.count, S.paper, 0); const box = $('sheets'), st = $('stage').getBoundingClientRect(), small = innerWidth < 821, cells = {}, d = Math.min(2, devicePixelRatio || 1);
  box.replaceChildren(...sheets.map((sh, n) => {
    const k = Math.min((st.width - $('oneBox').offsetWidth - (small ? 66 : 150)) / sh.W, (st.height - (small ? 52 : 120)) / sh.H) * (sheets.length > 1 ? .86 : 1), v = el('div', { className: 'vi' + (fresh && !calm ? '' : ' im') }); v.style.cssText = `width:${sh.W * k}px;height:${sh.H * k}px`;
    sh.put.forEach((p, i) => { const src = cells[p.id] ||= cell(p.id, 25.4 * Math.min(k * d, 9)), a = p.rot ? p.h : p.w, b = p.rot ? p.w : p.h, c = cv(p.rot ? src.height : src.width, p.rot ? src.width : src.height), x = c.getContext('2d'); if (p.rot) { x.translate(c.width, 0); x.rotate(Math.PI / 2); } x.drawImage(src, 0, 0); c.style.cssText = `left:${p.x * k}px;top:${p.y * k}px;width:${a * k}px;height:${b * k}px;--i:${i}`; v.append(c); });
    v.append(el('small', { textContent: `Vỉ ${n + 1}/${sheets.length}` })); return v;
  }));
}
const redraw = fresh => { drawOne(); clearTimeout(drawT); drawT = setTimeout(() => drawSheets(fresh), fresh ? 0 : 90); };
let gradeT; const regrade = () => { clearTimeout(gradeT); gradeT = setTimeout(() => { pic = grade(keepBg || !cut ? raw : cut, S); redraw(); }, 60); };
const keep = () => mem.set({ bg: S.bg, paper: S.paper, count: S.count, line: S.line });

// ---- Bảng điều khiển ----
function panel() {
  const total = Object.values(S.count).reduce((a, b) => a + b, 0), n = packIds(S.count, S.paper, 0).length, setBg = c => { if (c === S.bg) return; wipe = calm ? null : { from: S.bg, at: performance.now() }; S.bg = c; keep(); redraw(); panel(); }, custom = !BG.some(b => b[0] === S.bg);
  const preset = [['4 tấm 4x6', { '4x6': 4 }], ['10 tấm 3x4', { '3x4': 10 }], ['2 tấm 4x6, 6 tấm 3x4', { '4x6': 2, '3x4': 6 }], ['6 tấm hộ chiếu', { '35x45': 6 }]], same = (a, b) => ID_SIZES.every(([k]) => (a[k] || 0) === (b[k] || 0));
  const setCount = (c, id) => { S.count = c; if (id) S.size = id; else if (!c[S.size]) S.size = Object.keys(c).find(k => c[k]) || S.size; keep(); redraw(true); panel(); };
  const [, , w, h] = sizeOf(S.size), notes = [];
  if (!F) notes.push('Chưa nhận ra khuôn mặt. Kéo ảnh và chỉnh Cỡ đầu cho cân.'); if (F?.many > 1) notes.push('Ảnh có nhiều người, đang lấy khuôn mặt lớn nhất.'); if (pic && 25.4 / place(S.size, w, h).s < 180) notes.push('Khuôn mặt trong ảnh hơi nhỏ, in ra có thể kém nét. Chụp lại gần hơn sẽ đẹp hơn.');
  $('panel').replaceChildren(
    ...notes.map(t => el('p', { className: 'luu', textContent: t })),
    ...(cut ? [el('fieldset', {}, el('legend', { textContent: 'Màu nền' }), el('div', { className: 'mau' }, ...BG.map(([c, t]) => btn('', () => { keepBg = false; pic = grade(cut, S); setBg(c); redraw(); panel(); }, { title: t, ariaLabel: 'Nền ' + t, 'aria-pressed': String(!keepBg && S.bg === c), style: 'background:' + c })), el('input', { type: 'color', value: S.bg, ariaLabel: 'Màu khác', onchange: e => { keepBg = false; pic = grade(cut, S); setBg(e.target.value); redraw(); } }), btn('Nền gốc', () => { keepBg = !keepBg; pic = grade(keepBg ? raw : cut, S); redraw(); panel(); }, { className: 'chu', 'aria-pressed': String(keepBg) })))] : [btn('Tách nền lại', () => guard(async () => { cut = await cutPerson(raw); headFix(); pic = grade(cut, S); redraw(true); panel(); })(), { className: 'go' })]),
    el('fieldset', {}, el('legend', { textContent: 'Xếp vỉ' }), el('div', { className: 'chips' }, ...preset.map(([t, c]) => btn(t, () => setCount({ ...c }, Object.keys(c)[0]), { 'aria-pressed': String(same(c, S.count)) }))),
      ...ID_SIZES.map(([id, t]) => { const v = S.count[id] || 0, up = q => setCount({ ...S.count, [id]: clamp(v + q, 0, 60) }, v + q > 0 ? id : null); return el('div', { className: 'dem' }, id === '35x45' ? t + ' cm, hộ chiếu' : id === '5x5' ? t + ' cm, visa Mỹ' : t + ' cm', el('span', {}, btn('−', () => up(-1), { ariaLabel: 'Bớt ' + t, disabled: !v || total === 1 }), el('b', { textContent: v }), btn('+', () => up(1), { ariaLabel: 'Thêm ' + t }))); }),
      el('label', { className: 'field' }, 'Giấy in', (() => { const s = el('select', {}, ...PAPERS.map(p => el('option', { value: p[0], textContent: p[1] }))); s.value = S.paper; s.onchange = () => { S.paper = s.value; keep(); redraw(true); panel(); }; return s; })()),
      btn(`Lấp đầy một tờ bằng cỡ ${label(S.size)}`, () => setCount({ [S.size]: maxOf(S.size, S.paper, 0) }, S.size))),
    el('fieldset', { className: 'canhchinh' }, el('legend', { textContent: 'Canh khuôn mặt' }), seg(ID_SIZES.filter(([id]) => S.count[id]).map(([id, t]) => [id, t]), S.size, v => { S.size = v; redraw(); panel(); }), slider('Cỡ đầu', .7, 1.4, .01, S.zoom, v => { S.zoom = v; redraw(); }, v => Math.round(v * 100) + '%'), slider('Nghiêng', -12, 12, .5, S.rot, v => { S.rot = v; redraw(); }, v => v + '°'), btn('Canh lại tự động', () => { Object.assign(S, { zoom: 1, dx: 0, dy: 0, rot: F ? F.lean : 0 }); redraw(); panel(); })),
    el('details', {}, el('summary', { textContent: 'Chỉnh màu da, ánh sáng' }), el('div', {}, slider('Sáng', -50, 50, 1, S.light, v => { S.light = v; regrade(); }), slider('Tương phản', -40, 60, 1, S.contrast, v => { S.contrast = v; regrade(); }), slider('Ấm, lạnh', -40, 40, 1, S.warm, v => { S.warm = v; regrade(); }), slider('Mịn da', 0, .8, .05, S.smooth, v => { S.smooth = v; regrade(); }, v => Math.round(v * 100) + '%'))),
    el('fieldset', {}, el('legend', { textContent: 'Lấy file' }), btn(sheets.length > 1 || n > 1 ? `Tải ${n} vỉ để in (JPG)` : 'Tải vỉ để in (JPG)', guard(saveSheets), { className: 'go' }), el('div', { className: 'two' }, btn('Vỉ PDF', guard(savePdf)), btn(`Một tấm ${label(S.size)}`, guard(saveOne))), el('label', { className: 'check' }, el('input', { type: 'checkbox', checked: S.line, onchange: e => { S.line = e.target.checked; keep(); } }), 'In kèm vạch cắt mảnh')),
    el('div', { className: 'gia' }, el('b', { textContent: 'In tại tiệm: ' + (25 + (Math.max(1, n) - 1) * 5) + '.000đ' }), el('span', { textContent: `${n > 1 ? n + ' vỉ' : 'Một vỉ'}, vỉ đầu 25.000đ, vỉ sau 5.000đ. Đổi nền xanh, trắng miễn phí, khoảng 10 phút có ảnh.` }), el('a', { className: 'nut', href: 'https://zalo.me/0888191504', target: '_blank', rel: 'noopener', textContent: 'Gửi file qua Zalo 0888 191 504' })));
}
// ---- Xuất file ----
function sheetCanvas(sh, dpi) {
  const k = dpi / 25.4, c = cv(Math.round(sh.W * k), Math.round(sh.H * k)), x = c.getContext('2d'), cells = {}; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
  for (const p of sh.put) { const s = cells[p.id] ||= cell(p.id, dpi), a = Math.round(p.x * k), b = Math.round(p.y * k), w = p.rot ? s.height : s.width, h = p.rot ? s.width : s.height; x.save(); x.translate(a, b); if (p.rot) { x.translate(w, 0); x.rotate(Math.PI / 2); } x.drawImage(s, 0, 0); x.restore(); if (S.line) { x.strokeStyle = '#b9b9b9'; x.lineWidth = 1; x.strokeRect(a + .5, b + .5, w - 1, h - 1); } } return c;
}
async function saveSheets() { const l = packIds(S.count, S.paper, 0); for (const [i, sh] of l.entries()) { busy(`Đang tạo vỉ ${i + 1}/${l.length}…`, (i + .5) / l.length); await pause(); saveBlob(await jpgBlob(sheetCanvas(sh, 300)), `${name}-vi-${i + 1}-${S.paper}.jpg`); await new Promise(r => setTimeout(r, 350)); } toast('Đã tải xong. Khi in chọn đúng khổ giấy, tỉ lệ 100%.'); }
async function savePdf() { const l = packIds(S.count, S.paper, 0); for (const [i, sh] of l.entries()) saveBlob(await pdfOne(sheetCanvas(sh, 300), sh.W, sh.H, { dpi: 300 }), `${name}-vi-${i + 1}-${S.paper}.pdf`); }
async function saveOne() { saveBlob(await jpgBlob(cell(S.size, S.size === '2x3' ? 600 : 400), S.size === '2x3' ? 600 : 400), `${name}-${label(S.size)}.jpg`); toast('Đã tải ảnh lẻ, dùng để nộp hồ sơ qua mạng được.'); }

// ---- Nhận ảnh ----
function headFix() { if (!F) return; const c = cut; if (c) { const half = F.h * .34, t = hairTop(c, F.brow[0], half, F.brow[1]); F.top = clamp(t || F.brow[1] - F.h * .25, F.brow[1] - F.h * .55, F.brow[1] - F.h * .1); } else F.top = F.brow[1] - F.h * .25; F.top = Math.max(0, F.top); }
async function take(f) {
  $('start').hidden = true; $('work').hidden = false; $('again').hidden = false; $('panel').replaceChildren(el('p', { className: 'hint', textContent: 'Đang làm ảnh, chờ chút nhé. Lần đầu lâu hơn vì phải tải bộ AI.' })); $('sheets').replaceChildren(); cut = F = null; keepBg = false; Object.assign(S, { zoom: 1, dx: 0, dy: 0, rot: 0, light: 0, contrast: 0, warm: 0 });
  busy('Đang mở ảnh…'); const c = f instanceof HTMLCanvasElement ? f : await openPhoto(f); name = (f.name || 'anh-the').replace(/\.[^.]+$/, '').replace(/[^\p{L}\d]+/gu, '-').slice(0, 40) || 'anh-the'; if (!S.count[S.size]) S.size = Object.keys(S.count).find(k => S.count[k]) || '4x6';
  raw = cropTo(c, 0, 0, c.width, c.height, 1800); pic = raw; drawOne(); const q = await faceOf(c);
  if (q) { // cắt riêng vùng đầu vai từ ảnh gốc để giữ độ nét
    const H = q.h, x0 = clamp(q.chin[0] - H * 2.1, 0, c.width), y0 = clamp(q.brow[1] - H * 1.1, 0, c.height), x1 = clamp(q.chin[0] + H * 2.1, 0, c.width), y1 = clamp(q.chin[1] + H * 2.2, 0, c.height); raw = cropTo(c, x0, y0, x1 - x0, y1 - y0, innerWidth < 821 ? 1300 : 1700); const k = raw.width / (x1 - x0), P = p => [(p[0] - x0) * k, (p[1] - y0) * k], a = P(q.chin), b = P(q.brow);
    F = { h: H * k, brow: b, chin: a[1], cx: P(q.eye)[0], many: q.many, lean: Math.round(clamp(-q.roll * 180 / Math.PI, -12, 12) * 2) / 2 }; F.top = Math.max(0, b[1] - F.h * .25); S.rot = Math.abs(F.lean) >= 1 ? F.lean : F.lean = 0;
  }
  if (hasClear(raw)) cut = raw; else try { cut = await cutPerson(raw); } catch (e) { console.warn(e); toast(e.message); keepBg = true; } headFix(); pic = grade(cut || raw, S); $('oneBox').classList.toggle('canh', !!F); redraw(true); panel();
}
const start = guard(take); takeInput(start);
$('sample').onclick = async () => { const f = await (await fetch('/img/site/svc-anh-the-goc.webp')).blob(); start(new File([f], 'anh-mau.webp', { type: 'image/webp' })); };
$('home').onclick = $('again').onclick = () => { if (working) return; $('work').hidden = $('again').hidden = true; $('start').hidden = false; };
dragOn($('oneBox'), (x, y) => { const u = $('oneBox').clientHeight / 100; S.dx += x / u; S.dy += y / u; redraw(); }, k => { S.zoom = clamp(S.zoom * k, .7, 1.4); redraw(); panel(); });
addEventListener('resize', () => { if (!$('work').hidden && pic) redraw(); });
window.theThu = { S, get F() { return F; }, get cut() { return cut; }, get pic() { return pic; } };
}
