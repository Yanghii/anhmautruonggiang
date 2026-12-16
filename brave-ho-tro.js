/* =========================================================
   HỖ TRỢ TRÌNH DUYỆT BRAVE – Tiệm in ảnh Trường Giang
   Brave khác Chrome 2 chỗ:
   1. Tắt sẵn "chép thẳng vào thư mục" (File System Access API).
      → Bật 1 lần: brave://flags/#file-system-access-api → Enabled → Relaunch.
   2. Shields (chống theo dõi) làm sai số lõi CPU + làm nhiễu nhẹ điểm ảnh
      → app chạy chậm hơn và chấm ảnh kém chính xác.
      → Tắt Shields cho riêng trang này (bấm hình sư tử trên thanh địa chỉ).
   Gắn:  <script src="brave-ho-tro.js"></script>
         thêm  data-thu-muc  nếu app có nút "Chép vào thư mục".
   ========================================================= */
(function () {
  const isBrave = !!navigator.brave;
  window.TG_BRAVE = isBrave;
  if (!isBrave) return;

  const me = document.currentScript;
  const canDir = !!window.showDirectoryPicker;
  const touch = matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const wantDir = me && me.hasAttribute('data-thu-muc') && !canDir && !touch;
  const FLAG = 'brave://flags/#file-system-access-api';
  const KEY = 'tg_brave_tip_v1' + (wantDir ? 'd' : '');

  const css = document.createElement('style');
  css.textContent = `
    .tg-brave { position: fixed; left: 50%; bottom: 14px; transform: translateX(-50%); z-index: 99990;
      width: min(560px, calc(100vw - 24px)); box-sizing: border-box; background: #1d1a14; color: #f3e6c8;
      border: 1px solid #d4a017; border-radius: 14px; padding: 14px 16px; font-size: 14px; line-height: 1.55;
      box-shadow: 0 10px 30px rgba(0,0,0,.45); font-family: inherit; }
    .tg-brave b { color: #f5c451; }
    .tg-brave ol { margin: 6px 0 4px; padding-left: 20px; }
    .tg-brave code { background: #000; padding: 2px 6px; border-radius: 6px; font-size: 12.5px; word-break: break-all; }
    .tg-brave .row { display: flex; gap: 8px; justify-content: flex-end; margin-top: 8px; flex-wrap: wrap; }
    .tg-brave button { border: 0; border-radius: 9px; padding: 7px 12px; cursor: pointer; font: inherit; font-size: 13px; }
    .tg-brave .cp { background: #d4a017; color: #1d1a14; font-weight: 700; }
    .tg-brave .x { background: #3a342a; color: #f3e6c8; }
    .tg-brave-tip { margin: 8px 0; padding: 10px 12px; border: 1px dashed #d4a017; border-radius: 10px;
      font-size: 13px; line-height: 1.55; background: rgba(212,160,23,.08); }
    .tg-brave-tip code { background: rgba(0,0,0,.35); padding: 1px 5px; border-radius: 5px; word-break: break-all; }
  `;
  document.head.appendChild(css);

  function copy(t, btn) {
    const ok = () => { if (btn) { const o = btn.textContent; btn.textContent = '✅ Đã copy'; setTimeout(() => btn.textContent = o, 1500); } };
    try { navigator.clipboard.writeText(t).then(ok, fb); } catch (e) { fb(); }
    function fb() { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) {} ta.remove(); }
  }
  window.TGBraveCopyFlag = btn => copy(FLAG, btn);

  // Dòng hướng dẫn nhỏ dùng trong hộp "Xuất ảnh" của app
  window.TGBraveDirTip = (opt) => wantDir
    ? `<div class="tg-brave-tip">🦁 <b>Brave</b> đang tắt tính năng <b>lưu thẳng vào thư mục</b> (kể cả <b>thư mục con trong thư mục ảnh gốc</b>) nên file sẽ tải về thư mục Tải xuống.
       Muốn lưu như Chrome thì bật 1 lần: dán <code>${FLAG}</code> vào thanh địa chỉ → chọn <b>Enabled</b> → bấm <b>Relaunch</b>, rồi mở lại thư mục ảnh.
       <button type="button" onclick="TGBraveCopyFlag(this)" style="margin-left:4px">📋 Copy dòng này</button>
       ${opt && opt.zip ? 'Hoặc dùng nút <b>📦 Tải về file .zip</b> cho nhanh.' : ''}</div>`
    : '';

  // Bảng hướng dẫn hiện 1 lần
  let seen = false; try { seen = localStorage.getItem(KEY) === '1'; } catch (e) {}
  if (seen) return;
  const box = document.createElement('div');
  box.className = 'tg-brave';
  box.innerHTML = `🦁 Bạn đang dùng <b>Brave</b>. Để app chạy <b>nhanh và chính xác như Chrome</b>:
    <ol>
      <li>Bấm <b>hình sư tử</b> bên phải thanh địa chỉ → gạt <b>Shields</b> sang <b>TẮT</b> cho trang này.</li>
      ${wantDir ? `<li>Muốn <b>lưu thẳng vào thư mục</b> (cả thư mục con trong thư mục ảnh gốc): dán <code>${FLAG}</code> vào thanh địa chỉ → <b>Enabled</b> → <b>Relaunch</b>.</li>` : ''}
    </ol>
    <div class="row">${wantDir ? '<button class="cp">📋 Copy dòng brave://flags</button>' : ''}<button class="x">Đã hiểu</button></div>`;
  const close = () => { box.remove(); try { localStorage.setItem(KEY, '1'); } catch (e) {} };
  box.querySelector('.x').onclick = close;
  const cp = box.querySelector('.cp'); if (cp) cp.onclick = () => copy(FLAG, cp);
  const show = () => document.body.appendChild(box);
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', show) : show();
})();
