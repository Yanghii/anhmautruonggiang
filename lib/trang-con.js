// Đi cùng /css/trang-con.css (24/12/2026): khung kéo so sánh trước / sau, chọn nền ảnh thẻ.
(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.tc-ss').forEach(function (box) {
    var range = box.querySelector('input'), touched = false, raf = 0;
    var put = function (v) { box.style.setProperty('--p', v + '%'); };
    range.addEventListener('input', function () { touched = true; cancelAnimationFrame(raf); put(range.value); });
    range.addEventListener('pointerdown', function () { touched = true; cancelAnimationFrame(raf); });
    put(range.value);
    if (calm || !('IntersectionObserver' in window)) return;
    // Lần đầu lướt tới: thanh kéo tự chạy qua một lượt để khách biết là kéo được
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io.disconnect();
      var t0 = 0, keys = [[0, 50], [.32, 88], [.74, 14], [1, 50]];
      var step = function (t) {
        if (touched) return; t0 = t0 || t; var k = Math.min(1, (t - t0) / 2600), i = 1;
        while (keys[i][0] < k) i++;
        var a = keys[i - 1], b = keys[i], x = (k - a[0]) / (b[0] - a[0]); x = x * x * (3 - 2 * x);
        var v = a[1] + (b[1] - a[1]) * x; put(v); range.value = v;
        if (k < 1) raf = requestAnimationFrame(step);
      };
      setTimeout(function () { raf = requestAnimationFrame(step); }, 450);
    }, { threshold: .55 });
    io.observe(box);
  });
  document.querySelectorAll('.tc-chon').forEach(function (g) {
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      g.querySelectorAll('button').forEach(function (n) { n.setAttribute('aria-pressed', String(n === b)); });
      document.querySelectorAll('#' + g.dataset.cho + ' .sau img').forEach(function (im) { im.toggleAttribute('data-an', im.dataset.nen !== b.dataset.nen); });
    });
  });
  // Trang chính sách trên điện thoại: đưa mục đang xem vào giữa hàng
  var on = document.querySelector('.cs-muc [aria-current]'); if (on) on.parentNode.scrollLeft = on.offsetLeft - (on.parentNode.clientWidth - on.offsetWidth) / 2;
})();
