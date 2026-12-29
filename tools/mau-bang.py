"""Đồng bộ mẫu bảng cưới từ tool (lib/bang-cuoi/mau.js) sang trang giới thiệu: combo-cuoi.html và index.html.
Thêm, bớt hoặc sửa mẫu trong mau.js thì chạy lại ở thư mục gốc của web: python3 tools/mau-bang.py
Cần: pip install playwright pillow, playwright install chromium.
Kết quả: ảnh xem trước img/bang-cuoi/mau/<id>.webp, hai đoạn MAU-BANG trong HTML và con số "N mẫu bảng"."""
import base64, functools, http.server, io, os, re, threading
from PIL import Image
from playwright.sync_api import sync_playwright

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
sv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=sv.serve_forever, daemon=True).start()
VE = """async () => { await C.san; await taiBang(); await C.san; await new Promise(r => setTimeout(r, 500));
  await Promise.all([...new Set(Object.values(F))].map(f => document.fonts.load(f.replace('{}', '20'), 'Aăđếợ &1'))); await Promise.all(MAUS.map(taiNen));
  return MAUS.map((m, i) => { const c = cv(960, 1440); veBang(c.getContext('2d'), m, 0, { a: 'Minh Khang', b: 'Ngọc Hân', ngay: '2027-12-25', tua: 'mau', gio: '', noi: '', them: '', anh: mauCuoi([0, 1, 2, 4][i % 4]), zoom: 1, px: .5, py: .3 }, 9.6);
    return { id: m.id, ten: m.ten, nhom: m.tranh ? 0 : m.anh ? 2 : 1, d: c.toDataURL('image/png') }; }); }"""
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(); g.goto(f'http://127.0.0.1:{sv.server_port}/uom-tuong.html#combo'); g.wait_for_timeout(2500); L = g.evaluate(VE); b.close()
os.makedirs('img/bang-cuoi/mau', exist_ok=True)
for m in L: Image.open(io.BytesIO(base64.b64decode(m['d'].split(',')[1]))).convert('RGB').resize((480, 720), Image.LANCZOS).save(f"img/bang-cuoi/mau/{m['id']}.webp", quality=80, method=6)
for f in os.listdir('img/bang-cuoi/mau'):
    if f[:-5] not in [m['id'] for m in L]: os.remove(f'img/bang-cuoi/mau/{f}')
NHOM = ['Mẫu tranh vẽ', 'Mẫu hoa và chữ', 'Mẫu có ảnh cưới của hai bạn']; V = '?v=20261229'

combo = ''
for i, t in enumerate(NHOM):
    combo += f'        <h3 class="nhom">{t}</h3>\n        <div class="samples">\n' + ''.join(f'''            <a href="/bang-cuoi?mau={m['id']}" aria-label="Thử tên hai bạn trên mẫu {m['ten']}">
              <img src="/img/bang-cuoi/mau/{m['id']}.webp{V}" width="480" height="720" loading="lazy" decoding="async" alt="">{m['ten']}
            </a>\n''' for m in L if m['nhom'] == i) + '        </div>\n'
L.sort(key=lambda m: m['nhom']); du = 3 - len(L) % 3
nha = '                  <p class="text-xs text-silver" style="margin-bottom:.6rem">Chạm vào mẫu để thử tên hai bạn.</p>\n                  <div class="grid grid-cols-3 gap-2">\n' + ''.join(f'''                    <a href="/bang-cuoi?mau={m['id']}" class="group block">
                      <img src="img/bang-cuoi/mau/{m['id']}.webp{V}" alt="Mẫu bảng Welcome cưới: {m['ten']}" width="480" height="720" loading="lazy" decoding="async" class="aspect-[2/3] w-full rounded-lg border border-champagne/30 object-cover transition duration-300 group-hover:scale-105" />
                      <span class="mt-1 block text-center text-[10px] text-silver">{m['ten']}</span>
                    </a>\n''' for m in L) + f'''                    <a href="/bang-cuoi" class="flex items-center justify-center rounded-lg border border-champagne/40 bg-champagne/10 p-3 text-center text-sm font-bold text-champagne" style="grid-column:span {du}">Tự làm bảng của hai bạn</a>
                  </div>\n'''
for f, h in (('combo-cuoi.html', combo), ('index.html', nha)):
    s = open(f, encoding='utf-8').read(); s, n = re.subn(r'(<!-- MAU-BANG:.*?-->\n).*?([ ]*<!-- /MAU-BANG -->)', lambda k: k[1] + h + k[2], s, flags=re.S); assert n == 1, f
    s = re.sub(r'\d+ mẫu bảng', f'{len(L)} mẫu bảng', s); open(f, 'w', encoding='utf-8').write(s)
print(len(L), 'mẫu', sum(os.path.getsize('img/bang-cuoi/mau/' + f) for f in os.listdir('img/bang-cuoi/mau')) // 1024, 'KB')
