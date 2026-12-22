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
