// ===== KHO MẪU ALBUM CƯỚI (28/12/2026) =====
// Muốn thêm mẫu: thêm một dòng vào STYLES. Thêm bố cục: thêm vào PAGES (nửa trang) hoặc SPREADS (cả trang đôi).

// ---- Khổ album (cỡ một trang khi gấp lại, cm) ----
const SIZES = [
  [13, 18], [15, 21], [20, 20], [20, 30], [30, 20], [25, 25], [25, 35], [35, 25], [30, 30], [30, 40], [40, 30]
];

// ---- Cặp chữ: h = tên, tiêu đề; s = chữ ký, dấu &; b = ngày tháng, chú thích; q = câu trích ----
const F = (f, w = 400, i = 0) => ({ f, w, i });
const PAIRS = [
  { id: 'didot', name: 'Bìa tạp chí', h: F('Noto Serif Display'), s: F('Noto Serif Display', 400, 1), b: F('Montserrat', 500), q: F('Noto Serif Display', 400, 1) },
  { id: 'lang', name: 'Mảnh và lặng', h: F('Cormorant Garamond'), s: F('Cormorant Garamond', 400, 1), b: F('Be Vietnam Pro', 300), q: F('Cormorant Garamond', 400, 1) },
  { id: 'kyten', name: 'Ký tên', h: F('Great Vibes'), s: F('Great Vibes'), b: F('Cormorant SC', 500), q: F('Cormorant Garamond', 400, 1) },
  { id: 'buttre', name: 'Bút tre', h: F('Allura'), s: F('Allura'), b: F('Josefin Sans', 300), q: F('Lora', 400, 1) },
  { id: 'khacbia', name: 'Khắc bìa sách', h: F('Prata'), s: F('Pinyon Script'), b: F('Old Standard TT'), q: F('Old Standard TT', 400, 1) },
  { id: 'dongduong', name: 'Biển hiệu Đông Dương', h: F('Yeseva One'), s: F('Charm'), b: F('Philosopher'), q: F('Philosopher') },
  { id: 'rapphim', name: 'Áp phích rạp phim', h: F('Oswald', 500), s: F('Italianno'), b: F('Oswald', 300), q: F('Spectral', 300, 1) },
  { id: 'baodam', name: 'Nhan đề báo', h: F('Anton'), s: F('Old Standard TT', 400, 1), b: F('Old Standard TT'), q: F('Old Standard TT', 400, 1) },
  { id: 'maychu', name: 'Máy đánh chữ', h: F('Cousine'), s: F('Ephesis'), b: F('Cousine'), q: F('Cousine') },
  { id: 'viettay', name: 'Viết tay sổ tay', h: F('Patrick Hand'), s: F('Mali'), b: F('Mali'), q: F('Patrick Hand') },
  { id: 'seoul', name: 'Seoul mảnh', h: F('Josefin Sans', 300), s: F('Luxurious Script'), b: F('Josefin Sans', 400), q: F('Josefin Sans', 300) },
  { id: 'gio', name: 'Gió biển', h: F('WindSong'), s: F('WindSong'), b: F('Fraunces', 300), q: F('Fraunces', 300, 1) },
  { id: 'fraunces', name: 'Mềm hoài cổ', h: F('Fraunces', 300), s: F('Fraunces', 300, 1), b: F('Be Vietnam Pro', 400), q: F('Fraunces', 300, 1) },
  { id: 'thanhca', name: 'Thánh ca', h: F('EB Garamond'), s: F('Pinyon Script'), b: F('EB Garamond'), q: F('EB Garamond', 400, 1) },
  { id: 'vuon', name: 'Thư trong vườn', h: F('Cormorant Upright'), s: F('Alex Brush'), b: F('Cormorant Garamond', 600), q: F('Cormorant Upright') },
  { id: 'y2k', name: 'Sân khấu Y2K', h: F('Unbounded', 700), s: F('Unbounded', 300), b: F('Unbounded', 300), q: F('Unbounded', 300) },
  { id: 'phudu', name: 'Bảng vẽ Sài Gòn', h: F('Phudu', 800), s: F('Dancing Script'), b: F('Phudu', 500), q: F('Lora', 400, 1) },
  { id: 'hoatiet', name: 'Hoa tiết chữ hoa', h: F('Ballet'), s: F('Ballet'), b: F('Playfair Display'), q: F('Playfair Display', 400, 1) },
  { id: 'playfair', name: 'Cổ điển châu Âu', h: F('Playfair Display'), s: F('Playfair Display', 400, 1), b: F('Montserrat', 300), q: F('Playfair Display', 400, 1) },
  { id: 'gon', name: 'Gọn hiện đại', h: F('Be Vietnam Pro', 600), s: F('Be Vietnam Pro', 300), b: F('Be Vietnam Pro', 400), q: F('Be Vietnam Pro', 300) },
  { id: 'sen', name: 'Hoa sen', h: F('Charm'), s: F('Charm'), b: F('Bellota Text'), q: F('Charm') },
  { id: 'diathan', name: 'Đĩa than', h: F('Pacifico'), s: F('Pacifico'), b: F('Bellota Text', 700), q: F('Bellota Text') },
  { id: 'quancaphe', name: 'Bảng hiệu cà phê', h: F('Lobster'), s: F('Lobster'), b: F('Josefin Sans', 400), q: F('Lora', 400, 1) },
  { id: 'nobuoc', name: 'Ruy băng', h: F('Mea Culpa'), s: F('Mea Culpa'), b: F('Cormorant Infant'), q: F('Cormorant Infant', 400, 1) },
  { id: 'butmuc', name: 'Bút mực xanh', h: F('Birthstone'), s: F('Birthstone'), b: F('Spectral', 300), q: F('Spectral', 300, 1) },
  { id: 'bongbong', name: 'Tròn trịa', h: F('Comfortaa'), s: F('Comfortaa'), b: F('Comfortaa'), q: F('Comfortaa') },
  { id: 'bienhieu', name: 'Biển hiệu phố', h: F('Bungee'), s: F('Dancing Script'), b: F('Montserrat', 500), q: F('Montserrat', 300) },
  { id: 'baotang', name: 'Nhãn bảo tàng', h: F('Spectral', 300), s: F('Spectral', 300, 1), b: F('Josefin Sans', 300), q: F('Spectral', 300, 1) },
  { id: 'cothu', name: 'Sách cổ', h: F('Cormorant SC', 500), s: F('Pinyon Script'), b: F('Cormorant SC', 500), q: F('Cormorant Garamond', 400, 1) },
  { id: 'tranhai', name: 'Đậm và mềm', h: F('Fraunces', 600), s: F('Alex Brush'), b: F('Josefin Sans', 400), q: F('Fraunces', 300, 1) },
  { id: 'khoi', name: 'Áp phích đậm', h: F('Anton'), s: F('Imperial Script'), b: F('Space Grotesk', 500), q: F('Newsreader', 400, 1) },
  { id: 'bento', name: 'Bricolage', h: F('Bricolage Grotesque', 800), s: F('Square Peg'), b: F('Space Grotesk', 500), q: F('Bricolage Grotesque', 800) },
  { id: 'sanh', name: 'Tạp chí 2026', h: F('Newsreader'), s: F('Imperial Script'), b: F('Montserrat', 500), q: F('Newsreader', 400, 1) },
  { id: 'cherry', name: 'Cherry', h: F('Yeseva One'), s: F('Water Brush'), b: F('Be Vietnam Pro', 400), q: F('Newsreader', 400, 1) },
  { id: 'matcha', name: 'Tròn mập', h: F('Tilt Warp'), s: F('Square Peg'), b: F('Be Vietnam Pro', 400), q: F('Tilt Warp') },
  { id: 'cobalt', name: 'Phòng tranh số', h: F('Space Grotesk', 500), s: F('Newsreader', 400, 1), b: F('Space Grotesk', 500), q: F('Newsreader', 400, 1) },
  { id: 'poster', name: 'Áp phích phim', h: F('Big Shoulders Display', 800), s: F('Imperial Script'), b: F('Saira Extra Condensed', 600), q: F('Newsreader', 400, 1) },
  { id: 'gothic', name: 'Gothic', h: F('Grenze Gotisch', 500), s: F('Imperial Script'), b: F('Newsreader'), q: F('Newsreader', 400, 1) },
  { id: 'dump', name: 'Sticker to', h: F('Dela Gothic One'), s: F('Square Peg'), b: F('Space Grotesk', 500), q: F('Space Grotesk', 500) },
  { id: 'netco', name: 'Nét cọ', h: F('Water Brush'), s: F('Water Brush'), b: F('Newsreader'), q: F('Newsreader', 400, 1) }
];
const FONTS = [...new Set(PAIRS.flatMap(p => [p.h, p.s, p.b, p.q]).map(x => x.f))].sort();

