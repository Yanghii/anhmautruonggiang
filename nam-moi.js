// Trang trí năm mới dương lịch (23/12/2026). theme.js chỉ tải tệp này đúng dịp, hết dịp thì web tự về như cũ.
// Mọi phần thêm vào đều gắn data-nam-moi để site-admin.js bỏ ra khi xuất index.html.
(function () {
  if (window.__tgNamMoi) return;
  window.__tgNamMoi = true;

  var root = document.documentElement;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Xem thử từ tháng 7 trở đi thì hiện số năm sắp tới
  var vn = new Date(Date.now() + 7 * 3600 * 1000);
  var year = vn.getUTCFullYear() + (vn.getUTCMonth() >= 6 ? 1 : 0);

  function uri(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    n.className = cls;
    n.setAttribute('data-nam-moi', '');
    if (html) n.innerHTML = html;
    return n;
  }

  // Dây cờ đuôi nheo: một nhịp võng rộng 240 gồm 8 lá cờ, ghép lặp liền nhau
  var W = 240, H = 40;
  function sag(x) { return 3 + 10 * Math.sin(Math.PI * x / W); }
  function flags() {
    var colors = ['#D93A3A', '#F6C453', '#1F8A8A', '#FFF1D6'], out = '', line = 'M0 ' + sag(0);
    for (var x = 6; x <= W; x += 6) line += 'L' + x + ' ' + sag(x).toFixed(1);
    for (var i = 0; i < 8; i++) {
      var a = i * 30 + 4, b = a + 22, m = a + 11, ya = sag(a), yb = sag(b);
      var tilt = (yb - ya) * -0.5;
      out += '<path fill="' + colors[i % 4] + '" d="M' + a + ' ' + ya.toFixed(1) + 'L' + b + ' ' + yb.toFixed(1) + 'L' + (m + tilt).toFixed(1) + ' ' + (sag(m) + 21).toFixed(1) + 'Z"/>' +
        '<path fill="#000" opacity=".13" d="M' + m + ' ' + sag(m).toFixed(1) + 'L' + b + ' ' + yb.toFixed(1) + 'L' + (m + tilt).toFixed(1) + ' ' + (sag(m) + 21).toFixed(1) + 'Z"/>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '">' + out + '<path d="' + line + '" fill="none" stroke="#C99444" stroke-width="1.8"/></svg>';
  }
  var STAR = 'M12 0l1.700 9.100L20 12l-6.300 2.900L12 24l-1.700-9.100L4 12l6.300-2.900z';
  var confetti = '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="34" viewBox="0 0 60 34"><g stroke-width="2.600" stroke-linecap="round" fill="none"><path stroke="#D93A3A" d="M30 5l5 2M50 22l1 5"/><path stroke="#F6C453" d="M41 3l-2 5M54 12l-5 2"/><path stroke="#1F8A8A" d="M49 4l3 4M38 13l4-2"/></g><circle cx="45" cy="13" r="1.700" fill="#F6C453"/><circle cx="25" cy="10" r="1.500" fill="#1F8A8A"/><circle cx="55" cy="19" r="1.500" fill="#D93A3A"/></svg>';

  var css = [
    '.nm-day{position:absolute;left:0;right:0;top:100%;height:' + H + 'px;margin-top:-3px;pointer-events:none;z-index:1;transition:opacity .35s ease;filter:drop-shadow(0 3px 3px rgba(0,0,0,.3));background:' + uri(flags()) + ' 50% 0/' + W + 'px ' + H + 'px repeat-x}',
    '@media(max-width:639px){.nm-day{height:28px;background-size:168px 28px}}',
    'html.nm-cuon .nm-day{opacity:0}',
    '.nm-giu{position:relative;height:0;z-index:5}.nm-giu .nm-day{top:0;margin-top:0}',
    '.nm-phao{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}',
    '.nm-loi{display:inline-flex;align-items:center;gap:8px;margin:0 0 12px;padding:7px 14px 7px 11px;border-radius:999px;background:#F6C453;color:#3A1606;font-size:14px;font-weight:800;line-height:1.3;text-shadow:none}',
    '.nm-loi svg{width:16px;height:16px;flex:none;fill:#B3261E}',
    '.nm-sao{position:absolute;left:-8px;top:-9px;width:26px;height:26px;pointer-events:none}',
    '#brand-logo-link{position:relative}',
    '.pick{position:relative}',
    '.pick::before{content:"";position:absolute;right:3px;top:3px;width:46px;height:26px;pointer-events:none;background:' + uri(confetti) + ' 50% 50%/contain no-repeat}',
    '.nm-canh{position:relative;overflow:hidden;background:linear-gradient(180deg,#1b2350 0,#5b3a6e 34%,#c8605a 64%,#f7a85c 84%,#ffd48a 100%);color:#fff;text-align:center;padding:34px 20px 0}',
    '.nm-canh h2{margin:0;font-family:"Playfair Display",Georgia,serif;font-style:italic;font-weight:600;font-size:clamp(28px,7vw,42px);line-height:1.2;color:#FFE3A6}',
    '.nm-canh p{margin:10px auto 0;max-width:34rem;font-size:16px;line-height:1.6;color:#fff;text-wrap:balance}',
    '.nm-canh small{display:block;margin-top:4px;font-size:13.5px;font-weight:700;color:#FFE3A6}',
    '.nm-canh>svg{display:block;overflow:visible;width:max(100%,720px);margin:4px 0 -1px 50%;transform:translateX(-50%);max-height:none}',
    '@media(min-width:1000px){.nm-canh>svg{width:1000px}}',
    '@keyframes nm-troi{50%{transform:translateY(3px)}}',
    '@media(prefers-reduced-motion:no-preference){.nm-thuyen{animation:nm-troi 5s ease-in-out infinite}.nm-thuyen.b{animation-delay:-2.500s}}',
    '@media print{[data-nam-moi]{display:none!important}.pick::before{display:none}}'
  ].join('\n');

  // Bình minh đầu năm trên biển Phước Hải: mặt trời, thuyền cá, thuyền thúng
  function glints() {
    var out = '', ws = [150, 118, 132, 88, 104, 66, 80, 46];
    for (var i = 0; i < ws.length; i++) out += '<rect x="' + (500 - ws[i] / 2 + (i % 2 ? 9 : -7)) + '" y="' + (156 + i * 10) + '" width="' + ws[i] + '" height="3.500" rx="1.750"/>';
    return out;
  }
  var scene = '<svg viewBox="0 0 1000 250" aria-hidden="true">' +
    '<defs><radialGradient id="nmNang"><stop offset="0" stop-color="#FFF3C4" stop-opacity=".9"/><stop offset=".45" stop-color="#FFD27A" stop-opacity=".4"/><stop offset="1" stop-color="#FFD27A" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="nmBien" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C4636A"/><stop offset=".4" stop-color="#5A3C6B"/><stop offset="1" stop-color="#151a38"/></linearGradient></defs>' +
    '<circle cx="500" cy="146" r="170" fill="url(#nmNang)"/><circle cx="500" cy="146" r="52" fill="#FFF0BE"/>' +
    '<path fill="#6B3F66" opacity=".75" d="M-1500 148V130Q-1200 100 -900 128T-300 126Q-160 108 -40 122T190 134Q250 140 300 148ZM720 148Q790 126 860 132T1060 116Q1300 98 1500 126T2500 120V148Z"/>' +
    '<rect x="-1500" y="146" width="4000" height="106" fill="url(#nmBien)"/>' +
    '<g fill="#FFE2A0" opacity=".8">' + glints() + '</g>' +
    '<g fill="none" stroke="#3a2450" stroke-width="2.400" stroke-linecap="round"><path d="M392 62q7-7 13 0q6-7 13 0M432 82q5-5 10 0q5-5 10 0M590 56q6-6 11 0q6-6 11 0"/></g>' +
    // Thuyền cá có cờ đuôi nheo
    '<g class="nm-thuyen"><path fill="#141733" d="M262 170q48 12 124-6l12-4q-8 26-24 36h-88q-18-8-24-26z"/><path fill="#141733" d="M294 146h38v24h-38zM290 142h46v5h-46z"/><path stroke="#141733" stroke-width="3" d="M352 168V108M352 112l34 48M352 112l-54 30" fill="none"/><path fill="#D93A3A" d="M353 108l22 6-22 7z"/><path fill="#FFD27A" d="M300 152h9v8h-9zM316 152h9v8h-9z"/><path stroke="#D93A3A" stroke-width="3.500" d="M268 177q50 10 122-5" fill="none"/></g>' +
    // Người chèo thuyền thúng
    '<g class="nm-thuyen b" fill="#141733"><path d="M626 196h72q-4 24-36 24t-36-24z"/><ellipse cx="662" cy="196" rx="36" ry="5"/><path d="M652 196q-2-22 9-26 12 3 11 26z"/><circle cx="661" cy="164" r="6"/><path d="M645 163l16-11 16 11z"/><path stroke="#141733" stroke-width="3" stroke-linecap="round" d="M668 176l16 6M690 168l-14 46" fill="none"/></g>' +
    '<path fill="#0d1026" d="M-1500 238Q-600 226 0 236T500 238T1000 234T2500 238V252H-1500Z"/></svg>';

  // Pháo hoa ở nửa trên phần đầu trang, nằm sau chữ
  function fireworks(host) {
    if (calm || (navigator.connection && navigator.connection.saveData)) return;
    var cv = el('canvas', 'nm-phao'), ctx = cv.getContext('2d');
    if (!ctx) return;
    cv.setAttribute('aria-hidden', 'true');
    host.appendChild(cv);
    var COLORS = ['#FFD36B', '#FF6B5E', '#7FE3D4', '#FFF1D6', '#FF9DB8'];
    var w = 0, h = 0, rockets = [], bits = [], raf = 0, seen = true, last = 0, wait = 0.3;
    function size() {
      var k = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * k; cv.height = h * k;
      ctx.setTransform(k, 0, 0, k, 0, 0);
    }
    function launch() {
      // Máy tính giao diện sáng: chỉ bắn trên phần video, nền kem không thấy được pháo hoa
      var from = w >= 1024 && root.classList.contains('light') ? 0.5 : 0.1;
      rockets.push({ x: w * (from + Math.random() * (0.92 - from)), y: h * 0.62, to: h * (0.14 + Math.random() * 0.2), c: COLORS[Math.floor(Math.random() * COLORS.length)] });
    }
    function burst(r) {
      var n = w < 700 ? 34 : 52, v = (w < 700 ? 78 : 125) * (0.8 + Math.random() * 0.4);
      var second = COLORS[Math.floor(Math.random() * COLORS.length)];
      for (var i = 0; i < n; i++) {
        var a = i / n * 6.283, s = v * (i % 3 === 0 ? 0.55 : 0.92 + Math.random() * 0.12);
        bits.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: 1.3 + Math.random() * 0.5, c: i % 3 === 0 ? second : r.c });
      }
    }
    function draw(t) {
      raf = 0;
      if (!seen || document.hidden) return;
      var dt = Math.min(40, t - (last || t)) / 1000; last = t;
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = 'round';
      wait -= dt;
      if (wait <= 0) { launch(); wait = 1.5 + Math.random() * 1.6; }
      rockets = rockets.filter(function (r) {
        r.y -= h * 0.62 * dt;
        ctx.globalAlpha = 0.75; ctx.strokeStyle = r.c; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x, r.y + 14); ctx.stroke();
        if (r.y <= r.to) { burst(r); return false; }
        return true;
      });
      var drag = Math.pow(0.22, dt);
      bits = bits.filter(function (b) {
        b.t += dt;
        if (b.t >= b.life) return false;
        b.vx *= drag; b.vy = b.vy * drag + 26 * dt;
        b.x += b.vx * dt; b.y += b.vy * dt;
        ctx.globalAlpha = Math.pow(1 - b.t / b.life, 0.6); ctx.strokeStyle = b.c; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * 0.16, b.y - b.vy * 0.16); ctx.stroke();
        return true;
      });
      raf = requestAnimationFrame(draw);
    }
    function wake() { if (!raf && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(draw); } }
    size(); wake();
    if ('ResizeObserver' in window) new ResizeObserver(size).observe(cv); else window.addEventListener('resize', size);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; wake(); }).observe(cv);
    document.addEventListener('visibilitychange', wake);
  }

  function start() {
    var st = el('style', ''); st.textContent = css; document.head.appendChild(st);

    var header = document.querySelector('body > header');
    if (header) {
      var day = el('div', 'nm-day');
      day.setAttribute('aria-hidden', 'true');
      if (getComputedStyle(header).position === 'static') {
        var hold = el('div', 'nm-giu'); hold.appendChild(day); header.after(hold);
      } else header.appendChild(day);
      // Cuộn xuống đọc giá thì dây cờ ẩn đi cho khỏi che chữ
      var onScroll = function () { root.classList.toggle('nm-cuon', window.scrollY > 60); };
      window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    }

    var logo = document.getElementById('brand-logo-link');
    if (logo) {
      var spark = el('span', 'nm-sao', '<svg viewBox="0 0 24 24"><path fill="#F6C453" stroke="#7A4A10" stroke-width=".6" d="' + STAR + '"/></svg>');
      spark.setAttribute('aria-hidden', 'true');
      logo.appendChild(spark);
    }

    var title = document.getElementById('hero-title');
    if (title) title.before(el('p', 'nm-loi', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + STAR + '"/></svg>Chúc mừng năm mới ' + year));

    var footer = document.querySelector('body > footer') || document.querySelector('footer');
    if (footer) {
      var box = el('section', 'nm-canh', '<h2>Năm mới bình an</h2><p>“Mỗi buổi sáng thì lại mới luôn, sự thành tín Ngài là lớn lắm.”<small>Ca-thương 3:23</small></p>' + scene);
      box.setAttribute('aria-label', 'Lời chúc năm mới');
      footer.before(box);
    }

    var hero = document.getElementById('hero-section');
    if (hero) fireworks(hero);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
