"""Tạo bản nhẹ của ảnh trong img/site: img/nho (rộng 160, dãy ảnh nhỏ và nền) và img/vua (rộng 560, thẻ sản phẩm).
Thêm hoặc thay ảnh trong img/site thì chạy lại: python3 tools/anh-nho.py
Quên chạy thì web vẫn hiện ảnh gốc, chỉ nặng hơn; riêng ảnh THAY cùng tên thì bắt buộc chạy lại."""
import glob, os
from PIL import Image
for folder, width, q in (('nho', 160, 62), ('vua', 560, 74)):
    os.makedirs(f'img/{folder}', exist_ok=True)
    for f in glob.glob('img/site/*.webp'):
        im = Image.open(f); im = im.convert('RGBA' if 'A' in im.getbands() else 'RGB')
        if im.width > width: im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
        out = f'img/{folder}/{os.path.basename(f)}'
        im.save(out, 'WEBP', quality=q, method=6)
        if folder == 'vua' and os.path.getsize(out) >= os.path.getsize(f): open(out, 'wb').write(open(f, 'rb').read())