// ---- Câu chữ gợi ý ----
const LINES = ['Ngày mình chọn nhau,\nthêm một lần nữa.', 'Có nhau, chỗ nào\ncũng là nhà.', 'Đi cùng nhau,\nđi thật lâu.', 'Một ngày rất dài,\nmà nhớ mãi không hết.', 'Thương nhau\ntừ những điều rất nhỏ.', 'Nắm tay rồi,\nmình đi tiếp nhé.', 'Cảm ơn ba mẹ,\ncảm ơn mọi người.', 'Từ hôm nay,\nmình là gia đình.'];
const VERSES = ['Tình yêu thương\nchẳng hề hư mất bao giờ.\n1 Cô-rinh-tô 13:8', 'Chúng ta yêu,\nvì Chúa đã yêu chúng ta trước.\n1 Giăng 4:19', 'Nước nhiều không tưới tắt\nđược ái tình.\nNhã ca 8:7'];
const CHAPTERS = ['Lễ gia tiên', 'Lễ vu quy', 'Rước dâu', 'Lễ thành hôn', 'Trao nhẫn', 'Tiệc cưới', 'Gia đình', 'Bạn bè', 'Hai đứa mình', 'Đính hôn', 'Lễ nhà thờ', 'Khoảnh khắc nhỏ'];

