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

  function sky() {
    var o = '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="420" fill="#FFF3D6">';
    for (var i = 0; i < 46; i++) { var y = rnd() * 410; o += '<circle cx="' + (rnd() * 480).toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + (0.5 + rnd() * 1.1).toFixed(1) + '" opacity="' + (0.25 + rnd() * 0.6 * (1 - y / 520)).toFixed(2) + '"/>'; }
    return o + '</svg>';
  }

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
    '.noel-canh{position:relative;isolation:isolate;overflow:hidden;color:#FBF1DC;text-align:center;padding:40px 22px 0;background:radial-gradient(120% 60% at 50% 100%,#2b4a66 0,rgba(43,74,102,0) 70%),linear-gradient(180deg,#050b18 0,#0a1830 45%,#17324d 100%)}',
    '.noel-canh::before{content:"";position:absolute;inset:0;z-index:-2;background:' + uri(sky()) + ' 50% 0/480px 420px repeat-x}',
    '.noel-roi{position:absolute;z-index:-1;left:50%;top:88px;bottom:40px;width:1000px;transform:translateX(-50%);transform-origin:50% 0;background:conic-gradient(from 180deg at 50% 0,rgba(255,222,150,.42) 0deg,rgba(255,220,146,.26) 5deg,rgba(255,218,140,.09) 12deg,transparent 21deg,transparent 339deg,rgba(255,218,140,.09) 348deg,rgba(255,220,146,.26) 355deg,rgba(255,222,150,.42) 360deg);-webkit-mask-image:linear-gradient(180deg,#000 0,rgba(0,0,0,.62) 45%,rgba(0,0,0,.5) 80%,transparent 100%);mask-image:linear-gradient(180deg,#000 0,rgba(0,0,0,.62) 45%,rgba(0,0,0,.5) 80%,transparent 100%)}',
    '.noel-ngoi{display:block;width:92px;height:112px;margin:0 auto 14px;filter:drop-shadow(0 0 16px rgba(255,214,130,.85))}',
    '.noel-nho{margin:0;font-size:14px;font-weight:700;line-height:1.4;color:#FFD98F}',
    '.noel-canh h2{margin:8px 0 0;font-family:"Playfair Display",Georgia,serif;font-weight:600;line-height:1.12;color:#FFE2A0;background:linear-gradient(175deg,#FFF6DD 8%,#FFDD94 48%,#DFA24C 92%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;padding-bottom:.12em}',
    '.noel-canh h2 span{display:block;font-size:clamp(54px,15.5vw,92px);letter-spacing:-.015em}',
    '.noel-canh h2 em{display:block;font-size:clamp(31px,8.9vw,54px);font-style:italic}',
    '.noel-vach{display:flex;align-items:center;justify-content:center;gap:12px;margin:16px auto 18px;max-width:260px}',
    '.noel-vach::before,.noel-vach::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,transparent,#E5B97A)}.noel-vach::after{transform:scaleX(-1)}',
    '.noel-vach svg{width:16px;height:16px;fill:#FFD98F}',
    '.noel-cau{margin:0 auto;max-width:34rem;font-family:"Playfair Display",Georgia,serif;font-size:clamp(17px,4.600vw,21px);line-height:1.6;font-style:italic;font-weight:500;color:#F6E9CF;text-wrap:balance}',
    '.noel-cau strong{display:block;margin-bottom:6px;font-size:1.22em;line-height:1.42;font-weight:600;color:#fff;text-wrap:balance}',
    '.noel-dc{display:inline-block;margin:16px 0 0;padding:6px 18px;border:1px solid rgba(255,217,143,.55);border-radius:999px;font-size:15px;font-weight:800;color:#FFD98F;background:rgba(8,18,36,.55)}',
    '.noel-canh>.noel-dem{display:block;overflow:visible;width:max(100%,720px);margin:22px 0 -1px 50%;transform:translateX(-50%);max-height:none}',
    '@media(min-width:1000px){.noel-canh{padding-top:56px}.noel-canh>.noel-dem{width:1000px}.noel-roi{top:104px}}',
    '@keyframes noel-nhay{50%{opacity:.25}}@keyframes noel-sao{50%{opacity:.8;transform:scale(1.06)}}',
    '@media(prefers-reduced-motion:no-preference){.noel-day i{animation:noel-nhay 3.200s ease-in-out infinite}.noel-day i:nth-child(2){animation-delay:-1.600s}.noel-ngoi{animation:noel-sao 4s ease-in-out infinite}.noel-roi{transition:transform 1.600s cubic-bezier(.2,.7,.2,1),opacity 1.200s ease}.noel-cho .noel-roi{transform:translateX(-50%) scaleY(0);opacity:0}}',
    '@media print{[data-noel]{display:none!important}.pick::before{display:none}}'
  ].join('\n');

  // Bết-lê-hem trong đêm: ngôi sao, chuồng chiên, Ma-ri, Giô-sép và máng cỏ
  var scene = '<svg class="noel-dem" viewBox="0 84 1000 166" aria-hidden="true">' +
    '<defs><radialGradient id="noelAm"><stop offset="0" stop-color="#FFD98A" stop-opacity=".95"/><stop offset=".5" stop-color="#F0A848" stop-opacity=".4"/><stop offset="1" stop-color="#F0A848" stop-opacity="0"/></radialGradient>' +
    '</defs>' +
    '<path fill="#16304a" d="M-1500 176Q-1150 150 -800 182T-300 172Q-120 196 0 188Q130 140 270 178T520 172T780 168T1000 182Q1200 200 1400 170T2500 180V250H-1500Z"/>' +
    '<g fill="#0d2035"><path d="M172 196v-30h26v-14h30v20h22v-10q12-14 24 0v34zM724 196v-24h24v-18h30v12h20v-8q13-15 26 0v38z"/></g>' +
    '<g fill="#FFCF6B"><path d="M206 162h6v8h-6zM182 176h5v7h-5zM756 164h6v8h-6zM806 172h5v8h-5z"/></g>' +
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
    2026: { chu: 'Ngôi Lời', de: 'Trở Nên Xác Thịt', dam: 'Ngôi Lời đã trở nên xác thịt, ở giữa chúng ta,', cau: 'đầy ơn và lẽ thật; chúng ta đã ngắm xem sự vinh hiển của Ngài, thật như vinh hiển của Con một đến từ nơi Cha.', dc: 'Giăng 1:14' }
  }[year] || { chu: 'Giáng Sinh', de: 'an lành', dam: '…hôm nay tại thành Đa-vít đã sanh cho các ngươi', cau: 'một Đấng Cứu thế, là Christ, là Chúa.', dc: 'Lu-ca 2:11' };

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
      var box = el('section', 'noel-canh', '<div class="noel-roi" aria-hidden="true"></div>' +
        '<svg class="noel-ngoi" viewBox="0 0 92 112" aria-hidden="true"><path fill="#FFF2CC" d="M46 0l5 43L84 50 51 57l-5 55-5-55L8 50l33-7z"/><path fill="#FFE09A" d="M46 30l4.500 15.500L66 50l-15.500 4.500L46 70l-4.500-15.500L26 50l15.500-4.500z" transform="rotate(45 46 50)"/><circle cx="46" cy="50" r="6" fill="#fff"/></svg>' +
        '<p class="noel-nho">Chủ đề Giáng Sinh ' + year + '</p>' +
        '<h2><span>' + theme.chu + '</span> <em>' + theme.de + '</em></h2>' +
        '<div class="noel-vach" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="' + STAR + '"/></svg></div>' +
        '<p class="noel-cau"><strong>“' + theme.dam + '</strong> ' + theme.cau + '”</p><p class="noel-dc">' + theme.dc + '</p>' + scene);
      box.setAttribute('aria-label', 'Lời chúc Giáng Sinh');
      footer.before(box);
      // Trang con chưa có phông chữ kiểu của chủ đề thì tải thêm
      if (!document.querySelector('link[href*="Playfair"]')) {
        var font = el('link', ''); font.rel = 'stylesheet';
        font.href = 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;1,500;1,600&display=swap';
        document.head.appendChild(font);
      }
      // Ánh sao rọi xuống khi khách lướt tới
      if (!calm && 'IntersectionObserver' in window) {
        box.classList.add('noel-cho');
        var io = new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) { box.classList.remove('noel-cho'); io.disconnect(); } }, { threshold: 0.25 });
        io.observe(box);
      }
    }

    var hero = document.getElementById('hero-section');
    // Chỉ trang chủ có tuyết: ở trang con tuyết rơi đè lên chữ và giá, khó đọc
    if (hero) snow(hero, window.innerWidth < 700 ? 34 : 70);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
