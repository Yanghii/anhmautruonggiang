// ===== KHO DUYỆT MẪU (28/12/2026): Cloudflare Worker "duyet-mau" + kho R2 "duyet-mau" =====
// Web gọi qua /duyet-api/* (vercel.json chuyển tiếp). Tách hẳn khỏi app quản lý.
// auth.json: máy của tiệm (chỉ lưu mã băm). job/<id>.json: một lần gửi duyệt. img/<id>/<bản>/<trang>.jpg: ảnh.
const J = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
class Loi extends Error { constructor(m, s = 400) { super(m); this.s = s; } }
const bam = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const ma = n => { const A = '23456789abcdefghjkmnpqrstuvwxyz', o = []; while (o.length < n) for (const b of crypto.getRandomValues(new Uint8Array(n * 2))) if (b < 248 && o.length < n) o.push(A[b % 31]); return o.join(''); };
const chu = (v, n, ten) => { const s = String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim(); if (s.length > n) throw new Loi(`${ten} dài quá, tối đa ${n} chữ.`); return s; };
const so = (v, a, b) => { v = Number(v); if (!(v >= a && v <= b)) throw new Loi('Dữ liệu không hợp lệ.'); return v; };
const ID = /^[2-9a-hj-km-np-z]{12}$/, NGAY = 864e5, TRANG = 80;
async function than(req) { const t = await req.text(); if (t.length > 40000) throw new Loi('Nội dung dài quá.', 413); try { return JSON.parse(t || '{}') || {}; } catch (e) { throw new Loi('Dữ liệu không hợp lệ.'); } }

// Đọc, sửa, ghi có kiểm tra: hai người ghi cùng lúc thì không đè mất của nhau
async function sua(env, key, fn, moi) {
  for (let i = 0; i < 6; i++) {
    const o = await env.KHO.get(key); if (!o && !moi) throw new Loi('Không tìm thấy mẫu này. Có thể link đã hết hạn.', 404);
    const d = o ? await o.json() : moi(), r = await fn(d), meta = key.startsWith('job/') ? { customMetadata: tom(d) } : {};
    const w = await env.KHO.put(key, JSON.stringify(d), { onlyIf: o ? { etagMatches: o.etag } : { etagDoesNotMatch: '*' }, ...meta }); if (w) return r ?? d; await new Promise(q => setTimeout(q, 40 + Math.random() * 120));
  } throw new Loi('Máy chủ đang bận, bấm lại giúp em.', 503);
}
const tom = d => ({ ten: encodeURIComponent(d.ten), khach: encodeURIComponent(d.khach), tt: d.tt, luc: String(d.luc), tao: String(d.tao), ban: String(d.ban.length), ghim: String(d.ghim.filter(g => !g.xong).length), trang: String(d.ban.at(-1)?.anh.length || 0) });
const doc = async (env, id) => { if (!ID.test(id)) throw new Loi('Link không đúng.', 404); const o = await env.KHO.get(`job/${id}.json`); if (!o) throw new Loi('Không tìm thấy mẫu này. Có thể link đã hết hạn.', 404); return o.json(); };
async function tiem(req, env) { // chỉ máy của tiệm
  const t = (req.headers.get('authorization') || '').replace(/^Bearer /, ''); if (t.length < 30) throw new Loi('Máy này chưa được mở quyền.', 401); const o = await env.KHO.get('auth.json'), h = await bam(t); if (!o || !(await o.json()).may.some(m => m.h === h)) throw new Loi('Máy này chưa được mở quyền.', 401); return h;
}