// ---- Mẫu phong cách ----
// bg: các nền [giấy, chữ, điểm nhấn]; alt: thứ tự đổi nền theo trang; gap, mar: hệ số khe và lề; frame: kiểu khung;
// tone: màu ảnh; like: nhãn bố cục ưa dùng; per: số ảnh trung bình mỗi trang đôi; cv: bìa mặc định
const STYLES = [
  { id: 'tapchi', name: 'Tạp chí', note: 'Chữ lớn, ảnh tràn trang, như số đặc biệt của riêng hai người', pair: 'didot', bg: [['#ffffff', '#121212', '#8a1c1c'], ['#121212', '#ffffff', '#d9b98a']], alt: [0, 0, 0, 1], gap: 1, mar: 1, frame: '', tone: '', deco: 'folio', like: 'bw', per: 3.4, cv: 'tapchi' },
  { id: 'lang', name: 'Trắng lặng', note: 'Nhiều khoảng trắng, mỗi ảnh được đứng một mình', pair: 'lang', bg: [['#ffffff', '#3b3a38', '#9a9288'], ['#f4f3f0', '#3b3a38', '#9a9288']], alt: [0, 0, 1], gap: 1.6, mar: 1.35, frame: '', tone: '', deco: '', like: 'w', per: 2.6, cv: 'nho' },
  { id: 'phim', name: 'Cuộn phim 35mm', note: 'Khung phim có lỗ răng, màu ấm và hạt nhẹ', pair: 'maychu', bg: [['#eceae4', '#1d1b19', '#c2491d'], ['#191817', '#eceae4', '#e8792f']], alt: [0, 0, 1], gap: 2.6, mar: .9, frame: 'film', tone: 'film', deco: '', like: 'g', per: 5, cv: 'khung' },
  { id: 'dienanh', name: 'Điện ảnh', note: 'Khung hình rộng trên nền đen, lời thoại như phụ đề', pair: 'rapphim', bg: [['#0c0c0d', '#ecebe7', '#e9c46a']], alt: [0], gap: .9, mar: 1, frame: '', tone: 'cine', deco: '', like: 'pb', per: 3, cv: 'quanh' },
  { id: 'phongsu', name: 'Phóng sự đen trắng', note: 'Khoảnh khắc thật, tất cả chuyển đen trắng', pair: 'baodam', bg: [['#fbfbfa', '#141414', '#141414'], ['#141414', '#fbfbfa', '#fbfbfa']], alt: [0, 0, 0, 0, 1], gap: 1, mar: 1, frame: '', tone: 'bw', deco: 'folio', like: 'ngb', per: 4, cv: 'tran' },
  { id: 'psmau', name: 'Phóng sự màu thật', note: 'Một ảnh lớn dẫn chuyện, ảnh nhỏ kể tiếp, màu giữ y như ngoài đời', pair: 'baotang', bg: [['#ffffff', '#1a1a1a', '#a3422b'], ['#f3f1ec', '#1a1a1a', '#a3422b']], alt: [0, 0, 1, 0], gap: 1, mar: 1.15, frame: '', tone: 'goc', deco: 'folio', like: 'nw', per: 3.8, cv: 'dai', story: 1 },
  { id: 'psflash', name: 'Phóng sự flash đêm', note: 'Đèn flash trực diện, đóng dấu ngày cam như máy phim, hợp tiệc tối', pair: 'maychu', bg: [['#0f0f10', '#f2efe8', '#ff8a2a'], ['#f2f0ea', '#151515', '#d9531e']], alt: [0, 0, 1], gap: .8, mar: .9, frame: '', tone: 'flash', deco: '', like: 'nb', per: 4.6, cv: 'tran', story: 1, stamp: 1 },
  { id: 'pstapsan', name: 'Tập san ngày cưới', note: 'Giấy ngà, tên thật to, ảnh khoảnh khắc xen khoảng trống như tạp chí ảnh', pair: 'didot', bg: [['#f5f0e6', '#241d18', '#8c2f22'], ['#fffdf8', '#241d18', '#8c2f22'], ['#5b1f1a', '#f7efe2', '#e6b98c']], alt: [0, 1, 0, 1, 2], gap: 1.2, mar: 1.25, frame: '', tone: 'goc', deco: 'folio', like: 'nw', per: 3.4, cv: 'lech', story: 1 },
  { id: 'dantay', name: 'Nhật ký dán tay', note: 'Ảnh dán băng keo hơi nghiêng, chữ viết tay', pair: 'viettay', bg: [['#efe5d3', '#46382b', '#b4553a'], ['#dfe3d3', '#3d4433', '#b4553a'], ['#f3dfd8', '#50352f', '#8f4b3b']], alt: [0, 1, 0, 2], gap: 4, mar: .8, frame: 'tape', tone: '', deco: 'dash', like: 'wg', per: 3.8, cv: 'khung' },
  { id: 'polaroid', name: 'Polaroid', note: 'Ảnh lấy liền viền trắng, thả nhẹ trên bàn', pair: 'gio', bg: [['#e6e1da', '#3a3531', '#a9624a'], ['#cfd6d8', '#2d373b', '#a9624a'], ['#e9d3c8', '#46322b', '#a9624a']], alt: [0, 1, 2], gap: 3.6, mar: .8, frame: 'pola', tone: 'fade', deco: '', like: 'gw', per: 4, cv: 'khung' },
  { id: 'songhy', name: 'Song Hỷ đỏ', note: 'Đỏ son, chỉ vàng, chữ hỷ cách điệu cho lễ gia tiên', pair: 'khacbia', bg: [['#8c1419', '#f7dfae', '#e8bf74'], ['#fbf3e6', '#7c1418', '#b98a3e']], alt: [0, 1], gap: 1.8, mar: 1.1, frame: 'line', tone: '', deco: 'hy', like: 'f', per: 3.6, cv: 'vom' },
  { id: 'dongduong', name: 'Đông Dương', note: 'Vòm cửa, gạch bông, màu ảnh cũ thời ông bà', pair: 'dongduong', bg: [['#f2e8d3', '#1f4238', '#b5602f'], ['#1f4238', '#f2e8d3', '#e0a45c']], alt: [0, 0, 1], gap: 2, mar: 1.1, frame: 'arch', tone: 'fade', deco: 'tile', like: 'fw', per: 3.2, cv: 'vom' },
  { id: 'vuonxanh', name: 'Vườn xanh', note: 'Nhánh lá mảnh ở góc, hợp tiệc sân vườn', pair: 'vuon', bg: [['#f0f3ea', '#33452f', '#7d9470'], ['#ffffff', '#33452f', '#7d9470'], ['#3b4f37', '#eef3e6', '#b9cbaa']], alt: [0, 1, 0, 2], gap: 1.6, mar: 1.15, frame: '', tone: '', deco: 'leaf', like: 'wf', per: 3.2, cv: 'nho' },
  { id: 'seoul', name: 'Studio Seoul', note: 'Nền phấn nhạt, khung bo góc, chữ mảnh', pair: 'seoul', bg: [['#f5ece8', '#5c4a46', '#c08f84'], ['#e7ecf0', '#46525c', '#8499a8'], ['#f1efe6', '#55513f', '#a39a72']], alt: [0, 1, 2], gap: 1.8, mar: 1.3, frame: 'round', tone: '', deco: '', like: 'wf', per: 2.8, cv: 'nho' },
  { id: 'nangbien', name: 'Nắng biển', note: 'Xanh muối và cát, sóng kẻ tay, hợp ảnh ngoại cảnh biển', pair: 'gio', bg: [['#e3eff2', '#17495e', '#e2875c'], ['#fbf5ea', '#17495e', '#e2875c'], ['#17495e', '#fbf5ea', '#f2b48f']], alt: [0, 1, 1, 2], gap: 1.4, mar: 1, frame: '', tone: 'warm', deco: 'wave', like: 'bp', per: 3.2, cv: 'quanh' },
  { id: 'thanhduong', name: 'Thánh đường', note: 'Vòm nhọn cửa kính, kèm câu Kinh Thánh về tình yêu', pair: 'thanhca', bg: [['#f8f6f1', '#35302a', '#9c7a3c'], ['#2f3a4d', '#f4efe3', '#d8b978']], alt: [0, 0, 1], gap: 1.8, mar: 1.2, frame: 'gothic', tone: '', deco: 'window', like: 'fw', per: 3, cv: 'vom', verse: 1 },
  { id: 'flash', name: 'Đèn flash Y2K', note: 'Tương phản gắt, viền dán sticker, hợp tiệc đêm', pair: 'y2k', bg: [['#dfe1e8', '#17171c', '#f0307c'], ['#f0307c', '#ffffff', '#17171c'], ['#17171c', '#ffffff', '#f0307c']], alt: [0, 2, 0, 1], gap: 2.6, mar: .8, frame: 'sticker', tone: 'flash', deco: 'star', like: 'gb', per: 5, cv: 'tapchi' },
  { id: 'hoangkim', name: 'Hoàng gia', note: 'Xanh rêu đậm, khung chỉ vàng, trang trọng', pair: 'hoatiet', bg: [['#16241f', '#ead9b0', '#c9a45c'], ['#f6f1e4', '#22332c', '#a5803a']], alt: [0, 1], gap: 1.8, mar: 1.2, frame: 'line', tone: '', deco: 'corner', like: 'f', per: 3, cv: 'khung' },
  { id: 'luoi', name: 'Lưới Bauhaus', note: 'Ô vuông thẳng hàng, màu mảng, nhiều ảnh vẫn gọn', pair: 'gon', bg: [['#f4f4f1', '#1b1b1b', '#2447c7'], ['#2447c7', '#ffffff', '#ffd23f'], ['#ffd23f', '#1b1b1b', '#2447c7']], alt: [0, 0, 1, 0, 0, 2], gap: .8, mar: .7, frame: '', tone: '', deco: 'dot', like: 'g', per: 6, cv: 'mang' },
  { id: 'trienlam', name: 'Phòng triển lãm', note: 'Khung đen, bo giấy trắng rộng, như tranh treo tường', pair: 'baotang', bg: [['#eceae5', '#2b2a28', '#7a746a'], ['#d9d6cf', '#2b2a28', '#6a645a']], alt: [0, 0, 1], gap: 3.4, mar: 1.2, frame: 'mat', tone: '', deco: '', like: 'wf', per: 2.8, cv: 'khung' },
  { id: 'soanh', name: 'Sổ ảnh góc dán', note: 'Giấy đen, ảnh gài bốn góc, chữ bút trắng như sổ thời xưa', pair: 'viettay', bg: [['#26231f', '#f3ebdc', '#d9c8a4'], ['#3a2f27', '#f3ebdc', '#d9c8a4']], alt: [0, 0, 1], gap: 3.4, mar: .9, frame: 'goc', tone: 'fade', deco: '', like: 'wg', per: 4, cv: 'khung' },
  { id: 'baocu', name: 'Nhật trình', note: 'Trang báo in xưa, kẻ dòng, ảnh ngả nâu', pair: 'baodam', bg: [['#efe7d6', '#221d17', '#7b2d1e']], alt: [0], gap: 1.4, mar: 1.25, frame: '', tone: 'sepia', deco: 'rules', like: 'fg', per: 4, cv: 'dai' },
  { id: 'temthu', name: 'Tem thư', note: 'Viền răng cưa con tem, dấu bưu điện ngày cưới', pair: 'butmuc', bg: [['#e9dfc9', '#26415c', '#b2432f'], ['#c9d7dc', '#26415c', '#b2432f']], alt: [0, 1], gap: 3.2, mar: .9, frame: 'stamp', tone: 'fade', deco: 'postmark', like: 'wg', per: 3.8, cv: 'khung' },
  { id: 'lam', name: 'Lam cyanotype', note: 'Tất cả ảnh phủ xanh lam như bản in phơi nắng', pair: 'butmuc', bg: [['#f5f7f8', '#123f66', '#3b78a8'], ['#123f66', '#eef5fa', '#a9cbe4']], alt: [0, 0, 1], gap: 1.6, mar: 1.1, frame: '', tone: 'cyan', deco: 'leaf', like: 'fw', per: 3.4, cv: 'nho' },
  { id: 'nobuoc', name: 'Nơ ruy băng', note: 'Hồng phấn, viền lượn sóng, nơ lụa nhỏ', pair: 'nobuoc', bg: [['#fbeaea', '#7c3f4a', '#d98a98'], ['#fffaf6', '#7c3f4a', '#d98a98'], ['#d98a98', '#fffaf6', '#fffaf6']], alt: [0, 1, 0, 1, 2], gap: 2.4, mar: 1.1, frame: 'scallop', tone: '', deco: 'bow', like: 'wf', per: 3, cv: 'oval' },
  { id: 'hoasen', name: 'Sen hồng', note: 'Sen nét mảnh trên nền lụa, hợp áo dài, lễ gia tiên', pair: 'sen', bg: [['#fbf1ec', '#6d2f3f', '#cf7f8c'], ['#e4ebdf', '#3d4f3b', '#cf7f8c']], alt: [0, 0, 1], gap: 1.8, mar: 1.15, frame: 'line', tone: '', deco: 'lotus', like: 'wf', per: 3, cv: 'oval' },
  { id: 'maygam', name: 'Gấm mây', note: 'Mây cuộn trên nền xanh ngọc và đỏ gấm, đậm chất cung đình', pair: 'dongduong', bg: [['#0f4a4c', '#f6e3b8', '#d8a94f'], ['#f7efdf', '#7a1a1f', '#c08a35'], ['#7a1a1f', '#f6e3b8', '#d8a94f']], alt: [0, 1, 2, 1], gap: 1.8, mar: 1.15, frame: 'line', tone: '', deco: 'cloud', like: 'f', per: 3.4, cv: 'tron' },
  { id: 'sonmai', name: 'Sơn mài', note: 'Đen bóng, đỏ son, lá vàng rắc nhẹ', pair: 'tranhai', bg: [['#15100e', '#f2dfb4', '#cf9f45'], ['#7d1b12', '#f7e4b9', '#e0b257']], alt: [0, 0, 1], gap: 1.4, mar: 1.1, frame: '', tone: '', deco: 'gold', like: 'bf', per: 3.2, cv: 'tran' },
  { id: 'demsao', name: 'Đêm sao', note: 'Xanh đêm, chòm sao vàng, hợp ảnh tiệc tối và ảnh đèn', pair: 'cothu', bg: [['#101b33', '#f0e6c9', '#d9bf7e'], ['#1b2a4a', '#f0e6c9', '#d9bf7e']], alt: [0, 1], gap: 1.6, mar: 1.15, frame: '', tone: '', deco: 'sky', like: 'wb', per: 3.2, cv: 'tron' },
  { id: 'diathan', name: 'Đĩa than thập niên 70', note: 'Sọc cam nâu bo cong, khung bo góc, màu ảnh ấm', pair: 'diathan', bg: [['#f6e7cb', '#5a2e1a', '#d5682a'], ['#5a2e1a', '#f6e7cb', '#e9a23b'], ['#d9e0c8', '#5a2e1a', '#d5682a']], alt: [0, 0, 1, 2], gap: 1.8, mar: 1, frame: 'round', tone: 'warm', deco: 'stripes', like: 'wg', per: 3.8, cv: 'mang' },
  { id: 'datnung', name: 'Đất nung Boho', note: 'Cát, gạch nung, mặt trời khắc nét và khung vòm', pair: 'fraunces', bg: [['#f0e2d3', '#5c3425', '#b9633f'], ['#b9633f', '#fbf0e4', '#fbf0e4'], ['#ddc6b0', '#5c3425', '#b9633f']], alt: [0, 0, 1, 2], gap: 1.8, mar: 1.1, frame: 'arch', tone: 'warm', deco: 'sun', like: 'wf', per: 3.2, cv: 'vom' },
  { id: 'terrazzo', name: 'Đá mài màu', note: 'Mảnh đá nhiều màu ở góc trang, vui mắt và trẻ', pair: 'bongbong', bg: [['#fbf8f3', '#2f3a3a', '#e07a5f'], ['#e4efe9', '#2f3a3a', '#e07a5f'], ['#fdeccf', '#2f3a3a', '#3d8b7d']], alt: [0, 1, 0, 2], gap: 1.4, mar: 1, frame: 'round', tone: '', deco: 'stones', like: 'gw', per: 4.4, cv: 'lech' },
  { id: 'chithan', name: 'Chì than', note: 'Xám khói, đen trắng dịu, chữ mảnh, rất tiết chế', pair: 'baotang', bg: [['#3a3a3b', '#f1f0ee', '#b5b2ad'], ['#f1f0ee', '#3a3a3b', '#85817b'], ['#c9c7c3', '#2c2c2d', '#5d5a56']], alt: [0, 1, 1, 2], gap: 1.2, mar: 1.25, frame: '', tone: 'bw', deco: '', like: 'wb', per: 3, cv: 'lech' },
  // Bộ hiện đại (chu: 1 = được dùng chữ trang trí khi tự dàn)
  { id: 'khoichu', name: 'Chữ khối', note: 'Tên to kín trang như áp phích, đỏ đen trắng dứt khoát', pair: 'khoi', bg: [['#f3f1ec', '#121110', '#e5391f'], ['#e5391f', '#fff6ec', '#121110'], ['#121110', '#f3f1ec', '#e5391f']], alt: [0, 0, 1, 0, 2], gap: 1, mar: .9, frame: '', tone: '', deco: '', like: 'kkb', per: 3.2, cv: 'khoi', chu: 1 },
  { id: 'bento', name: 'Bento', note: 'Ô bo góc xếp khít như hộp cơm, xen ô màu có chữ', pair: 'bento', bg: [['#f4f2ee', '#1c1b1a', '#ff8f6b'], ['#e8ecf6', '#1b2333', '#5b7cfa'], ['#1b1b1d', '#f4f2ee', '#ffd166']], alt: [0, 1, 0, 2], gap: 1.3, mar: .7, frame: 'round', tone: '', deco: '', like: 'kj', per: 4.4, cv: 'vien', chu: 1 },
  { id: 'nenmo', name: 'Nền mờ', note: 'Ảnh phóng mờ làm nền, ảnh rõ nổi lên trên như thẻ story', pair: 'sanh', bg: [['#2b2725', '#ffffff', '#f3ddb8']], alt: [0], gap: 1.6, mar: 1, frame: '', tone: '', deco: '', like: 'km', per: 2.8, cv: 'mo', chu: 1 },
  { id: 'cherry', name: 'Bơ và cherry', note: 'Vàng bơ, đỏ cherry, chữ cọ nghịch ngợm', pair: 'cherry', bg: [['#fbeeb9', '#7d1024', '#c2183a'], ['#fffaf0', '#7d1024', '#c2183a'], ['#7d1024', '#fbeeb9', '#f4a6b4']], alt: [0, 1, 0, 2], gap: 1.4, mar: 1, frame: '', tone: 'warm', deco: '', like: 'kw', per: 3.4, cv: 'lap', chu: 1 },
  { id: 'matcha', name: 'Matcha và hồng', note: 'Khung viên thuốc, xanh matcha pha hồng phấn', pair: 'matcha', bg: [['#dfe6c8', '#2f4a26', '#e2849b'], ['#fbf8ee', '#2f4a26', '#e2849b'], ['#5d7a45', '#fbf8ee', '#f6c6d0']], alt: [0, 1, 1, 2], gap: 1.6, mar: 1, frame: 'round', tone: '', deco: '', like: 'kv', per: 3.6, cv: 'vien', chu: 1 },
  { id: 'cobalt', name: 'Xanh cobalt', note: 'Một màu xanh, chữ không chân, chữ đổi màu khi đè lên ảnh', pair: 'cobalt', bg: [['#f5f5f2', '#1238d6', '#1238d6'], ['#1238d6', '#f5f5f2', '#c8f04a']], alt: [0, 0, 1], gap: 1, mar: 1.1, frame: '', tone: '', deco: 'folio', like: 'kw', per: 3, cv: 'nguoc', chu: 1 },
  { id: 'poster', name: 'Áp phích phim', note: 'Mỗi trang như một tấm poster, có dòng credit cuối trang', pair: 'poster', bg: [['#0d0d0f', '#f2ede4', '#e0483a'], ['#e9e2d3', '#17130f', '#b3301f']], alt: [0, 0, 1], gap: 1, mar: 1, frame: '', tone: 'cine', deco: '', like: 'kbp', per: 3, cv: 'poster', chu: 1 },
  { id: 'gothic', name: 'Gothic lãng mạn', note: 'Chữ gothic, đỏ rượu và ngà, hợp ảnh studio tối', pair: 'gothic', bg: [['#f2efe9', '#191614', '#7c1f2b'], ['#191614', '#f2efe9', '#c9a6a0'], ['#7c1f2b', '#f6ece4', '#f0cfc4']], alt: [0, 1, 0, 2], gap: 1.2, mar: 1.15, frame: '', tone: '', deco: '', like: 'kw', per: 3, cv: 'lech', chu: 1 },
  { id: 'dump', name: 'Photo dump', note: 'Ảnh đè lên nhau ngẫu hứng, chữ sticker, màu neon', pair: 'dump', bg: [['#ffffff', '#141414', '#ff4d8d'], ['#d9f26b', '#141414', '#2f5bff'], ['#cfe3ff', '#141414', '#2f5bff']], alt: [0, 1, 0, 2], gap: 1.4, mar: .8, frame: '', tone: '', deco: '', like: 'kd', per: 4.8, cv: 'lap', chu: 1 },
  { id: 'netco', name: 'Nét cọ', note: 'Giấy ngà, chữ cọ mực thật to, ảnh thở nhẹ', pair: 'netco', bg: [['#f7f3ec', '#2b2825', '#9b5c43'], ['#e4ded1', '#2b2825', '#9b5c43'], ['#2b2825', '#f7f3ec', '#d9a688']], alt: [0, 1, 0, 2], gap: 1.4, mar: 1.25, frame: '', tone: '', deco: '', like: 'kw', per: 2.8, cv: 'nho', chu: 1 }
];
// Nhóm để lọc nhanh trong danh sách mẫu
const GROUPS = { 'Bắt trend': 'khoichu bento nenmo cherry matcha cobalt poster gothic dump netco', 'Phóng sự cưới': 'psmau psflash pstapsan phongsu phim', 'Hiện đại': 'tapchi lang phongsu luoi seoul flash trienlam terrazzo chithan lam nobuoc', 'Hoài cổ': 'phim dantay polaroid dienanh soanh baocu temthu diathan lam dongduong', 'Á Đông': 'songhy dongduong hoasen maygam sonmai', 'Thiên nhiên': 'vuonxanh nangbien datnung hoasen lam', 'Sang trọng': 'hoangkim sonmai demsao thanhduong tapchi maygam chithan' };

