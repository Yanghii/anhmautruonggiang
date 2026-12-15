/* =========================================================
   CHẾ ĐỘ QUẢN TRỊ – Tiệm in ảnh Trường Giang
   Bấm 5 lần liên tiếp vào hình đại diện (trong 3 giây)
   → hiện ô nhập mật khẩu → đúng thì bật chế độ quản trị.

   CÁCH GẮN VÀO MỘT APP:
   1. Thêm  data-admin-trigger  vào hình đại diện / logo, ví dụ:
        <img src="logo.png" data-admin-trigger>
   2. Thêm  class="chi-admin"  cho nút / phần chỉ quản trị mới thấy:
        <button class="chi-admin">Sửa bảng giá</button>
      Phần nào phải ẨN khi quản trị thì thêm  class="an-khi-admin".
      (Mọi nút "Mời em cà phê" – class donate – tự ẩn sẵn.)
   4. Trong code app, hỏi đang quản trị chưa bằng:
        document.body.classList.contains('admin-mode')
   3. Gắn file này ngay trước </body>:
        <script src="admin.js"></script>
   ========================================================= */
(function () {
  const MAT_KHAU = '0000';     // đổi mật khẩu ở đây
  const SO_LAN_BAM = 5;        // số lần bấm
  const THOI_GIAN = 3000;      // trong bao nhiêu mili-giây
  const KHOA = 'tg_admin';     // tên lưu trạng thái

  // --- Giao diện ---
  const css = document.createElement('style');
  css.textContent = `
    body:not(.admin-mode) .chi-admin { display: none !important; }
    body.admin-mode .an-khi-admin, body.admin-mode .donate, body.admin-mode #donateModal { display: none !important; }
    [data-admin-trigger] { cursor: pointer; -webkit-tap-highlight-color: transparent; user-select: none; }
    .tg-admin-nen { position: fixed; inset: 0; background: rgba(0,0,0,.5); display: flex;
      align-items: center; justify-content: center; z-index: 99999; font-family: inherit; }
    .tg-admin-hop { background: #fff; border-radius: 14px; padding: 22px; width: min(300px, 86vw);
      box-shadow: 0 10px 30px rgba(0,0,0,.25); text-align: center; }
    .tg-admin-hop h3 { margin: 0 0 12px; font-size: 18px; color: #333; }
    .tg-admin-hop input { width: 100%; box-sizing: border-box; font-size: 22px; letter-spacing: 8px;
      text-align: center; padding: 10px; border: 2px solid #d4a017; border-radius: 10px; outline: none; }
    .tg-admin-hop .loi { color: #c0392b; font-size: 13px; min-height: 18px; margin-top: 6px; }
    .tg-admin-hop button { margin-top: 8px; padding: 10px 18px; border: 0; border-radius: 10px;
      font-size: 15px; cursor: pointer; }
    .tg-admin-hop .ok { background: #d4a017; color: #fff; }
    .tg-admin-hop .huy { background: #eee; color: #333; margin-right: 6px; }
    .tg-admin-the { position: fixed; bottom: 12px; right: 12px; background: #d4a017; color: #fff;
      padding: 8px 14px; border-radius: 20px; font-size: 13px; z-index: 99998; cursor: pointer;
      box-shadow: 0 3px 10px rgba(0,0,0,.2); }
    body:not(.admin-mode) .tg-admin-the { display: none; }
  `;
  document.head.appendChild(css);

  // --- Lưu trạng thái (mất khi đóng tab) ---
  function luu(v) { try { v ? sessionStorage.setItem(KHOA, '1') : sessionStorage.removeItem(KHOA); } catch (e) {} }
  function doc() { try { return sessionStorage.getItem(KHOA) === '1'; } catch (e) { return false; } }

  function datCheDo(bat) {
    document.body.classList.toggle('admin-mode', bat);
    luu(bat);
    window.dispatchEvent(new CustomEvent('adminchange', { detail: { admin: bat } }));
  }

  // --- Thẻ "Đang quản trị" ở góc, bấm để thoát ---
  const the = document.createElement('div');
  the.className = 'tg-admin-the';
  the.textContent = '⚡ Quản trị · tăng tốc – bấm để thoát';
  the.onclick = () => { if (confirm('Thoát chế độ quản trị?')) datCheDo(false); };
  document.body.appendChild(the);

  // --- Ô nhập mật khẩu ---
  function hoiMatKhau() {
    if (document.querySelector('.tg-admin-nen')) return;
    const nen = document.createElement('div');
    nen.className = 'tg-admin-nen';
    nen.innerHTML = `
      <div class="tg-admin-hop">
        <h3>🔒 Chế độ quản trị</h3>
        <input type="password" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="••••">
        <div class="loi"></div>
        <button class="huy">Hủy</button><button class="ok">Vào</button>
      </div>`;
    document.body.appendChild(nen);
    const o = nen.querySelector('input');
    const loi = nen.querySelector('.loi');
    const dong = () => nen.remove();
    const thu = () => {
      if (o.value === MAT_KHAU) { dong(); datCheDo(true); }
      else { loi.textContent = 'Sai mật khẩu'; o.value = ''; o.focus(); }
    };
    nen.querySelector('.ok').onclick = thu;
    nen.querySelector('.huy').onclick = dong;
    nen.onclick = (e) => { if (e.target === nen) dong(); };
    o.onkeydown = (e) => { if (e.key === 'Enter') thu(); if (e.key === 'Escape') dong(); };
    setTimeout(() => o.focus(), 50);
  }

  // --- Đếm số lần bấm vào hình đại diện ---
  let dem = 0, hen = null;
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-admin-trigger]')) return;
    dem++;
    clearTimeout(hen);
    hen = setTimeout(() => { dem = 0; }, THOI_GIAN);
    if (dem >= SO_LAN_BAM) {
      dem = 0;
      if (document.body.classList.contains('admin-mode')) {
        if (confirm('Thoát chế độ quản trị?')) datCheDo(false);
      } else {
        hoiMatKhau();
      }
    }
  });

  // Mở lại trang trong cùng tab thì vẫn giữ chế độ quản trị
  if (doc()) datCheDo(true);

  // Cho code khác trong app dùng: if (TGAdmin.isAdmin()) { ... }
  window.TGAdmin = { isAdmin: () => document.body.classList.contains('admin-mode'), bat: () => datCheDo(true), tat: () => datCheDo(false) };
})();
