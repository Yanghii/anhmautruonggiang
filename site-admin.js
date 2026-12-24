/* =========================================================
   Quản trị trang chủ Ảnh Màu Trường Giang (tải lười khi mở Admin)
   ========================================================= */
(function () {
  if (window.__TG_SITE_ADMIN_LOADED) return;
  window.__TG_SITE_ADMIN_LOADED = true;

  const ADMIN_MODAL_HTML = "  <!-- Admin Panel Modal -->\n  <div id=\"admin-modal\" class=\"fixed inset-0 z-50 hidden items-end justify-center bg-obsidian/85 p-0 backdrop-blur-md sm:items-center sm:p-5\">\n    <div class=\"modal-panel-anim flex h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl border border-white/15 bg-carbon shadow-2xl sm:h-auto sm:max-h-[90vh] sm:rounded-3xl\">\n      <div class=\"flex items-center justify-between border-b border-white/10 bg-surface px-4 py-3.5 sm:px-5 sm:py-4\">\n        <div class=\"flex items-center gap-2.5\">\n          <span class=\"flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-champagne text-obsidian\">\n            <i data-lucide=\"settings\" class=\"h-4 w-4\"></i>\n          </span>\n          <div>\n            <h3 class=\"text-sm font-bold text-white sm:text-base\">Quản lý Ảnh Màu Trường Giang</h3>\n            <p class=\"text-[11px] text-silver sm:text-xs\">Tự thay ảnh sản phẩm thật, nhập giá &amp; xuất lên Vercel</p>\n          </div>\n        </div>\n        <div class=\"flex items-center gap-2\">\n          <button id=\"admin-quick-publish-btn\" type=\"button\" class=\"btn-shine hidden min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white shadow transition active:scale-95 hover:bg-emerald-400\">\n            <i data-lucide=\"cloud-upload\" class=\"h-4 w-4\"></i>\n            <span class=\"hidden sm:inline\">Cập nhật thẳng lên web</span>\n            <span class=\"sm:hidden\">Lên web</span>\n          </button>\n          <button id=\"close-admin-btn\" type=\"button\" aria-label=\"Đóng quản lý\" class=\"flex h-9 w-9 items-center justify-center rounded-xl text-silver transition hover:bg-white/10 hover:text-white\">\n            <i data-lucide=\"x\" class=\"h-5 w-5\"></i>\n          </button>\n        </div>\n      </div>\n\n      <!-- Admin PIN Gate -->\n      <div id=\"admin-pin-gate\" class=\"flex-1 overflow-y-auto p-6 sm:p-8\">\n        <div class=\"mx-auto max-w-sm text-center\">\n          <span class=\"mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-champagne/30 bg-champagne/10 text-champagne\">\n            <i data-lucide=\"lock\" class=\"h-6 w-6\"></i>\n          </span>\n          <h4 class=\"mt-3 text-lg font-bold text-white\">Nhập mã quản lý chủ tiệm</h4>\n          <p class=\"mt-1 text-xs text-silver\">Khu vực dành riêng cho chủ tiệm Ảnh Màu Trường Giang.</p>\n          <form id=\"admin-pin-form\" class=\"mt-5 space-y-3\">\n            <input id=\"admin-pin-input\" type=\"password\" inputmode=\"numeric\" placeholder=\"Nhập mã PIN...\" class=\"w-full rounded-xl border border-white/15 bg-obsidian px-4 py-3 text-center text-base font-bold tracking-widest text-white outline-none focus:border-champagne\" />\n            <p id=\"admin-pin-error\" class=\"hidden text-xs font-medium text-red-400\">Mã PIN không đúng. Vui lòng thử lại.</p>\n            <button type=\"submit\" class=\"btn-shine min-h-[46px] w-full rounded-xl bg-champagne px-5 py-2.5 text-sm font-bold text-obsidian transition hover:bg-white\">\n              Mở trang quản lý\n            </button>\n          </form>\n        </div>\n      </div>\n\n      <!-- Admin Workspace -->\n      <div id=\"admin-workspace\" class=\"hidden flex-1 flex-col overflow-hidden\">\n        <div class=\"no-scrollbar flex flex-nowrap gap-2 overflow-x-auto border-b border-white/10 bg-carbon px-4 py-3 sm:px-5\">\n          <button type=\"button\" data-admin-tab=\"pricing\" class=\"admin-tab admin-tab-active shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition\">\n            1. Ảnh Bảng Giá &amp; Khuyến Mãi\n          </button>\n          <button type=\"button\" data-admin-tab=\"services\" class=\"admin-tab shrink-0 rounded-xl bg-white/5 px-3.5 py-2 text-xs font-semibold text-silver transition hover:bg-white/10 hover:text-white\">\n            2. Dịch vụ &amp; Thay ảnh\n          </button>\n          <button type=\"button\" data-admin-tab=\"store\" class=\"admin-tab shrink-0 rounded-xl bg-white/5 px-3.5 py-2 text-xs font-semibold text-silver transition hover:bg-white/10 hover:text-white\">\n            3. Liên hệ, Bản đồ &amp; Ảnh bìa\n          </button>\n          <button type=\"button\" data-admin-tab=\"vercel\" class=\"admin-tab shrink-0 rounded-xl bg-white/5 px-3.5 py-2 text-xs font-semibold text-silver transition hover:bg-white/10 hover:text-white\">\n            4. Xuất Vercel &amp; Sao lưu\n          </button>\n        </div>\n\n        <div class=\"pb-safe flex-1 overflow-y-auto p-4 sm:p-5\">\n          <!-- Tab 1: Price List Images & Promotions -->\n          <div id=\"admin-panel-pricing\" class=\"admin-panel space-y-6\">\n            <!-- Part A: Photo Print Price List Images -->\n            <div class=\"rounded-2xl border border-champagne/25 bg-surface p-4 sm:p-5\">\n              <div class=\"flex flex-col justify-between gap-3 sm:flex-row sm:items-center\">\n                <div>\n                  <h4 class=\"flex items-center gap-2 text-sm font-bold text-white sm:text-base\">\n                    <i data-lucide=\"receipt-text\" class=\"h-4 w-4 text-champagne\"></i>\n                    <span>Ảnh Bảng Giá In Hình (Trung tâm trang web)</span>\n                  </h4>\n                  <p class=\"mt-0.5 text-xs text-silver\">Tải lên 1 hoặc nhiều ảnh bảng giá (tự giữ độ nét cao 1600px để khách phóng to đọc rõ giá).</p>\n                </div>\n                <label class=\"btn-shine inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-champagne px-4 py-2 text-xs font-bold text-obsidian transition hover:bg-white\">\n                  <i data-lucide=\"upload\" class=\"h-4 w-4\"></i>\n                  <span>Tải ảnh bảng giá lên</span>\n                  <input id=\"admin-price-img-upload\" type=\"file\" accept=\"image/*\" multiple class=\"hidden\" />\n                </label>\n              </div>\n\n              <div id=\"admin-price-sheets-list\" class=\"mt-4 grid gap-3 sm:grid-cols-2\">\n                <!-- Rendered by JS -->\n              </div>\n\n              <form id=\"admin-price-meta-form\" class=\"mt-4 grid gap-3 border-t border-white/10 pt-4 sm:grid-cols-2\">\n                <div>\n                  <label for=\"price-showcase-title-input\" class=\"block text-xs font-semibold text-white/90\">Tiêu đề mục bảng giá</label>\n                  <input id=\"price-showcase-title-input\" type=\"text\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2 text-base text-white outline-none focus:border-champagne sm:text-sm\" />\n                </div>\n                <div>\n                  <label for=\"price-showcase-note-input\" class=\"block text-xs font-semibold text-white/90\">Ghi chú nổi bật dưới tiêu đề</label>\n                  <input id=\"price-showcase-note-input\" type=\"text\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2 text-base text-white outline-none focus:border-champagne sm:text-sm\" />\n                </div>\n                <div class=\"sm:col-span-2 flex justify-end\">\n                  <button type=\"submit\" class=\"inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-champagne/40 bg-champagne/15 px-4 py-2 text-xs font-bold text-champagne transition hover:bg-champagne hover:text-obsidian\">\n                    <i data-lucide=\"save\" class=\"h-3.5 w-3.5\"></i>\n                    <span>Lưu tiêu đề &amp; ghi chú bảng giá</span>\n                  </button>\n                </div>\n              </form>\n            </div>\n\n            <!-- Part B: Promotions Management -->\n            <div class=\"rounded-2xl border border-white/10 bg-surface p-4 sm:p-5\">\n              <div class=\"flex flex-wrap items-center justify-between gap-2\">\n                <div>\n                  <h4 class=\"flex items-center gap-2 text-sm font-bold text-white sm:text-base\">\n                    <i data-lucide=\"gift\" class=\"h-4 w-4 text-champagne\"></i>\n                    <span>Quản lý Khuyến Mãi / Ưu Đãi</span>\n                  </h4>\n                  <p class=\"mt-0.5 text-xs text-silver\">Bật/tắt hoặc sửa chương trình khuyến mãi hiển thị ngay dưới bảng giá.</p>\n                </div>\n                <button id=\"admin-add-promo-btn\" type=\"button\" class=\"inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-champagne/15 px-3.5 py-2 text-xs font-bold text-champagne transition hover:bg-champagne hover:text-obsidian\">\n                  <i data-lucide=\"plus\" class=\"h-3.5 w-3.5\"></i>\n                  <span>Thêm khuyến mãi</span>\n                </button>\n              </div>\n\n              <div class=\"mt-4 grid gap-4 lg:grid-cols-12\">\n                <div id=\"admin-promo-list\" class=\"space-y-2 lg:col-span-5\">\n                  <!-- Rendered by JS -->\n                </div>\n\n                <form id=\"admin-promo-form\" class=\"space-y-3 rounded-2xl border border-white/10 bg-obsidian/60 p-4 lg:col-span-7\">\n                  <div class=\"flex items-center justify-between gap-2\">\n                    <p id=\"promo-editor-heading\" class=\"text-xs font-bold uppercase tracking-wider text-champagne\">Chỉnh sửa ưu đãi</p>\n                    <button id=\"admin-delete-promo-btn\" type=\"button\" class=\"inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-red-400 transition hover:bg-red-500/15\">\n                      <i data-lucide=\"trash-2\" class=\"h-3.5 w-3.5\"></i>\n                      <span>Xóa</span>\n                    </button>\n                  </div>\n                  <div class=\"grid gap-3 sm:grid-cols-2\">\n                    <div>\n                      <label for=\"promo-badge-input\" class=\"block text-xs font-semibold text-white/90\">Nhãn nổi bật (vd: GIẢM 15%, TẶNG ẢNH)</label>\n                      <input id=\"promo-badge-input\" type=\"text\" required class=\"mt-1 w-full rounded-xl border border-white/15 bg-carbon px-3 py-2 text-base text-white outline-none focus:border-champagne sm:text-sm\" />\n                    </div>\n                    <div class=\"flex items-end\">\n                      <label class=\"flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-xl border border-white/15 bg-carbon px-3 py-2 text-xs font-semibold text-white\">\n                        <input id=\"promo-active-checkbox\" type=\"checkbox\" class=\"h-4 w-4 accent-[#E5B97A]\" checked />\n                        <span>Đang hiển thị cho khách</span>\n                      </label>\n                    </div>\n                  </div>\n                  <div>\n                    <label for=\"promo-title-input\" class=\"block text-xs font-semibold text-white/90\">Tiêu đề khuyến mãi</label>\n                    <input id=\"promo-title-input\" type=\"text\" required class=\"mt-1 w-full rounded-xl border border-white/15 bg-carbon px-3 py-2 text-base text-white outline-none focus:border-champagne sm:text-sm\" />\n                  </div>\n                  <div>\n                    <label for=\"promo-desc-input\" class=\"block text-xs font-semibold text-white/90\">Nội dung chi tiết ưu đãi</label>\n                    <textarea id=\"promo-desc-input\" rows=\"2\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-carbon px-3 py-2 text-base text-white outline-none focus:border-champagne sm:text-sm\"></textarea>\n                  </div>\n                  <div>\n                    <label for=\"promo-cond-input\" class=\"block text-xs font-semibold text-white/90\">Điều kiện / Thời hạn áp dụng</label>\n                    <input id=\"promo-cond-input\" type=\"text\" placeholder=\"VD: Áp dụng đến hết tháng...\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-carbon px-3 py-2 text-base text-white outline-none focus:border-champagne sm:text-sm\" />\n                  </div>\n                  <div class=\"flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-carbon/60 p-3\">\n                    <div class=\"flex items-center gap-2.5\">\n                      <div id=\"promo-img-preview\" class=\"flex h-12 w-16 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-obsidian text-[10px] text-silver\">Chưa có</div>\n                      <div class=\"text-xs\">\n                        <p class=\"font-semibold text-white\">Ảnh banner khuyến mãi (tùy chọn)</p>\n                        <p class=\"text-[11px] text-silver\">Có thể bỏ trống nếu chỉ hiện chữ</p>\n                      </div>\n                    </div>\n                    <div class=\"flex items-center gap-2\">\n                      <label class=\"cursor-pointer rounded-lg border border-champagne/40 bg-champagne/10 px-2.5 py-1.5 text-xs font-semibold text-champagne transition hover:bg-champagne hover:text-obsidian\">\n                        <span>Chọn ảnh</span>\n                        <input id=\"promo-img-upload\" type=\"file\" accept=\"image/*\" class=\"hidden\" />\n                      </label>\n                      <button id=\"promo-img-remove-btn\" type=\"button\" class=\"rounded-lg px-2 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-500/15\">Gỡ</button>\n                    </div>\n                  </div>\n                  <button type=\"submit\" class=\"btn-shine min-h-[42px] w-full rounded-xl bg-champagne px-4 py-2 text-xs font-bold text-obsidian transition hover:bg-white\">\n                    Lưu khuyến mãi này\n                  </button>\n                </form>\n              </div>\n            </div>\n            <!-- Part C: Unit Prices for Quick Estimator -->\n            <div class=\"rounded-2xl border border-white/10 bg-surface p-4 sm:p-5\">\n              <div class=\"flex flex-wrap items-center justify-between gap-2\">\n                <div>\n                  <h4 class=\"flex items-center gap-2 text-sm font-bold text-white sm:text-base\">\n                    <i data-lucide=\"calculator\" class=\"h-4 w-4 text-champagne\"></i>\n                    <span>Đơn giá cho công cụ Ước tính nhanh (tùy chọn)</span>\n                  </h4>\n                  <p class=\"mt-0.5 text-xs text-silver\">Nhập đơn giá (VNĐ, ví dụ 5000 hoặc 120000). Để trống hoặc 0 nếu muốn hiển thị \"Báo giá qua Zalo\".</p>\n                </div>\n              </div>\n              <form id=\"admin-calc-prices-form\" class=\"mt-4 space-y-3\">\n                <div id=\"admin-calc-prices-grid\" class=\"grid gap-3 sm:grid-cols-2\">\n                  <!-- Rendered by JS -->\n                </div>\n                <div class=\"flex justify-end\">\n                  <button type=\"submit\" class=\"inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-champagne px-4 py-2 text-xs font-bold text-obsidian transition hover:bg-white\">\n                    <i data-lucide=\"save\" class=\"h-3.5 w-3.5\"></i>\n                    <span>Lưu đơn giá ước tính</span>\n                  </button>\n                </div>\n              </form>\n            </div>\n\n            <!-- Bảng giá khách lẻ dạng chữ -->\n            <div class=\"rounded-2xl border border-champagne/30 bg-surface p-4 sm:p-5\">\n              <h4 class=\"flex items-center gap-2 text-sm font-bold text-white sm:text-base\">\n                <i data-lucide=\"table\" class=\"h-4 w-4 text-champagne\"></i>\n                <span>Bảng giá khách lẻ (hiện dạng chữ trên web)</span>\n              </h4>\n              <p class=\"mt-0.5 text-xs text-silver\">Nhập giá bằng đồng. Để trống nếu chưa có giá. Công cụ ước tính dùng giá in và các loại ép gỗ trong bảng này.</p>\n              <form id=\"admin-retail-prices-form\" class=\"mt-3 space-y-3\">\n                <div id=\"admin-retail-prices-grid\" class=\"overflow-x-auto rounded-xl border border-white/10\"></div>\n                <div class=\"flex justify-end\">\n                  <button type=\"submit\" class=\"inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-champagne px-4 py-2 text-sm font-bold text-obsidian transition hover:bg-white\">\n                    <i data-lucide=\"save\" class=\"h-4 w-4\"></i>\n                    <span>Lưu bảng giá</span>\n                  </button>\n                </div>\n              </form>\n            </div>\n\n            <!-- Part D: Before / After Comparison Photos -->\n            <div class=\"rounded-2xl border border-white/10 bg-surface p-4 sm:p-5\">\n              <h4 class=\"flex items-center gap-2 text-sm font-bold text-white sm:text-base\">\n                <i data-lucide=\"sliders\" class=\"h-4 w-4 text-champagne\"></i>\n                <span>Cặp ảnh Trước / Sau (Ảnh thẻ &amp; Phục hồi ảnh cũ)</span>\n              </h4>\n              <p class=\"mt-0.5 text-xs text-silver\">Tải cặp ảnh thực tế của tiệm để khách kéo so sánh trực tiếp trên trang web.</p>\n              <div class=\"mt-4 grid gap-3 sm:grid-cols-2\">\n                <div class=\"rounded-xl border border-white/10 bg-obsidian/60 p-3 space-y-2\">\n                  <p class=\"text-xs font-bold text-champagne\">1. Ảnh thẻ 25.000đ/bộ</p>\n                  <div class=\"flex flex-wrap gap-2\">\n                    <label class=\"cursor-pointer rounded-lg border border-white/15 bg-carbon px-3 py-1.5 text-xs font-semibold text-white hover:border-champagne\">\n                      <span>Up ảnh TRƯỚC</span>\n                      <input id=\"ba-id-before-upload\" type=\"file\" accept=\"image/*\" class=\"hidden\" />\n                    </label>\n                    <label class=\"cursor-pointer rounded-lg border border-champagne/40 bg-champagne/15 px-3 py-1.5 text-xs font-bold text-champagne hover:bg-champagne hover:text-obsidian\">\n                      <span>Up ảnh SAU</span>\n                      <input id=\"ba-id-after-upload\" type=\"file\" accept=\"image/*\" class=\"hidden\" />\n                    </label>\n                  </div>\n                </div>\n                <div class=\"rounded-xl border border-white/10 bg-obsidian/60 p-3 space-y-2\">\n                  <p class=\"text-xs font-bold text-champagne\">2. Phục hồi ảnh cũ</p>\n                  <div class=\"flex flex-wrap gap-2\">\n                    <label class=\"cursor-pointer rounded-lg border border-white/15 bg-carbon px-3 py-1.5 text-xs font-semibold text-white hover:border-champagne\">\n                      <span>Up ảnh TRƯỚC</span>\n                      <input id=\"ba-restore-before-upload\" type=\"file\" accept=\"image/*\" class=\"hidden\" />\n                    </label>\n                    <label class=\"cursor-pointer rounded-lg border border-champagne/40 bg-champagne/15 px-3 py-1.5 text-xs font-bold text-champagne hover:bg-champagne hover:text-obsidian\">\n                      <span>Up ảnh SAU</span>\n                      <input id=\"ba-restore-after-upload\" type=\"file\" accept=\"image/*\" class=\"hidden\" />\n                    </label>\n                  </div>\n                </div>\n              </div>\n            </div>\n          </div>\n\n          <!-- Tab 2: Services & Photos -->\n          <div id=\"admin-panel-services\" class=\"admin-panel hidden space-y-4 sm:space-y-5\">\n            <div class=\"grid gap-4 lg:grid-cols-12 lg:gap-5\">\n              <div class=\"lg:col-span-4\">\n                <div class=\"flex items-center justify-between\">\n                  <p class=\"text-xs font-bold uppercase tracking-wider text-silver\">Chọn dịch vụ</p>\n                  <button id=\"admin-add-service-btn\" type=\"button\" class=\"inline-flex items-center gap-1 rounded-lg bg-champagne/15 px-2.5 py-1.5 text-xs font-semibold text-champagne transition hover:bg-champagne hover:text-obsidian\">\n                    <i data-lucide=\"plus\" class=\"h-3.5 w-3.5\"></i>\n                    <span>Thêm mới</span>\n                  </button>\n                </div>\n                <div id=\"admin-service-list\" class=\"no-scrollbar mt-2.5 flex flex-nowrap gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:pb-0\">\n                  <!-- Rendered by JS -->\n                </div>\n              </div>\n\n              <div class=\"rounded-2xl border border-white/10 bg-surface p-4 sm:p-5 lg:col-span-8\">\n                <div class=\"flex items-center justify-between gap-2\">\n                  <h4 id=\"editor-heading\" class=\"truncate text-sm font-bold text-white\">Chỉnh sửa dịch vụ</h4>\n                  <button id=\"admin-delete-service-btn\" type=\"button\" class=\"inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-400 transition hover:bg-red-500/15\">\n                    <i data-lucide=\"trash-2\" class=\"h-3.5 w-3.5\"></i>\n                    <span>Xóa</span>\n                  </button>\n                </div>\n\n                <form id=\"admin-service-form\" class=\"mt-4 space-y-3.5\">\n                  <div class=\"grid gap-3 sm:grid-cols-2\">\n                    <div>\n                      <label for=\"edit-title\" class=\"block text-xs font-semibold text-white/90\">Tên dịch vụ</label>\n                      <input id=\"edit-title\" type=\"text\" required class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2.5 text-base text-white outline-none focus:border-champagne sm:py-2 sm:text-sm\" />\n                    </div>\n                    <div>\n                      <label for=\"edit-category\" class=\"block text-xs font-semibold text-white/90\">Nhóm dịch vụ</label>\n                      <select id=\"edit-category\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2.5 text-base text-white outline-none focus:border-champagne sm:py-2 sm:text-sm\">\n                        <option value=\"photo\">In ảnh &amp; Khung</option>\n                        <option value=\"studio\">Ảnh thẻ &amp; Phục hồi</option>\n                        <option value=\"print\">In ấn &amp; Thiệp</option>\n                        <option value=\"office\">Văn phòng</option>\n                      </select>\n                    </div>\n                  </div>\n\n                  <div class=\"grid gap-3 sm:grid-cols-2\">\n                    <div>\n                      <label for=\"edit-price\" class=\"block text-xs font-semibold text-white/90\">Giá tham khảo</label>\n                      <input id=\"edit-price\" type=\"text\" placeholder=\"Ví dụ: Từ 5.000đ / tấm\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2.5 text-base text-white placeholder-silver/50 outline-none focus:border-champagne sm:py-2 sm:text-sm\" />\n                    </div>\n                    <div>\n                      <label for=\"edit-unit\" class=\"block text-xs font-semibold text-white/90\">Quy cách / Đơn vị</label>\n                      <input id=\"edit-unit\" type=\"text\" placeholder=\"Ví dụ: Khổ 10x15, 13x18...\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2.5 text-base text-white placeholder-silver/50 outline-none focus:border-champagne sm:py-2 sm:text-sm\" />\n                    </div>\n                  </div>\n\n                  <div>\n                    <label for=\"edit-desc\" class=\"block text-xs font-semibold text-white/90\">Mô tả ngắn</label>\n                    <textarea id=\"edit-desc\" rows=\"2\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2 text-base text-white outline-none focus:border-champagne sm:text-sm\"></textarea>\n                  </div>\n\n                  <div class=\"rounded-xl border border-dashed border-champagne/40 bg-obsidian/60 p-3.5\">\n                    <div class=\"flex flex-wrap items-center justify-between gap-2\">\n                      <div>\n                        <p class=\"text-xs font-semibold text-white\">Ảnh sản phẩm của dịch vụ này</p>\n                        <p class=\"text-[11px] text-silver\">Xóa ảnh mẫu hoặc chọn ảnh thực tế của tiệm để thay thế.</p>\n                      </div>\n                      <label for=\"edit-photo-upload\" class=\"inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-champagne px-3.5 py-2 text-xs font-bold text-obsidian transition active:scale-95 hover:bg-white\">\n                        <i data-lucide=\"upload\" class=\"h-3.5 w-3.5\"></i>\n                        <span>Chọn ảnh up lên</span>\n                      </label>\n                      <input id=\"edit-photo-upload\" type=\"file\" accept=\"image/*\" multiple class=\"hidden\" />\n                    </div>\n                    <div id=\"edit-photo-grid\" class=\"mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4\">\n                      <!-- Thumbnails rendered by JS -->\n                    </div>\n                  </div>\n\n                  <div class=\"flex justify-end\">\n                    <button type=\"submit\" class=\"inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-champagne px-5 py-2.5 text-sm font-bold text-obsidian transition hover:bg-white sm:w-auto sm:text-xs\">\n                      <i data-lucide=\"save\" class=\"h-4 w-4\"></i>\n                      <span>Lưu dịch vụ này</span>\n                    </button>\n                  </div>\n                </form>\n              </div>\n            </div>\n          </div>\n\n          <!-- Tab 2: Store Info, Google Maps & Hero Cover -->\n          <div id=\"admin-panel-store\" class=\"admin-panel hidden\">\n            <form id=\"admin-store-form\" class=\"mx-auto max-w-2xl space-y-4\">\n              <div class=\"grid gap-3.5 sm:grid-cols-2 sm:gap-4\">\n                <div>\n                  <label for=\"store-name-input\" class=\"block text-xs font-semibold text-white/90\">Tên tiệm</label>\n                  <input id=\"store-name-input\" type=\"text\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-base text-white outline-none focus:border-champagne sm:py-2 sm:text-sm\" />\n                </div>\n                <div>\n                  <label for=\"store-location-input\" class=\"block text-xs font-semibold text-white/90\">Khu vực hiển thị</label>\n                  <input id=\"store-location-input\" type=\"text\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-base text-white outline-none focus:border-champagne sm:py-2 sm:text-sm\" />\n                </div>\n              </div>\n\n              <div>\n                <label for=\"store-slogan-input\" class=\"block text-xs font-semibold text-white/90\">Slogan</label>\n                <input id=\"store-slogan-input\" type=\"text\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-base text-white outline-none focus:border-champagne sm:py-2 sm:text-sm\" />\n              </div>\n\n              <div class=\"grid gap-3.5 sm:grid-cols-2 sm:gap-4\">\n                <div>\n                  <label for=\"store-address-input\" class=\"block text-xs font-semibold text-white/90\">Địa chỉ cụ thể</label>\n                  <input id=\"store-address-input\" type=\"text\" placeholder=\"Ví dụ: Đường..., Xã Phước Hải...\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-base text-white placeholder-silver/50 outline-none focus:border-champagne sm:py-2 sm:text-sm\" />\n                </div>\n                <div>\n                  <label for=\"store-hours-input\" class=\"block text-xs font-semibold text-white/90\">Giờ mở cửa</label>\n                  <input id=\"store-hours-input\" type=\"text\" placeholder=\"Ví dụ: 7:30 - 20:00 mỗi ngày\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-base text-white placeholder-silver/50 outline-none focus:border-champagne sm:py-2 sm:text-sm\" />\n                </div>\n              </div>\n\n              <div class=\"grid gap-3.5 sm:grid-cols-3 sm:gap-4\">\n                <div>\n                  <label for=\"store-zalo-input\" class=\"block text-xs font-semibold text-white/90\">Số Zalo / Điện thoại</label>\n                  <input id=\"store-zalo-input\" type=\"tel\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-base text-white outline-none focus:border-champagne sm:py-2 sm:text-sm\" />\n                </div>\n                <div>\n                  <label for=\"store-gmail-input\" class=\"block text-xs font-semibold text-white/90\">Gmail nhận ảnh / Drive</label>\n                  <input id=\"store-gmail-input\" type=\"email\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-base text-white outline-none focus:border-champagne sm:py-2 sm:text-sm\" />\n                </div>\n                <div>\n                  <label for=\"store-fb-input\" class=\"block text-xs font-semibold text-white/90\">Link Facebook</label>\n                  <input id=\"store-fb-input\" type=\"url\" placeholder=\"https://facebook.com/...\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-base text-white placeholder-silver/50 outline-none focus:border-champagne sm:py-2 sm:text-sm\" />\n                </div>\n              </div>\n\n              <div>\n                <label for=\"store-maps-input\" class=\"block text-xs font-semibold text-white/90\">Link định vị Google Maps (dán link chia sẻ từ Google Maps)</label>\n                <input id=\"store-maps-input\" type=\"url\" placeholder=\"https://maps.app.goo.gl/... hoặc giữ mặc định Phước Hải\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-base text-white placeholder-silver/50 outline-none focus:border-champagne sm:py-2 sm:text-sm\" />\n              </div>\n\n              <div>\n                <label for=\"store-video-input\" class=\"block text-xs font-semibold text-white/90\">Link video giới thiệu tiệm (Facebook, YouTube hoặc TikTok — để trống là ẩn mục video)</label>\n                <input id=\"store-video-input\" type=\"url\" placeholder=\"https://www.facebook.com/reel/...\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-base text-white outline-none focus:border-champagne sm:text-sm\" />\n              </div>\n\n              <div class=\"rounded-2xl border border-white/10 bg-obsidian/60 p-4\">\n                <div class=\"flex flex-wrap items-center justify-between gap-2\">\n                  <div>\n                    <p class=\"text-xs font-semibold text-white\">Ảnh mã QR Zalo riêng của tiệm (tùy chọn)</p>\n                    <p class=\"text-[11px] text-silver\">Nếu bỏ trống, web tự tạo mã QR trỏ thẳng tới số Zalo của tiệm.</p>\n                  </div>\n                  <div class=\"flex items-center gap-2\">\n                    <label for=\"zalo-qr-upload\" class=\"inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-champagne/40 bg-champagne/15 px-3 py-2 text-xs font-bold text-champagne transition hover:bg-champagne hover:text-obsidian\">\n                      <i data-lucide=\"qr-code\" class=\"h-3.5 w-3.5\"></i>\n                      <span>Up ảnh QR Zalo</span>\n                    </label>\n                    <button id=\"remove-zalo-qr-btn\" type=\"button\" class=\"min-h-[38px] rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/15\">\n                      Dùng QR tự động\n                    </button>\n                    <input id=\"zalo-qr-upload\" type=\"file\" accept=\"image/*\" class=\"hidden\" />\n                  </div>\n                </div>\n              </div>\n\n              <div class=\"rounded-2xl border border-dashed border-champagne/40 bg-obsidian/60 p-4\">\n                <div class=\"flex flex-wrap items-center justify-between gap-2\">\n                  <div>\n                    <p class=\"text-xs font-semibold text-white\">Ảnh bìa 3D trang chủ (tùy chọn)</p>\n                    <p class=\"text-[11px] text-silver\">Tải ảnh mặt tiền tiệm hoặc góc trưng bày thực tế.</p>\n                  </div>\n                  <div class=\"flex items-center gap-2\">\n                    <label for=\"hero-photo-upload\" class=\"inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-champagne px-3.5 py-2 text-xs font-bold text-obsidian transition hover:bg-white\">\n                      <i data-lucide=\"image-plus\" class=\"h-3.5 w-3.5\"></i>\n                      <span>Up ảnh bìa</span>\n                    </label>\n                    <button id=\"remove-hero-photo-btn\" type=\"button\" class=\"hidden min-h-[38px] rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/15\">\n                      Gỡ ảnh\n                    </button>\n                    <input id=\"hero-photo-upload\" type=\"file\" accept=\"image/*\" class=\"hidden\" />\n                  </div>\n                </div>\n                <div id=\"hero-photo-preview-wrap\" class=\"mt-3 hidden\">\n                  <img id=\"hero-photo-preview\" src=\"\" alt=\"Xem trước ảnh bìa\" class=\"max-h-40 rounded-xl border border-white/10 object-cover\" />\n                </div>\n              </div>\n\n              <div class=\"flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4\">\n                <div class=\"flex items-center gap-2\">\n                  <label for=\"store-pin-input\" class=\"text-xs font-semibold text-silver\">Đổi mã PIN:</label>\n                  <input id=\"store-pin-input\" type=\"password\" inputmode=\"numeric\" maxlength=\"12\" placeholder=\"Để trống = giữ nguyên\" class=\"w-44 rounded-lg border border-white/15 bg-obsidian px-2.5 py-2 text-base font-bold text-white outline-none focus:border-champagne sm:py-1.5 sm:text-xs\" />\n                </div>\n                <button type=\"submit\" class=\"inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-champagne px-5 py-2.5 text-sm font-bold text-obsidian transition hover:bg-white sm:w-auto\">\n                  <i data-lucide=\"save\" class=\"h-4 w-4\"></i>\n                  <span>Lưu thông tin tiệm</span>\n                </button>\n              </div>\n            </form>\n          </div>\n\n          <!-- Tab 4: Auto-Update GitHub/Vercel & Backup -->\n          <div id=\"admin-panel-vercel\" class=\"admin-panel hidden\">\n            <div class=\"mx-auto max-w-2xl space-y-4\">\n              <!-- 1-Click Auto Publish via GitHub API -->\n              <div class=\"rounded-2xl border border-emerald-400/40 bg-gradient-to-br from-emerald-500/10 via-surface to-obsidian p-4 sm:p-5\">\n                <div class=\"flex items-start gap-3\">\n                  <span class=\"flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow\">\n                    <i data-lucide=\"cloud-upload\" class=\"h-5 w-5\"></i>\n                  </span>\n                  <div class=\"min-w-0 flex-1\">\n                    <div class=\"flex flex-wrap items-center gap-2\">\n                      <h4 class=\"text-sm font-extrabold text-white sm:text-base\">Cập nhật thẳng lên web (1 chạm qua GitHub)</h4>\n                      <span class=\"rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300\">Khuyên dùng</span>\n                    </div>\n                    <p class=\"mt-1 text-xs leading-relaxed text-silver\">\n                      Dán mã khóa <strong class=\"text-white\">GitHub Token</strong> 1 lần duy nhất (chỉ lưu riêng trên thiết bị này, không lộ ra ngoài). Sau đó mỗi lần sửa ảnh bảng giá, khuyến mãi hay giá dịch vụ, bạn chỉ cần bấm 1 nút là Vercel tự cập nhật sau 10–15 giây.\n                    </p>\n\n                    <form id=\"github-sync-form\" class=\"mt-4 space-y-3\">\n                      <div class=\"grid gap-2.5 sm:grid-cols-3\">\n                        <div>\n                          <label for=\"gh-owner-input\" class=\"block text-[11px] font-semibold text-white/85\">Tài khoản GitHub</label>\n                          <input id=\"gh-owner-input\" type=\"text\" value=\"Yanghii\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2 text-base text-white outline-none focus:border-emerald-400 sm:text-xs\" />\n                        </div>\n                        <div>\n                          <label for=\"gh-repo-input\" class=\"block text-[11px] font-semibold text-white/85\">Tên kho (Repository)</label>\n                          <input id=\"gh-repo-input\" type=\"text\" value=\"anhmautruonggiang\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2 text-base text-white outline-none focus:border-emerald-400 sm:text-xs\" />\n                        </div>\n                        <div>\n                          <label for=\"gh-branch-input\" class=\"block text-[11px] font-semibold text-white/85\">Nhánh (Branch)</label>\n                          <input id=\"gh-branch-input\" type=\"text\" value=\"main\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2 text-base text-white outline-none focus:border-emerald-400 sm:text-xs\" />\n                        </div>\n                      </div>\n\n                      <div>\n                        <label for=\"gh-token-input\" class=\"block text-[11px] font-semibold text-white/85\">Mã khóa GitHub (Fine-grained Token — quyền Contents: Read &amp; write)</label>\n                        <input id=\"gh-token-input\" type=\"password\" placeholder=\"github_pat_... hoặc ghp_...\" autocomplete=\"off\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2.5 text-base text-white placeholder-silver/50 outline-none focus:border-emerald-400 sm:text-xs\" />\n                      </div>\n\n                      <div class=\"flex flex-wrap items-center gap-2 pt-1\">\n                        <button id=\"gh-publish-now-btn\" type=\"button\" class=\"btn-shine inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white shadow transition active:scale-95 hover:bg-emerald-400 sm:flex-none sm:text-sm\">\n                          <i data-lucide=\"cloud-upload\" class=\"h-4 w-4\"></i>\n                          <span>Cập nhật thẳng lên web ngay</span>\n                        </button>\n                        <button type=\"submit\" class=\"inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:border-emerald-400 hover:text-emerald-300\">\n                          <i data-lucide=\"save\" class=\"h-3.5 w-3.5\"></i>\n                          <span>Lưu cấu hình</span>\n                        </button>\n                        <button id=\"gh-clear-token-btn\" type=\"button\" class=\"inline-flex min-h-[44px] items-center justify-center rounded-xl px-3 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/15\">\n                          Xóa mã khóa\n                        </button>\n                      </div>\n\n                      <div id=\"gh-sync-status\" class=\"hidden rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed\"></div>\n                    </form>\n                  </div>\n                </div>\n              </div>\n\n              <div class=\"rounded-2xl border border-champagne/30 bg-surface p-4 sm:p-5\">\n                <div class=\"flex items-start gap-3\">\n                  <span class=\"flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-champagne text-obsidian\">\n                    <i data-lucide=\"rocket\" class=\"h-5 w-5\"></i>\n                  </span>\n                  <div>\n                    <h4 class=\"text-sm font-bold text-white\">Cách cập nhật lên Vercel (Phương án 1)</h4>\n                    <p class=\"mt-1 text-xs leading-relaxed text-silver\">\n                      Sau khi thay ảnh sản phẩm, điền giá và thông tin liên hệ ở tab 1 và tab 2, hãy bấm nút bên dưới để tải file <code class=\"text-champagne\">index.html</code> hoàn chỉnh rồi kéo thả lên Vercel hoặc đẩy lên GitHub.\n                    </p>\n                    <button id=\"export-vercel-html-btn\" type=\"button\" class=\"btn-shine mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-champagne px-4 py-2.5 text-xs font-bold text-obsidian shadow-goldGlow transition hover:bg-white sm:w-auto sm:text-sm\">\n                      <i data-lucide=\"download\" class=\"h-4 w-4\"></i>\n                      <span>Tải file index.html hoàn chỉnh</span>\n                    </button>\n                  </div>\n                </div>\n              </div>\n\n              <div class=\"grid gap-3.5 sm:grid-cols-2 sm:gap-4\">\n                <div class=\"rounded-2xl border border-white/10 bg-surface p-4\">\n                  <h4 class=\"text-sm font-bold text-white\">Sao lưu dữ liệu (.json)</h4>\n                  <p class=\"mt-1 text-xs text-silver\">Tải file dữ liệu dịch vụ, giá và ảnh để lưu dự phòng hoặc chuyển sang thiết bị khác.</p>\n                  <button id=\"export-json-btn\" type=\"button\" class=\"mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:border-champagne hover:text-champagne\">\n                    <i data-lucide=\"file-down\" class=\"h-4 w-4 text-champagne\"></i>\n                    <span>Xuất file data.json</span>\n                  </button>\n                </div>\n\n                <div class=\"rounded-2xl border border-white/10 bg-surface p-4\">\n                  <h4 class=\"text-sm font-bold text-white\">Khôi phục từ file (.json)</h4>\n                  <p class=\"mt-1 text-xs text-silver\">Nạp lại file <code class=\"text-champagne\">data.json</code> đã xuất trước đó để tiếp tục chỉnh sửa.</p>\n                  <label for=\"import-json-input\" class=\"mt-3 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:border-champagne hover:text-champagne\">\n                    <i data-lucide=\"file-up\" class=\"h-4 w-4 text-champagne\"></i>\n                    <span>Nhập file data.json</span>\n                  </label>\n                  <input id=\"import-json-input\" type=\"file\" accept=\"application/json,.json\" class=\"hidden\" />\n                </div>\n              </div>\n\n              <!-- Printable Counter QR Standee Generator -->\n              <div class=\"rounded-2xl border border-champagne/30 bg-surface p-4 sm:p-5\">\n                <div class=\"flex flex-col gap-4 sm:flex-row sm:items-start\">\n                  <div class=\"flex-1 space-y-3\">\n                    <h4 class=\"flex items-center gap-2 text-sm font-bold text-white\">\n                      <i data-lucide=\"qr-code\" class=\"h-4 w-4 text-champagne\"></i>\n                      <span>Tạo tấm QR in đặt tại quầy (khổ 13×18 / 15×21 nét cao)</span>\n                    </h4>\n                    <p class=\"text-xs leading-relaxed text-silver\">\n                      Nhập đường link web của tiệm (ví dụ <code class=\"text-champagne\">https://anhmautruonggiang.com</code>) rồi tải ảnh PNG nét cao (1200×1600px) in ngay trên máy in ảnh của tiệm để khách quét xem bảng giá.\n                    </p>\n                    <div>\n                      <label for=\"standee-url-input\" class=\"block text-xs font-semibold text-white/90\">Đường link trang web tiệm</label>\n                      <input id=\"standee-url-input\" type=\"url\" placeholder=\"https://anhmautruonggiang.com\" class=\"mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2 text-base text-white outline-none focus:border-champagne sm:text-sm\" />\n                    </div>\n                    <div class=\"flex flex-wrap gap-2\">\n                      <button id=\"refresh-standee-btn\" type=\"button\" class=\"inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:border-champagne hover:text-champagne\">\n                        <i data-lucide=\"refresh-cw\" class=\"h-3.5 w-3.5\"></i>\n                        <span>Cập nhật xem trước</span>\n                      </button>\n                      <button id=\"download-standee-png-btn\" type=\"button\" class=\"btn-shine inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-champagne px-4 py-2 text-xs font-bold text-obsidian transition hover:bg-white\">\n                        <i data-lucide=\"download\" class=\"h-4 w-4\"></i>\n                        <span>Tải ảnh tấm QR (PNG in ngay)</span>\n                      </button>\n                    </div>\n                  </div>\n                  <div class=\"mx-auto w-40 shrink-0 overflow-hidden rounded-2xl border border-champagne/40 bg-obsidian p-1.5 shadow-spatial sm:mx-0\">\n                    <canvas id=\"standee-preview-canvas\" width=\"600\" height=\"800\" class=\"h-auto w-full rounded-xl\"></canvas>\n                  </div>\n                </div>\n              </div>\n\n              <div class=\"flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4\">\n                <div>\n                  <p class=\"text-xs font-bold text-red-300\">Đặt lại dữ liệu ban đầu</p>\n                  <p class=\"text-[11px] text-red-200/75\">Xóa các chỉnh sửa lưu tạm trên trình duyệt này và quay về 11 dịch vụ mặc định.</p>\n                </div>\n                <button id=\"reset-data-btn\" type=\"button\" class=\"min-h-[40px] rounded-xl border border-red-400/50 bg-obsidian px-3.5 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500 hover:text-white\">\n                  Đặt lại mặc định\n                </button>\n              </div>\n            </div>\n          </div>\n        </div>\n      </div>\n    </div>\n  </div>";

    const GH_CFG_KEY = 'anh_mau_truong_giang_gh_cfg_v1';

    function loadGithubConfig() {
      try {
        const raw = localStorage.getItem(GH_CFG_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            return {
              owner: parsed.owner || 'Yanghii',
              repo: parsed.repo || 'anhmautruonggiang',
              branch: parsed.branch || 'main',
              token: parsed.token || '',
            };
          }
        }
      } catch (e) {}
      return { owner: 'Yanghii', repo: 'anhmautruonggiang', branch: 'main', token: '' };
    }

    function saveGithubConfig(cfg) {
      try {
        localStorage.setItem(GH_CFG_KEY, JSON.stringify(cfg));
      } catch (e) {}
    }

    function utf8ToBase64(str) {
      const bytes = new TextEncoder().encode(str);
      let binary = '';
      const chunk = 0x8000;
      for (let i = 0; i < bytes.length; i += chunk) {
        binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
      }
      return btoa(binary);
    }

    function setGhStatus(msg, tone = 'info') {
      const box = document.getElementById('gh-sync-status');
      if (!box) return;
      box.classList.remove(
        'hidden',
        'border-emerald-400/40', 'bg-emerald-500/15', 'text-emerald-200',
        'border-red-400/40', 'bg-red-500/15', 'text-red-200',
        'border-champagne/40', 'bg-champagne/10', 'text-champagne'
      );
      if (tone === 'success') {
        box.classList.add('border-emerald-400/40', 'bg-emerald-500/15', 'text-emerald-200');
      } else if (tone === 'error') {
        box.classList.add('border-red-400/40', 'bg-red-500/15', 'text-red-200');
      } else {
        box.classList.add('border-champagne/40', 'bg-champagne/10', 'text-champagne');
      }
      box.textContent = msg;
    }

    function populateGithubForm() {
      const cfg = loadGithubConfig();
      const o = document.getElementById('gh-owner-input');
      const r = document.getElementById('gh-repo-input');
      const b = document.getElementById('gh-branch-input');
      const t = document.getElementById('gh-token-input');
      if (o) o.value = cfg.owner;
      if (r) r.value = cfg.repo;
      if (b) b.value = cfg.branch;
      if (t) t.value = cfg.token;
    }

    async function publishDataToGithub() {
      const owner = (document.getElementById('gh-owner-input')?.value || '').trim() || 'Yanghii';
      const repo = (document.getElementById('gh-repo-input')?.value || '').trim() || 'anhmautruonggiang';
      const branch = (document.getElementById('gh-branch-input')?.value || '').trim() || 'main';
      const token = (document.getElementById('gh-token-input')?.value || '').trim() || loadGithubConfig().token;

      if (!token) {
        switchAdminTab('vercel');
        setGhStatus('Bạn chưa dán mã khóa GitHub Token. Hãy dán mã khóa vào ô bên trên rồi bấm cập nhật nhé!', 'error');
        showToast('Hãy dán GitHub Token ở tab 4 trước khi cập nhật.');
        const t = document.getElementById('gh-token-input');
        if (t) t.focus();
        return;
      }

      saveGithubConfig({ owner, repo, branch, token });
      const publishBtn = document.getElementById('gh-publish-now-btn');
      const quickBtn = document.getElementById('admin-quick-publish-btn');
      if (publishBtn) publishBtn.disabled = true;
      if (quickBtn) quickBtn.disabled = true;

      setGhStatus('Đang đẩy dữ liệu mới lên GitHub...', 'info');
      showToast('Đang cập nhật thẳng lên web...');

      try {
        const apiUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/data.json`;
        const headers = {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/vnd.github+json',
          'Content-Type': 'application/json',
        };

        let existingSha = null;
        const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, { headers });
        if (getRes.ok) {
          const info = await getRes.json();
          existingSha = info.sha || null;
        } else if (getRes.status === 401) {
          throw new Error('Mã khóa GitHub Token không hợp lệ hoặc đã hết hạn (lỗi 401).');
        } else if (getRes.status === 403) {
          throw new Error('Mã khóa chưa đủ quyền ghi file. Hãy kiểm tra quyền Contents: Read and write (lỗi 403).');
        } else if (getRes.status !== 404) {
          throw new Error(`Không kiểm tra được kho GitHub (mã lỗi ${getRes.status}).`);
        }

        appData.updatedAt = Date.now();
        saveData();
        const contentB64 = utf8ToBase64(JSON.stringify(appData, null, 2));
        const payload = {
          message: `Cập nhật Ảnh Màu Trường Giang (${new Date().toLocaleString('vi-VN')})`,
          content: contentB64,
          branch,
        };
        if (existingSha) payload.sha = existingSha;

        const putRes = await fetch(apiUrl, {
          method: 'PUT',
          headers,
          body: JSON.stringify(payload),
        });

        if (!putRes.ok) {
          let detail = '';
          try {
            const errJson = await putRes.json();
            detail = errJson.message ? ` (${errJson.message})` : '';
          } catch (e) {}
          throw new Error(`GitHub từ chối cập nhật (mã ${putRes.status})${detail}. Kiểm tra lại quyền Contents: Read & write của Token.`);
        }

        setGhStatus('Cập nhật thành công lên GitHub! Vercel sẽ tự làm mới trang web chính thức sau khoảng 10–15 giây.', 'success');
        showToast('Đã cập nhật thẳng lên web thành công!');
      } catch (err) {
        const msg = (err && err.message) ? err.message : 'Không kết nối được GitHub. Hãy kiểm tra mạng và thử lại.';
        setGhStatus(msg, 'error');
        showToast('Cập nhật chưa thành công — xem chi tiết ở tab 4.');
      } finally {
        if (publishBtn) publishBtn.disabled = false;
        if (quickBtn) quickBtn.disabled = false;
      }
    }

    function compressImageFile(file, maxDim = 960, quality = 0.78) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (ev) => {
          const img = new Image();
          img.onload = () => {
            let { width, height } = img;
            if (width > maxDim || height > maxDim) {
              if (width > height) {
                height = Math.round((height * maxDim) / width);
                width = maxDim;
              } else {
                width = Math.round((width * maxDim) / height);
                height = maxDim;
              }
            }
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', quality));
          };
          img.onerror = reject;
          img.src = ev.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }

    function renderAdminPriceSheets() {
      const ps = appData.priceShowcase || DEFAULT_DATA.priceShowcase;
      const titleInput = document.getElementById('price-showcase-title-input');
      const noteInput = document.getElementById('price-showcase-note-input');
      if (titleInput) titleInput.value = ps.title || '';
      if (noteInput) noteInput.value = ps.note || '';

      const listEl = document.getElementById('admin-price-sheets-list');
      if (!listEl) return;
      const imgs = Array.isArray(ps.images) ? ps.images : [];
      if (!imgs.length) {
        listEl.innerHTML = `<div class="sm:col-span-2 rounded-2xl border border-dashed border-champagne/30 bg-obsidian/60 p-5 text-center text-xs text-silver">Chưa có ảnh bảng giá nào. Bấm nút <strong class="text-champagne">Tải ảnh bảng giá lên</strong> ở góc phải để thêm ảnh chụp hoặc file thiết kế bảng giá in hình của tiệm.</div>`;
        return;
      }
      listEl.innerHTML = imgs.map((item, idx) => `
        <div class="overflow-hidden rounded-2xl border border-white/10 bg-obsidian/80 p-3">
          <div class="relative aspect-[4/3] overflow-hidden rounded-xl bg-carbon">
            <img src="${item.src}" alt="${escapeHtml(item.caption || '')}" class="h-full w-full object-contain" />
            <span class="absolute left-2 top-2 rounded-lg bg-obsidian/85 px-2 py-0.5 text-[10px] font-bold text-champagne">Bảng ${idx + 1}</span>
            <button type="button" data-del-price-sheet="${idx}" class="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-lg bg-red-500/90 text-white transition hover:bg-red-500" title="Xóa ảnh bảng giá">
              <i data-lucide="trash-2" class="h-3.5 w-3.5"></i>
            </button>
          </div>
          <div class="mt-2.5 flex items-center gap-2">
            <input type="text" data-caption-price-sheet="${idx}" value="${escapeHtml(item.caption || '')}" placeholder="Tên bảng giá (VD: Bảng giá in ảnh lẻ)..." class="w-full rounded-xl border border-white/15 bg-carbon px-2.5 py-1.5 text-base text-white outline-none focus:border-champagne sm:text-xs" />
          </div>
        </div>
      `).join('');

      listEl.querySelectorAll('[data-del-price-sheet]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-del-price-sheet'));
          appData.priceShowcase.images.splice(idx, 1);
          saveData();
          renderAll();
          showToast('Đã xóa ảnh bảng giá.');
        });
      });
      listEl.querySelectorAll('[data-caption-price-sheet]').forEach((inp) => {
        inp.addEventListener('change', () => {
          const idx = Number(inp.getAttribute('data-caption-price-sheet'));
          if (appData.priceShowcase.images[idx]) {
            appData.priceShowcase.images[idx].caption = inp.value.trim();
            saveData();
            renderPriceShowcase();
            showToast('Đã cập nhật tên bảng giá.');
          }
        });
      });
    }

    function renderAdminPromoList() {
      const listEl = document.getElementById('admin-promo-list');
      if (!listEl) return;
      const promos = appData.promotions || [];
      if (!promos.length) {
        listEl.innerHTML = `<p class="rounded-xl border border-dashed border-white/15 p-4 text-center text-xs text-silver">Chưa có khuyến mãi nào. Bấm "Thêm khuyến mãi" để tạo mới.</p>`;
        return;
      }
      if (!promos.some((p) => p.id === selectedPromoId)) {
        selectedPromoId = promos[0].id;
      }
      listEl.innerHTML = promos.map((p) => {
        const active = p.id === selectedPromoId;
        return `
          <div class="flex items-center justify-between gap-2 rounded-xl border p-2.5 transition ${active ? 'border-champagne bg-champagne/10' : 'border-white/10 bg-obsidian/50 hover:border-white/25'}">
            <button type="button" data-select-promo="${escapeHtml(p.id)}" class="min-w-0 flex-1 text-left">
              <div class="flex items-center gap-1.5">
                <span class="inline-block h-2 w-2 shrink-0 rounded-full ${p.active !== false ? 'bg-emerald-400' : 'bg-white/25'}"></span>
                <span class="truncate text-xs font-bold text-white">${escapeHtml(p.title)}</span>
              </div>
              <p class="mt-0.5 truncate pl-3.5 text-[11px] text-champagne/80">${escapeHtml(p.badge || 'Khuyến mãi')}</p>
            </button>
            <button type="button" data-toggle-promo="${escapeHtml(p.id)}" class="shrink-0 rounded-lg border px-2 py-1 text-[10px] font-bold transition ${p.active !== false ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300' : 'border-white/15 bg-white/5 text-silver'}">
              ${p.active !== false ? 'Đang bật' : 'Đang ẩn'}
            </button>
          </div>
        `;
      }).join('');

      listEl.querySelectorAll('[data-select-promo]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedPromoId = btn.getAttribute('data-select-promo');
          renderAdminPromoList();
          populatePromoEditor();
        });
      });
      listEl.querySelectorAll('[data-toggle-promo]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-toggle-promo');
          const p = appData.promotions.find((x) => x.id === id);
          if (!p) return;
          p.active = p.active === false ? true : false;
          saveData();
          renderAll();
          showToast(p.active ? 'Đã bật hiển thị khuyến mãi.' : 'Đã ẩn khuyến mãi này.');
        });
      });
    }

    function populatePromoEditor() {
      const p = (appData.promotions || []).find((x) => x.id === selectedPromoId);
      const form = document.getElementById('admin-promo-form');
      if (!form) return;
      if (!p) {
        document.getElementById('promo-badge-input').value = '';
        document.getElementById('promo-title-input').value = '';
        document.getElementById('promo-desc-input').value = '';
        document.getElementById('promo-cond-input').value = '';
        document.getElementById('promo-active-checkbox').checked = true;
        document.getElementById('promo-img-preview').innerHTML = 'Chưa có';
        return;
      }
      document.getElementById('promo-editor-heading').textContent = `Đang sửa: ${p.badge || 'Ưu đãi'}`;
      document.getElementById('promo-badge-input').value = p.badge || '';
      document.getElementById('promo-title-input').value = p.title || '';
      document.getElementById('promo-desc-input').value = p.description || '';
      document.getElementById('promo-cond-input').value = p.condition || '';
      document.getElementById('promo-active-checkbox').checked = p.active !== false;
      const prev = document.getElementById('promo-img-preview');
      prev.innerHTML = p.image
        ? `<img src="${p.image}" alt="" class="h-full w-full object-cover" />`
        : 'Chưa có';
    }

    function renderAdminCalcPrices() {
      const grid = document.getElementById('admin-calc-prices-grid');
      if (!grid) return;
      const prices = appData.calculatorPrices || DEFAULT_DATA.calculatorPrices;
      // In ảnh lẻ và Ép ảnh gỗ lấy giá từ "Bảng giá khách lẻ" bên dưới, không nhập ở đây nữa.
      const groups = [
        { key: 'khung_hinh', label: 'Trọn bộ Hình + Khung (VNĐ / bộ)' },
      ];
      const sizes = ['10x15', '13x18', '15x21', '20x30', '30x45', '40x60', '60x90'];
      grid.innerHTML = groups.map((g) => `
        <div class="rounded-xl border border-white/10 bg-obsidian/60 p-3">
          <p class="text-xs font-bold text-champagne">${g.label}</p>
          <div class="mt-2 grid grid-cols-2 gap-2">
            ${sizes.map((sz) => `
              <label class="block text-[11px] text-silver">
                <span>${CALC_SIZE_LABELS[sz]}</span>
                <input type="number" min="0" step="1000" data-cp-type="${g.key}" data-cp-size="${sz}" value="${Number((prices[g.key] && prices[g.key][sz]) || 0) || ''}" placeholder="0" class="mt-0.5 w-full rounded-lg border border-white/15 bg-carbon px-2 py-1.5 text-base text-white outline-none focus:border-champagne sm:text-xs" />
              </label>
            `).join('')}
          </div>
        </div>
      `).join('') + `
        <div class="rounded-xl border border-champagne/30 bg-obsidian/60 p-3">
          <p class="text-xs font-bold text-champagne">Chụp ảnh thẻ (VNĐ / 1 bộ)</p>
          <label class="mt-2 block text-[11px] text-silver">
            <span>Giá 1 bộ lấy liền</span>
            <input type="number" min="0" step="1000" data-cp-type="anh_the" data-cp-size="1bo" value="${Number((prices.anh_the && prices.anh_the['1bo']) || 25000)}" class="mt-0.5 w-full rounded-lg border border-white/15 bg-carbon px-2.5 py-2 text-base font-bold text-champagne outline-none focus:border-champagne sm:text-sm" />
          </label>
        </div>
      `;
    }

    function renderAdminRetailPrices() {
      const wrap = document.getElementById('admin-retail-prices-grid');
      if (!wrap) return;
      const rp = appData.retailPrices || DEFAULT_RETAIL_PRICES;
      wrap.innerHTML = `<table class="w-full min-w-[720px] text-xs">
        <thead><tr class="text-silver">
          <th class="sticky left-0 bg-surface px-2 py-2 text-left">Khổ</th>
          ${rp.finishes.map((f) => `<th class="px-1.5 py-2 text-left font-semibold">${escapeHtml(f)}</th>`).join('')}
        </tr></thead>
        <tbody>${rp.rows.map((r, ri) => `<tr>
          <td class="sticky left-0 bg-surface px-2 py-1 font-bold text-champagne">${escapeHtml(r.size)}</td>
          ${rp.finishes.map((_, fi) => `<td class="px-1 py-1"><input type="number" min="0" step="1" data-rp-row="${ri}" data-rp-col="${fi}" value="${r.prices[fi] || ''}" placeholder="—" class="w-full min-w-[78px] rounded-lg border border-white/15 bg-carbon px-2 py-1.5 text-base text-white outline-none focus:border-champagne sm:text-xs" /></td>`).join('')}
        </tr>`).join('')}</tbody>
      </table>`;
    }

    function renderStandeeCanvas(targetCanvas, urlText, scale = 1) {
      if (!targetCanvas) return;
      const w = 600 * scale;
      const h = 800 * scale;
      targetCanvas.width = w;
      targetCanvas.height = h;
      const ctx = targetCanvas.getContext('2d');
      const s = appData.store;
      const zaloDisplay = formatPhoneDisplay(s.zalo);

      // Background
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#0B0B0F');
      bg.addColorStop(0.5, '#141319');
      bg.addColorStop(1, '#08080B');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Gold outer border
      ctx.strokeStyle = '#E5B97A';
      ctx.lineWidth = 4 * scale;
      ctx.strokeRect(22 * scale, 22 * scale, w - 44 * scale, h - 44 * scale);
      ctx.strokeStyle = 'rgba(229,185,122,0.35)';
      ctx.lineWidth = 1.5 * scale;
      ctx.strokeRect(32 * scale, 32 * scale, w - 64 * scale, h - 64 * scale);

      // TG Monogram Badge
      ctx.fillStyle = '#E5B97A';
      ctx.beginPath();
      ctx.roundRect(w / 2 - 40 * scale, 56 * scale, 80 * scale, 52 * scale, 14 * scale);
      ctx.fill();
      ctx.fillStyle = '#060608';
      ctx.font = `800 ${28 * scale}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('TG', w / 2, 92 * scale);

      // Store Name
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 ${30 * scale}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText((s.name || 'Ảnh Màu Trường Giang').toUpperCase(), w / 2, 152 * scale);

      ctx.fillStyle = '#E5B97A';
      ctx.font = `600 ${16 * scale}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText('QUÉT MÃ XEM BẢNG GIÁ IN HÌNH & KHUYẾN MÃI', w / 2, 188 * scale);

      // QR White Card
      const qrBoxSize = 310 * scale;
      const qrX = (w - qrBoxSize) / 2;
      const qrY = 220 * scale;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(qrX, qrY, qrBoxSize, qrBoxSize, 22 * scale);
      ctx.fill();

      // Generate QR into hidden div and draw onto canvas
      if (window.QRCode) {
        const tmp = document.createElement('div');
        tmp.style.display = 'none';
        document.body.appendChild(tmp);
        try {
          new window.QRCode(tmp, {
            text: urlText || 'https://anhmautruonggiang.com',
            width: Math.round(260 * scale),
            height: Math.round(260 * scale),
            colorDark: '#060608',
            colorLight: '#FFFFFF',
            correctLevel: window.QRCode.CorrectLevel.H,
          });
          const qrCanvas = tmp.querySelector('canvas');
          if (qrCanvas) {
            ctx.drawImage(qrCanvas, qrX + 25 * scale, qrY + 25 * scale, 260 * scale, 260 * scale);
          }
        } catch (e) {}
        document.body.removeChild(tmp);
      }

      // Highlight Pill: Chụp ảnh thẻ 25.000đ/bộ
      ctx.fillStyle = 'rgba(229,185,122,0.16)';
      ctx.strokeStyle = '#E5B97A';
      ctx.lineWidth = 1.5 * scale;
      ctx.beginPath();
      ctx.roundRect(70 * scale, 562 * scale, w - 140 * scale, 64 * scale, 16 * scale);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F3D39C';
      ctx.font = `800 ${20 * scale}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText('CHỤP ẢNH THẺ LẤY LIỀN: 25.000đ / BỘ', w / 2, 592 * scale);
      ctx.fillStyle = '#D4D6DE';
      ctx.font = `500 ${13 * scale}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText('Chỉnh sửa ảnh chuyên nghiệp, chỉn chu • Trọn bộ Hình + Khung', w / 2, 614 * scale);

      // Contact footer
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 ${20 * scale}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(`Zalo HD: ${zaloDisplay}`, w / 2, 682 * scale);

      ctx.fillStyle = '#9CA3AF';
      ctx.font = `500 ${14 * scale}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(s.address || 'Xã Phước Hải, TP. Hồ Chí Minh', w / 2, 712 * scale, w * 0.9);
      ctx.fillStyle = '#E5B97A';
      ctx.font = `600 ${13 * scale}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText((urlText || '').replace(/^https?:\/\//, ''), w / 2, 744 * scale);
    }

    function refreshStandeePreview() {
      const inp = document.getElementById('standee-url-input');
      const canvas = document.getElementById('standee-preview-canvas');
      if (!inp || !canvas) return;
      if (!inp.value) {
        const autoUrl = (window.location.protocol === 'https:' && !window.location.hostname.includes('localhost'))
          ? window.location.origin
          : (appData.store.siteUrl || 'https://anhmautruonggiang.com');
        inp.value = autoUrl;
      }
      renderStandeeCanvas(canvas, inp.value.trim(), 1);
    }

    // Admin Modal
    window.__openAdminModalImpl = function openAdminModalImpl(initialTab = 'pricing') {
      const modal = document.getElementById('admin-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      document.getElementById('admin-pin-error').classList.add('hidden');
      const quickPub = document.getElementById('admin-quick-publish-btn');
      if (quickPub) {
        quickPub.classList.toggle('hidden', !adminUnlocked);
        quickPub.classList.toggle('inline-flex', adminUnlocked);
      }
      if (adminUnlocked) {
        document.getElementById('admin-pin-gate').classList.add('hidden');
        document.getElementById('admin-workspace').classList.remove('hidden');
        document.getElementById('admin-workspace').classList.add('flex');
        populateGithubForm();
        switchAdminTab(initialTab);
        renderAdminPriceSheets();
        renderAdminPromoList();
        populatePromoEditor();
        renderAdminServiceList();
        populateServiceEditor();
        populateStoreForm();
      } else {
        document.getElementById('admin-pin-gate').classList.remove('hidden');
        document.getElementById('admin-workspace').classList.add('hidden');
        document.getElementById('admin-workspace').classList.remove('flex');
        document.getElementById('admin-pin-input').value = '';
        document.getElementById('admin-pin-input').focus();
        window.__pendingAdminTab = initialTab;
      }
      if (window.lucide) lucide.createIcons();
    }

    window.__closeAdminModalImpl = function closeAdminModalImpl() {
      const modal = document.getElementById('admin-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      resetArmed = false;
      document.getElementById('reset-data-btn').textContent = 'Đặt lại mặc định';
    }

    function switchAdminTab(tabName) {
      document.querySelectorAll('.admin-tab').forEach((btn) => {
        const active = btn.getAttribute('data-admin-tab') === tabName;
        btn.classList.toggle('admin-tab-active', active);
        btn.classList.toggle('bg-white/5', !active);
        btn.classList.toggle('text-silver', !active);
      });
      document.querySelectorAll('.admin-panel').forEach((panel) => {
        panel.classList.add('hidden');
      });
      const target = document.getElementById(`admin-panel-${tabName}`);
      if (target) target.classList.remove('hidden');
      if (tabName === 'vercel') refreshStandeePreview();
    }

    function renderAdminServiceList() {
      const list = document.getElementById('admin-service-list');
      list.innerHTML = appData.services.map((s) => {
        const active = s.id === selectedServiceId;
        const count = (s.images || []).length;
        return `
          <button type="button" data-select-svc="${escapeHtml(s.id)}" class="admin-svc-item flex shrink-0 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition lg:w-full ${active ? 'border-champagne bg-champagne text-obsidian' : 'border-white/10 bg-surface text-white/85 hover:bg-white/10'}">
            <span class="whitespace-nowrap lg:truncate">${escapeHtml(s.title)}</span>
            <span class="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] ${active ? 'bg-obsidian/20 text-obsidian' : 'bg-white/10 text-silver'}">${count}</span>
          </button>
        `;
      }).join('');

      document.querySelectorAll('.admin-svc-item').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedServiceId = btn.getAttribute('data-select-svc');
          renderAdminServiceList();
          populateServiceEditor();
        });
      });
    }

    function populateServiceEditor() {
      let svc = appData.services.find((s) => s.id === selectedServiceId);
      if (!svc && appData.services.length) {
        svc = appData.services[0];
        selectedServiceId = svc.id;
      }
      if (!svc) return;

      document.getElementById('editor-heading').textContent = `Đang sửa: ${svc.title}`;
      document.getElementById('edit-title').value = svc.title || '';
      document.getElementById('edit-category').value = svc.category || 'photo';
      document.getElementById('edit-price').value = svc.price || '';
      document.getElementById('edit-unit').value = svc.unit || '';
      document.getElementById('edit-desc').value = svc.description || '';

      renderEditorPhotoGrid(svc);
    }

    function renderEditorPhotoGrid(svc) {
      const grid = document.getElementById('edit-photo-grid');
      const imgs = svc.images || [];
      if (!imgs.length) {
        grid.innerHTML = `<p class="col-span-full py-2 text-center text-xs italic text-silver">Chưa có ảnh nào. Bấm "Chọn ảnh up lên" để thêm ảnh sản phẩm thật của tiệm.</p>`;
        return;
      }
      grid.innerHTML = imgs.map((src, idx) => `
        <div class="group relative aspect-square overflow-hidden rounded-xl border border-white/10 bg-obsidian">
          ${isVideoSrc(src)
            ? `<div class="flex h-full w-full flex-col items-center justify-center gap-1 bg-surface text-champagne"><i data-lucide="video" class="h-6 w-6"></i><span class="text-[10px] font-bold">Video</span></div>`
            : `<img src="${src}" alt="Ảnh mẫu ${idx + 1}" class="h-full w-full object-cover" />`}
          <button type="button" data-remove-img="${idx}" aria-label="Xóa ảnh" class="remove-svc-img-btn absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-obsidian/85 text-white transition hover:bg-red-600">
            <i data-lucide="x" class="h-3.5 w-3.5"></i>
          </button>
          ${idx === 0 ? '<span class="absolute bottom-1 left-1 rounded bg-champagne px-1.5 py-0.5 text-[9px] font-bold text-obsidian">Ảnh bìa</span>' : ''}
        </div>
      `).join('');

      document.querySelectorAll('.remove-svc-img-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-remove-img'));
          svc.images.splice(i, 1);
          saveData();
          renderAll();
          showToast('Đã xóa ảnh khỏi dịch vụ.');
        });
      });

      if (window.lucide) lucide.createIcons();
    }

    function populateStoreForm() {
      const s = appData.store;
      document.getElementById('store-name-input').value = s.name || '';
      document.getElementById('store-location-input').value = s.location || '';
      document.getElementById('store-slogan-input').value = s.slogan || '';
      document.getElementById('store-address-input').value = s.address || '';
      document.getElementById('store-hours-input').value = s.hours || '';
      document.getElementById('store-zalo-input').value = s.zalo || '';
      document.getElementById('store-gmail-input').value = s.gmail || '';
      document.getElementById('store-fb-input').value = s.facebook || '';
      document.getElementById('store-maps-input').value = s.mapsUrl || '';
      document.getElementById('store-video-input').value = s.videoUrl || '';
      document.getElementById('store-pin-input').value = '';

      const wrap = document.getElementById('hero-photo-preview-wrap');
      const removeBtn = document.getElementById('remove-hero-photo-btn');
      if (s.heroImage) {
        document.getElementById('hero-photo-preview').src = s.heroImage;
        wrap.classList.remove('hidden');
        removeBtn.classList.remove('hidden');
      } else {
        wrap.classList.add('hidden');
        removeBtn.classList.add('hidden');
      }
    }

    function downloadFile(filename, content, mimeType) {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function exportVercelIndexHtml() {
      const docClone = document.documentElement.cloneNode(true);
      docClone.querySelectorAll('#modal-service optgroup').forEach(group => group.remove());
      const toast = docClone.querySelector('#toast');
      if (toast) { toast.classList.add('hidden'); toast.classList.remove('flex'); }
      const adminModal = docClone.querySelector('#admin-modal');
      if (adminModal) adminModal.remove();
      docClone.querySelectorAll('script[data-site-admin]').forEach((s) => s.remove());
      // Trang trí theo mùa (giang-sinh.js, nam-moi.js) thêm vào: không lưu vào tệp xuất, để hết mùa web tự về như cũ
      docClone.querySelectorAll('[data-noel], [data-nam-moi], [data-hieu-ung]').forEach((el) => el.remove());
      docClone.classList.remove('noel-cuon', 'nm-cuon');
      const adminCtrls = docClone.querySelector('#admin-session-controls');
      if (adminCtrls) { adminCtrls.classList.add('hidden'); adminCtrls.classList.remove('flex'); }
      const qPriceBtn = docClone.querySelector('#quick-upload-price-btn');
      if (qPriceBtn) { qPriceBtn.classList.add('hidden'); qPriceBtn.classList.remove('inline-flex'); }
      const qPromoBtn = docClone.querySelector('#quick-manage-promo-btn');
      if (qPromoBtn) { qPromoBtn.classList.add('hidden'); qPromoBtn.classList.remove('inline-flex'); }
      const qPubClone = docClone.querySelector('#admin-quick-publish-btn');
      if (qPubClone) { qPubClone.classList.add('hidden'); qPubClone.classList.remove('inline-flex'); }
      const ghTokClone = docClone.querySelector('#gh-token-input');
      if (ghTokClone) { ghTokClone.value = ''; ghTokClone.removeAttribute('value'); }
      const bookingModal = docClone.querySelector('#booking-modal');
      if (bookingModal) { bookingModal.classList.add('hidden'); bookingModal.classList.remove('flex'); }
      const lightboxModal = docClone.querySelector('#lightbox-modal');
      if (lightboxModal) { lightboxModal.classList.add('hidden'); lightboxModal.classList.remove('flex'); }
      docClone.querySelectorAll('.reveal').forEach((el) => el.classList.remove('is-visible'));
      const faqClone = docClone.querySelector('#faq-list');
      if (faqClone) { faqClone.removeAttribute('data-rendered'); faqClone.innerHTML = ''; }
      const qrClone = docClone.querySelector('#contact-zalo-qr-wrap');
      if (qrClone) { qrClone.innerHTML = ''; }

      const dataScript = docClone.querySelector('#default-data-script');
      if (dataScript) {
        const safeJson = JSON.stringify(appData, null, 2).replace(/<\/script/gi, '<\\/script');
        dataScript.textContent = `\n    const DEFAULT_DATA = ${safeJson};\n  `;
      }
      const htmlContent = '<!DOCTYPE html>\n' + docClone.outerHTML;
      downloadFile('index.html', htmlContent, 'text/html;charset=utf-8');
      showToast('Đã tải file index.html sẵn sàng đưa lên Vercel!');
    }

  window.__renderAdminAll = function () {
    renderAdminPriceSheets();
    renderAdminPromoList();
    populatePromoEditor();
    renderAdminCalcPrices();
    renderAdminRetailPrices();
    renderAdminServiceList();
    populateServiceEditor();
    populateStoreForm();
    refreshStandeePreview();
  };

  window.__initSiteAdmin = function () {
    if (!document.getElementById('admin-modal')) {
      const wrap = document.createElement('div');
      wrap.innerHTML = ADMIN_MODAL_HTML;
      while (wrap.firstChild) {
        document.body.appendChild(wrap.firstChild);
      }
      if (window.lucide) lucide.createIcons();
    }

      document.getElementById('close-admin-btn').addEventListener('click', closeAdminModal);
      document.getElementById('admin-modal').addEventListener('click', (e) => {
        if (e.target.id === 'admin-modal') closeAdminModal();
      });

      document.getElementById('admin-pin-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const entered = document.getElementById('admin-pin-input').value.trim();
        if (await checkPin(entered)) {
          adminUnlocked = true;
          populateGithubForm();
          const quickPub = document.getElementById('admin-quick-publish-btn');
          if (quickPub) { quickPub.classList.remove('hidden'); quickPub.classList.add('inline-flex'); }
          syncAdminHeaderVisibility();
          document.getElementById('admin-pin-gate').classList.add('hidden');
          document.getElementById('admin-workspace').classList.remove('hidden');
          document.getElementById('admin-workspace').classList.add('flex');
          switchAdminTab(window.__pendingAdminTab || 'services');
          renderAll();
          showToast('Đã đăng nhập quyền Admin!');
        } else {
          document.getElementById('admin-pin-error').classList.remove('hidden');
        }
      });

      document.querySelectorAll('.admin-tab').forEach((btn) => {
        btn.addEventListener('click', () => switchAdminTab(btn.getAttribute('data-admin-tab')));
      });

      document.getElementById('admin-add-service-btn').addEventListener('click', () => {
        const newId = 'dich-vu-' + Date.now();
        appData.services.push({
          id: newId,
          category: 'photo',
          title: 'Dịch vụ mới',
          price: '',
          unit: '',
          description: 'Nhập mô tả dịch vụ của tiệm tại đây.',
          icon: 'sparkles',
          images: [],
        });
        selectedServiceId = newId;
        saveData();
        renderAll();
        showToast('Đã thêm dịch vụ mới.');
      });

      document.getElementById('admin-delete-service-btn').addEventListener('click', () => {
        if (appData.services.length <= 1) {
          showToast('Cần giữ lại ít nhất 1 dịch vụ.');
          return;
        }
        appData.services = appData.services.filter((s) => s.id !== selectedServiceId);
        selectedServiceId = appData.services[0].id;
        saveData();
        renderAll();
        showToast('Đã xóa dịch vụ.');
      });

      document.getElementById('admin-service-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const svc = appData.services.find((s) => s.id === selectedServiceId);
        if (!svc) return;
        svc.title = document.getElementById('edit-title').value.trim() || svc.title;
        svc.category = document.getElementById('edit-category').value;
        svc.price = document.getElementById('edit-price').value.trim();
        svc.unit = document.getElementById('edit-unit').value.trim();
        svc.description = document.getElementById('edit-desc').value.trim();
        saveData();
        renderAll();
        showToast(`Đã lưu "${svc.title}".`);
      });

      document.getElementById('edit-photo-upload').addEventListener('change', async (e) => {
        const files = Array.from(e.target.files || []);
        const svc = appData.services.find((s) => s.id === selectedServiceId);
        if (!files.length || !svc) return;
        for (const file of files) {
          try {
            const dataUrl = await compressImageFile(file, 960, 0.78);
            svc.images.push(dataUrl);
          } catch (err) {}
        }
        e.target.value = '';
        saveData();
        renderAll();
        showToast(`Đã tải lên ${files.length} ảnh cho "${svc.title}".`);
      });

      document.getElementById('hero-photo-upload').addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          appData.store.heroImage = await compressImageFile(file, 1200, 0.8);
          saveData();
          renderAll();
          showToast('Đã cập nhật ảnh bìa 3D trang chủ!');
        } catch (err) {}
        e.target.value = '';
      });

      document.getElementById('remove-hero-photo-btn').addEventListener('click', () => {
        appData.store.heroImage = '';
        saveData();
        renderAll();
        showToast('Đã gỡ ảnh bìa trang chủ.');
      });

      document.getElementById('admin-store-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        appData.store.name = document.getElementById('store-name-input').value.trim() || 'Ảnh Màu Trường Giang';
        appData.store.location = document.getElementById('store-location-input').value.trim();
        appData.store.slogan = document.getElementById('store-slogan-input').value.trim() || 'In một tấm hình, lưu nghìn kỷ niệm';
        appData.store.address = document.getElementById('store-address-input').value.trim();
        appData.store.hours = document.getElementById('store-hours-input').value.trim();
        appData.store.zalo = document.getElementById('store-zalo-input').value.trim() || '0888191504';
        appData.store.gmail = document.getElementById('store-gmail-input').value.trim() || 'gtran1206@gmail.com';
        appData.store.facebook = document.getElementById('store-fb-input').value.trim();
        appData.store.mapsUrl = document.getElementById('store-maps-input').value.trim();
        appData.store.videoUrl = document.getElementById('store-video-input').value.trim();
        const newPin = document.getElementById('store-pin-input').value.trim();
        if (newPin) {
          const h = await hashPin(newPin);
          if (h) {
            appData.pinHash = h;
            delete appData.pin;
          } else {
            showToast('Trình duyệt này không đổi được PIN. Hãy mở web bằng đường link https để đổi.');
          }
        }
        saveData();
        renderAll();
        showToast('Đã lưu thông tin tiệm!');
      });

      document.getElementById('export-vercel-html-btn').addEventListener('click', exportVercelIndexHtml);

      document.getElementById('export-json-btn').addEventListener('click', () => {
        downloadFile('anh-mau-truong-giang-data.json', JSON.stringify(appData, null, 2), 'application/json');
        showToast('Đã xuất file sao lưu anh-mau-truong-giang-data.json!');
      });

      document.getElementById('import-json-input').addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          try {
            const parsed = JSON.parse(ev.target.result);
            if (parsed && parsed.store && Array.isArray(parsed.services)) {
              appData = normalizeAppData(parsed);
              selectedServiceId = appData.services[0] ? appData.services[0].id : null;
              selectedPromoId = appData.promotions[0] ? appData.promotions[0].id : null;
              saveData();
              renderAll();
              showToast('Đã nạp lại dữ liệu từ file JSON!');
            } else {
              showToast('File JSON không đúng định dạng dữ liệu tiệm.');
            }
          } catch (err) {
            showToast('Không đọc được file JSON này.');
          }
        };
        reader.readAsText(file);
        e.target.value = '';
      });

      document.getElementById('admin-price-img-upload').addEventListener('change', async (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        if (!appData.priceShowcase) appData.priceShowcase = clone(DEFAULT_DATA.priceShowcase);
        if (!Array.isArray(appData.priceShowcase.images)) appData.priceShowcase.images = [];
        for (const file of files) {
          try {
            const dataUrl = await compressImageFile(file, 2000, 0.90);
            const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
            appData.priceShowcase.images.push({
              src: dataUrl,
              caption: cleanName || `Bảng giá in hình #${appData.priceShowcase.images.length + 1}`,
            });
          } catch (err) {}
        }
        e.target.value = '';
        saveData();
        renderAll();
        showToast(`Đã tải lên ${files.length} ảnh bảng giá in hình sắc nét!`);
      });

      document.getElementById('admin-price-meta-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (!appData.priceShowcase) appData.priceShowcase = clone(DEFAULT_DATA.priceShowcase);
        appData.priceShowcase.title = document.getElementById('price-showcase-title-input').value.trim() || 'Bảng giá in ảnh và ép gỗ';
        appData.priceShowcase.note = document.getElementById('price-showcase-note-input').value.trim();
        saveData();
        renderAll();
        showToast('Đã lưu tiêu đề & ghi chú bảng giá.');
      });

      document.getElementById('admin-add-promo-btn').addEventListener('click', () => {
        if (!Array.isArray(appData.promotions)) appData.promotions = [];
        const newPromo = {
          id: 'km-' + Date.now(),
          badge: 'ƯU ĐÃI MỚI',
          title: 'Chương trình khuyến mãi mới',
          description: 'Nhập nội dung khuyến mãi của tiệm tại đây.',
          condition: 'Áp dụng tại tiệm & qua Zalo',
          active: true,
          image: '',
        };
        appData.promotions.unshift(newPromo);
        selectedPromoId = newPromo.id;
        saveData();
        renderAll();
        showToast('Đã thêm khuyến mãi mới, hãy điền nội dung và bấm Lưu.');
      });

      document.getElementById('admin-promo-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const p = (appData.promotions || []).find((x) => x.id === selectedPromoId);
        if (!p) return;
        p.badge = document.getElementById('promo-badge-input').value.trim() || 'KHUYẾN MÃI';
        p.title = document.getElementById('promo-title-input').value.trim() || p.title;
        p.description = document.getElementById('promo-desc-input').value.trim();
        p.condition = document.getElementById('promo-cond-input').value.trim();
        p.active = document.getElementById('promo-active-checkbox').checked;
        saveData();
        renderAll();
        showToast('Đã lưu chương trình khuyến mãi!');
      });

      document.getElementById('admin-delete-promo-btn').addEventListener('click', () => {
        if (!selectedPromoId || !Array.isArray(appData.promotions)) return;
        appData.promotions = appData.promotions.filter((x) => x.id !== selectedPromoId);
        selectedPromoId = appData.promotions[0] ? appData.promotions[0].id : null;
        saveData();
        renderAll();
        showToast('Đã xóa chương trình khuyến mãi.');
      });

      document.getElementById('promo-img-upload').addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        const p = (appData.promotions || []).find((x) => x.id === selectedPromoId);
        if (!file || !p) return;
        try {
          p.image = await compressImageFile(file, 1080, 0.82);
          saveData();
          renderAll();
          showToast('Đã tải ảnh banner cho khuyến mãi!');
        } catch (err) {}
        e.target.value = '';
      });

      document.getElementById('promo-img-remove-btn').addEventListener('click', () => {
        const p = (appData.promotions || []).find((x) => x.id === selectedPromoId);
        if (!p) return;
        p.image = '';
        saveData();
        renderAll();
        showToast('Đã gỡ ảnh banner khuyến mãi.');
      });

      // Admin Calculator Prices Save
      document.getElementById('admin-calc-prices-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (!appData.calculatorPrices) appData.calculatorPrices = clone(DEFAULT_DATA.calculatorPrices);
        document.querySelectorAll('[data-cp-type]').forEach((inp) => {
          const t = inp.getAttribute('data-cp-type');
          const sz = inp.getAttribute('data-cp-size');
          if (!appData.calculatorPrices[t]) appData.calculatorPrices[t] = {};
          appData.calculatorPrices[t][sz] = Math.max(0, parseInt(inp.value, 10) || 0);
        });
        saveData();
        renderCalculator();
        showToast('Đã lưu đơn giá cho công cụ ước tính nhanh!');
      });

      // Lưu bảng giá khách lẻ
      document.getElementById('admin-retail-prices-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (!appData.retailPrices) appData.retailPrices = clone(DEFAULT_RETAIL_PRICES);
        document.querySelectorAll('[data-rp-row]').forEach((inp) => {
          const row = appData.retailPrices.rows[Number(inp.getAttribute('data-rp-row'))];
          if (!row) return;
          const v = parseInt(inp.value, 10);
          row.prices[Number(inp.getAttribute('data-rp-col'))] = v > 0 ? v : null;
        });
        saveData();
        renderAll();
        showToast('Đã lưu bảng giá. Bấm "Cập nhật thẳng lên web" để khách thấy giá mới.');
      });

      // Admin Before / After photo uploads
      const bindBaUpload = (inputId, group, side, label) => {
        const el = document.getElementById(inputId);
        if (!el) return;
        el.addEventListener('change', async (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          try {
            if (!appData.beforeAfter) appData.beforeAfter = clone(DEFAULT_DATA.beforeAfter);
            if (!appData.beforeAfter[group]) appData.beforeAfter[group] = {};
            appData.beforeAfter[group][side] = await compressImageFile(file, 1200, 0.84);
            if (Array.isArray(appData.beforeAfter[group].samples) && appData.beforeAfter[group].samples[0]) {
              appData.beforeAfter[group].samples[0][side] = appData.beforeAfter[group][side];
            }
            saveData();
            renderBeforeAfter();
            showToast(`Đã cập nhật ${label}!`);
          } catch (err) {}
          e.target.value = '';
        });
      };
      bindBaUpload('ba-id-before-upload', 'idphoto', 'before', 'ảnh TRƯỚC (Ảnh thẻ)');
      bindBaUpload('ba-id-after-upload', 'idphoto', 'after', 'ảnh SAU (Ảnh thẻ)');
      bindBaUpload('ba-restore-before-upload', 'restore', 'before', 'ảnh TRƯỚC (Phục hồi)');
      bindBaUpload('ba-restore-after-upload', 'restore', 'after', 'ảnh SAU (Phục hồi)');

      // Admin Zalo QR upload
      document.getElementById('zalo-qr-upload').addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          appData.store.zaloQrImage = await compressImageFile(file, 600, 0.88);
          saveData();
          renderContactQrAndCall();
          showToast('Đã cập nhật ảnh mã QR Zalo riêng của tiệm!');
        } catch (err) {}
        e.target.value = '';
      });
      document.getElementById('remove-zalo-qr-btn').addEventListener('click', () => {
        appData.store.zaloQrImage = '';
        saveData();
        renderContactQrAndCall();
        showToast('Đã chuyển về mã QR Zalo tự động.');
      });

      // Admin Counter Standee QR generator
      document.getElementById('refresh-standee-btn').addEventListener('click', () => {
        const inp = document.getElementById('standee-url-input');
        if (inp && inp.value.trim()) {
          appData.store.siteUrl = inp.value.trim();
          saveData();
        }
        refreshStandeePreview();
        showToast('Đã cập nhật xem trước tấm QR tại quầy!');
      });
      document.getElementById('download-standee-png-btn').addEventListener('click', () => {
        const inp = document.getElementById('standee-url-input');
        const url = (inp && inp.value.trim()) || appData.store.siteUrl || 'https://anhmautruonggiang.com';
        appData.store.siteUrl = url;
        saveData();
        const hiRes = document.createElement('canvas');
        renderStandeeCanvas(hiRes, url, 2);
        const a = document.createElement('a');
        a.href = hiRes.toDataURL('image/png');
        a.download = 'tam-qr-bang-gia-anh-mau-truong-giang.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast('Đã tải ảnh tấm QR nét cao (1200×1600px) sẵn sàng in tại tiệm!');
      });

      // GitHub 1-Click Auto-Publish listeners
      const quickPubBtn = document.getElementById('admin-quick-publish-btn');
      if (quickPubBtn) quickPubBtn.addEventListener('click', publishDataToGithub);

      const ghPubBtn = document.getElementById('gh-publish-now-btn');
      if (ghPubBtn) ghPubBtn.addEventListener('click', publishDataToGithub);

      const ghForm = document.getElementById('github-sync-form');
      if (ghForm) {
        ghForm.addEventListener('submit', (e) => {
          e.preventDefault();
          saveGithubConfig({
            owner: document.getElementById('gh-owner-input').value.trim() || 'Yanghii',
            repo: document.getElementById('gh-repo-input').value.trim() || 'anhmautruonggiang',
            branch: document.getElementById('gh-branch-input').value.trim() || 'main',
            token: document.getElementById('gh-token-input').value.trim(),
          });
          setGhStatus('Đã lưu cấu hình GitHub trên thiết bị này. Giờ bạn có thể bấm "Cập nhật thẳng lên web ngay" bất cứ lúc nào!', 'success');
          showToast('Đã lưu cấu hình GitHub!');
        });
      }

      const ghClearBtn = document.getElementById('gh-clear-token-btn');
      if (ghClearBtn) {
        ghClearBtn.addEventListener('click', () => {
          const cfg = loadGithubConfig();
          cfg.token = '';
          saveGithubConfig(cfg);
          document.getElementById('gh-token-input').value = '';
          setGhStatus('Đã xóa mã khóa GitHub khỏi trình duyệt này.', 'info');
          showToast('Đã xóa mã khóa GitHub.');
        });
      }

      document.getElementById('reset-data-btn').addEventListener('click', (e) => {
        if (!resetArmed) {
          resetArmed = true;
          e.target.textContent = 'Bấm lại lần nữa để xác nhận đặt lại';
          return;
        }
        resetArmed = false;
        e.target.textContent = 'Đặt lại mặc định';
        appData = clone(DEFAULT_DATA);
        selectedServiceId = appData.services[0].id;
        saveData();
        renderAll();
        showToast('Đã khôi phục dữ liệu mặc định.');
      });
  };
})();