// ---- Bố cục ----
// Mỗi trang là lưới 12 x 12. Mốc 0 và 12 chạm mép giấy (ảnh tràn lề), 1 và 11 là lề trang.
// Ô ảnh: [x, y, rộng, cao, cờ]. Cờ: o = ảnh nhỏ đè lên ảnh lớn; b/t/f = phủ tối dưới/trên/cả ảnh để đọc chữ.
// Chữ: [vai trò, x, y, rộng, cỡ, canh, cờ]. Cờ: m = canh giữa theo y; v = chữ trắng trên ảnh
const T3 = 10 / 3;
const grid = (x, y, w, h, c, r) => Array.from({ length: c * r }, (_, i) => [x + (i % c) * w / c, y + (i / c | 0) * h / r, w / c, h / r]);
const PAGES = {
  // nhãn: b tràn lề, f khung lề, w nhiều khoảng trắng, g lưới
  'chu-ten': { tag: 'tw', s: [], t: [['names2', 1, 5.4, 10, 13, 'c', 'm'], ['date', 1, 9.6, 10, 2.6, 'c']] },
  'chu-cau': { tag: 'tw', s: [], t: [['quote', 1.5, 6, 9, 5, 'c', 'm']] },
  'chu-ngay': { tag: 'tw', s: [], t: [['datebig', 1, 1, 10, 25, 'l'], ['small', 1, 10.3, 10, 2.4, 'l']] },
  'chu-lech': { tag: 'tw', s: [], t: [['quote', 1.5, 7.2, 8, 5.4, 'l'], ['small', 1.5, 1.4, 8, 2.2, 'l']] },
  'chu-tat': { tag: 'tw', s: [], t: [['init', 1, 5.2, 10, 30, 'c', 'm'], ['small', 1, 9.8, 10, 2.4, 'c']] },
  'tran': { tag: 'b', s: [[0, 0, 12, 12]] },
  'khung': { tag: 'f', s: [[1, 1, 10, 10]] },
  'vuong': { tag: 'w', s: [[2.6, 2.6, 6.8, 6.8]] },
  'cao': { tag: 'w', s: [[3.1, 1, 5.8, 10]] },
  'ngang': { tag: 'w', s: [[1, 3.1, 10, 5.8]] },
  'ngang-cau': { tag: 'w', s: [[1, 1, 10, 6.4]], t: [['quote', 1, 8.2, 9, 4, 'l']] },
  'tren-tran': { tag: 'bw', s: [[0, 0, 12, 7.6]], t: [['quote', 1, 8.8, 10, 4, 'c']] },
  'cot-doc': { tag: 'bw', s: [[0, 0, 7, 12]], t: [['quote', 7.6, 8, 3.6, 3, 'l']] },
  'hai-hang': { tag: 'f', s: grid(1, 1, 10, 10, 1, 2) },
  'hai-cot': { tag: 'f', s: grid(1, 1, 10, 10, 2, 1) },
  'hai-hang-tran': { tag: 'b', s: grid(0, 0, 12, 12, 1, 2) },
  'hai-cot-tran': { tag: 'b', s: grid(0, 0, 12, 12, 2, 1) },
  'hai-so-le': { tag: 'w', s: [[1, 1, 5.6, 6.6], [6.6, 4.4, 4.4, 6.6]] },
  'hai-lon-nho': { tag: 'w', s: [[1, 1, 10, 6.2], [1, 7.2, 4.6, 3.8]], t: [['quote', 6.2, 7.8, 4.8, 3, 'l']] },
  'hai-cot-cao-thap': { tag: 'w', s: [[1, 1, 5, 7.4], [6, 3.6, 5, 7.4]] },
  'ba-1-2': { tag: 'f', s: [[1, 1, 10, 6], [1, 7, 5, 4], [6, 7, 5, 4]] },
  'ba-2-1': { tag: 'f', s: [[1, 1, 5, 4], [6, 1, 5, 4], [1, 5, 10, 6]] },
  'ba-cot-trai': { tag: 'f', s: [[1, 1, 5, 10], [6, 1, 5, 5], [6, 6, 5, 5]] },
  'ba-cot-phai': { tag: 'f', s: [[1, 1, 5, 5], [1, 6, 5, 5], [6, 1, 5, 10]] },
  'ba-hang': { tag: 'g', s: grid(1, 1, 10, 10, 1, 3) },
  'ba-cot': { tag: 'g', s: grid(1, 1, 10, 10, 3, 1) },
  'ba-tran': { tag: 'b', s: [[0, 0, 12, 7], [0, 7, 6, 5], [6, 7, 6, 5]] },
  'bon-o': { tag: 'g', s: grid(1, 1, 10, 10, 2, 2) },
  'bon-tran': { tag: 'bg', s: grid(0, 0, 12, 12, 2, 2) },
  'bon-1-3': { tag: 'f', s: [[1, 1, 10, 6.6], ...grid(1, 7.6, 10, 3.4, 3, 1)] },
  'bon-3-1': { tag: 'f', s: [...grid(1, 1, 10, 3.4, 3, 1), [1, 4.4, 10, 6.6]] },
  'bon-cot': { tag: 'f', s: [[1, 1, 6.4, 10], ...grid(7.4, 1, 3.6, 10, 1, 3)] },
  'bon-xoay': { tag: 'g', s: [[1, 1, 6, 4.2], [7, 1, 4, 5.8], [1, 5.2, 4, 5.8], [5, 6.8, 6, 4.2]] },
  'nam-2-3': { tag: 'g', s: [...grid(1, 1, 10, 5.6, 2, 1), ...grid(1, 6.6, 10, 4.4, 3, 1)] },
  'nam-lon': { tag: 'g', s: [[1, 1, 2 * T3, 2 * T3], [1 + 2 * T3, 1, T3, T3], [1 + 2 * T3, 1 + T3, T3, T3], [1, 1 + 2 * T3, 5, T3], [6, 1 + 2 * T3, 5, T3]] },
  'sau-3x2': { tag: 'g', s: grid(1, 1, 10, 10, 3, 2) },
  'sau-2x3': { tag: 'g', s: grid(1, 1, 10, 10, 2, 3) },
  'sau-lon': { tag: 'g', s: [[1, 1, 2 * T3, 2 * T3], [1 + 2 * T3, 1, T3, T3], [1 + 2 * T3, 1 + T3, T3, T3], ...grid(1, 1 + 2 * T3, 10, T3, 3, 1)] },
  'chin-o': { tag: 'g', s: grid(1, 1, 10, 10, 3, 3) },
  'chu-lich': { tag: 'tw', s: [], t: [['lich', 2, 2.2, 8, 3.4, 'c'], ['names', 1, 9.6, 10, 6, 'c']] },
  'chu-thu': { tag: 'tw', s: [], t: [['names2', 1.5, 1.4, 9, 9, 'l'], ['quote', 1.5, 6.6, 9, 4, 'l'], ['small', 1.5, 10.2, 9, 2.4, 'l']] },
  'tron': { tag: 'w', s: [[1.8, 1.8, 8.4, 8.4, 'c']] },
  'oval': { tag: 'w', s: [[2.9, 1.4, 6.2, 9.2, 'e']] },
  'dai-mong': { tag: 'w', s: [[1, 4, 10, 4]] },
  'cot-giua': { tag: 'bw', s: [[3.6, 0, 4.8, 12]] },
  'nua-duoi': { tag: 'bw', s: [[0, 4.6, 12, 7.4]], t: [['quote', 1, 1.7, 10, 4, 'c']] },
  'cot-ngoai': { tag: 'bw', s: [[5, 0, 7, 12]], t: [['quote', .8, 1.6, 3.6, 3, 'l']] },
  'hai-tron': { tag: 'w', s: [[1, 1, 5.6, 5.6, 'c'], [5.4, 5.4, 5.6, 5.6, 'c']] },
  'hai-chong': { tag: 'w', s: [[1, 1, 7.4, 7.4], [5.8, 5.6, 5.2, 5.4, 'o']] },
  'hai-dai': { tag: 'w', s: [[1, 2, 10, 4], [1, 6, 10, 4]] },
  'hai-mong-day': { tag: 'f', s: [[1, 1, 3.6, 10], [4.6, 1, 6.4, 10]] },
  'tran-long': { tag: 'b', s: [[0, 0, 12, 12], [6.4, 7, 4.6, 4, 'o']] },
  'ba-bac-thang': { tag: 'w', s: [[1, 1, T3, 7], [1 + T3, 2.5, T3, 7], [1 + 2 * T3, 4, T3, 7]] },
  'ba-chong': { tag: 'w', s: [[1, 1, 10, 7], [1.8, 6.4, 4, 4.4, 'o'], [6.2, 6.4, 4, 4.4, 'o']] },
  'ba-hang-lech': { tag: 'f', s: [[1, 1, 6.6, 10], [7.6, 1, 3.4, 5], [7.6, 6, 3.4, 5]] },
  'ba-tran-doc': { tag: 'b', s: [[0, 0, 7, 12], [7, 0, 5, 6], [7, 6, 5, 6]] },
  'bon-doc': { tag: 'g', s: grid(1, 2, 10, 8, 4, 1) },
  'bon-ngang': { tag: 'g', s: grid(1, 1, 10, 10, 1, 4) },
  'nam-1-4': { tag: 'g', s: [[1, 1, 10, 5.6], ...grid(1, 6.6, 10, 4.4, 4, 1)] },
  'nam-tran': { tag: 'bg', s: [[0, 0, 12, 6], ...grid(0, 6, 12, 6, 4, 1)] },
  'bay-1-6': { tag: 'g', s: [[1, 1, 10, 4], ...grid(1, 5, 10, 6, 3, 2)] },
  'tam-o': { tag: 'g', s: grid(1, 1, 10, 10, 4, 2) },
  'muoi-hai-o': { tag: 'g', s: grid(1, 1, 10, 10, 3, 4) },
  // Trang hiện đại (nhãn k). Cờ ô ảnh: u = viên thuốc, a = vòm, r = bo góc lớn. Chữ ty-* có thêm số cuối là chiều cao
  'k-khoi': { tag: 'tk', s: [], t: [['ty-khoi', 1, 1, 10, 0, 'c', '', 10]] },
  'k-net': { tag: 'tk', s: [], t: [['ty-net', 1, 1, 10, 0, 'c', '', 10]] },
  'k-lap': { tag: 'tk', s: [], t: [['ty-lap', 1, 1, 10, 0, 'c', '', 10]] },
  'k-mix': { tag: 'tk', s: [], t: [['ty-mix', 1.4, 3, 9.2, 0, 'l', '', 6]] },
  'k-tron': { tag: 'tk', s: [], t: [['ty-tron', 2, 2, 8, 0, 'c', '', 8]] },
  'k-dn': { tag: 'tk', s: [], t: [['ty-dn', 1.4, 3.4, 9, 0, 'l', '', 6.4]] },
  'k-so': { tag: 'tk', s: [], t: [['ty-so', 1.2, 2, 9.6, 0, 'l', '', 8]] },
  'k-chat': { tag: 'tk', s: [], t: [['ty-chat', 1.4, 2.6, 9.2, 0, 'l', '', 6.8]] },
  'k-hoadon': { tag: 'tk', s: [], t: [['ty-hoadon', 2.6, 1, 6.8, 0, 'c', '', 10]] },
  'k-nhac': { tag: 'tk', s: [[2.6, 1.2, 6.8, 5.6, 'r']], t: [['ty-nhac', 2.6, 7.2, 6.8, 0, 'c', '', 3.8]] },
  'k-ve': { tag: 'tk', s: [[1, 1, 10, 6.4]], t: [['ty-ve', 1, 7.8, 10, 0, 'c', '', 3.2]] },
  'k-doc': { tag: 'tkb', s: [[2.6, 0, 9.4, 12]], t: [['ty-doc', .7, 1, 1.3, 0, 'c', '', 10]] },
  'k-vien': { tag: 'kv', s: [[3, 1, 6, 10, 'u']] },
  'k-vien-doi': { tag: 'kv', s: [[1, 1, 5, 8.4, 'u'], [6, 2.6, 5, 8.4, 'u']] },
  'k-vom-doi': { tag: 'kv', s: [[1, 2.6, 5, 8.4, 'a'], [6, 1, 5, 8.4, 'a']] },
  'k-bento-3': { tag: 'kj', s: [[1, 1, 10, 5.8, 'r'], [1, 6.8, 6, 4.2, 'r'], [7, 6.8, 4, 4.2, 'r']] },
  'k-bento-4': { tag: 'kj', s: [[1, 1, 4, 6.4, 'r'], [5, 1, 6, 4, 'r'], [5, 5, 6, 6, 'r'], [1, 7.4, 4, 3.6, 'r']] },
  'k-bento-chu': { tag: 'tkj', s: [[1, 1, 6, 6, 'r'], [7, 1, 4, 10, 'r']], t: [['ty-o', 1.2, 7.2, 5.6, 0, 'l', '', 3.8]] },
  'k-dump-3': { tag: 'kd', s: [[1, 1, 7.6, 7], [5, 5.6, 6, 5.4, 'o'], [1.4, 7.2, 3.6, 3.6, 'o']] }
};
const SPREADS = {
  'toan-canh': { tag: 'bp', s: [[0, 0, 24, 12]] },
  'toan-canh-chu': { tag: 'bpt', s: [[0, 0, 24, 12, 'b']], t: [['quote', 13, 8.4, 10, 5, 'c', 'v']] },
  'khung-rong': { tag: 'pf', s: [[1, 1, 22, 10]] },
  'dai-ngang': { tag: 'p', s: [[0, 2.2, 24, 7.6]], t: [['small', 1, 10.6, 10, 2, 'l']] },
  'hai-phan-ba': { tag: 'bw', s: [[0, 0, 16, 12]], t: [['quote', 17, 8, 6, 4, 'l']] },
  'lon-kem-nho': { tag: 'bw', s: [[0, 0, 16, 12], [17.4, 3, 5.2, 6]] },
  'anh-long': { tag: 'bp', s: [[0, 0, 24, 12], [17.6, 6.2, 5, 4.8, 'o']] },
  'ba-canh': { tag: 'b', s: grid(0, 0, 24, 12, 3, 1) },
  'lon-2-ben': { tag: 'b', s: [[0, 0, 16, 12], [16, 0, 8, 6], [16, 6, 8, 6]] },
  'ba-dai': { tag: 'p', s: grid(0, 0, 24, 12, 1, 3) },
  'dai-tren-2': { tag: 'bp', s: [[0, 0, 24, 7], [0, 7, 12, 5], [12, 7, 12, 5]] },
  'ba-thoang': { tag: 'w', s: [[2, 2, 6, 8], [14, 1, 9, 5.6], [17.4, 7.2, 4.2, 3.8]], t: [['small', 13.4, 10.2, 3.6, 2, 'l']] },
  'long-3': { tag: 'bp', s: [[0, 0, 24, 12], [13.2, 8, 3.1, 3, 'o'], [16.5, 8, 3.1, 3, 'o'], [19.8, 8, 3.1, 3, 'o']] },
  'lon-3-ben': { tag: 'bg', s: [[0, 0, 16, 12], ...grid(16, 0, 8, 12, 1, 3)] },
  'dai-tren-3': { tag: 'bp', s: [[0, 0, 24, 7], ...grid(0, 7, 24, 5, 3, 1)] },
  'bon-thoang': { tag: 'w', s: [[1, 1, 5.6, 7], [7, 5, 4, 6], [13, 0, 11, 7.4], [18, 8.2, 5, 2.8]], t: [['quote', 13.2, 8.6, 4.4, 2.8, 'l']] },
  'dai-tren-4': { tag: 'bp', s: [[0, 0, 24, 7], ...grid(0, 7, 24, 5, 4, 1)] },
  'dai-giua': { tag: 'pg', s: [...grid(0, 0, 24, 3, 6, 1), [0, 3, 24, 6], ...grid(0, 9, 24, 3, 6, 1)] },
  'sau-canh': { tag: 'bg', s: grid(0, 0, 24, 12, 3, 2) },
  'tam-canh': { tag: 'bg', s: grid(0, 0, 24, 12, 4, 2) },
  'chin-canh': { tag: 'bg', s: grid(0, 0, 24, 12, 3, 3) },
  'muoi-lam': { tag: 'bg', s: grid(0, 0, 24, 12, 5, 3) },
  'hai-dai-ngang': { tag: 'p', s: [[0, 0, 24, 6], [0, 6, 24, 6]] },
  'vien-3': { tag: 'f', s: [[1, 1, 14.6, 10], [16.2, 1, 6.8, 5], [16.2, 6, 6.8, 5]] },
  'long-hai-goc': { tag: 'bp', s: [[0, 0, 24, 12], [1.6, 6.6, 4.8, 4.4, 'o'], [17.6, 6.6, 4.8, 4.4, 'o']] },
  'dai-duoi-3': { tag: 'bp', s: [...grid(0, 0, 24, 5, 3, 1), [0, 5, 24, 7]] },
  'bac-thang-4': { tag: 'w', s: [[1, 1, 5.2, 5.6], [6.3, 5.4, 5.2, 5.6], [13, 1, 5.2, 5.6], [17.8, 5.4, 5.2, 5.6]] },
  'nam-canh': { tag: 'b', s: [[0, 0, 9.6, 12], ...grid(9.6, 0, 14.4, 12, 2, 2)] },
  'nam-dai': { tag: 'p', s: grid(0, 1.6, 24, 8.8, 5, 1) },
  'nam-long': { tag: 'bp', s: [[0, 0, 24, 12], ...grid(1.6, 8, 20.8, 3, 4, 1).map(q => [q[0] + .3, q[1], q[2] - .6, q[3], 'o'])] },
  'bay-canh': { tag: 'bg', s: [[0, 0, 12, 8], ...grid(12, 0, 12, 4, 2, 1), [12, 4, 12, 8], ...grid(0, 8, 12, 4, 3, 1)] },
  'tam-dai': { tag: 'p', s: grid(0, 2.5, 24, 7, 8, 1) },
  'muoi-canh': { tag: 'bg', s: grid(0, 0, 24, 12, 5, 2) },
  'muoi-hai-canh': { tag: 'bg', s: grid(0, 0, 24, 12, 6, 2) },
  'muoi-tam': { tag: 'bg', s: grid(0, 0, 24, 12, 6, 3) },
  'hai-muoi': { tag: 'bg', s: grid(0, 0, 24, 12, 5, 4) },
  // Phóng sự cưới (nhãn n): một ảnh dẫn chuyện, chuỗi khoảnh khắc liên tiếp, khoảng trống có chủ ý
  'ps-mot-lech': { tag: 'nw', s: [[13.6, 1, 9.4, 7]], t: [['quote', 13.6, 8.8, 8, 3.2, 'l']] },
  'ps-doi-thoai': { tag: 'nw', s: [[0, 0, 13.6, 12], [16.6, 3.8, 6.4, 4.6]] },
  'ps-hai-nhip': { tag: 'nw', s: [[1, 1, 9.2, 10], [14.2, 5.2, 8.8, 5.8]], t: [['small', 14.2, 1.2, 8, 2, 'l']] },
  'ps-dan-chuyen': { tag: 'nw', s: [[0, 0, 15, 12], [16.2, 1, 6.8, 4.9], [16.2, 6.1, 4.2, 4.9]] },
  'ps-chuoi-3': { tag: 'nw', s: grid(1, 3, 22, 6, 3, 1), t: [['small', 1, 10, 10, 2, 'l']] },
  'ps-xa-gan': { tag: 'nb', s: [[0, 0, 24, 8], [1, 8.4, 5.4, 3], [17.6, 8.4, 5.4, 3]], t: [['quote', 7.4, 8.8, 9.2, 3, 'c']] },
  'ps-chuoi-4': { tag: 'nw', s: grid(1, 3.4, 22, 5.2, 4, 1) },
  'ps-dan-3-cot': { tag: 'nb', s: [[0, 0, 14.4, 12], ...grid(15.4, 1, 3.8, 10, 1, 3)] },
  'ps-truoc-sau': { tag: 'n', s: [[1, 1, 7, 10], [8, 1, 3, 5], [13, 1, 10, 6.8], [18.6, 8, 4.4, 3]], t: [['small', 13, 8.6, 5, 2, 'l']] },
  'ps-lon-chuoi-4': { tag: 'nb', s: [[0, 0, 24, 8.2], ...grid(1, 8.4, 22, 2.8, 4, 1)] },
  'ps-nhip-5': { tag: 'n', s: [[1, 1, 8.4, 6.4], [1, 7.4, 4.2, 3.6], [5.2, 7.4, 4.2, 3.6], [13, 1, 5, 10], [18, 3.4, 5, 5.2]] },
  'ps-lon-chuoi-5': { tag: 'n', s: [[1, 1, 13.4, 10], ...grid(14.8, 1, 8.2, 6.6, 2, 2), [14.8, 7.6, 8.2, 3.4]] },
  'ps-chuoi-6': { tag: 'n', s: [...grid(1, 1.6, 22, 4.4, 3, 1), ...grid(1, 6, 22, 4.4, 3, 1)] },
  'ps-don-dap-7': { tag: 'nb', s: [[0, 0, 12, 12], ...grid(12.6, 1, 10.4, 10, 2, 3)] },
  'ps-tam-xuc': { tag: 'n', s: [[1, 1, 11, 6.8], ...grid(12.4, 1, 10.6, 6.8, 2, 2), ...grid(1, 8, 22, 3, 3, 1)] },
  'ps-phim-tiep-xuc': { tag: 'ng', s: grid(1, 1, 22, 10, 6, 2) },
  // Hiện đại, bắt trend (nhãn k; j = bento, m = nền mờ, d = photo dump, v = viên thuốc và vòm)
  'kx-ten-tren-anh': { tag: 'ktb', s: [[0, 0, 24, 12, 'f']], t: [['ty-khoi', 2, 6.6, 20, 0, 'c', 'v', 4.6]] },
  'kx-nguoc': { tag: 'ktw', s: [[13.4, 0, 8.6, 12]], t: [['ty-khoi', 1, 3.4, 22, 0, 'c', 'x', 5.2]] },
  'kx-nguoc-ngang': { tag: 'ktw', s: [[3, 2.6, 18, 6.8]], t: [['ty-khoi', 1, 1, 22, 0, 'c', 'x', 10]] },
  'kx-lap': { tag: 'ktw', s: [[13.4, 1, 9.6, 10]], t: [['ty-lap', 1, 1, 10.4, 0, 'c', '', 10]] },
  'kx-poster': { tag: 'ktb', s: [[0, 0, 24, 12, 'b']], t: [['ty-khoi', 5, 5.6, 14, 0, 'c', 'v', 3.4], ['ty-credit', 4, 9.4, 16, 0, 'c', 'v', 1.8]] },
  'kx-poster-doi': { tag: 'ktw', s: [[0, 0, 12, 12]], t: [['ty-net', 13.4, 1.4, 9.2, 0, 'c', '', 6.4], ['ty-credit', 13.4, 8.6, 9.2, 0, 'c', '', 2.2]] },
  'kx-mix': { tag: 'ktb', s: [[0, 0, 14.4, 12]], t: [['ty-mix', 15.4, 3.4, 7.4, 0, 'l', '', 5]] },
  'kx-tron': { tag: 'ktw', s: [[1, 1, 13, 10], [16.4, 1, 6.6, 5.2]], t: [['ty-tron', 17, 6.7, 5.4, 0, 'c', '', 4.3]] },
  'kx-ve': { tag: 'ktb', s: [[0, 0, 24, 7.6]], t: [['ty-ve', 2.4, 8.1, 19.2, 0, 'c', '', 3.3]] },
  'kx-so': { tag: 'ktw', s: [[12, 0, 12, 7.4], [12, 7.4, 6, 4.6], [18, 7.4, 6, 4.6]], t: [['ty-so', 1.4, 2, 9.4, 0, 'l', '', 8]] },
  'kx-bang': { tag: 'ktb', s: [[0, 0, 12, 12], [12, 0, 12, 12]], t: [['ty-bang', 0, 9, 24, 0, 'c', '', 1.6]] },
  'kx-bang-4': { tag: 'ktb', s: [[0, 0, 7, 12], [7, 0, 5, 12], [12, 0, 5, 12], [17, 0, 7, 12]], t: [['ty-bang', 0, 9.4, 24, 0, 'c', '', 1.4]] },
  'kx-dn': { tag: 'ktw', s: [[1, 1, 10, 10], [14, 6.8, 8.6, 4.2]], t: [['ty-dn', 14, 1.4, 8.6, 0, 'l', '', 4.8]] },
  'kx-chat': { tag: 'ktw', s: [[0, 0, 12, 12], [19, 7.6, 4, 3.4, 'r']], t: [['ty-chat', 13.6, 1.4, 9.2, 0, 'l', '', 5.6]] },
  'kx-hoadon': { tag: 'ktw', s: [[1, 1, 6.6, 10], [7.6, 1, 3.4, 5], [7.6, 6, 3.4, 5]], t: [['ty-hoadon', 14.4, .9, 7.2, 0, 'c', '', 10.2]] },
  'kx-tim-4': { tag: 'ktj', s: [[1, 4, 6, 7, 'r'], [7, 4, 4, 7, 'r'], [13, 4, 4, 7, 'r'], [17, 4, 6, 7, 'r']], t: [['ty-tim', 4, 1, 16, 0, 'c', '', 2.5]] },
  'kx-tim-6': { tag: 'ktj', s: [[1, 4, 5, 4.2, 'r'], [1, 8.2, 5, 2.8, 'r'], [6, 4, 5, 7, 'r'], [13, 4, 5, 7, 'r'], [18, 4, 5, 2.8, 'r'], [18, 6.8, 5, 4.2, 'r']], t: [['ty-tim', 4, 1, 16, 0, 'c', '', 2.5]] },
  'kx-nhac': { tag: 'ktb', s: [[2.6, 1.2, 6.8, 5.6, 'r'], [12, 0, 12, 12]], t: [['ty-nhac', 2.6, 7.2, 6.8, 0, 'c', '', 3.8]] },
  'kx-mo-1': { tag: 'ktm', mo: 1, s: [[14.2, 1.2, 7.6, 9.6, 'r']], t: [['ty-mix', 1.6, 3.4, 8.8, 0, 'l', 'v', 5.2]] },
  'kx-mo-2': { tag: 'km', mo: 1, s: [[2.6, 1.2, 6.8, 9.6, 'r'], [14.6, 1.2, 6.8, 9.6, 'r']] },
  'kx-mo-3': { tag: 'km', mo: 1, s: [[1.2, 2, 4.8, 8, 'r'], [6.4, 1, 4.8, 8, 'r'], [13, 2, 10, 7, 'r']] },
  'kx-mo-4': { tag: 'km', mo: 1, s: [[1, 2.4, 5, 7.2, 'r'], [6, 2.4, 5, 7.2, 'r'], [13, 2.4, 5, 7.2, 'r'], [18, 2.4, 5, 7.2, 'r']] },
  'kx-mo-5': { tag: 'ktm', mo: 1, s: [[1, 1, 10, 6.8, 'r'], [1, 7.8, 5, 3.2, 'r'], [6, 7.8, 5, 3.2, 'r'], [13, 1, 5, 6, 'r'], [18, 1, 5, 6, 'r']], t: [['ty-khoi', 13.4, 7.7, 9.2, 0, 'c', 'v', 3]] },
  'kx-vien-3': { tag: 'ktv', s: [[1, 1, 4.8, 10, 'u'], [6, 1, 4.8, 10, 'u'], [18.2, 1, 4.8, 10, 'u']], t: [['ty-mix', 12.6, 3.8, 5.2, 0, 'l', '', 4.4]] },
  'kx-vien-4': { tag: 'kv', s: [[1, 1, 5, 8.6, 'u'], [6, 2.4, 5, 8.6, 'u'], [13, 1, 5, 8.6, 'u'], [18, 2.4, 5, 8.6, 'u']] },
  'kx-vom-5': { tag: 'kv', s: [[1, 3, T3, 8, 'a'], [1 + T3, 1, T3, 10, 'a'], [1 + 2 * T3, 3, T3, 8, 'a'], [13, 1, 5, 10, 'a'], [18, 3, 5, 8, 'a']] },
  'kx-bento-4': { tag: 'ktj', s: [[1, 1, 10, 6.6, 'r'], [1, 7.6, 5, 3.4, 'r'], [13, 1, 5.4, 10, 'r'], [18.4, 1, 4.6, 5.4, 'r']], t: [['ty-o', 6.2, 7.8, 4.7, 0, 'l', '', 3.1], ['ty-tron', 18.7, 6.7, 4.2, 0, 'c', '', 4.1]] },
  'kx-bento-5': { tag: 'ktj', s: [[1, 1, 4.4, 10, 'r'], [5.4, 1, 5.6, 5, 'r'], [13, 1, 6, 6.4, 'r'], [13, 7.4, 6, 3.6, 'r'], [19, 1, 4, 10, 'r']], t: [['ty-o', 5.6, 6.2, 5.3, 0, 'l', '', 4.7]] },
  'kx-bento-6': { tag: 'kj', s: [[1, 1, 6, 4.6, 'r'], [7, 1, 4, 4.6, 'r'], [1, 5.6, 10, 5.4, 'r'], [13, 1, 4, 10, 'r'], [17, 1, 6, 5.4, 'r'], [17, 6.4, 6, 4.6, 'r']] },
  'kx-bento-7': { tag: 'ktj', s: [[1, 1, 5, 6, 'r'], [6, 1, 5, 3.4, 'r'], [6, 4.4, 5, 6.6, 'r'], [1, 7, 5, 4, 'r'], [13, 1, 10, 5.4, 'r'], [13, 6.4, 3.4, 4.6, 'r'], [16.4, 6.4, 3.2, 4.6, 'r']], t: [['ty-o', 19.8, 6.6, 3.1, 0, 'l', '', 4.3]] },
  'kx-dan-phong': { tag: 'kbp', s: [[0, 0, 2.6, 12], [2.6, 0, 2.6, 12], [5.2, 0, 13.6, 12], [18.8, 0, 2.6, 12], [21.4, 0, 2.6, 12]] },
  'kx-goc-4': { tag: 'ktw', s: [[1, 1, 4.4, 4], [18.6, 1, 4.4, 4], [1, 7, 4.4, 4], [18.6, 7, 4.4, 4]], t: [['ty-khoi', 6.4, 2.4, 11.2, 0, 'c', '', 7.2]] },
  'kx-dai-hat': { tag: 'ktw', s: grid(1, 4.6, 22, 3, 5, 1), t: [['ty-khoi', 1, 1, 22, 0, 'l', '', 3.1], ['small', 1, 8.4, 10, 2, 'l']] },
  'kx-lap-sau': { tag: 'ktw', s: [[13.6, 2.2, 6.4, 7.6]], t: [['ty-lap', 1, 1, 22, 0, 'c', 'd', 10]] },
  'kx-lap-sau-3': { tag: 'ktw', s: [[1.6, 3, 4.6, 6], [7, 3, 4.6, 6], [15, 2, 6, 8]], t: [['ty-lap', 1, 1, 22, 0, 'c', 'd', 10]] },
  'kx-dump-4': { tag: 'kd', s: [[1, 1, 9.4, 8], [6.4, 5.4, 5.4, 5.8, 'o'], [13, 1, 7, 6.4, 'o'], [16.2, 5.6, 6.8, 5.4, 'o']] },
  'kx-dump-5': { tag: 'ktd', s: [[0, 0, 12, 12], [8.6, 1, 5.6, 4.6, 'o'], [15, 2, 6.6, 5.6, 'o'], [12.8, 6.6, 4.6, 4.6, 'o'], [18.2, 6.4, 4.6, 4.8, 'o']], t: [['ty-tron', 20, .5, 3.7, 0, 'c', '', 3.2]] },
  'kx-dump-7': { tag: 'kd', s: [[1, 1, 6.6, 6], [6.6, 2, 5, 5.4, 'o'], [2, 6.2, 5.2, 4.8, 'o'], [6.8, 6.8, 4.6, 4.2, 'o'], [13, 1, 5.8, 5, 'o'], [17.6, 2.4, 5.4, 5.6, 'o'], [13.8, 5.6, 5, 5.4, 'o']] },
  'kx-dump-9': { tag: 'kd', s: [[0, 0, 24, 12], ...[[1.4, 1, 4.4, 4.6], [5.4, 2.4, 4.6, 3.8], [1.8, 5.8, 4.6, 4.8], [6.2, 6.6, 4.6, 4.2], [13.4, 1.2, 4.6, 4.2], [17.8, 1.8, 4.8, 4.8], [13.8, 5.8, 4.4, 5], [18, 6.8, 4.6, 4]].map(q => [...q, 'o'])] }
};
const COVERS = {
  'khoi': { name: 'Tên kín bìa', s: [[12, 0, 12, 12, 'b']], t: [['ty-khoi', 13, 7.3, 10, 0, 'c', 'v', 3.3], ['date', 13, 10.8, 10, 2.4, 'c', 'v']] },
  'nguoc': { name: 'Chữ đổi màu trên ảnh', s: [[14.6, 1, 6.8, 10]], t: [['ty-khoi', 12.6, 3.6, 10.8, 0, 'c', 'x', 4.4], ['date', 18.4, 11.05, 5, 2, 'r']] },
  'vien': { name: 'Khung viên thuốc', s: [[15.2, 1, 5.6, 7.4, 'u']], t: [['names', 13, 8.9, 10, 7.4, 'c'], ['date', 13, 10.6, 10, 2.4, 'c']] },
  'lap': { name: 'Tên lặp lại', s: [[15.2, 2.6, 5.6, 6.8]], t: [['ty-lap', 13, 1, 10, 0, 'c', 'd', 10]] },
  'poster': { name: 'Áp phích phim', s: [[12, 0, 12, 12, 'b']], t: [['ty-khoi', 13.4, 6.9, 9.2, 0, 'c', 'v', 2.6], ['ty-credit', 13.2, 9.7, 9.6, 0, 'c', 'v', 1.8]] },
  'mo': { name: 'Nền mờ', mo: 1, s: [[15, 1.4, 6, 6.6, 'r']], t: [['names', 13, 8.7, 10, 8, 'c', 'v'], ['date', 13, 10.6, 10, 2.4, 'c', 'v']] },
  'tron-chu': { name: 'Chữ vòng quanh', s: [[12, 0, 12, 7.8]], t: [['ty-tron', 15.4, 5.2, 5.2, 0, 'c', '', 5.6], ['date', 13, 10.8, 10, 2.2, 'c']] },
  'tran': { name: 'Ảnh tràn bìa', s: [[12, 0, 12, 12, 'b']], t: [['names', 13, 9.2, 10, 10, 'c', 'v'], ['date', 13, 10.7, 10, 2.6, 'c', 'v']] },
  'tapchi': { name: 'Bìa tạp chí', s: [[12, 0, 12, 12, 'tb']], t: [['names2', 12.8, .8, 10.2, 13.5, 'l', 'v'], ['date', 12.9, 10.8, 5, 2.6, 'l', 'v'], ['place', 17.6, 10.8, 5.4, 2.2, 'r', 'v']] },
  'nho': { name: 'Ảnh nhỏ giữa trang', s: [[14.8, 2, 6.4, 5.6]], t: [['names', 13, 8.5, 10, 9, 'c'], ['date', 13, 10.5, 10, 2.4, 'c']] },
  'khung': { name: 'Khung lớn', s: [[13, 1, 10, 7.6]], t: [['names', 13, 9, 10, 8, 'c'], ['date', 13, 10.5, 10, 2.4, 'c']] },
  'vom': { name: 'Khung vòm', s: [[15.2, 1.2, 5.6, 7.1]], t: [['names', 13, 8.8, 10, 9, 'c'], ['date', 13, 10.8, 10, 2.4, 'c']] },
  'quanh': { name: 'Một ảnh ôm trọn bìa', s: [[0, 0, 24, 12, 'f']], t: [['names2', 13, 5.6, 10, 13, 'c', 'vm'], ['date', 13, 10.2, 10, 2.6, 'c', 'v']] },
  'mang': { name: 'Nửa ảnh nửa màu', s: [[12, 0, 12, 7.6]], t: [['names2', 13, 8.2, 9, 8, 'l'], ['date', 18, 10.6, 5, 2.4, 'r']] },
  'chu': { name: 'Chỉ có chữ', s: [], t: [['names2', 13, 5.4, 10, 15, 'c', 'm'], ['date', 13, 9.9, 10, 2.6, 'c']] },
  'tron': { name: 'Khung tròn', s: [[14.6, 1.2, 6.8, 6.8, 'c']], t: [['names', 13, 8.7, 10, 9, 'c'], ['date', 13, 10.7, 10, 2.4, 'c']] },
  'oval': { name: 'Khung bầu dục', s: [[15, 1.1, 6, 7.2, 'e']], t: [['names', 13, 8.8, 10, 9, 'c'], ['date', 13, 10.8, 10, 2.4, 'c']] },
  'dai': { name: 'Dải ảnh ngang', s: [[12, 3.6, 12, 5]], t: [['names2', 13, .8, 10, 5.6, 'c'], ['small', 13, 9.6, 10, 2.8, 'c']] },
  'lech': { name: 'Ảnh góc, chữ lớn', s: [[17, 5.6, 7, 6.4]], t: [['names2', 13, 1.2, 10, 11, 'l'], ['date', 13, 10.4, 3.8, 2.4, 'l']] },
  'bon': { name: 'Bốn khoảnh khắc', s: [[13, 1, 5, 3.8], [18, 1, 5, 3.8], [13, 4.8, 5, 3.8], [18, 4.8, 5, 3.8]], t: [['names', 13, 9, 10, 8, 'c'], ['date', 13, 10.5, 10, 2.4, 'c']] },
  'ngay': { name: 'Ngày cưới thật to', s: [[17.6, 1, 5.4, 10]], t: [['datebig', 13, 1, 4.4, 20, 'l'], ['names2', 13, 7.6, 4.4, 5, 'l']] },
  'hai-mat': { name: 'Ảnh cả hai mặt bìa', s: [[13, 1, 10, 7.6], [3.8, 3.6, 4.4, 4.8]], t: [['names', 13, 9, 10, 8, 'c'], ['date', 13, 10.5, 10, 2.4, 'c']] }
};

