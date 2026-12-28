// ===== CUỐN SÁCH LẬT 3D: dùng cho màn hình đầu và nút Xem thử =====
class Book {
  constructor(el, { count, paint, onTurn }) { // paint(i, pxRộngMộtTrang) -> { L: canvas|null, R: canvas|null }
    Object.assign(this, { el, count, paint, onTurn, i: 0, busy: false });
    el.classList.add('book'); el.innerHTML = '<div class="half l"></div><div class="half r"></div>';
    [this.l, this.r] = el.children;
  }
  fill(box, c) { box.replaceChildren(...(c ? [c] : [])); box.classList.toggle('empty', !c); }
  async show(i) { this.i = i; const f = await this.paint(i); this.fill(this.l, f.L); this.fill(this.r, f.R); this.el.dataset.closed = f.L ? '' : '1'; this.onTurn?.(i); }
  async go(i) {
    if (this.busy || i === this.i || i < 0 || i >= this.count()) return; this.busy = true;
    try {
      const fwd = i > this.i, [a, b] = [await this.paint(this.i), await this.paint(i)];
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return await this.show(i);
      const leaf = document.createElement('div'), F = document.createElement('div'), B = document.createElement('div'); leaf.className = 'leaf ' + (fwd ? 'fwd' : 'back'); F.className = 'face'; B.className = 'face rear'; leaf.append(F, B);
      this.fill(this.l, fwd ? a.L : b.L); this.fill(this.r, fwd ? b.R : a.R); F.append(fwd ? a.R : a.L || ''); B.append((fwd ? b.L : b.R) || '');
      this.el.append(leaf); this.el.dataset.closed = b.L ? '' : '1'; this.i = i; this.onTurn?.(i);
      await leaf.animate([{ transform: 'rotateY(0)' }, { transform: `rotateY(${fwd ? -180 : 180}deg)` }], { duration: 950, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'forwards' }).finished.catch(() => {});
      if (fwd) this.fill(this.l, b.L); else this.fill(this.r, b.R); leaf.remove();
    } finally { this.busy = false; }
  }
}
// Cắt một trang đôi đã vẽ thành nửa trái, nửa phải
function halves(p, sp, i, photoOf, imgOf, pageW) {
  const g = geoOf(p, sp), dpr = Math.min(2, devicePixelRatio || 1), one = x => { const c = document.createElement('canvas'); paintSpread(c.getContext('2d'), p, sp, i, photoOf, imgOf, { x, y: 0, w: g.W, h: g.H }, pageW * dpr); return c; };
  return { L: isCover(sp) ? null : one(0), R: one(g.W + g.spine) };
}
