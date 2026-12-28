// ===== ĐỌC FILE PDF (28/12/2026): mỗi trang thành một ảnh, biết khổ thật tính bằng mm. Dùng chung cho các công cụ. Chỉ tải bộ đọc khi gặp PDF. =====
(function () {
  let lib = null; const DIR = '/lib/pdfjs/', MAX = 40;
  const load = () => lib ||= import(DIR + 'pdf.min.mjs').then(m => { m.GlobalWorkerOptions.workerSrc = DIR + 'pdf.worker.min.mjs'; return m; }).catch(() => { lib = null; throw new Error('Không tải được bộ đọc PDF. Kiểm tra mạng rồi thử lại.'); });
  const isPsd = f => !!window.docPsd?.isPsd(f), isPdf = f => isPsd(f) || /\.(pdf|ai)$/i.test(f?.name || '') || f?.type === 'application/pdf';
  // clear: giữ nền trong suốt; side: cạnh dài tối đa (điểm ảnh); tell(trang, tổng): báo tiến độ
  async function read(file, { clear = false, side = 6000, dpi = 300, only, tell } = {}) {
    if (isPsd(file)) { const r = await window.docPsd.open(file, { clear, side }), l = [{ canvas: r.canvas, name: file.name.replace(/\.[^.]+$/, ''), mmW: r.w / r.dpi * 25.4, mmH: r.h / r.dpi * 25.4, page: 1, psd: r }]; l.more = 0; return l; } // PSD, PSB: một ảnh gộp
    const m = await load(), ai = /\.ai$/i.test(file.name); let doc;
    try { doc = await m.getDocument({ data: new Uint8Array(await file.arrayBuffer()), cMapUrl: DIR + 'cmaps/', cMapPacked: true, standardFontDataUrl: DIR + 'standard_fonts/', wasmUrl: DIR + 'wasm/', iccUrl: DIR + 'iccs/' }).promise; }
    catch (e) { throw new Error(e?.name === 'PasswordException' ? `${file.name} có đặt mật khẩu. Mở khoá rồi lưu lại PDF nhé.` : ai ? `${file.name} lưu không kèm PDF. Trong Illustrator chọn Save As, bật Create PDF Compatible File.` : `${file.name} bị hỏng hoặc không phải PDF.`); }
    const out = [], n = Math.min(doc.numPages, MAX), base = file.name.replace(/\.[^.]+$/, '');
    try {
      for (let i = 1; i <= n; i++) {
        if (only && i !== only) continue; tell?.(i, n); const page = await doc.getPage(i), v = page.getViewport({ scale: 1 }), long = Math.max(v.width, v.height), k = Math.min(side / long, Math.max(dpi / 72, 1800 / long)), vp = page.getViewport({ scale: k }), c = document.createElement('canvas');
        c.width = Math.max(1, Math.floor(vp.width)); c.height = Math.max(1, Math.floor(vp.height)); await page.render({ canvas: null, canvasContext: c.getContext('2d', { alpha: true }), viewport: vp, intent: 'print', background: clear ? 'rgba(0,0,0,0)' : '#ffffff' }).promise; page.cleanup();
        out.push({ canvas: c, name: n > 1 ? `${base} - trang ${String(i).padStart(2, '0')}` : base, mmW: v.width * 25.4 / 72, mmH: v.height * 25.4 / 72, page: i });
      }
      out.more = doc.numPages - n;
    } finally { doc.loadingTask?.destroy?.(); }
    return out;
  }
  // Thay các file PDF trong danh sách bằng ảnh JPG từng trang
  async function expand(list, o = {}) {
    list = [...list]; if (!list.some(isPdf)) return list; const out = [];
    for (const f of list) { if (!isPdf(f)) { out.push(f); continue; } try { const pages = await read(f, isPsd(f) ? { ...o, side: o.side || 10000 } : o); for (const [i, p] of pages.entries()) { const b = await new Promise(r => p.canvas.toBlob(r, 'image/jpeg', .95)); p.canvas.width = 0; if (!b) continue; const nf = new File([b], p.name + '.jpg', { type: 'image/jpeg', lastModified: (f.lastModified || Date.now()) + i * 1000 }), dir = (f.webkitRelativePath || '').replace(/[^/]*$/, ''); if (dir) Object.defineProperty(nf, 'webkitRelativePath', { value: dir + nf.name }); out.push(nf); } if (pages.more > 0) o.warn?.(`${f.name} dài quá, chỉ lấy ${pages.length} trang đầu.`); } catch (e) { console.warn(e); o.warn?.(e.message); } }
    return out;
  }
  window.docPdf = { isPdf, read, expand };
})();
