import { first } from './admin_db.js';

// photos (stored in 60 KB pieces, D1 limits a statement to 100 KB)
// Checks the file structure, not just the first bytes.
export const imgInfo = (u) => {
  const n = u.length,
    dv = new DataView(u.buffer, u.byteOffset, n),
    tag = (o, l) => String.fromCharCode(...u.subarray(o, o + l));
  let r = null;
  if (
    n > 33 &&
    u[0] === 0x89 &&
    tag(1, 3) === 'PNG' &&
    u[4] === 0x0d &&
    u[5] === 0x0a &&
    u[6] === 0x1a &&
    u[7] === 0x0a &&
    tag(12, 4) === 'IHDR' &&
    dv.getUint32(8) === 13 &&
    tag(n - 8, 4) === 'IEND'
  )
    r = { mime: 'image/png', ext: 'png', w: dv.getUint32(16), h: dv.getUint32(20) };
  else if (n > 4 && u[0] === 0xff && u[1] === 0xd8 && u[2] === 0xff) {
    let o = 2,
      e = n;
    while (e > 2 && u[e - 1] === 0) e--;
    if (!(u[e - 2] === 0xff && u[e - 1] === 0xd9)) return null;
    while (o + 4 < n) {
      if (u[o] !== 0xff) {
        o++;
        continue;
      }
      const m = u[o + 1];
      if (m === 0xff) {
        o++;
        continue;
      }
      if (m === 0xd8 || (m >= 0xd0 && m <= 0xd7) || m === 0x01 || m === 0) {
        o += 2;
        continue;
      }
      const len = dv.getUint16(o + 2);
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) {
        r = { mime: 'image/jpeg', ext: 'jpg', h: dv.getUint16(o + 5), w: dv.getUint16(o + 7) };
        break;
      }
      if (m === 0xda) break;
      o += 2 + len;
    }
  } else if (n > 10 && (tag(0, 6) === 'GIF87a' || tag(0, 6) === 'GIF89a') && u[n - 1] === 0x3b)
    r = { mime: 'image/gif', ext: 'gif', w: dv.getUint16(6, true), h: dv.getUint16(8, true) };
  else if (n > 30 && tag(0, 4) === 'RIFF' && tag(8, 4) === 'WEBP' && Math.abs(dv.getUint32(4, true) + 8 - n) <= 1) {
    const t = tag(12, 4);
    if (t === 'VP8X')
      r = { w: 1 + (u[24] | (u[25] << 8) | (u[26] << 16)), h: 1 + (u[27] | (u[28] << 8) | (u[29] << 16)) };
    else if (t === 'VP8L' && u[20] === 0x2f) {
      const b = dv.getUint32(21, true);
      r = { w: 1 + (b & 0x3fff), h: 1 + ((b >> 14) & 0x3fff) };
    } else if (t === 'VP8 ' && u[23] === 0x9d && u[24] === 0x01 && u[25] === 0x2a)
      r = { w: dv.getUint16(26, true) & 0x3fff, h: dv.getUint16(28, true) & 0x3fff };
    if (r) r = { mime: 'image/webp', ext: 'webp', ...r };
  }
  return r && r.w > 0 && r.h > 0 && r.w <= 10000 && r.h <= 10000 ? r : null;
};
export const sniff = imgInfo;
// Article images: stored in D1, up to 700 KB each.
export const IMG_TYPES = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' };
export const sniffImg = (b) =>
  b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47
    ? 'image/png'
    : b[0] === 0xff && b[1] === 0xd8
      ? 'image/jpeg'
      : b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46
        ? 'image/gif'
        : b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45
          ? 'image/webp'
          : null;
