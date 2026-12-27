// ===== Đọc/ghi PNG và ZIP, không cần thư viện ngoài =====
const crcTable = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc32 = (u8, c = 0) => { c = ~c; for (let i = 0; i < u8.length; i++) c = crcTable[(c ^ u8[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
const pause = () => new Promise(r => setTimeout(r));

// Ghi PNG theo từng dải ngang nên ảnh rất lớn vẫn không bị giới hạn canvas.
// getRows(y, n) trả về RGBA; channels = 3 (đặc) hoặc 4 (trong suốt)
async function encodePNG(w, h, channels, getRows, onProgress) {
  const parts = [], chunk = (type, data) => {
    const b = new Uint8Array(data.length + 12), v = new DataView(b.buffer);
    v.setUint32(0, data.length); for (let i = 0; i < 4; i++) b[4 + i] = type.charCodeAt(i);
    b.set(data, 8); v.setUint32(data.length + 8, crc32(b.subarray(4, data.length + 8))); parts.push(b);
  };
  parts.push(Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10));
  const hd = new Uint8Array(13), hv = new DataView(hd.buffer);
  hv.setUint32(0, w); hv.setUint32(4, h); hd[8] = 8; hd[9] = channels === 4 ? 6 : 2; chunk('IHDR', hd);
  chunk('sRGB', Uint8Array.of(0));
  const cs = new CompressionStream('deflate'), wr = cs.writable.getWriter();
  const reading = (async () => { const rd = cs.readable.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; chunk('IDAT', value); } })();
  const stride = w * channels, step = Math.max(8, Math.min(512, Math.floor(3e6 / w)));
  let prev = new Uint8Array(stride), cur = new Uint8Array(stride);
  for (let y = 0; y < h; y += step) {
    const n = Math.min(step, h - y), px = await getRows(y, n), out = new Uint8Array(n * (stride + 1));
    for (let r = 0, o = 0, p = r * w * 4; r < n; r++) {
      if (channels === 4) cur.set(px.subarray(p, p += w * 4));
      else for (let i = 0; i < stride; i += 3, p += 4) { cur[i] = px[p]; cur[i + 1] = px[p + 1]; cur[i + 2] = px[p + 2]; }
      out[o++] = 4; // bộ lọc Paeth
      for (let i = 0; i < stride; i++) {
        const a = i >= channels ? cur[i - channels] : 0, b = prev[i], c = i >= channels ? prev[i - channels] : 0;
        const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
        out[o++] = cur[i] - (pa <= pb && pa <= pc ? a : pb <= pc ? b : c);
      }
      [prev, cur] = [cur, prev];
    }
    await wr.write(out); onProgress?.((y + n) / h); await pause();
  }
  await wr.close(); await reading; chunk('IEND', new Uint8Array(0));
  return new Blob(parts, { type: 'image/png' });
}

// ZIP không nén (PNG vốn đã nén). files: [{name, blob}]
async function makeZip(files) {
  const enc = new TextEncoder(), body = [], dir = []; let at = 0;
  for (const f of files) {
    const data = new Uint8Array(await f.blob.arrayBuffer()), name = enc.encode(f.name), crc = f.crc = crc32(data);
    const head = (sig, extra) => { const b = new Uint8Array(extra + name.length), v = new DataView(b.buffer); v.setUint32(0, sig, true); return [b, v]; };
    const common = (v, o) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 8, 0x21, true); v.setUint32(o + 10, crc, true); v.setUint32(o + 14, data.length, true); v.setUint32(o + 18, data.length, true); v.setUint16(o + 22, name.length, true); };
    const [l, lv] = head(0x04034b50, 30); common(lv, 4); l.set(name, 30);
    const [c, cv] = head(0x02014b50, 46); cv.setUint16(4, 20, true); common(cv, 6); cv.setUint32(42, at, true); c.set(name, 46);
    body.push(l, f.blob); dir.push(c); at += l.length + data.length;
  }
  const size = dir.reduce((a, b) => a + b.length, 0), e = new Uint8Array(22), v = new DataView(e.buffer);
  v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, size, true); v.setUint32(16, at, true);
  return new Blob([...body, ...dir, e], { type: 'application/zip' });
}
async function readZip(blob) {
  const u = new Uint8Array(await blob.arrayBuffer()), v = new DataView(u.buffer), out = [];
  let e = u.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('File ZIP bị hỏng');
  for (let n = v.getUint16(e + 10, true), p = v.getUint32(e + 16, true); n--;) {
    const method = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), at = v.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl)), crc = v.getUint32(p + 16, true);
    p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    if (name.endsWith('/') || /(^|\/)(\.|__MACOSX)/.test(name)) continue;
    const s = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), raw = u.subarray(s, s + size);
    const type = /\.jpe?g$/i.test(name) ? 'image/jpeg' : /\.webp$/i.test(name) ? 'image/webp' : /\.png$/i.test(name) ? 'image/png' : '';
    const data = method === 8 ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob() : new Blob([raw]);
    out.push({ name, crc, blob: new Blob([data], { type }) });
  }
  return out;
}