// Sinh toàn bộ bố cục: ghép mọi nửa trang trái với mọi nửa trang phải, thêm các bố cục cả trang đôi và bản lật ngược
const LAYOUTS = new Map(), BY_N = {};
(function build() {
  const put = (id, l) => { l.id = id; l.n = l.s.length; l.t ||= []; LAYOUTS.set(id, l); (BY_N[l.n] ||= []).push(l); };
  const flip = l => ({ tag: l.tag, mo: l.mo, s: l.s.map(([x, y, w, h, f]) => [24 - x - w, y, w, h, f]), t: (l.t || []).map(([r, x, y, w, z, a, f, h]) => [r, 24 - x - w, y, w, z, a === 'l' ? 'r' : a === 'r' ? 'l' : a, f, h]) });
  for (const [k, l] of Object.entries(SPREADS)) {
    put(k, { ...l });
    const m = flip(l), key = x => x.s.map(q => q.map(v => typeof v === 'number' ? v.toFixed(2) : v).join()).sort().join('|');
    if (key(m) !== key(l) || (l.t || []).some(t => t[1] + t[3] / 2 !== 12)) put(k + '~', m);
  }
  const ks = Object.keys(PAGES);
  PAGES.trong = { tag: 'w', s: [] }; // trang để trống, chỉ dùng khi tự chọn
  for (const a of ks) for (const b of ks) {
    const A = PAGES[a], B = PAGES[b];
    if (!A.s.length && !B.s.length) continue;                       // không để hai trang toàn chữ
    if ((A.t?.length && B.t?.length)) continue;                     // mỗi trang đôi chỉ một chỗ có chữ
    if (A.tag.includes('w') && B.s.length > 4 || B.tag.includes('w') && A.s.length > 4) continue;
    put(a + '+' + b, joinPages(A, B));
  }
  for (const [k, l] of Object.entries(COVERS)) { l.id = 'bia:' + k; l.n = l.s.length; l.tag = 'c'; LAYOUTS.set(l.id, l); }
})();
function joinPages(A, B) { return { tag: A.tag + B.tag, s: [...A.s, ...B.s.map(([x, ...r]) => [x + 12, ...r])], t: [...(A.t || []), ...(B.t || []).map(([r, x, ...q]) => [r, x + 12, ...q])] }; }
// Cặp trang do người dùng tự ghép có thể nằm ngoài danh sách gợi ý, khi cần thì dựng ngay
function getLayout(id) {
  if (!LAYOUTS.has(id) && id?.includes('+')) { const [a, b] = id.split('+'); if (PAGES[a] && PAGES[b]) { const l = joinPages(PAGES[a], PAGES[b]); l.id = id; l.n = l.s.length; LAYOUTS.set(id, l); } }
  return LAYOUTS.get(id);
}
const MAX_N = Math.max(...Object.keys(BY_N).map(Number));
const NUM_LAYOUTS = [...LAYOUTS.values()].filter(l => l.tag !== 'c').length;
const styleOf = p => STYLES.find(s => s.id === p.style) || STYLES[0];
const pairOf = p => PAIRS.find(s => s.id === p.pair) || PAIRS[0];
