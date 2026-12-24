// HIỆU ỨNG CHUNG CỦA WEB TIỆM (24/12/2026), đi cùng /css/hieu-ung.css.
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
      var im = el('img'); im.loading = 'lazy'; im.decoding = 'async'; im.alt = ''; if (cover(n)) im.src = cover(n);
      b.appendChild(im); if (isVid(t.src)) b.appendChild(el('b', '', '▶'));
      b.onclick = function () { go(n); }; strip.appendChild(b);
    });
    if (o.book) { var bk = el('button', '', 'Đặt ngay'); bk.type = 'button'; bk.onclick = function () { close(o.book); }; $('.hu-viec a').textContent = 'Nhắn Zalo'; $('.hu-viec').appendChild(bk); }

    function media(n) {
      var t = o.items[n], w = el('div', 'hu-tam'), m;
      if (isVid(t.src)) {
        m = el('video'); m.muted = true; m.loop = true; m.playsInline = true; m.autoplay = true; if (cover(n)) m.poster = cover(n); m.src = t.src;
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
        var old = [].slice.call(bg.children), im = el('img'); im.alt = ''; im.src = cover(i); bg.appendChild(im);
        anim(im, [{ opacity: 0 }, { opacity: 1 }], 700).finished.then(function () { old.forEach(function (x) { x.remove(); }); }, function () {});
      }
      [i + 1, i - 1].forEach(function (n) { var t2 = o.items[(n + o.items.length) % o.items.length]; if (t2 && !isVid(t2.src)) new Image().src = t2.src; });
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
    var box = function (r, rad) { return { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: rad }; };
    function thumb(n) {
      var t = o.items[n].el || o.from; if (!t || !t.isConnected) return null;
      var r = t.getBoundingClientRect();
      return r.width > 4 && r.bottom > 60 && r.top < innerHeight - 30 && r.right > 0 && r.left < innerWidth ? { el: t, r: r, cs: getComputedStyle(t) } : null;
    }
    function flyer(t, src) {
      var f = el('div', 'hu-bay'), im = el('img'); im.alt = ''; im.src = src;
      im.style.objectFit = t.cs.objectFit === 'contain' ? 'contain' : 'cover'; im.style.objectPosition = t.cs.objectPosition;
      if (t.cs.objectFit === 'contain') f.style.background = t.cs.backgroundColor;
      f.appendChild(im); d.appendChild(f); return f;
    }
    // Ảnh đang bay thì cho hạ cánh ngay (khách bấm tiếp khi chưa bay xong)
    function land() { if (flying) { var f = flying; flying = null; f.a.cancel(); f.n.remove(); tam.style.visibility = ''; } }
    function close(then) {
      if (closing) return; closing = true; after = typeof then === 'function' ? then : null;
      if (history.state && history.state.tgXem) history.back(); else shut();
    }
    var after = null;
    function shut() {
      closing = true; window.removeEventListener('popstate', shut); land();
      var t = calm ? null : thumb(i), m = tam.firstChild, r = m.getBoundingClientRect(), src = cover(i), done = false;
      if (m.pause) m.pause();
      function end() { if (done) return; done = true; if (t) t.el.style.visibility = ''; d.close(); d.remove(); cur = null; if (after) after(); }
      anim($('.hu-cot'), [{ opacity: 1 }, { opacity: 0 }], 200); anim(bg, [{ opacity: 1 }, { opacity: 0 }], 340);
      d.querySelectorAll('.hu-lui,.hu-toi').forEach(function (b) { b.remove(); });
      anim(d, [{ backgroundColor: '#0a0a0e' }, { backgroundColor: 'rgba(10,10,14,0)' }], 340);
      if (t && src && r.width > 4) {
        var f = flyer(t, src); t.el.style.visibility = 'hidden';
        anim(f, [box(r, '14px'), box(t.r, t.cs.borderTopLeftRadius)], 420).finished.then(end, end);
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
    $('.hu-tieng').onclick = function () { var v = tam.firstChild; v.muted = !v.muted; v.play(); this.textContent = v.muted ? 'Bật tiếng' : 'Tắt tiếng'; };
    // Chép sẵn lời nhắn kèm link ảnh để tiệm biết khách chọn đúng mẫu nào
    $('.hu-viec a').addEventListener('click', function () {
      var t = o.items[i], msg = 'Chào tiệm, mình thích mẫu này: ' + (t.name || o.title || '') + '\n' + new URL(t.src, location.href).href;
      if (navigator.clipboard) navigator.clipboard.writeText(msg).then(function () { $('.hu-bao').textContent = 'Đã chép sẵn lời nhắn, qua Zalo bạn dán vào là gửi được.'; }, function () {});
    });

    cur = d; document.body.appendChild(d); d.showModal();
    history.pushState({ tgXem: 1 }, ''); window.addEventListener('popstate', shut);
    tam = media(i); stage.appendChild(tam); label();
    var t0 = calm ? null : thumb(i), src0 = cover(i);
    if (!t0 || !src0) { anim(tam, [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], 420, { fill: 'none' }).finished.then(shine, function () {}); }
    else {
      tam.style.visibility = 'hidden';
      anim(d, [{ backgroundColor: 'rgba(10,10,14,0)' }, { backgroundColor: '#0a0a0e' }], 360, { fill: 'none' });
      var f = flyer(t0, src0), im0 = f.firstChild; Object.assign(f.style, box(t0.r, t0.cs.borderTopLeftRadius));
      var start = function () {
        if (closing || !f.isConnected) return;
        var a = anim(f, [Object.assign({ transform: 'rotate(0deg)' }, box(t0.r, t0.cs.borderTopLeftRadius)), { transform: 'rotate(-1.6deg)', offset: .45 }, Object.assign({ transform: 'rotate(0deg)' }, box(fitRect(im0.naturalWidth || 3, im0.naturalHeight || 4), '14px'))], 560);
        flying = { a: a, n: f };
        a.finished.then(function () { if (!flying) return; land(); shine(); }, function () {});
      };
      (im0.decode ? Promise.race([im0.decode(), new Promise(function (r) { setTimeout(r, 1500); })]) : Promise.resolve()).then(start, function () { f.remove(); tam.style.visibility = ''; });
    }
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
    return { src: a ? a.getAttribute('href') : im.getAttribute('src'), name: ((cap && cap.textContent) || im.alt || (a && a.textContent) || '').trim().replace(/\s+/g, ' '), el: im };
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
          var play = function () { setTimeout(function () { w.a.play(); }, d); };
          w.a.finished.then(function () { w.a.cancel(); }, function () {});
          if (w.img && !w.img.complete) { w.img.addEventListener('load', play, { once: true }); w.img.addEventListener('error', play, { once: true }); setTimeout(play, 2500); } else play();
        });
      });
    }, { threshold: .12 });
    var hold = function (n, frames, ms, img) {
      var box = img ? n.parentElement : n, a = n.animate(frames, { duration: ms, easing: EASE, fill: 'both' }); a.pause();
      if (!wait.has(box)) wait.set(box, []); wait.get(box).push({ a: a, img: img }); io.observe(box);
    };
    var print = function (im) {
      if (im.dataset.huBo || im.closest('#truoc-sau, #video-tiem')) return;
      hold(im, [{ clipPath: 'inset(0 0 100% 0)', filter: 'brightness(1.7) saturate(.4)' }, { clipPath: 'inset(0 0 0% 0)', filter: 'none' }], 900, im);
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
    if (calm || !document.startViewTransition || document.querySelector('dialog[open]')) { last = id; return run(); }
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
