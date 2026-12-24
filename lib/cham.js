// Quầng sáng nhẹ ở chỗ chạm, dành cho công cụ và trang đại lý (24/12/2026). Các trang khác đã có sẵn trong /lib/hieu-ung.js.
// Đổi màu theo trang: <script src="/lib/cham.js" data-mau="255,79,160" defer></script>
(function () {
  if (window.tgXem || matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate) return;
  var mau = (document.currentScript && document.currentScript.dataset.mau) || '229,185,122';
  document.addEventListener('click', function (e) {
    var t = e.isTrusted && e.target.closest && e.target.closest('button, a, summary, [role=tab]');
    if (!t || t.disabled || (!e.clientX && !e.clientY)) return;
    var n = document.createElement('i'); n.setAttribute('aria-hidden', 'true');
    n.style.cssText = 'position:fixed;z-index:2147483000;pointer-events:none;width:110px;height:110px;border-radius:50%;left:' + (e.clientX - 55) + 'px;top:' + (e.clientY - 55) + 'px;background:radial-gradient(circle,rgba(' + mau + ',.55),rgba(' + mau + ',.18) 45%,transparent 68%)';
    (t.closest('dialog[open]') || document.body).appendChild(n);
    n.animate([{ transform: 'scale(.15)', opacity: 1 }, { transform: 'scale(1.2)', opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'both' }).onfinish = function () { n.remove(); };
  }, true);
})();
