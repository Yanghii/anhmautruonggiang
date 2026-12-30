// THIỆP ƯU ĐÃI KHI VÀO TRANG CHỦ (24/12/2026).
// Nội dung lấy từ mục Khuyến mãi trong Quản trị: sửa ở đó thì thiệp đổi theo, tắt hết khuyến mãi thì thiệp không hiện.
// Phần combo cưới lấy giá ở hai nút chọn gói trong mục Combo cưới của index.html, đổi giá ở đó thì thiệp đổi theo.
// Hiện mỗi lần mở trang chủ; không hiện khi khách mở thẳng một mục bằng link hoặc từ trang khác của tiệm quay về.
(function () {
  if (!window.HTMLDialogElement || !Element.prototype.animate) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var atHome = function () { return /^#?(top|chon-muc)?$/.test(location.hash); };
  var fromInside = false;
  try { fromInside = !!document.referrer && new URL(document.referrer).origin === location.origin && performance.getEntriesByType('navigation')[0].type !== 'reload'; } catch (e) { /* bỏ qua */ }
  if (!atHome() || fromInside) return;

  var CSS_TEXT =
    'dialog.ud{position:fixed;inset:0;margin:auto;width:min(388px,calc(100vw - 40px));height:fit-content;max-height:calc(100dvh - 32px);padding:0;border:0;overflow:visible;background:none;color:#2B2118;font-family:inherit}' +
    'dialog.ud:focus{outline:none}' +
    'dialog.ud::backdrop{background:rgba(8,9,15,.72);animation:ud-nen .5s ease-out both}' +
    'dialog.ud.ra::backdrop{opacity:0;transition:opacity .3s}' +
    '@keyframes ud-nen{from{opacity:0}}' +
    '.ud-thiep{position:relative;max-height:calc(100dvh - 32px);overflow:auto;border-radius:6px;background:#FBF6EC;box-shadow:0 24px 60px -20px rgba(0,0,0,.65);text-align:center;padding:22px 26px 14px}' +
    '.ud-vien{position:absolute;inset:9px;width:calc(100% - 18px);height:calc(100% - 18px);pointer-events:none;overflow:visible}' +
    '.ud-vien rect{fill:none;stroke:#B58A4A;stroke-width:1;width:100%;height:100%}' +
    '.ud-anh{position:relative;height:112px;margin:0 auto 14px;width:260px}' +
    '.ud-anh img{position:absolute;left:50%;top:6px;width:74px;height:97px;margin-left:-37px;object-fit:cover;background:#fff;border:4px solid #fff;border-bottom-width:11px;box-shadow:0 5px 14px -4px rgba(60,40,15,.45);transform-origin:50% 130%}' +
    '.ud h2{font-family:"Playfair Display",Georgia,serif;font-weight:600;font-size:29px;line-height:1.2;color:#2B2118;margin:0;outline:none}' +
    '.ud h3{display:flex;align-items:center;gap:12px;margin:18px 0 0;font-family:"Playfair Display",Georgia,serif;font-weight:600;font-size:19px;line-height:1.3;color:#7E4F16}' +
    '.ud h3::before,.ud h3::after{content:"";flex:1;height:1px;background:rgba(181,138,74,.55)}' +
    '.ud-loi{margin:4px auto 0;font-size:14px;line-height:1.45;color:#5E4F3E;text-wrap:balance}' +
    '.ud dl{margin:4px 0 0;padding:0}' +
    '.ud dl div{display:flex;align-items:baseline;gap:10px;padding:5px 0}' +
    '.ud dt{font-size:16px;text-align:left}' +
    '.ud dd{margin:0 0 0 auto;white-space:nowrap;font-size:17px;font-weight:700;color:#7E4F16;font-variant-numeric:tabular-nums}' +
    '.ud-cuoi{margin-top:4px}.ud-cuoi a{display:flex;align-items:center;gap:8px;min-height:48px;padding:5px 0;color:inherit;text-decoration:none;text-align:left;font-size:15px;line-height:1.3}' +
    '.ud-cuoi small{display:block;margin-top:2px;font-size:14px;color:#5E4F3E}.ud-cuoi i{font-style:normal;font-weight:500;font-size:14px}.ud-cuoi b{margin-left:auto;white-space:nowrap;font-size:17px;color:#7E4F16;font-variant-numeric:tabular-nums}' +
    '.ud-nut{display:flex;gap:10px;margin-top:14px}.ud-nut .ud-xem{flex:1}.ud-xem.hai{background:none;color:#2B2118;box-shadow:inset 0 0 0 1px #7E4F16}.ud-xem.hai:hover{background:#7E4F16;color:#FBF1DE}' +
    '.ud-xem{display:grid;place-items:center;min-height:48px;border-radius:4px;background:#2B2118;color:#FBF1DE;font-size:16px;font-weight:700;text-decoration:none;transition:background .2s}' +
    '.ud-xem:hover{background:#7E4F16}' +
    '.ud-thoi{min-height:44px;margin-top:4px;padding:0 20px;border:0;background:none;font:inherit;font-size:15px;color:#5E4F3E;cursor:pointer}' +
    '.ud-han{margin:4px 0 0;font-size:14px;color:#5E4F3E}' +
    '.ud-dong{position:absolute;right:10px;top:10px;z-index:2;display:grid;place-items:center;width:48px;height:48px;border:0;background:none;color:#5E4F3E;cursor:pointer}' +
    '.ud-dong svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}' +
    '.ud :is(a,button):focus-visible{outline:2px solid #7E4F16;outline-offset:2px}' +
    '@media(max-height:759px){.ud-anh{display:none}}';

  function esc(s) { var n = document.createElement('i'); n.textContent = s; return n.innerHTML; }
  function show() {
    var promos = [];
    try { promos = (appData.promotions || []).filter(function (p) { return p && p.active !== false && p.title; }); } catch (e) { return; }
    var busy = document.querySelector('dialog[open], #booking-modal.flex, #lightbox-modal.flex, #admin-modal.flex');
    if (!promos.length || busy || !atHome()) return;

    // "100 tấm 6×9 chỉ 85.000đ" tách thành tên và giá; ưu đãi không có giá thì thành câu mở đầu
    var rows = [], lead = '';
    promos.forEach(function (p) {
      var m = /^(.+?)\s+chỉ(?:\s+còn)?\s+(\S*\d\S*đ\S*)$/i.exec(p.title.trim());
      if (m) rows.push([m[1], m[2]]);
      else if (!lead) { var pc = /(\d+)\s*%/.exec(p.badge || ''); lead = p.title.trim().replace(/[.!]+$/, '') + (pc && !/%/.test(p.title) ? ', đến ' + pc[1] + '%' : '') + '.'; }
      else rows.push([p.title.trim(), '']);
    });
    var gia = function (k) { var n = document.querySelector('[data-sub="combo"] [data-pane="' + k + '"] small'); return n ? n.textContent.trim() : ''; };
    var cuoi = [['prewedding', 'Ảnh cổng + 5 ảnh để bàn', 'Tặng tấm fomex'], ['tiec', 'Ảnh tiệc 13×18 + album', '100 đến 260 tấm, bìa thiết kế riêng']]
      .map(function (c) { return c.concat(gia(c[0])); }).filter(function (c) { return /đ/.test(c[3]); });
    var tet = promos.some(function (p) { return /hết Tết/i.test(p.condition || ''); });

    var d = document.createElement('dialog'); d.className = 'ud'; d.setAttribute('data-hieu-ung', ''); d.setAttribute('aria-labelledby', 'ud-ten');
    d.innerHTML = '<style>' + CSS_TEXT + '</style><div class="ud-thiep">' +
      '<svg class="ud-vien" aria-hidden="true"><rect pathLength="1" rx="2"/></svg>' +
      '<div class="ud-anh" aria-hidden="true"><img alt="" src="/img/vua/svc-in-bia-album-06.webp"><img alt="" src="/img/vua/svc-in-anh-15.webp"><img alt="" src="/img/vua/svc-in-anh-17.webp"></div>' +
      '<h2 id="ud-ten" tabindex="-1" autofocus>Ưu đãi từ tiệm</h2>' +
      '<h3><span>In ảnh</span></h3>' +
      (lead ? '<p class="ud-loi">' + esc(lead) + '</p>' : '') +
      (rows.length ? '<dl>' + rows.slice(0, 4).map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' : '') +
      (tet ? '<p class="ud-han">Áp dụng đến hết Tết Âm lịch</p>' : '') +
      (cuoi.length ? '<h3><span>Combo cưới</span></h3><p class="ud-loi">In từ file ảnh cưới bạn gửi.</p><div class="ud-cuoi">' + cuoi.map(function (c) { return '<a href="#' + (c[0] === 'tiec' ? 'combo-tiec' : 'combo-cuoi') + '"><span>' + c[1] + '<small>' + c[2] + '</small></span><b>' + esc(c[3]).replace(/^từ /, '<i>từ</i> ') + '</b></a>'; }).join('') + '</div>' : '') +
      '<div class="ud-nut"><a class="ud-xem" href="#khuyen-mai">Ưu đãi in ảnh</a>' + (cuoi.length ? '<a class="ud-xem hai" href="#combo-cuoi">Combo cưới</a>' : '') + '</div><button type="button" class="ud-thoi">Để sau</button></div>' +
      '<button type="button" class="ud-dong" aria-label="Đóng"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';

    var pics = [].slice.call(d.querySelectorAll('.ud-anh img'));
    var ready = Promise.all(pics.map(function (i) { return i.decode ? i.decode().catch(function () { i.remove(); }) : 0; }));
    Promise.race([ready, new Promise(function (r) { setTimeout(r, 1500); })]).then(function () {
      if (!atHome() || document.querySelector('dialog[open]')) return;
      document.body.appendChild(d); var y0 = scrollY; d.showModal(); if (scrollY !== y0) scrollTo({ top: y0, behavior: 'instant' });
      var S = 'cubic-bezier(.2,.8,.2,1)', a = function (n, f, ms, delay) { return n.animate(f, { duration: calm ? 1 : ms, delay: calm ? 0 : delay || 0, easing: S, fill: 'both' }); };
      a(d, [{ opacity: 0, transform: 'translateY(36px)' }, { opacity: 1, transform: 'none' }], 620);
      // Ba tấm ảnh xòe ra như cầm xấp ảnh trên tay, viền vàng tự vẽ quanh thiệp
      d.querySelectorAll('.ud-anh img').forEach(function (n, i, all) {
        var k = all.length === 3 ? i - 1 : 0; n.style.zIndex = k ? 1 : 2;
        a(n, [{ transform: 'translateX(0px) rotate(0deg) translateY(16px)' }, { transform: 'translateX(' + k * 32 + 'px) rotate(' + k * 13 + 'deg) translateY(0)' }], 900, 260);
      });
      var line = d.querySelector('.ud-vien rect'); line.style.strokeDasharray = '1';
      a(line, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 1300, 250);
      d.querySelectorAll('h2,h3,.ud-loi,dl div,.ud-han,.ud-cuoi a').forEach(function (n, i) { a(n, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], 520, 280 + i * 55); });

      var gone = false;
      function bye() {
        if (gone) return; gone = true; d.classList.add('ra');
        a(d, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(20px)' }], 280);
        setTimeout(function () { d.close(); d.remove(); }, calm ? 10 : 290);
      }
      d.addEventListener('cancel', function (e) { e.preventDefault(); bye(); });
      d.addEventListener('click', function (e) { if (e.target === d) bye(); });
      d.querySelector('.ud-thoi').onclick = d.querySelector('.ud-dong').onclick = bye;
      // Link có dấu # tự mở đúng mục (combo-tiec mở sẵn gói ảnh tiệc)
      d.querySelectorAll('a').forEach(function (n) { n.onclick = function () { gone = true; d.close(); d.remove(); }; });
    });
  }
  // Đợi trang hiện xong và khuyến mãi mới nhất tải về rồi thiệp mới nhẹ nhàng hiện lên
  var go = function () { setTimeout(show, 1400); };
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();
