// HIỆU ỨNG CHUNG CỦA WEB TIỆM (24/12/2026), đi cùng /css/hieu-ung.css.
// Làm nhẹ 24/12/2026: chuyển động chỉ dùng transform, opacity và cắt khung; dãy ảnh nhỏ lấy từ img/nho, video có tiếng chỉ tải khi khách bấm.
// Trang nào muốn có hiệu ứng thì gắn 2 tệp này, ảnh nằm trong <figure> hoặc link tới /img/ tự bấm xem được.
// Hiệu ứng chạy bằng element.animate nên không để lại dấu trong trang khi Quản trị xuất index.html.
(function () {
  if (window.tgXem) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.2,.9,.25,1)';
  var ZALO = 'https://zalo.me/0888191504';
  var isVid = function (s) { return /\.mp4(\?|$)/i.test(s); };
  var svg = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html) n.innerHTML = html; return n; }
  function anim(n, frames, ms, more) { return n.animate(frames, Object.assign({ duration: calm ? 1 : ms, easing: EASE, fill: 'both' }, more)); }

  // Bản nhẹ của ảnh (tools/anh-nho.py tạo ra); ảnh nào chưa có bản nhẹ thì tự dùng ảnh gốc
  var saver = !!(navigator.connection && navigator.connection.saveData);
  var small = function (s) { return s.replace(/(^|\/)img\/site\/([^?]+\.webp).*$/, '$1img/nho/$2'); };
  function light(im, src) { im.onerror = function () { im.onerror = null; im.src = src; }; im.src = small(src); }
  // Trong lúc xem ảnh: trang phía sau ngừng vẽ và ngừng video, dành sức cho hiệu ứng
  var asleep = null;
  function sleep() {
    if (asleep) return;
    asleep = [].filter.call(document.querySelectorAll('main video'), function (v) { return !v.paused; }); asleep.forEach(function (v) { v.pause(); });
    if (document.getAnimations) document.getAnimations().forEach(function (a) { var t = a.effect && a.effect.target; if (a.playState === 'running' && t && !t.closest('dialog')) { a.pause(); asleep.push(a); } });
  }
  function wake() { (asleep || []).forEach(function (x) { if (x.isConnected === false) return; try { var r = x.play(); if (r && r.catch) r.catch(function () {}); } catch (e) { /* phần tử đã bị gỡ */ } }); asleep = null; }

  // ---------- 1. Phòng xem ảnh ----------
  var cur = null;
  // o = { items: [{ src, name, el }], index, from, title, price, book }
  window.tgXem = function (o) {
    if (cur || !o.items.length || !window.HTMLDialogElement) return false;
    var i = o.index || 0, scale = 1, px = 0, py = 0, closing = false, flying = null;
    var d = el('dialog', 'hu-xem',
      '<div class="hu-nen"></div><div class="hu-cot"><div class="hu-dau"><span aria-live="polite"></span>' +
      '<button type="button" class="hu-nut hu-tieng" hidden>Bật tiếng</button>' +
      '<button type="button" class="hu-nut hu-dong" aria-label="Đóng">' + svg('M6 6l12 12M18 6L6 18') + '</button></div>' +
      '<div class="hu-khung"></div>' +
      '<div class="hu-chan"><div class="hu-day"></div><div><div class="hu-ten"></div><div class="hu-gia"></div></div>' +
      '<div class="hu-viec"><a target="_blank" rel="noopener noreferrer" href="' + ZALO + '">Nhắn Zalo mẫu này</a></div>' +
      '<div class="hu-bao" role="status"></div></div></div>' +
      '<button type="button" class="hu-nut hu-lui" aria-label="Ảnh trước">' + svg('M15 5l-7 7 7 7') + '</button>' +
      '<button type="button" class="hu-nut hu-toi" aria-label="Ảnh tiếp theo">' + svg('M9 5l7 7-7 7') + '</button>');
    d.setAttribute('data-hieu-ung', '');
    d.setAttribute('aria-label', o.title || 'Xem ảnh sản phẩm');
    var $ = function (s) { return d.querySelector(s); };
    var stage = $('.hu-khung'), strip = $('.hu-day'), bg = $('.hu-nen'), tam = null;
    var cover = function (n) { var t = o.items[n]; if (!isVid(t.src)) return t.src; var p = o.items.filter(function (x) { return !isVid(x.src); })[0]; return p ? p.src : ''; };
    var many = o.items.length > 1;
    if (!many) { strip.remove(); $('.hu-lui').remove(); $('.hu-toi').remove(); }
    else o.items.forEach(function (t, n) {
      var b = el('button'); b.type = 'button'; b.setAttribute('aria-label', 'Xem ảnh ' + (n + 1));
      var im = el('img'); im.loading = 'lazy'; im.decoding = 'async'; im.alt = ''; if (cover(n)) light(im, cover(n));
      b.appendChild(im); if (isVid(t.src)) b.appendChild(el('b', '', '▶'));
      b.onclick = function () { go(n); }; strip.appendChild(b);
    });
    if (o.book) { var bk = el('button', '', 'Đặt ngay'); bk.type = 'button'; bk.onclick = function () { close(o.book); }; $('.hu-viec a').textContent = 'Nhắn Zalo'; $('.hu-viec').appendChild(bk); }

    function media(n, hold) {
      var t = o.items[n], w = el('div', 'hu-tam'), m;
      if (isVid(t.src)) {
        m = el('video'); m.muted = true; m.loop = true; m.playsInline = true; m.autoplay = !hold; if (cover(n)) m.poster = small(cover(n)); if (hold) m.preload = 'none'; m.src = t.light || t.src;
      } else { m = el('img'); m.alt = t.name || o.title || ''; m.draggable = false; m.src = t.src; }
      w.appendChild(m); return w;
    }
    function label() {
      var t = o.items[i], name = t.name || o.title || '';
      $('.hu-dau span').textContent = many ? (i + 1) + ' / ' + o.items.length : '';
      if ($('.hu-ten').textContent !== name) { $('.hu-ten').textContent = name; anim($('.hu-ten'), [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], 420); }
      $('.hu-gia').textContent = o.price || '';
      $('.hu-bao').textContent = '';
      var v = isVid(t.src); $('.hu-tieng').hidden = !v; $('.hu-tieng').textContent = 'Bật tiếng';
      [].forEach.call(strip.children, function (b, n) {
        if (n === i) { b.setAttribute('aria-current', 'true'); strip.scrollTo({ left: b.offsetLeft - strip.clientWidth / 2 + 26, behavior: calm ? 'auto' : 'smooth' }); }
        else b.removeAttribute('aria-current');
      });
      if (cover(i)) {
        var n0 = i, pic = new Image();
        pic.onload = function () {
          if (n0 !== i || closing) return;
          var old = [].slice.call(bg.querySelectorAll('canvas')), c = el('canvas'); c.width = 14; c.height = 20;
          var x = c.getContext('2d'), k = Math.max(14 / pic.naturalWidth, 20 / pic.naturalHeight), w = pic.naturalWidth * k, h = pic.naturalHeight * k;
          x.imageSmoothingQuality = 'high'; x.drawImage(pic, (14 - w) / 2, (20 - h) / 2, w, h); bg.appendChild(c);
          anim(c, [{ opacity: 0 }, { opacity: 1 }], 600).finished.then(function () { old.forEach(function (x) { x.remove(); }); }, function () {});
        };
        light(pic, cover(i));
      }
      var t2 = o.items[(i + 1) % o.items.length]; if (many && !saver && !isVid(t2.src)) setTimeout(function () { if (cur === d) new Image().src = t2.src; }, 900);
    }
    function put() { var m = tam.firstChild; m.style.transform = scale > 1 ? 'translate(' + px + 'px,' + py + 'px) scale(' + scale + ')' : ''; }
    function zoom(s, smooth) {
      scale = Math.max(1, Math.min(4, s)); if (scale === 1) px = py = 0;
      d.classList.toggle('hu-to', scale > 1);
      var m = tam.firstChild; m.style.transition = smooth && !calm ? 'transform .38s ' + EASE : ''; bound(); put();
    }
    function bound() {
      var m = tam.firstChild, mx = Math.max(0, (m.offsetWidth * scale - stage.clientWidth) / 2), my = Math.max(0, (m.offsetHeight * scale - stage.clientHeight) / 2);
      px = Math.max(-mx, Math.min(mx, px)); py = Math.max(-my, Math.min(my, py));
    }
    // Vệt sáng lướt qua mặt ảnh như soi tấm ảnh bóng dưới đèn
    function shine() {
      if (calm || !tam) return;
      var r = tam.firstChild.getBoundingClientRect(), s = stage.getBoundingClientRect(); if (r.width < 20) return;
      var n = el('div', 'hu-sang', '<i></i>');
      n.style.cssText = 'left:' + (r.left - s.left) + 'px;top:' + (r.top - s.top) + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
      stage.appendChild(n);
      anim(n.firstChild, [{ transform: 'translateX(-110%) skewX(-12deg)' }, { transform: 'translateX(300%) skewX(-12deg)' }], 950, { easing: 'cubic-bezier(.45,0,.3,1)' }).finished.then(function () { n.remove(); }, function () {});
    }
    function go(n) {
      if (closing || !tam) return;
      n = (n + o.items.length) % o.items.length; if (n === i) return;
      land();
      var dir = n > i ? 1 : -1; if (i === 0 && n === o.items.length - 1 && n > 1) dir = -1; if (n === 0 && i === o.items.length - 1 && i > 1) dir = 1;
      var old = tam, from = old.style.transform || 'none'; old.style.pointerEvents = 'none';
      if (old.firstChild.pause) old.firstChild.pause();
      anim(old, [{ transform: from, opacity: 1 }, { transform: 'translateX(' + -dir * 70 + '%) rotate(' + -dir * 5 + 'deg) scale(.86)', opacity: 0 }], 380).finished.then(function () { old.remove(); }, function () {});
      i = n; scale = 1; px = py = 0; d.classList.remove('hu-to'); tam = media(i); stage.appendChild(tam); label();
      anim(tam, [{ transform: 'translateX(' + dir * 60 + '%) rotate(' + dir * 4 + 'deg) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], 480, { fill: 'none' }).finished.then(shine, function () {});
    }
    function fitRect(w, h) {
      var s = stage.getBoundingClientRect(), k = Math.min(s.width / w, s.height / h, 1); w *= k; h *= k;
      return { left: s.left + (s.width - w) / 2, top: s.top + (s.height - h) / 2, width: w, height: h };
    }
    // Tư thế của tấm ảnh (đã đặt ở khung đích R) khi thu về đúng ô ảnh nhỏ T: phóng đều hai chiều, phần dư cắt mép
    function pose(R, t) {
      var T = t.r, fit = t.cs.objectFit === 'contain', k = (fit ? Math.min : Math.max)(T.width / R.width, T.height / R.height);
      var pos = (t.cs.objectPosition || '50% 50%').split(' ').map(function (v) { return /%$/.test(v) ? parseFloat(v) / 100 : .5; });
      var gx = T.width - R.width * k, gy = T.height - R.height * k, x = T.left + gx * pos[0], y = T.top + gy * pos[1];
      var l = Math.max(0, T.left - x) / k, tp = Math.max(0, T.top - y) / k, rt = Math.max(0, x + R.width * k - T.right) / k, bt = Math.max(0, y + R.height * k - T.bottom) / k;
      var rad = (parseFloat(t.cs.borderTopLeftRadius) || 0) / k;
      return { transform: 'translate(' + (x - R.left) + 'px,' + (y - R.top) + 'px) scale(' + k + ')', clipPath: 'inset(' + tp + 'px ' + rt + 'px ' + bt + 'px ' + l + 'px round ' + rad + 'px)' };
    }
    var REST = { transform: 'translate(0px,0px) scale(1)', clipPath: 'inset(0px 0px 0px 0px round 14px)' };
    function thumb(n) {
      var t = o.items[n].el || o.from; if (!t || !t.isConnected) return null;
      var r = t.getBoundingClientRect();
      return r.width > 4 && r.bottom > 60 && r.top < innerHeight - 30 && r.right > 0 && r.left < innerWidth ? { el: t, r: r, cs: getComputedStyle(t) } : null;
    }
    function flyer(R, src) {
      var f = el('img', 'hu-bay'); f.alt = ''; f.src = src;
      f.style.cssText = 'left:' + R.left + 'px;top:' + R.top + 'px;width:' + R.width + 'px;height:' + R.height + 'px';
      d.appendChild(f); return f;
    }
    // Ảnh đang bay thì cho hạ cánh ngay (khách bấm tiếp khi chưa bay xong)
    function land() { if (flying) { var f = flying; flying = null; f.a.cancel(); f.n.remove(); tam.style.visibility = ''; } }
    function close(then) {
      if (closing) return; closing = true; after = typeof then === 'function' ? then : null;
      if (history.state && history.state.tgXem) history.back(); else shut();
    }
    var after = null;
    function shut() {
      closing = true; window.removeEventListener('popstate', shut); land(); setTimeout(wake, 480);
      var t = calm ? null : thumb(i), m = tam.firstChild, r = m.getBoundingClientRect(), src = cover(i), done = false;
      if (m.pause) m.pause();
      function end() { if (done) return; done = true; if (t) t.el.style.visibility = ''; d.close(); d.remove(); cur = null; if (after) after(); }
      anim($('.hu-cot'), [{ opacity: 1 }, { opacity: 0 }], 200); anim(bg, [{ opacity: 1 }, { opacity: 0 }], 340);
      d.querySelectorAll('.hu-lui,.hu-toi').forEach(function (b) { b.remove(); });
      if (t && src && r.width > 4) {
        var f = flyer(r, m.currentSrc && m.tagName === 'IMG' ? m.currentSrc : src); t.el.style.visibility = 'hidden';
        anim(f, [REST, pose(r, t)], 400).finished.then(end, end);
      }
      setTimeout(end, calm ? 20 : 460);
    }

    // Vuốt ngang đổi ảnh, vuốt xuống để đóng, chạm để phóng to, chụm 2 ngón để phóng
    var pts = new Map(), st = null;
    stage.addEventListener('pointerdown', function (e) {
      if (closing || e.button) return; land(); stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, e);
      var p = [].slice.call(pts.values());
      st = p.length === 2 ? { pinch: Math.hypot(p[0].clientX - p[1].clientX, p[0].clientY - p[1].clientY), s: scale } : { x: e.clientX, y: e.clientY, px: px, py: py, t: e.timeStamp, dx: 0, dy: 0 };
      tam.firstChild.style.transition = ''; 
    });
    stage.addEventListener('pointermove', function (e) {
      if (!st || !pts.has(e.pointerId) || closing) return; pts.set(e.pointerId, e);
      if (st.pinch) {
        var p = [].slice.call(pts.values());
        if (p.length === 2 && !isVid(o.items[i].src)) zoom(st.s * Math.hypot(p[0].clientX - p[1].clientX, p[0].clientY - p[1].clientY) / st.pinch);
        return;
      }
      st.dx = e.clientX - st.x; st.dy = e.clientY - st.y;
      if (scale > 1) { px = st.px + st.dx; py = st.py + st.dy; bound(); put(); return; }
      if (Math.abs(st.dy) > Math.abs(st.dx) && st.dy > 0) tam.style.transform = 'translateY(' + st.dy + 'px) scale(' + Math.max(.7, 1 - st.dy / 900) + ')';
      else if (many) tam.style.transform = 'translateX(' + st.dx + 'px) rotate(' + st.dx / 45 + 'deg)';
    });
    function up(e) {
      if (!pts.delete(e.pointerId) || !st || closing) return; var s = st; st = null;
      if (s.pinch) { pts.clear(); return; }
      if (e.type === 'pointerup' && Math.hypot(s.dx, s.dy) < 8) {
        if (isVid(o.items[i].src)) { var v = tam.firstChild; if (v.paused) v.play(); else v.pause(); return; }
        if (scale > 1) zoom(1, true);
        else { var r = stage.getBoundingClientRect(); px = -(e.clientX - r.left - r.width / 2) * 1.4; py = -(e.clientY - r.top - r.height / 2) * 1.4; zoom(2.4, true); }
        return;
      }
      if (scale > 1) return;
      var fast = Math.abs(s.dx) / Math.max(1, e.timeStamp - s.t) > .45;
      if (s.dy > 110 && s.dy > Math.abs(s.dx)) return close();
      if (many && Math.abs(s.dx) > Math.abs(s.dy) && (Math.abs(s.dx) > 70 || (fast && Math.abs(s.dx) > 20))) return go(i + (s.dx < 0 ? 1 : -1));
      var back = tam.style.transform; tam.style.transform = '';
      if (back) anim(tam, [{ transform: back }, { transform: 'none' }], 380, { fill: 'none', easing: 'cubic-bezier(.2,1.4,.4,1)' });
    }
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    d.addEventListener('wheel', function (e) { e.preventDefault(); }, { passive: false });
    d.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' && many) go(i + 1); else if (e.key === 'ArrowLeft' && many) go(i - 1);
      e.stopPropagation();
    });
    $('.hu-dong').onclick = function () { close(); };
    if (many) { $('.hu-lui').onclick = function () { go(i - 1); }; $('.hu-toi').onclick = function () { go(i + 1); }; }
    $('.hu-tieng').onclick = function () { var v = tam.firstChild, t = o.items[i]; if (t.light && v.getAttribute('src') === t.light) v.src = t.src; v.muted = !v.muted; v.play(); this.textContent = v.muted ? 'Bật tiếng' : 'Tắt tiếng'; };
    // Chép sẵn lời nhắn kèm link ảnh để tiệm biết khách chọn đúng mẫu nào
    $('.hu-viec a').addEventListener('click', function () {
      var t = o.items[i], msg = 'Chào tiệm, mình thích mẫu này: ' + (t.name || o.title || '') + '\n' + new URL(t.src, location.href).href;
      if (navigator.clipboard) navigator.clipboard.writeText(msg).then(function () { $('.hu-bao').textContent = 'Đã chép sẵn lời nhắn, qua Zalo bạn dán vào là gửi được.'; }, function () {});
    });

    cur = d; document.body.appendChild(d); var y0 = scrollY; d.showModal(); if (scrollY !== y0) scrollTo({ top: y0, behavior: 'instant' });
    history.pushState({ tgXem: 1 }, ''); window.addEventListener('popstate', shut);
    tam = media(i, true); stage.appendChild(tam); label();
    var t0 = calm ? null : thumb(i), src0 = cover(i);
    if (!t0 || !src0) { anim(tam, [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], 420, { fill: 'none' }).finished.then(shine, function () {}); }
    else {
      tam.style.visibility = 'hidden';
      anim(bg, [{ opacity: 0 }, { opacity: 1 }], 320, { fill: 'none' });
      // Bay bằng chính tấm ảnh nhỏ đã có sẵn trên trang nên chạy ngay, không chờ tải; ảnh nét thay vào khi tải xong
      var te = t0.el, R0 = fitRect(te.naturalWidth || 3, te.naturalHeight || 4), full = o.items[i].src;
      var s0 = stage.getBoundingClientRect(), up0 = Math.min(s0.width / R0.width, s0.height / R0.height);
      if (up0 > 1 && te.dataset.goc) { var w0 = R0.width * up0, h0 = R0.height * up0; R0 = { left: s0.left + (s0.width - w0) / 2, top: s0.top + (s0.height - h0) / 2, width: w0, height: h0 }; }
      var f = flyer(R0, te.currentSrc || src0), a0 = anim(f, [pose(R0, t0), REST], 480);
      flying = { a: a0, n: f };
      a0.finished.then(function () {
        if (!flying) return; sleep();
        var m = tam.firstChild; if (m.play) m.play().catch(function () {});
        var fin = function () { if (flying) { land(); shine(); } };
        if (isVid(full) || m.complete) fin(); else { m.addEventListener('load', fin, { once: true }); m.addEventListener('error', fin, { once: true }); setTimeout(fin, 6000); }
      }, function () {});
    }
    if (!t0 || !src0) setTimeout(function () { if (closing) return; sleep(); if (tam.firstChild.play) tam.firstChild.play().catch(function () {}); }, 450);
    anim($('.hu-chan'), [{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], 520, { delay: calm ? 0 : 140 });
    anim($('.hu-dau'), [{ opacity: 0 }, { opacity: 1 }], 360, { delay: calm ? 0 : 140 });
    return true;
  };

  // Ảnh trong trang: gom cả nhóm ảnh cùng khung để vuốt xem tiếp
  var PICK = 'main a[href*="/img/"], main a[href^="img/"], main figure img';
  function itemOf(n) {
    var im = n.tagName === 'IMG' ? n : n.querySelector('img'); if (!im || im.closest('#truoc-sau, #video-tiem')) return null;
    var a = im.closest('a'), fig = im.closest('figure'), cap = fig && fig.querySelector('figcaption');
    if (a && !/(^|\/)img\//.test(a.getAttribute('href') || '')) return null;
    return { src: a ? a.getAttribute('href') : im.dataset.goc || im.getAttribute('src'), name: ((cap && cap.textContent) || im.alt || (a && a.textContent) || '').trim().replace(/\s+/g, ' '), el: im };
  }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || !e.target.closest) return;
    var hit = e.target.closest(PICK);
    if (hit) {
      var me = itemOf(hit); if (!me) return;
      var list = [], idx = 0;
      (hit.closest('section') || document).querySelectorAll(PICK).forEach(function (n) {
        if (!n.getClientRects().length) return;
        var t = itemOf(n); if (!t || list.some(function (x) { return x.src === t.src; })) return;
        if (t.src === me.src) { idx = list.length; t.el = me.el; } list.push(t);
      });
      if (window.tgXem({ items: list, index: idx, from: me.el })) { e.preventDefault(); e.stopPropagation(); }
      return;
    }
    // Thẻ dịch vụ ở trang chủ: bấm chỗ nào trên thẻ cũng mở ảnh
    var card = e.target.closest('#services-grid article');
    if (card && !e.target.closest('button, a')) { var b = card.querySelector('.open-lightbox-btn'); if (b) b.click(); }
  }, true);

  // ---------- 2. Quầng sáng ở chỗ chạm ----------
  if (!calm) document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('a, button, summary, #services-grid article'); if (!t || !e.isTrusted || t.closest('#admin-modal, dialog')) return;
    var x = e.clientX, y = e.clientY; if (!x && !y) { var r = t.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
    var n = el('span', 'hu-cham', '<i></i><i></i>'); n.setAttribute('data-hieu-ung', ''); n.setAttribute('aria-hidden', 'true'); n.style.left = x + 'px'; n.style.top = y + 'px';
    document.body.appendChild(n);
    anim(n.firstChild, [{ transform: 'scale(.15)', opacity: 1 }, { transform: 'scale(1.25)', opacity: 0 }], 620);
    anim(n.lastChild, [{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(.9)', opacity: 0 }], 520).finished.then(function () { setTimeout(function () { n.remove(); }, 120); }, function () {});
  }, true);

  // ---------- 3. Ảnh hiện từ trên xuống như vừa in ra khỏi máy, chữ và khung nhấc nhẹ lên ----------
  if (!calm && 'IntersectionObserver' in window && Element.prototype.animate) {
    var wait = new WeakMap(), turn = 0, turnAt = 0;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        var now = performance.now(); if (now - turnAt > 160) turn = 0; turnAt = now;
        var d = Math.min(turn++, 6) * 80, list = wait.get(e.target) || []; wait.delete(e.target);
        list.forEach(function (w) {
          var once = false, play = function () { if (once) return; once = true; if (w.img) seen[w.img.src] = performance.now(); setTimeout(function () { w.a.play(); }, d); };
          w.a.finished.then(function () { w.a.cancel(); }, function () {});
          if (w.img && !w.img.complete) { w.img.addEventListener('load', play, { once: true }); w.img.addEventListener('error', play, { once: true }); setTimeout(play, 2500); } else play();
        });
      });
    }, { threshold: .12 });
    var hold = function (n, frames, ms, img) {
      var box = img ? n.parentElement : n, a = n.animate(frames, { duration: ms, easing: EASE, fill: 'both' }); a.pause();
      if (!wait.has(box)) wait.set(box, []); wait.get(box).push({ a: a, img: img }); io.observe(box);
    };
    var seen = {}; // thẻ dịch vụ vẽ lại khi giá mới tải về: ảnh vừa hiện rồi thì không chạy lại, khỏi nháy
    var print = function (im) {
      if (performance.now() - (seen[im.src] || -1e5) < 8000) return;
      if (im.dataset.huBo || im.closest('#truoc-sau, #video-tiem')) return;
      hold(im, /* chừa 2%: cắt kín 100% thì trình duyệt không chịu tải ảnh loading=lazy */ [{ clipPath: 'inset(0 0 98% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], 700, im);
    };
    var below = function (n) { var r = n.getBoundingClientRect(); return !r.width || r.top > innerHeight * .92; };
    var init = function () {
      document.querySelectorAll('main figure img, main a[href*="/img/"] img, main a[href^="img/"] img').forEach(function (n) { if (n.loading === 'lazy' && below(n)) print(n); });
      var grid = document.getElementById('services-grid');
      if (grid) { var all = function () { grid.querySelectorAll('.open-lightbox-btn > img').forEach(print); }; all(); new MutationObserver(all).observe(grid, { childList: true }); }
      else document.querySelectorAll('main section h2, main figure, main details, main section li').forEach(function (n) {
        if (below(n) && n.getClientRects().length && !n.closest('form')) hold(n, [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], 700);
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  }

  // ---------- 4. Trang chủ: biểu tượng ở bảng chọn bay lên thành tiêu đề của mục ----------
  var last = '';
  window.tgChuyen = function (run) {
    var id = location.hash.slice(1), root = document.documentElement;
    if (calm || document.querySelector('dialog[open]')) { last = id; return run(); }
    // Safari và mọi trình duyệt trên iPhone: chuyển cảnh kèm cuộn trang chưa ổn định, dùng hiệu ứng hiện dần đơn giản
    var ua = navigator.userAgent, apple = /iP(hone|ad|od)/.test(ua) || (/Safari\//.test(ua) && !/Chrom|Android/.test(ua));
    if (!document.startViewTransition || apple) {
      last = id; run();
      document.querySelectorAll('main > section.view-on > *, #view-bar > *').forEach(function (n) { n.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE }); });
      return;
    }
    var icon = document.querySelector('.view-head svg'), opening = !!(window.TG_VIEWS || {})[id];
    var tile = document.querySelector('.pick[href="#' + CSS.escape(opening ? id : last) + '"] svg');
    var seen = function (n) { if (!n) return false; var r = n.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight; };
    var NAME = 'viewTransitionName', a = opening ? tile : icon, b = opening ? icon : tile;
    if (!seen(a)) a = null;
    last = id; root.classList.add('hu-vt'); if (a) a.style[NAME] = 'hu-hinh';
    var vt = document.startViewTransition(function () { if (a) a.style[NAME] = ''; run(); if (a && seen(b)) b.style[NAME] = 'hu-hinh'; });
    var clean = function () { if (b) b.style[NAME] = ''; root.classList.remove('hu-vt'); };
    vt.ready.catch(function () {}); vt.finished.then(clean, clean);
  };
  last = location.hash.slice(1);
})();
