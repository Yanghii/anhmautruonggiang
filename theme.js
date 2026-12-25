// Giao diện sáng / tối của web tiệm (22/12/2026). Mặc định tối; khách đổi thì máy khách nhớ lựa chọn.
(function () {
  var KEY = 'tg-giao-dien';
  var root = document.documentElement;
  function apply(light) {
    root.classList.toggle('light', light);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      if (!meta.dataset.dark) meta.dataset.dark = meta.content;
      meta.content = light ? '#FBF8F2' : meta.dataset.dark;
    }
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) { b.setAttribute('aria-pressed', String(light)); });
  }
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* trình duyệt chặn lưu thì vẫn đổi được trong lần xem này */ }
  apply(saved === 'light');
  document.addEventListener('DOMContentLoaded', function () { apply(root.classList.contains('light')); });
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(e.newValue === 'light'); });
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('[data-theme-toggle]')) return;
    var light = !root.classList.contains('light');
    apply(light);
    try { localStorage.setItem(KEY, light ? 'light' : 'dark'); } catch (err) { /* bỏ qua */ }
  });
})();

// Trang trí theo mùa, tự bật tắt mỗi năm theo giờ Việt Nam. Ngoài mùa thì không tải gì thêm.
// Đổi ngày: sửa from / to (dạng tháng*100 + ngày). 26/12/2026: hết 25/12 thì chuyển sang năm mới. Xem thử: thêm ?noel=1 hoặc ?nammoi=1 vào địa chỉ; số 0 để tắt.
(function () {
  var SEASONS = [
    { key: 'noel', from: 1201, to: 1225, src: '/giang-sinh.js', mark: 'data-noel' },
    { key: 'nammoi', from: 1226, to: 115, src: '/nam-moi.js', mark: 'data-nam-moi' }
  ];
  var vn = new Date(Date.now() + 7 * 3600 * 1000);
  var day = (vn.getUTCMonth() + 1) * 100 + vn.getUTCDate();
  var ask = /[?&](noel|nammoi)=([01])/.exec(location.search);
  var pick = SEASONS.filter(function (m) {
    if (ask && ask[2] === '1') return m.key === ask[1];
    if (ask && m.key === ask[1]) return false;
    return m.from <= m.to ? day >= m.from && day <= m.to : day >= m.from || day <= m.to; // năm mới vắt qua giao thừa
  })[0];
  if (!pick) return;
  window.TG_MUA = pick.key; // dải Kinh Thánh ở trang chủ dựa vào đây để chọn câu theo mùa
  var s = document.createElement('script');
  s.src = pick.src;
  s.async = true;
  s.setAttribute(pick.mark, '');
  document.head.appendChild(s);
})();
