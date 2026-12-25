// GIÁ COMBO CƯỚI THEO APP QUẢN LÝ (25/12/2026).
// Chỗ nào ghi data-gia-combo="mã combo" thì tự đổi theo giá trong app (Giá & Kho → Dịch vụ). Nhiều mã cách nhau bằng dấu cách: lấy giá thấp nhất.
// Mất kết nối hoặc app chưa có combo đó thì giữ nguyên giá đang ghi sẵn trong trang.
(function () {
  function apGia() {
    var gia = {};
    (window.combosTiem || []).forEach(function (c) { if (c && c.id && Number(c.price) > 0) gia[c.id] = Math.round(Number(c.price)); });
    document.querySelectorAll('[data-gia-combo]').forEach(function (el) {
      var so = el.getAttribute('data-gia-combo').split(' ').map(function (k) { return gia[k]; });
      if (so.some(function (v) { return !v; })) return;
      var chu = String(Math.min.apply(null, so)).replace(/\B(?=(\d{3})+$)/g, '.') + 'đ';
      if (el.textContent !== chu) el.textContent = chu;
    });
  }
  window.apGiaCombo = apGia;
  if (window.combosTiem) return apGia();
  if (document.documentElement.hasAttribute('data-tu-tai-combo')) return; // trang chủ tự tải combo rồi gọi apGiaCombo()
  fetch('https://quanly.anhmautruonggiang.com/api/public-combos', { credentials: 'omit' })
    .then(function (r) { return r.ok ? r.json() : {}; })
    .then(function (d) { if (Array.isArray(d.combos)) { window.combosTiem = d.combos; apGia(); } })
    .catch(function () { /* giữ giá ghi sẵn */ });
})();
