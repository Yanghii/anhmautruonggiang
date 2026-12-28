// ===== GIÁ IN BẠT VÀ KIỂM TRA FILE (28/12/2026) =====
// Đổi giá thì sửa đúng bảng này: [từ bao nhiêu m², giá mỗi m²]. Phải khớp bảng giá khách lẻ ở trang chủ.
const GIA = [[10, 50000], [5, 55000], [3, 60000], [2, 65000], [0, 70000]];
const up01 = v => Math.ceil(v * 10 - 1e-6) / 10, vn = (v, d = 2) => v.toLocaleString('vi-VN', { maximumFractionDigits: d }), dong = v => Math.round(v).toLocaleString('vi-VN') + 'đ';
// Mỗi tấm làm tròn lên 0,1 m², dưới 1 m² tính 1 m²; mức giá xét theo tổng diện tích cả đơn
function tinhGia(w, h, n, edge = 0) { // w, h: m; edge: biên gấp mỗi cạnh, cm
  const real = (w + edge / 50) * (h + edge / 50), one = Math.max(1, up01(real)), sum = Math.round(one * n * 10) / 10, rate = GIA.find(g => sum >= g[0] - 1e-9)[1], money = sum * rate; let hint = null;
  for (const [from, r] of GIA) if (from > sum && from * r < money && (!hint || from * r < hint.money)) hint = { from, money: from * r }; return { real, one, sum, rate, money, hint };
}
if (typeof document !== 'undefined') {
const mem = (() => { try { return JSON.parse(localStorage.getItem('tg-gia-bat')) || {}; } catch (e) { return {}; } })(), S = { w: 3, h: 1, n: 1, edge: 0, u: 'm', ...mem }; let art = null, shown = 0, eye = [.5, .5], kiem = [];
const IC = { ok: '<path d="m4 12 5 5L20 6"/>', canh: '<path d="M12 4v10M12 19v.5"/>', hu: '<path d="M6 6l12 12M18 6 6 18"/>' };
// Kích thước luôn giữ bằng mét, chỉ đổi cách nhập và cách hiện theo đơn vị đang chọn
const UNIT = { m: 1, cm: 100, mm: 1000 }; if (!UNIT[S.u]) S.u = 'm'; const inU = v => Math.round(v * UNIT[S.u] * 1e4) / 1e4, len = v => `${vn(inU(v), 3)} ${S.u}`, khung = (w, h) => `${vn(inU(w), 3)} x ${vn(inU(h), 3)} ${S.u}`;
const P = () => tinhGia(S.w, S.h, S.n, S.edge);

// ---- Tấm bạt treo trên tường, có người cao 1,65 m đứng cạnh để ước lượng ----
function placeAll() {
  const st = $('stage').getBoundingClientRect(), tall = Math.max(2.6, S.h + 1.15), k = Math.min((st.height * .8) / tall, (st.width - 150) / (S.w + .9)), W = S.w * k, H = S.h * k, man = 1.65 * k, all = W + man * .36 + 26, x = Math.max(14, (st.width - all) / 2), foot = st.height * .1, bottom = Math.max(foot + k * .5, Math.min(foot + k * 1.0, st.height * .9 - H - 34));
  $('tam').style.cssText = `left:${x}px;top:${st.height - bottom - H}px;width:${W}px;height:${H}px`; $('nguoi').style.cssText = `height:${man}px;left:${x + W + 78 < st.width - man * .36 ? x + W + 70 : st.width - man * .36 - 6}px`; $('dw').textContent = len(S.w); $('dh').textContent = len(S.h);
  const d = Math.min(2, devicePixelRatio || 1), c = $('bat'), q = Math.min(1, 1600 / Math.max(W * d, H * d)); c.width = Math.max(1, W * d * q); c.height = Math.max(1, H * d * q); drawBat(c.getContext('2d'), c.width, c.height); lens();
}
// Đặt file vừa khít trong tấm bạt, lệch tỉ lệ thì chừa trắng
const fitArt = (W, H) => { const s = Math.min(W / art.c.width, H / art.c.height), w = art.c.width * s, h = art.c.height * s; return [(W - w) / 2, (H - h) / 2, w, h]; };
function drawBat(x, W, H) {
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = 'high';
  if (art) x.drawImage(art.c, ...fitArt(W, H)); else { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#f6d9a8'); g.addColorStop(1, '#e09a3e'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#21150a'; x.textAlign = 'center'; x.textBaseline = 'middle'; const t = 'Thiết kế của bạn ở đây', z = Math.min(H * .3, W / t.length * 1.6); x.font = `800 ${z}px "Plus Jakarta Sans", sans-serif`; x.fillText(t, W / 2, H / 2); }
  if (S.edge) { const e = Math.max(3, Math.min(W, H) * .02), n = Math.max(2, Math.round(S.w / .5)), m = Math.max(1, Math.round(S.h / .5)); x.fillStyle = '#c9ccd2'; x.strokeStyle = '#6d7078'; x.lineWidth = e * .3; const o = (a, b) => { x.beginPath(); x.arc(a, b, e, 0, 7); x.fill(); x.stroke(); }; for (let i = 0; i <= n; i++) for (const y of [e * 1.8, H - e * 1.8]) o(e * 1.8 + (W - e * 3.6) * i / n, y); for (let i = 1; i < m; i++) for (const a of [e * 1.8, W - e * 1.8]) o(a, e * 1.8 + (H - e * 3.6) * i / m); }
}
// Kính lúp: vùng 30 x 20 cm của tấm bạt thật
function lens() {
  $('kinh').hidden = $('soi').hidden = !art; if (!art) return; const vw = Math.min(.3, S.w), vh = Math.min(.2, S.h), x0 = clamp(eye[0] * S.w - vw / 2, 0, S.w - vw), y0 = clamp(eye[1] * S.h - vh / 2, 0, S.h - vh), [ax, ay, aw, ah] = fitArt(S.w, S.h), k = art.c.width / aw, c = $('kinh').firstChild, x = c.getContext('2d'); c.width = 600; c.height = Math.round(600 * vh / vw);
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; const z = c.width / vw; x.drawImage(art.c, 0, 0, art.c.width, art.c.height, (ax - x0) * z, (ay - y0) * z, aw * z, ah * z); void k; $('kinh').lastChild.textContent = `Nhìn sát ${vn(vw * 100, 0)} x ${vn(vh * 100, 0)} cm. Chạm vào bạt để soi chỗ khác.`;
  $('soi').style.cssText = `left:${x0 / S.w * 100}%;top:${y0 / S.h * 100}%;width:${vw / S.w * 100}%;height:${vh / S.h * 100}%`;
}
$('bat').onpointerdown = $('bat').onpointermove = e => { if (!art || e.type === 'pointermove' && !e.buttons) return; const r = $('bat').getBoundingClientRect(); eye = [clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)]; lens(); };

// ---- Kiểm tra file ----
function edgeBusy(c) { // có chữ hay hình sát mép 3 cm không
  const s = cropTo(c, 0, 0, c.width, c.height, 700), w = s.width, h = s.height, d = s.getContext('2d').getImageData(0, 0, w, h).data, Y = new Float32Array(w * h), out = []; for (let i = 0; i < Y.length; i++) Y[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11;
  const bx = clamp(Math.round(w * .03 / S.w), 3, w * .12 | 0), by = clamp(Math.round(h * .03 / S.h), 3, h * .12 | 0), part = (x0, y0, x1, y1) => { let n = 0, a = 0; for (let y = Math.max(1, y0); y < Math.min(h - 1, y1); y++) for (let x = Math.max(1, x0); x < Math.min(w - 1, x1); x++) { const i = y * w + x; a++; if (Math.abs(Y[i + 1] - Y[i - 1]) + Math.abs(Y[i + w] - Y[i - w]) > 110) n++; } return n / (a || 1) > .035; };
  if (part(0, 0, bx, h)) out.push('trái'); if (part(w - bx, 0, w, h)) out.push('phải'); if (part(0, 0, w, by)) out.push('trên'); if (part(0, h - by, w, h)) out.push('dưới'); return out;
}
async function isCmyk(f) { try { const u = new Uint8Array(await f.slice(0, 400000).arrayBuffer()); if (u[0] !== 255 || u[1] !== 216) return false; for (let p = 2; p + 9 < u.length && u[p] === 255;) { const m = u[p + 1], n = u[p + 2] << 8 | u[p + 3]; if (m >= 0xC0 && m <= 0xC3) return u[p + 9] === 4; p += n + 2; } } catch (e) { /* bỏ qua */ } return false; }
function check() {
  kiem = []; if (!art) return; const [, , aw, ah] = fitArt(S.w, S.h), dpi = art.px / (aw / .0254), far = 87 / dpi, add = (k, t, b) => kiem.push([k, t, b]), ra = art.c.width / art.c.height;
  if (art.pdf) add('ok', 'File PDF/AI: chữ và hình vector in khổ nào cũng nét. Nếu có ảnh chụp chèn bên trong, soi kỹ bằng khung nhìn sát.');
  else if (dpi >= 100) add('ok', `Rất nét: ${vn(dpi, 0)} dpi ở khổ thật, đứng gần vẫn đẹp.`);
  else if (dpi >= 45) add('ok', `Đủ nét để in bạt: ${vn(dpi, 0)} dpi, đứng từ ${vn(Math.max(1, far), 1)} m trở ra là đẹp.`);
  else if (dpi >= 24) add('canh', `Hơi mềm: ${vn(dpi, 0)} dpi, chỉ nên treo cao, nhìn từ ${vn(far, 1)} m trở ra. Có file gốc lớn hơn thì gửi file đó.`);
  else add('hu', `File quá nhỏ cho khổ này: ${vn(dpi, 0)} dpi, in ra sẽ vỡ hình. Gửi file gốc, hoặc nhờ tiệm thiết kế lại miễn phí khi đặt in.`);
  if (Math.abs(ra / (S.w / S.h) - 1) > .02) { const side = S.w - aw > .004 ? `hai bên trống tổng cộng ${vn((S.w - aw) * 100, 0)} cm` : `trên dưới trống tổng cộng ${vn((S.h - ah) * 100, 0)} cm`; const nh = Math.max(.1, Math.round(S.w / ra * 100) / 100); add('canh', `File lệch tỉ lệ với khổ bạt, ${side}.`, btn(`Đổi cao thành ${len(nh)} cho vừa file`, () => { S.h = nh; all(); })); } else add('ok', 'Tỉ lệ file khớp với khổ bạt.');
  const e = edgeBusy(art.c); if (e.length) add('canh', `Có chi tiết sát mép ${e.join(', ')}. Chữ và logo nên cách mép ít nhất 3 cm, gấp mép đóng khoen thì cách 5 cm.`); if (art.cmyk) add('canh', 'File hệ màu CMYK, màu xem trên web có thể khác lúc in.');
}

// ---- Bảng nhập và giá ----
let raf; function count(to) { cancelAnimationFrame(raf); const from = shown, t0 = performance.now(), e = $('tong'); const go = t => { const k = calm ? 1 : clamp((t - t0) / 520, 0, 1), v = from + (to - from) * (1 - (1 - k) ** 3); shown = v; e.textContent = dong(k < 1 ? Math.round(v / 1000) * 1000 : to); if (k < 1) raf = requestAnimationFrame(go); }; go(t0); }
function text() { const p = P(); return `In bạt hiflex ${khung(S.w, S.h)}, ${S.n} tấm${S.edge ? `, chừa biên ${S.edge} cm mỗi cạnh` : ''}. Tính ${vn(p.sum, 1)} m² x ${dong(p.rate)} = ${dong(p.money)}.`; }
function result() {
  const p = P(), r = $('kq'); if (!r) return; count(p.money); $('dien').textContent = `${S.n > 1 ? `${S.n} tấm x ${vn(p.one, 1)} m² = ` : ''}${vn(p.sum, 1)} m² x ${dong(p.rate)}/m²`;
  $('vi').textContent = p.real < 1 ? `Tấm này ${vn(p.real)} m², bạt dưới 1 m² tính tròn 1 m².` : Math.abs(p.one - p.real) > .001 ? `Mỗi tấm ${vn(p.real, 3)} m², làm tròn lên ${vn(p.one, 1)} m².` : ''; $('loi').textContent = p.hint ? `Lên đủ ${p.hint.from} m² chỉ ${dong(p.hint.money)}, rẻ hơn đơn này mà được bạt lớn hơn.` : '';
  document.querySelectorAll('.bang tr').forEach(t => t.classList.toggle('on', +t.dataset.g === p.rate && !(p.sum < 1)));
  $('xet').replaceChildren(...kiem.map(([k, t, b], i) => { const li = el('li', { className: k, style: `--i:${i}` }); li.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`; li.append(el('div', {}, t, ...(b ? [el('br'), b] : []))); return li; })); $('xetBox').hidden = !kiem.length;
  try { localStorage.setItem('tg-gia-bat', JSON.stringify(S)); } catch (e) { /* bỏ qua */ }
}
function all() { for (const k of ['w', 'h', 'n']) if (document.activeElement !== $('i' + k)) $('i' + k).value = k === 'n' ? S.n : inU(S[k]); check(); placeAll(); result(); document.querySelectorAll('[data-co]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.co === S.w + 'x' + S.h))); }
const num = (k, name, lo, hi) => {
  const size = k !== 'n', i = el('input', { type: 'number', id: 'i' + k, value: size ? inU(S[k]) : S[k], inputMode: 'decimal' }), t = el('span', { textContent: name }), m = () => size ? UNIT[S.u] : 1;
  i.relabel = () => { t.textContent = size ? `${name} (${S.u})` : name; i.min = lo * m(); i.max = hi * m(); i.step = size ? { m: .1, cm: 5, mm: 10 }[S.u] : 1; }; i.relabel();
  i.oninput = () => { const v = +String(i.value).replace(',', '.') / m(); if (v >= lo - 1e-9 && v <= hi + 1e-9) { S[k] = size ? Math.round(v * 1e4) / 1e4 : Math.max(1, Math.round(v)); all(); } };
  i.onchange = () => { const raw = +i.value, v = raw / m(); if (v >= lo - 1e-9 && v <= hi + 1e-9) return; const guess = size && Object.keys(UNIT).find(u => u !== S.u && raw / UNIT[u] >= lo && raw / UNIT[u] <= hi); toast(`Nhập từ ${vn(lo * m())} đến ${vn(hi * m())}${size ? ' ' + S.u : ''}.${guess ? ` Nếu là ${vn(raw)} ${guess} thì chọn đơn vị ${guess} ở trên.` : ''}`); i.value = size ? inU(S[k]) : S[k]; };
  return el('label', { className: 'field' }, t, i);
};
const units = el('div', { className: 'seg dv', role: 'group', ariaLabel: 'Đơn vị đo' }, ...Object.keys(UNIT).map(u => btn(u, () => { if (S.u === u) return; S.u = u; paintUnit(); all(); }, { 'data-u': u })));
const sizes = [[3, 1], [4, 1], [2, 1.5], [3, 2], [.8, 1.8], [4, 3]].map(([w, h]) => btn('', () => { S.w = w; S.h = h; all(); }, { 'data-co': w + 'x' + h }));
function paintUnit() { units.style.setProperty('--at', Object.keys(UNIT).indexOf(S.u)); for (const b of units.children) b.setAttribute('aria-pressed', String(b.dataset.u === S.u)); for (const k of ['w', 'h']) { $('i' + k).relabel(); $('i' + k).value = inU(S[k]); } for (const b of sizes) { const [w, h] = b.dataset.co.split('x').map(Number); b.textContent = `${vn(inU(w))} x ${vn(inU(h))}`; } }
$('panel').append(
  units, el('div', { className: 'two' }, num('w', 'Ngang', .1, 50), num('h', 'Cao', .1, 50)),
  el('div', { className: 'chips' }, ...sizes),
  el('div', { className: 'two' }, num('n', 'Số tấm', 1, 500), el('label', { className: 'field' }, 'Gấp mép, đóng khoen', (() => { const s = el('select', {}, ...[[0, 'Không'], [3, 'Chừa 3 cm'], [5, 'Chừa 5 cm'], [10, 'Chừa 10 cm']].map(([v, t]) => el('option', { value: v, textContent: t }))); s.value = S.edge; s.onchange = () => { S.edge = +s.value; all(); }; return s; })())),
  el('div', { id: 'kq', className: 'tien', role: 'status' }, el('strong', { id: 'tong' }), el('span', { id: 'dien' }), el('span', { id: 'vi' })), el('p', { id: 'loi', className: 'luu' }),
  btn('Thả file JPG, PDF, PSD vào kiểm tra', () => $('file').click(), { id: 'chon' }), el('div', { id: 'xetBox', hidden: true }, el('ul', { id: 'xet', className: 'xet' })),
  btn('Chép báo giá, mở Zalo của tiệm', async () => { const t = text(); await navigator.clipboard?.writeText(t).catch(() => {}); toast('Đã chép báo giá. Dán vào Zalo rồi gửi kèm file nhé.'); open('https://zalo.me/0888191504', '_blank', 'noopener'); }, { className: 'go' }),
  el('p', { className: 'hint', textContent: 'Đặt in được miễn phí thiết kế. Miễn phí giao trong khu vực Bà Rịa – Vũng Tàu cũ.' }),
  el('details', {}, el('summary', { textContent: 'Bảng giá bạt hiflex' }), el('div', {}, el('table', { className: 'bang' }, el('tbody', {}, ...[...GIA].reverse().map(([f, g]) => { const r = el('tr', {}, el('td', { textContent: f ? `Từ ${f} m²` : 'Dưới 2 m²' }), el('td', { textContent: dong(g) + '/m²' })); r.dataset.g = g; return r; }))), el('p', { className: 'hint', textContent: 'Bạt dưới 1 m² tính 1 m². Biên gấp mép được cộng vào diện tích in. Bạt 2 da xuyên đèn, decal, PP, canvas: nhắn Zalo để tiệm báo giá.' }))));
takeInput(guard(async f => {
  busy('Đang mở file…'); let c, pdf = docPdf.isPdf(f), px, mm, ink = false; if (pdf) { const p = (await docPdf.read(f, { side: 5000, only: 1 }))[0]; c = p.canvas; mm = [p.mmW, p.mmH]; px = p.psd ? p.psd.w : c.width; if (p.psd) { pdf = false; ink = p.psd.mode === 'CMYK'; } } else { const m = await createImageBitmap(f).catch(() => null); c = await openPhoto(f); px = m ? m.width : c.width; m?.close(); }
  art = { c, pdf, px, cmyk: ink || await isCmyk(f) }; const r = c.width / c.height; if (mm && mm[0] >= 400) { S.w = Math.round(mm[0] / 10) / 100; S.h = Math.round(mm[1] / 10) / 100; toast(`File ghi sẵn khổ ${khung(S.w, S.h)}, đã điền vào ô kích thước.`); } else if ((r > 1) !== (S.w > S.h) && Math.abs(r - 1) > .05) [S.w, S.h] = [S.h, S.w];
  eye = [.5, .5]; $('chon').textContent = 'Đổi file khác'; all(); if (innerWidth < 821) $('xetBox').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}));
$('home').onclick = () => { location.href = '/'; }; $('home').title = 'Về trang chủ'; addEventListener('resize', placeAll); paintUnit(); all(); document.fonts?.ready.then(placeAll);
}
if (typeof module !== 'undefined') module.exports = { tinhGia };