async function chay(req, env) {
  const u = new URL(req.url), p = u.pathname.split('/').filter(Boolean), m = req.method, k = `${m} ${p[0] || ''}`;
  // ---- Khách ----
  if (k === 'GET i') { const [, id, v, f] = p, n = /^(\d+)\.jpg$/.exec(f || ''); if (!ID.test(id || '') || !/^\d+$/.test(v || '') || !n) throw new Loi('Không có ảnh.', 404); const o = await env.KHO.get(`img/${id}/${v}/${n[1]}.jpg`); if (!o) throw new Loi('Không có ảnh.', 404); return new Response(o.body, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=604800', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex' } }); }
  if (p[0] === 'j') {
    const id = p[1] || ''; if (m === 'GET' && p.length === 2) return J(await doc(env, id)); if (!ID.test(id)) throw new Loi('Link không đúng.', 404); const key = `job/${id}.json`, chua = d => { if (d.tt === 'duyet') throw new Loi('Mẫu này đã duyệt in rồi. Muốn đổi thì nhắn Zalo cho tiệm nhé.', 409); if (!d.ban.length) throw new Loi('Tiệm đang tải mẫu lên, chờ chút nhé.', 409); };
    if (m === 'POST' && p[2] === 'ghim') { const b = await than(req), t = chu(b.t, 600, 'Ghi chú'); if (!t) throw new Loi('Ghi chú đang trống.'); return J(await sua(env, key, d => { chua(d); if (d.ghim.length >= 200) throw new Loi('Đã quá 200 ghi chú, nhắn Zalo cho tiệm nhé.'); const v = d.ban.length; if (Number(b.v) !== v) throw new Loi('Tiệm vừa gửi bản mới. Tải lại trang để xem.', 409); d.ghim.push({ id: ma(8), v, p: so(b.p, 0, d.ban[v - 1].anh.length - 1) | 0, x: so(b.x, 0, 1), y: so(b.y, 0, 1), t, luc: Date.now() }); d.luc = Date.now(); })); }
    if (m === 'DELETE' && p[2] === 'ghim') return J(await sua(env, key, d => { chua(d); const i = d.ghim.findIndex(g => g.id === p[3]); if (i < 0) return; if (d.ghim[i].xong || d.ghim[i].v !== d.ban.length) throw new Loi('Ghi chú này tiệm đã xử lý, không xóa được.', 409); d.ghim.splice(i, 1); d.luc = Date.now(); }));
    if (m === 'POST' && p[2] === 'gui') return J(await sua(env, key, d => { chua(d); if (!d.ghim.some(g => !g.xong)) throw new Loi('Chưa có ghi chú nào. Chạm vào ảnh để ghi chỗ cần sửa.'); d.tt = 'sua'; d.luc = Date.now(); }));
    if (m === 'POST' && p[2] === 'duyet') { const b = await than(req), ten = chu(b.ten, 60, 'Tên'); if (ten.length < 2) throw new Loi('Nhập tên người duyệt giúp em.'); return J(await sua(env, key, d => { chua(d); if (Number(b.v) !== d.ban.length) throw new Loi('Tiệm vừa gửi bản mới. Tải lại trang để xem rồi duyệt.', 409); d.tt = 'duyet'; d.luc = Date.now(); d.duyet = { ten, luc: d.luc, v: d.ban.length }; })); }
    throw new Loi('Không có chức năng này.', 404);
  }
  // ---- Mở quyền cho máy của tiệm ----
  if (k === 'POST mo') { const b = await than(req), h = await bam(chu(b.ma, 80, 'Mã')), ten = chu(b.ten, 60, 'Tên máy') || 'Máy của tiệm', t = /^[0-9a-f]{40}$/.test(b.khoa || '') ? b.khoa : ma(40), th = await bam(t); await sua(env, 'auth.json', d => { const now = Date.now(); if (d.may.some(q => q.h === th)) return; d.moi = d.moi.filter(q => q.het > now); const goc = h === env.MA_DAU && !d.dung.includes(h), i = d.moi.findIndex(q => q.h === h); if (!goc && i < 0) throw new Loi('Link mở quyền đã dùng rồi hoặc hết hạn.', 403); if (goc) d.dung.push(h); else d.moi.splice(i, 1); d.may.push({ h: th, ten, luc: now }); if (d.may.length > 12) d.may.shift(); }, () => ({ may: [], moi: [], dung: [] })); return J({ khoa: t }); }
  const may = await tiem(req, env);
  if (k === 'POST them-may') { const c = ma(24), h = await bam(c); await sua(env, 'auth.json', d => { const now = Date.now(); d.moi = [...d.moi.filter(q => q.het > now), { h, het: now + 15 * 6e4 }].slice(-5); }); return J({ ma: c }); }
  if (k === 'POST khoa-may-khac') { const n = await sua(env, 'auth.json', d => { const c = d.may.length; d.may = d.may.filter(q => q.h === may); d.moi = []; return { bo: c - d.may.length }; }); return J(n); }
  if (k === 'GET may') return J({ may: (await (await env.KHO.get('auth.json')).json()).may.map(q => ({ ten: q.ten, luc: q.luc, nay: q.h === may })) });
  // ---- Việc của tiệm ----
  if (p[0] === 'viec') {
    const id = p[1]; if (m === 'GET' && !id) { const out = []; let cursor; do { const l = await env.KHO.list({ prefix: 'job/', include: ['customMetadata'], cursor }); for (const o of l.objects) { const q = o.customMetadata || {}; out.push({ id: o.key.slice(4, -5), ten: decodeURIComponent(q.ten || ''), khach: decodeURIComponent(q.khach || ''), tt: q.tt, luc: +q.luc, tao: +q.tao, ban: +q.ban, ghim: +q.ghim, trang: +q.trang }); } cursor = l.truncated ? l.cursor : null; } while (cursor && out.length < 3000); return J({ viec: out.sort((a, b) => b.luc - a.luc) }); }
    if (m === 'POST' && !id) { const b = await than(req), ten = chu(b.ten, 80, 'Tên mẫu'); if (!ten) throw new Loi('Nhập tên mẫu trước nhé.'); const n = ma(12), now = Date.now(), d = { id: n, ten, khach: chu(b.khach, 60, 'Tên khách'), tao: now, luc: now, tt: 'nhap', ban: [], ghim: [], duyet: null }; await env.KHO.put(`job/${n}.json`, JSON.stringify(d), { customMetadata: tom(d) }); return J(d); }
    if (!ID.test(id || '')) throw new Loi('Không tìm thấy mẫu này.', 404); const key = `job/${id}.json`;
    if (m === 'PUT' && p[2] === 'anh') { const v = so(p[3], 1, 99) | 0, n = so(p[4], 0, TRANG - 1) | 0, d = await doc(env, id); if (v !== d.ban.length + 1) throw new Loi('Bản này đã gửi rồi.', 409); const b = await req.arrayBuffer(), h = new Uint8Array(b, 0, Math.min(3, b.byteLength)); if (b.byteLength > 6e6) throw new Loi('Ảnh nặng quá.', 413); if (h[0] !== 255 || h[1] !== 216 || h[2] !== 255) throw new Loi('Chỉ nhận ảnh JPG.'); await env.KHO.put(`img/${id}/${v}/${n}.jpg`, b, { httpMetadata: { contentType: 'image/jpeg' } }); return J({ ok: true }); }
    if (m === 'POST' && p[2] === 'ban') { const b = await than(req); if (!Array.isArray(b.anh) || !b.anh.length || b.anh.length > TRANG) throw new Loi(`Mỗi lần gửi từ 1 đến ${TRANG} ảnh.`); const anh = b.anh.map(a => ({ w: so(a.w, 1, 9000) | 0, h: so(a.h, 1, 9000) | 0 })), loi = chu(b.loi, 400, 'Lời nhắn'); return J(await sua(env, key, async d => { const v = d.ban.length + 1; if (v > 30) throw new Loi('Mẫu này đã quá 30 bản, tạo mẫu mới nhé.'); const co = await env.KHO.list({ prefix: `img/${id}/${v}/` }), ten = new Set(co.objects.map(o => o.key)); if (anh.some((_, i) => !ten.has(`img/${id}/${v}/${i}.jpg`))) throw new Loi('Ảnh tải lên chưa đủ, thử gửi lại nhé.', 409); d.ban.push({ luc: Date.now(), anh, loi }); if (d.duyet) { d.cu = [...(d.cu || []), d.duyet].slice(-10); d.duyet = null; } for (const g of d.ghim) g.xong = true; d.tt = 'cho'; d.luc = Date.now(); })); }
    if (m === 'POST' && p[2] === 'xong') { const b = await than(req); return J(await sua(env, key, d => { const g = d.ghim.find(q => q.id === b.id); if (!g) throw new Loi('Không thấy ghi chú.', 404); g.xong = !!b.xong; })); }
    if (m === 'DELETE') { let c; do { const l = await env.KHO.list({ prefix: `img/${id}/`, cursor: c }); if (l.objects.length) await env.KHO.delete(l.objects.map(o => o.key)); c = l.truncated ? l.cursor : null; } while (c); await env.KHO.delete(key); return J({ ok: true }); }
  }
  throw new Loi('Không có chức năng này.', 404);
}
export default { async fetch(req, env) { try { return await chay(req, env); } catch (e) { if (!(e instanceof Loi)) console.error(e.stack || e); return J({ loi: e instanceof Loi ? e.message : 'Máy chủ gặp lỗi, thử lại sau ít phút nhé.' }, e.s || 500); } } };
