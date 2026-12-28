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
  { id: 'gon', name: 'Gọn hiện đại', h: F('Be Vietnam Pro', 600), s: F('Be Vietnam Pro', 300), b: F('Be Vietnam Pro', 400), q: F('Be Vietnam Pro', 300) }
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
  { id: 'phongsu', name: 'Phóng sự đen trắng', note: 'Khoảnh khắc thật, tất cả chuyển đen trắng', pair: 'baodam', bg: [['#fbfbfa', '#141414', '#141414'], ['#141414', '#fbfbfa', '#fbfbfa']], alt: [0, 0, 0, 0, 1], gap: 1, mar: 1, frame: '', tone: 'bw', deco: 'folio', like: 'gb', per: 4, cv: 'tran' },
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
  { id: 'luoi', name: 'Lưới Bauhaus', note: 'Ô vuông thẳng hàng, màu mảng, nhiều ảnh vẫn gọn', pair: 'gon', bg: [['#f4f4f1', '#1b1b1b', '#2447c7'], ['#2447c7', '#ffffff', '#ffd23f'], ['#ffd23f', '#1b1b1b', '#2447c7']], alt: [0, 0, 1, 0, 0, 2], gap: .8, mar: .7, frame: '', tone: '', deco: 'dot', like: 'g', per: 6, cv: 'mang' }
];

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
  'chin-o': { tag: 'g', s: grid(1, 1, 10, 10, 3, 3) }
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
  'muoi-lam': { tag: 'bg', s: grid(0, 0, 24, 12, 5, 3) }
};
const COVERS = {
  'tran': { name: 'Ảnh tràn bìa', s: [[12, 0, 12, 12, 'b']], t: [['names', 13, 9.2, 10, 10, 'c', 'v'], ['date', 13, 10.7, 10, 2.6, 'c', 'v']] },
  'tapchi': { name: 'Bìa tạp chí', s: [[12, 0, 12, 12, 'tb']], t: [['names2', 12.8, .8, 10.2, 13.5, 'l', 'v'], ['date', 12.9, 10.8, 5, 2.6, 'l', 'v'], ['place', 17.6, 10.8, 5.4, 2.2, 'r', 'v']] },
  'nho': { name: 'Ảnh nhỏ giữa trang', s: [[14.8, 2, 6.4, 5.6]], t: [['names', 13, 8.5, 10, 9, 'c'], ['date', 13, 10.1, 10, 2.4, 'c']] },
  'khung': { name: 'Khung lớn', s: [[13, 1, 10, 7.6]], t: [['names', 13, 9, 10, 8, 'c'], ['date', 13, 10.5, 10, 2.4, 'c']] },
  'vom': { name: 'Khung vòm', s: [[15.2, 1.2, 5.6, 7.1]], t: [['names', 13, 8.8, 10, 9, 'c'], ['date', 13, 10.4, 10, 2.4, 'c']] },
  'quanh': { name: 'Một ảnh ôm trọn bìa', s: [[0, 0, 24, 12, 'f']], t: [['names2', 13, 5.6, 10, 13, 'c', 'vm'], ['date', 13, 10.2, 10, 2.6, 'c', 'v']] },
  'mang': { name: 'Nửa ảnh nửa màu', s: [[12, 0, 12, 7.6]], t: [['names2', 13, 8.2, 9, 8, 'l'], ['date', 18, 10.6, 5, 2.4, 'r']] },
  'chu': { name: 'Chỉ có chữ', s: [], t: [['names2', 13, 5.4, 10, 15, 'c', 'm'], ['date', 13, 9.9, 10, 2.6, 'c']] },
  'hai-mat': { name: 'Ảnh cả hai mặt bìa', s: [[13, 1, 10, 7.6], [3.8, 3.6, 4.4, 4.8]], t: [['names', 13, 9, 10, 8, 'c'], ['date', 13, 10.5, 10, 2.4, 'c']] }
};

// Sinh toàn bộ bố cục: ghép mọi nửa trang trái với mọi nửa trang phải, thêm các bố cục cả trang đôi và bản lật ngược
const LAYOUTS = new Map(), BY_N = {};
(function build() {
  const put = (id, l) => { l.id = id; l.n = l.s.length; l.t ||= []; LAYOUTS.set(id, l); (BY_N[l.n] ||= []).push(l); };
  const flip = l => ({ tag: l.tag, s: l.s.map(([x, y, w, h, f]) => [24 - x - w, y, w, h, f]), t: (l.t || []).map(([r, x, y, w, z, a, f]) => [r, 24 - x - w, y, w, z, a === 'l' ? 'r' : a === 'r' ? 'l' : a, f]) });
  for (const [k, l] of Object.entries(SPREADS)) {
    put(k, { ...l });
    const m = flip(l), key = x => x.s.map(q => q.map(v => typeof v === 'number' ? v.toFixed(2) : v).join()).sort().join('|');
    if (key(m) !== key(l) || (l.t || []).some(t => t[1] + t[3] / 2 !== 12)) put(k + '~', m);
  }
  const ks = Object.keys(PAGES);
  for (const a of ks) for (const b of ks) {
    const A = PAGES[a], B = PAGES[b];
    if (!A.s.length && !B.s.length) continue;                       // không để hai trang toàn chữ
    if ((A.t?.length && B.t?.length)) continue;                     // mỗi trang đôi chỉ một chỗ có chữ
    if (A.tag.includes('w') && B.s.length > 4 || B.tag.includes('w') && A.s.length > 4) continue;
    put(a + '+' + b, { tag: A.tag + B.tag, s: [...A.s, ...B.s.map(([x, ...r]) => [x + 12, ...r])], t: [...(A.t || []), ...(B.t || []).map(([r, x, ...q]) => [r, x + 12, ...q])] });
  }
  for (const [k, l] of Object.entries(COVERS)) { l.id = 'bia:' + k; l.n = l.s.length; l.tag = 'c'; LAYOUTS.set(l.id, l); }
})();
const MAX_N = Math.max(...Object.keys(BY_N).map(Number));
const NUM_LAYOUTS = [...LAYOUTS.values()].filter(l => l.tag !== 'c').length;
const styleOf = p => STYLES.find(s => s.id === p.style) || STYLES[0];
const pairOf = p => PAIRS.find(s => s.id === p.pair) || PAIRS[0];
