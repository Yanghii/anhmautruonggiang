// ===== BẢNG CHÀO MỪNG, ẢNH CỔNG CƯỚI (28/12/2026) =====
const CO = [[40, 60], [50, 75], [60, 90], [80, 120]], TUA = ['Welcome to our wedding', 'Lễ Thành Hôn', 'Lễ Vu Quy', 'Lễ Tân Hôn', 'Save the date', 'Chào mừng quý khách'];
const luuTam = (() => { try { return JSON.parse(localStorage.getItem('tg-bang-cuoi')) || {}; } catch (e) { return {}; } })(), sau = (() => { const d = new Date(); d.setDate(d.getDate() + 30 + (6 - (d.getDate() + 30) % 7) % 7); while (d.getDay()) d.setDate(d.getDate() + 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
const S = { a: 'Minh Khôi', b: 'Thanh Thảo', ngay: sau, tua: TUA[0], gio: '', noi: '', them: '', mau: 'vom', tong: 0, co: 1, xem: 'mau', anh: null, zoom: 1, px: .5, py: .3, ...luuTam }; S.anh = null; const D = () => ({ ...S, a: S.a.trim() || 'Chú rể', b: S.b.trim() || 'Cô dâu' }), M = () => MAUS.find(m => m.id === S.mau) || MAUS[0];
const ghi = () => { try { const { anh, zoom, px, py, xem, ...r } = S; localStorage.setItem('tg-bang-cuoi', JSON.stringify(r)); } catch (e) { /* bỏ qua */ } };
const cvs = $('scene'), ios = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
let raf = 0, tt = 0, khung = [0, 0, 1], hien = 0;
function ve() {
  raf = 0; const x = cvs.getContext('2d'), W = cvs.width, H = cvs.height, ex = W / (cvs.clientWidth || 1); x.setTransform(1, 0, 0, 1, 0, 0);
  if (S.xem === 'tiec') { const [w, h] = CO[S.co].map(v => v / 100), p = PHONG.tiec, cao = Math.max(p.cao, h + 1.15), k = H / cao, oy = H - p.day * k, v = { k, L: -W / 2 / k, R: W / 2 / k, T: -oy / k, B: p.day }; x.setTransform(k, 0, 0, k, W / 2, oy); p.ve(x, v); const cy = -p.gia - h / 2; easelBack(x, 0, cy - h / 2, w); x.save(); x.shadowColor = 'rgba(15,8,2,.45)'; x.shadowBlur = .05 * k; x.shadowOffsetY = .025 * k; x.fillStyle = '#fff'; x.fillRect(-w / 2, cy - h / 2, w, h); x.restore(); const c = cv(w * k, h * k); veBang(c.getContext('2d'), M(), S.tong, D(), c.width / 100); x.drawImage(c, -w / 2, cy - h / 2, w, h); easelFront(x, 0, cy + h / 2, w); khung = [W / 2 - w / 2 * k, oy + (cy - h / 2) * k, w * k / 100]; return; }
  x.fillStyle = '#0b0c11'; x.fillRect(0, 0, W, H); glow(x, W / 2, H * .35, Math.max(W, H) * .6, '#e5b97a', .13); const top = 70 * ex, k = Math.min((W - 28 * ex) / 100, (H - top - 18 * ex) / 150), a = (W - 100 * k) / 2, b = top + (H - top - 18 * ex - 150 * k) / 2; khung = [a, b, k]; x.save(); x.shadowColor = '#000b'; x.shadowBlur = 30 * ex; x.shadowOffsetY = 12 * ex; x.fillStyle = '#fff'; x.fillRect(a, b, 100 * k, 150 * k); x.restore(); x.translate(a, b); veBang(x, M(), S.tong, D(), k);
}
const draw = () => { raf ||= requestAnimationFrame(ve); };
function size() { const d = Math.min(2, devicePixelRatio || 1), r = $('stage').getBoundingClientRect(); cvs.width = Math.max(1, r.width * d); cvs.height = Math.max(1, r.height * d); draw(); }
const mo = () => { if (!calm) cvs.animate([{ opacity: .15, transform: 'scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.9,.25,1)' }); };
// ---- Phông chữ: chỉ tải phông mẫu cần dùng, xong thì vẽ lại ----
async function phong() { const all = [...new Set(Object.values(F))]; await Promise.all(all.map(f => document.fonts.load(f.replace('{}', '20'), 'Aăđếợ &1').catch(() => 0))); draw(); nhoXiu(); }
// ---- Dãy mẫu thu nhỏ, vẽ bằng đúng tên khách vừa gõ ----
const o3 = new Map(); function nhoXiu() { clearTimeout(tt); const l = [...MAUS]; const go = () => { const m = l.shift(); if (!m) return; const c = o3.get(m.id); if (c?.isConnected) { c.width = 176; c.height = 264; veBang(c.getContext('2d'), m, m.id === S.mau ? S.tong : 0, D(), 1.76); } tt = setTimeout(go, 8); }; tt = setTimeout(go, 220); }

// ---- Kéo ảnh trong khung ----
let ps = new Map(), gap = 0; const boxAnh = () => { const m = M(); return S.anh && m.anh; };
function doi(dx, dy) { const [, , w, h] = M().anh, I = S.anh, s = Math.max(w / I.width, h / I.height) * S.zoom, a = I.width * s - w, b = I.height * s - h; if (a > .01) S.px = clamp(S.px - dx / khung[2] / a, 0, 1); if (b > .01) S.py = clamp(S.py - dy / khung[2] / b, 0, 1); draw(); }
const phongTo = k => { S.zoom = clamp(S.zoom * k, 1, 4); const r = $('zoomR'); if (r) { r.value = S.zoom; r.nextSibling.textContent = Math.round(S.zoom * 100) + '%'; } draw(); };
cvs.onpointerdown = e => { if (!boxAnh()) return; ps.set(e.pointerId, [e.clientX, e.clientY]); cvs.setPointerCapture(e.pointerId); gap = 0; };
cvs.onpointermove = e => { const o = ps.get(e.pointerId); if (!o) return; ps.set(e.pointerId, [e.clientX, e.clientY]); const z = cvs.width / cvs.clientWidth; if (ps.size === 1) return doi((e.clientX - o[0]) * z, (e.clientY - o[1]) * z); const [a, b] = [...ps.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) phongTo(g / gap); gap = g; };
cvs.onpointerup = cvs.onpointercancel = e => { ps.delete(e.pointerId); gap = 0; }; cvs.addEventListener('wheel', e => { if (!boxAnh()) return; e.preventDefault(); phongTo(Math.exp(-e.deltaY * .0012)); }, { passive: false });

// ---- Bảng nhập ----
const o = (k, name, more = {}) => { const i = el('input', { type: 'text', value: S[k], maxLength: 60, ...more }); i.oninput = () => { S[k] = i.value; ghi(); draw(); nhoXiu(); }; return el('label', { className: 'field' }, name, i); };
function panel() {
  const m = M(), p = $('panel'), top = p.scrollTop, q = [];
  q.push(el('div', { className: 'two' }, o('a', 'Tên thứ nhất', { maxLength: 32 }), o('b', 'Tên thứ hai', { maxLength: 32 })), el('div', { className: 'two' }, o('ngay', 'Ngày cưới', { type: 'date' }), o('gio', 'Giờ', { placeholder: '11 giờ' })));
  const own = !TUA.includes(S.tua), s = el('select', {}, ...TUA.map(t => el('option', { value: t, textContent: t })), el('option', { value: '*', textContent: 'Tự gõ dòng khác' })); s.value = own ? '*' : S.tua; s.onchange = () => { S.tua = s.value === '*' ? ' ' : s.value; ghi(); panel(); draw(); nhoXiu(); }; q.push(el('label', { className: 'field' }, 'Dòng tiêu đề', s)); if (own) q.push(o('tua', 'Tiêu đề tự gõ', { maxLength: 40 }));
  q.push(o('noi', 'Nơi tổ chức', { placeholder: 'Nhà hàng, địa chỉ' }), o('them', 'Dòng thêm', { placeholder: 'Ví dụ: nhằm ngày 12 tháng Giêng' }));
  q.push(btn(S.anh ? 'Đổi ảnh cưới khác' : 'Chọn ảnh cưới', () => $('file').click(), { className: m.anh && !S.anh ? 'go' : '' })); if (S.anh && m.anh) { const z = slider('Phóng ảnh', 1, 4, .01, S.zoom, v => { S.zoom = v; draw(); }, v => Math.round(v * 100) + '%'); z.querySelector('input').id = 'zoomR'; q.push(z, el('p', { className: 'hint', textContent: 'Kéo ảnh trên bảng để chọn phần giữ lại.' })); }
  if (S.anh && m.anh) { const [, , w, h] = m.anh, I = S.anh, dpi = S.goc / Math.max(1, (I.width * Math.max(w / I.width, h / I.height) * S.zoom) / 100 * CO[S.co][0] / 2.54); if (dpi < 60) q.push(el('p', { className: 'hint warn', textContent: 'Ảnh này hơi nhỏ, in khổ đang chọn sẽ bị mềm. Có ảnh gốc từ studio thì dùng ảnh gốc.' })); }
  const nhom = (ten, l) => el('fieldset', {}, el('legend', { textContent: ten }), el('div', { className: 'mauds' }, ...l.map(k => { const c = o3.get(k.id) || cv(176, 264); o3.set(k.id, c); const b = btn('', () => { if (S.mau !== k.id) { S.mau = k.id; S.tong = 0; } ghi(); mo(); panel(); draw(); nhoXiu(); }, { 'aria-pressed': String(k.id === S.mau) }); b.append(c, k.ten); return b; })));
  q.push(el('fieldset', {}, el('legend', { textContent: 'Tông màu của mẫu ' + m.ten }), el('div', { className: 'tong' }, ...m.tong.map((t, i) => { const b = btn('', () => { S.tong = i; ghi(); mo(); panel(); draw(); nhoXiu(); }, { 'aria-pressed': String(i === S.tong), 'aria-label': 'Tông ' + (i + 1) }); b.append(...t.filter(c => typeof c === 'string').slice(0, 3).map(c => el('i', { style: `background:${c}` }))); return b; }))));
  const co = MAUS.filter(k => k.anh), kh = MAUS.filter(k => !k.anh); q.push(...(S.anh ? [nhom('Mẫu có ảnh cưới', co), nhom('Mẫu hoa và chữ', kh)] : [nhom('Mẫu hoa và chữ', kh), nhom('Mẫu có ảnh cưới', co)]));
  q.push(el('fieldset', {}, el('legend', { textContent: 'Khổ in (cm)' }), el('div', { className: 'chips' }, ...CO.map(([a, b], i) => btn(`${a} x ${b}`, () => { S.co = i; ghi(); panel(); draw(); }, { 'aria-pressed': String(i === S.co) })))));
  q.push(el('div', { className: 'hai' }, btn('Tải PDF', guard(() => xuat('pdf')), { className: 'go' }), btn('Tải JPG', guard(() => xuat('jpg')))), btn('Nhờ tiệm in, mở Zalo', async () => { const d = D(), n = ngay(S), t = `Em muốn in bảng cưới ${CO[S.co].join(' x ')} cm, mẫu ${m.ten}.\nTên: ${d.a} & ${d.b}${n ? `\nNgày cưới: ${n.d}/${n.m}/${n.y}` : ''}${phu(S) ? `\n${phu(S)}` : ''}`; await navigator.clipboard?.writeText(t).catch(() => {}); toast('Đã chép nội dung. Dán vào Zalo rồi gửi kèm file vừa tải nhé.'); open('https://zalo.me/0888191504', '_blank', 'noopener'); }));
  const h = el('p', { className: 'hint' }); h.innerHTML = 'Đặt <a href="/combo-cuoi">combo ảnh cổng cưới</a> được tặng bảng chào mừng 50 x 75 cm. Ảnh và tên chỉ nằm trên máy của bạn, không tải lên mạng.'; q.push(h); p.replaceChildren(...q); p.scrollTop = top;
  $('xem').replaceChildren(seg([['mau', 'Bản thiết kế'], ['tiec', 'Đặt ở tiệc']], S.xem, v => { S.xem = v; mo(); panel(); draw(); }));
}
async function xuat(k) {
  const m = M(), [w, h] = CO[S.co]; if (m.anh && !S.anh) throw new Error('Mẫu này cần ảnh cưới. Chọn ảnh trước nhé.'); if (!S.a.trim() || !S.b.trim()) throw new Error('Nhập đủ hai tên trước khi xuất file.');
  busy('Đang tạo file in…'); await phong(); await pause(); const dpi = Math.min(200, Math.floor(Math.sqrt((ios ? 16e6 : 4e7) / (w * h)) * 2.54)), c = cv(w / 2.54 * dpi, h / 2.54 * dpi); veBang(c.getContext('2d', { alpha: false }), m, S.tong, D(), c.width / 100);
  const n = `Bang cuoi ${fold(S.a)} ${fold(S.b)} ${w}x${h}`.replace(/[^\w ]/g, '').replace(/ +/g, ' '); saveBlob(k === 'pdf' ? await pdfOne(c, w * 10, h * 10, { dpi }) : await jpgBlob(c, dpi), `${n}.${k}`); c.width = c.height = 1; toast(`Đã tạo file ${w} x ${h} cm, ${dpi} dpi.`);
}
const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
takeInput(guard(async f => { const c = await openPhoto(f); S.anh = c; S.goc = c.width; S.zoom = 1; S.px = .5; S.py = .3; if (!M().anh) { S.mau = 'tran'; S.tong = 0; } mo(); panel(); draw(); nhoXiu(); }));
$('home').onclick = () => { location.href = '/'; }; new ResizeObserver(size).observe($('stage')); panel(); size(); phong();
