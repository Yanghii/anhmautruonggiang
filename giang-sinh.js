// Trang trí Giáng Sinh (23/12/2026). theme.js chỉ tải tệp này trong mùa Giáng Sinh, hết mùa thì web tự về như cũ.
// Mọi phần thêm vào đều gắn data-noel để site-admin.js bỏ ra khi xuất index.html.
(function () {
  if (window.__tgNoel) return;
  window.__tgNoel = true;

  var root = document.documentElement;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var year = new Date(Date.now() + 7 * 3600 * 1000).getUTCFullYear();

  function uri(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    n.className = cls;
    n.setAttribute('data-noel', '');
    if (html) n.innerHTML = html;
    return n;
  }

  // Dây lá thông: một nhịp võng rộng 200, ghép lặp liền nhau
  var W = 200, H = 40, seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function sagY(x) { return 3 + 15 * Math.sin(Math.PI * (((x % W) + W) % W) / W); }
  function garland() {
    var dark = '', mid = '', tip = '';
    for (var x = 0; x < W; x += 2.2) {
      for (var k = 0; k < 4; k++) {
        var a = rnd() * Math.PI * 2, l = 5 + rnd() * 5, y = sagY(x);
        for (var s = -W; s <= W; s += W) {
          if (x + s < -12 || x + s > W + 12) continue;
          var d = 'M' + (x + s).toFixed(1) + ' ' + y.toFixed(1) + 'l' + (Math.cos(a) * l).toFixed(1) + ' ' + (Math.sin(a) * l * 0.8).toFixed(1);
          if (k < 2) dark += d; else if (k === 2) mid += d; else tip += d;
        }
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" fill="none" stroke-linecap="round" stroke-width="1.5">' +
      '<path stroke="#143D2A" d="' + dark + '"/><path stroke="#23694A" d="' + mid + '"/><path stroke="#4C9A70" stroke-width="1.1" d="' + tip + '"/></svg>';
  }
  function bulbs(list) {
    var out = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '">';
    list.forEach(function (b) {
      var y = sagY(b[0]) + 5;
      out += '<circle cx="' + b[0] + '" cy="' + y + '" r="8" fill="' + b[1] + '" opacity=".22"/><circle cx="' + b[0] + '" cy="' + y + '" r="3.6" fill="' + b[1] + '"/><circle cx="' + (b[0] - 1.1) + '" cy="' + (y - 1.2) + '" r="1.1" fill="#fff" opacity=".85"/>';
    });
    return out + '</svg>';
  }
  var GOLD = '#FFCF6B', RED = '#D8343F';
  var STAR = 'M12 0l1.700 9.100L20 12l-6.300 2.900L12 24l-1.700-9.100L4 12l6.300-2.900z';
  var snowCap = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="16" viewBox="0 0 120 16" preserveAspectRatio="none"><path fill="#fff" stroke="#B9CBDD" stroke-width=".8" d="M4 5Q4 1 12 1H108Q116 1 116 5Q115 9 109 8Q104 7 101 10Q97 14 92 9Q87 6 80 8Q74 9 70 12Q65 15 61 9Q56 6 48 8Q42 9 38 13Q33 15 30 9Q26 6 18 9Q6 12 4 5Z"/></svg>';

  var css = [
    '.noel-day{position:absolute;left:0;right:0;top:100%;height:' + H + 'px;margin-top:-4px;pointer-events:none;z-index:1;transition:opacity .35s ease;filter:drop-shadow(0 3px 3px rgba(0,0,0,.35))}',
    '.noel-day,.noel-day i{background-repeat:repeat-x;background-position:50% 0;background-size:' + W + 'px ' + H + 'px}',
    '.noel-day{background-image:' + uri(garland()) + '}',
    '.noel-day i{position:absolute;inset:0}',
    '.noel-day i:nth-child(1){background-image:' + uri(bulbs([[18, GOLD], [84, RED], [150, GOLD]])) + '}',
    '.noel-day i:nth-child(2){background-image:' + uri(bulbs([[51, RED], [117, GOLD], [183, RED]])) + '}',
    'html.noel-cuon .noel-day{opacity:0}',
    '.noel-giu{position:relative;height:0;z-index:5}.noel-giu .noel-day{top:0;margin-top:0}',
    '.noel-tuyet{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}',
    '@media(max-width:639px){.noel-day{height:30px}.noel-day,.noel-day i{background-size:150px 30px}}',
    '.noel-loi{display:inline-flex;align-items:center;gap:8px;margin:0 0 12px;padding:7px 14px 7px 11px;border-radius:999px;background:#7E1420;border:1px solid rgba(255,207,107,.6);color:#FFF3DA;font-size:14px;font-weight:700;line-height:1.3}',
    '.noel-loi svg{width:16px;height:16px;flex:none;fill:' + GOLD + '}',
    '.noel-nhanh{position:absolute;left:-9px;top:-9px;width:30px;height:26px;pointer-events:none}',
    '#brand-logo-link{position:relative}',
    '.pick{position:relative}',
    '.pick::before{content:"";position:absolute;left:-3px;right:-3px;top:-5px;height:16px;pointer-events:none;background:' + uri(snowCap) + ' 50% 0/100% 100% no-repeat}',
    '.noel-canh{position:relative;overflow:hidden;background:linear-gradient(180deg,#07101f,#10233d 62%,#24405a);color:#F8EFDC;text-align:center;padding:34px 20px 0}',
    '.noel-canh h2{margin:0;font-family:"Playfair Display",Georgia,serif;font-style:italic;font-weight:600;font-size:clamp(28px,7vw,42px);line-height:1.2;color:#FFDF9E}',
    '.noel-canh p{margin:10px auto 0;max-width:36rem;font-size:16px;line-height:1.6;color:#F8EFDC;text-wrap:balance}',
    '.noel-canh small{display:block;margin-top:4px;font-size:13.5px;font-weight:700;color:#FFCF6B}',
    '.noel-canh>svg{display:block;overflow:visible;width:max(100%,720px);margin:6px 0 -1px 50%;transform:translateX(-50%);max-height:none}',
    '@media(min-width:1000px){.noel-canh>svg{width:1000px}}',
    '@keyframes noel-nhay{50%{opacity:.25}}@keyframes noel-sao{50%{opacity:.65}}',
    '@media(prefers-reduced-motion:no-preference){.noel-day i{animation:noel-nhay 3.200s ease-in-out infinite}.noel-day i:nth-child(2){animation-delay:-1.600s}.noel-tia{animation:noel-sao 4s ease-in-out infinite}}',
    '@media print{[data-noel]{display:none!important}.pick::before{display:none}}'
  ].join('\n');

  // Bết-lê-hem trong đêm: ngôi sao, chuồng chiên, Ma-ri, Giô-sép và máng cỏ
  var scene = '<svg viewBox="0 0 1000 250" aria-hidden="true">' +
    '<defs><radialGradient id="noelAm"><stop offset="0" stop-color="#FFD98A" stop-opacity=".95"/><stop offset=".5" stop-color="#F0A848" stop-opacity=".4"/><stop offset="1" stop-color="#F0A848" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="noelTia" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9B5" stop-opacity=".6"/><stop offset="1" stop-color="#FFE9B5" stop-opacity="0"/></linearGradient></defs>' +
    '<g fill="#FFF3D6"><circle cx="205" cy="40" r="1.500"/><circle cx="270" cy="82" r="1.200"/><circle cx="330" cy="22" r="1.700"/><circle cx="395" cy="66" r="1.200"/><circle cx="610" cy="30" r="1.500"/><circle cx="668" cy="74" r="1.200"/><circle cx="742" cy="38" r="1.700"/><circle cx="120" cy="70" r="1.300"/><circle cx="860" cy="66" r="1.400"/></g>' +
    '<path fill="#16304a" d="M-1500 176Q-1150 150 -800 182T-300 172Q-120 196 0 188Q130 140 270 178T520 172T780 168T1000 182Q1200 200 1400 170T2500 180V250H-1500Z"/>' +
    '<g fill="#0d2035"><path d="M172 196v-30h26v-14h30v20h22v-10q12-14 24 0v34zM724 196v-24h24v-18h30v12h20v-8q13-15 26 0v38z"/></g>' +
    '<g fill="#FFCF6B"><path d="M206 162h6v8h-6zM182 176h5v7h-5zM756 164h6v8h-6zM806 172h5v8h-5z"/></g>' +
    '<g class="noel-tia"><path fill="url(#noelTia)" d="M497 46h6l34 150h-74z"/></g>' +
    '<path fill="#FFE7AE" d="M500 4l4.500 30L528 40l-23.500 6L500 92l-4.500-46L472 40l23.500-6z"/>' +
    '<ellipse cx="500" cy="196" rx="118" ry="66" fill="url(#noelAm)"/>' +
    '<g fill="#050b14"><path d="M500 112l98 46-5 9-93-43-93 43-5-9z"/><path d="M418 158h9v70h-9zM573 158h9v70h-9z"/>' +
    '<path d="M-1500 230Q-700 222 0 226Q250 206 500 217T1000 224Q1700 232 2500 224V252H-1500Z"/>' +
    // Ma-ri quỳ
    '<circle cx="466" cy="177" r="7.500"/><path d="M466 167q12 0 12 14l5 14 7 5-3 4-11-4 5 20h-37q0-30 12-41 1-12 10-12z"/>' +
    // Giô-sép đứng, cầm gậy
    '<circle cx="541" cy="161" r="8"/><path d="M541 151q12 1 11 15 9 10 9 54h-37q0-22 4-36l-9 4-2-4 14-12q-1-20 10-21z"/><path d="M517 158q-5-7 1-10 6-1 5 5h-2.500q0-3-2-2-2 2 .5 6l1 63h-3z"/>' +
    // Máng cỏ
    '<path d="M484 201h32l-6 13 5 8h-5l-10-7-10 7h-5l5-8z"/>' +
    // Chiên
    '<path d="M616 212q-2-11 9-11 4-5 10-1 7-3 11 2 8-4 11 3l-4 5q-3 4-7 3v8h-3v-7h-17v7h-3v-8q-6 0-7-1zM374 214q2-10-8-10-4-5-9-1-7-3-10 2-8-3-11 3l4 5q3 3 7 3v7h3v-6h15v6h3v-7q5 0 6-2z"/></g>' +
    '<path fill="#FFE7AE" d="M486 200q14-12 28 0z"/></svg>';

  function snow(host, count) {
    if (calm || (navigator.connection && navigator.connection.saveData)) return;
    var cv = el('canvas', 'noel-tuyet'), ctx = cv.getContext('2d');
    if (!ctx) return;
    cv.setAttribute('aria-hidden', 'true');
    host.appendChild(cv);
    var w = 0, h = 0, flakes = [], raf = 0, seen = true, last = 0;
    for (var i = 0; i < count; i++) flakes.push({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.2, p: Math.random() * 6.28 });
    function size() {
      var k = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * k; cv.height = h * k;
      ctx.setTransform(k, 0, 0, k, 0, 0);
    }
    function draw(t) {
      raf = 0;
      if (!seen || document.hidden) return;
      var dt = Math.min(50, t - (last || t)) / 1000; last = t;
      ctx.clearRect(0, 0, w, h);
      // Giao diện sáng: tuyết trắng chìm vào nền kem nên đổi sang xanh xám, trừ chỗ có video
      var light = root.classList.contains('light');
      var videoFrom = w >= 1024 ? w * 0.44 : 0;
      flakes.forEach(function (f) {
        f.y += (12 + f.r * 13) * dt / h;
        if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
        var x = f.x * w + Math.sin(t / 1800 + f.p) * 14;
        ctx.globalAlpha = 0.35 + f.r * 0.16;
        ctx.fillStyle = light && x < videoFrom ? '#9DB4CB' : '#FFFFFF';
        ctx.beginPath(); ctx.arc(x, f.y * h, f.r, 0, 6.29); ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    }
    function wake() { if (!raf && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(draw); } }
    size(); wake();
    if ('ResizeObserver' in window) new ResizeObserver(size).observe(cv); else window.addEventListener('resize', size);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; wake(); }).observe(cv);
    document.addEventListener('visibilitychange', wake);
  }

  // Chủ đề và câu gốc lễ Giáng Sinh của Hội Thánh Tin Lành Việt Nam (Miền Nam), mỗi năm thêm một dòng.
  // Nguồn 2026: httlvn.org/chu-de-cac-ngay-le-trong-nam-2026.html. Năm chưa có thì dùng câu chung.
  var theme = {
    2026: ['Ngôi Lời Trở Nên Xác Thịt', 'Ngôi Lời đã trở nên xác thịt, ở giữa chúng ta, đầy ơn và lẽ thật; chúng ta đã ngắm xem sự vinh hiển của Ngài, thật như vinh hiển của Con một đến từ nơi Cha.', 'Giăng 1:14']
  }[year] || ['Giáng Sinh an lành', '…hôm nay tại thành Đa-vít đã sanh cho các ngươi một Đấng Cứu thế, là Christ, là Chúa.', 'Lu-ca 2:11'];

  function start() {
    var st = el('style', ''); st.textContent = css; document.head.appendChild(st);

    var header = document.querySelector('body > header');
    if (header) {
      var day = el('div', 'noel-day', '<i></i><i></i>');
      day.setAttribute('aria-hidden', 'true');
      if (getComputedStyle(header).position === 'static') {
        var hold = el('div', 'noel-giu'); hold.appendChild(day); header.after(hold);
      } else header.appendChild(day);
      // Cuộn xuống đọc giá thì dây lá ẩn đi cho khỏi che chữ
      var onScroll = function () { root.classList.toggle('noel-cuon', window.scrollY > 60); };
      window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    }

    var logo = document.getElementById('brand-logo-link');
    if (logo) {
      var sprig = el('span', 'noel-nhanh', '<svg viewBox="0 0 30 26"><g stroke="#0E3322" stroke-width=".7"><path fill="#2F7D57" d="M14 15Q10 14 9 17 7 14 4 16 4 12 0 11 4 9 4 6 7 8 9 5 10 9 13 9 12 12 14 15z"/><path fill="#23694A" d="M14 14Q15 10 12 9 15 7 13 3 17 4 19 0 20 4 24 4 21 7 23 10 19 10 19 13 16 12 14 14z"/></g><g fill="#D8343F"><circle cx="13" cy="15" r="3.200"/><circle cx="18" cy="14.500" r="2.800"/><circle cx="15.500" cy="19" r="2.900"/></g><circle cx="12" cy="14" r=".9" fill="#fff"/></svg>');
      sprig.setAttribute('aria-hidden', 'true');
      logo.appendChild(sprig);
    }

    var title = document.getElementById('hero-title');
    if (title) title.before(el('p', 'noel-loi', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + STAR + '"/></svg>Mừng Chúa Giáng Sinh ' + year));

    var footer = document.querySelector('body > footer') || document.querySelector('footer');
    if (footer) {
      var box = el('section', 'noel-canh', '<h2>' + theme[0] + '</h2><p>“' + theme[1] + '”<small>' + theme[2] + '</small></p>' + scene);
      box.setAttribute('aria-label', 'Lời chúc Giáng Sinh');
      footer.before(box);
    }

    var hero = document.getElementById('hero-section');
    // Chỉ trang chủ có tuyết: ở trang con tuyết rơi đè lên chữ và giá, khó đọc
    if (hero) snow(hero, window.innerWidth < 700 ? 34 : 70);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
