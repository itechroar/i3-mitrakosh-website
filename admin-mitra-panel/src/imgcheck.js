// Checks an uploaded picture by reading the file itself, never by trusting the name or the
// type the browser reports. Only PNG and JPEG pass. Returns the real type and pixel size.
const RULES = {
  photo: { label: 'photo', minBytes: 15 * 1024, maxBytes: 2 * 1024 * 1024, minW: 300, minH: 375, maxW: 4500, maxH: 6000, ratio: [0.70, 0.85],
    help: 'JPEG or PNG, 15 KB to 2 MB, passport style (35 x 45 mm, about 4:5 portrait), at least 300 x 375 px, plain light background, face centred, no filters, cap or sunglasses.' },
  signature: { label: 'signature', minBytes: 2 * 1024, maxBytes: 500 * 1024, minW: 200, minH: 60, maxW: 2400, maxH: 1200, ratio: [1.5, 6],
    help: 'JPEG or PNG, 2 KB to 500 KB, at least 200 x 60 px, wide shape (between 3:2 and 6:1), dark ink on white or transparent background, signed on plain paper and cropped close.' },
};

function sniff(b) {
  if (b.length > 24 && b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    if (b.toString('latin1', 12, 16) !== 'IHDR') return null;
    if (b.indexOf(Buffer.from('IEND')) < 0) return null;
    return { mime: 'image/png', ext: '.png', w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  }
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m === 0xff) { i++; continue; }
      if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
      const len = b.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
        let end = b.length; while (end > 2 && b[end - 1] === 0) end--;
        if (!(b[end - 2] === 0xff && b[end - 1] === 0xd9)) return null; // file is cut short
        return { mime: 'image/jpeg', ext: '.jpg', h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
      }
      if (len < 2) return null;
      i += 2 + len;
    }
  }
  return null;
}

// kind is 'photo' or 'signature'. Returns { ok, error, mime, ext, w, h, size }.
function check(kind, buf) {
  const r = RULES[kind];
  if (!r) return { ok: false, error: 'Unknown file.' };
  if (!Buffer.isBuffer(buf) || !buf.length) return { ok: false, error: 'Choose a ' + r.label + ' file.' };
  if (buf.length > r.maxBytes) return { ok: false, error: 'The ' + r.label + ' is larger than ' + (r.maxBytes >= 1048576 ? r.maxBytes / 1048576 + ' MB' : Math.round(r.maxBytes / 1024) + ' KB') + '.' };
  const s = sniff(buf);
  if (!s) return { ok: false, error: 'The ' + r.label + ' must be a JPEG or PNG picture. Other types and damaged files are not accepted.' };
  if (buf.length < r.minBytes) return { ok: false, error: 'The ' + r.label + ' is too small (' + Math.round(buf.length / 1024) + ' KB). Upload a clearer picture of at least ' + Math.round(r.minBytes / 1024) + ' KB.' };
  if (!s.w || !s.h || s.w > r.maxW || s.h > r.maxH) return { ok: false, error: 'The ' + r.label + ' is too large in pixels. Keep it under ' + r.maxW + ' x ' + r.maxH + '.' };
  if (s.w < r.minW || s.h < r.minH) return { ok: false, error: 'The ' + r.label + ' is ' + s.w + ' x ' + s.h + ' px. It must be at least ' + r.minW + ' x ' + r.minH + '.' };
  const ratio = s.w / s.h;
  if (ratio < r.ratio[0] || ratio > r.ratio[1]) return { ok: false, error: kind === 'photo' ? 'The photo must be portrait, about 4:5 (35 x 45 mm). Crop it and try again.' : 'The signature must be a wide picture, between 3:2 and 6:1. Crop it close to the signature.' };
  return { ok: true, error: '', mime: s.mime, ext: s.ext, w: s.w, h: s.h, size: buf.length };
}
module.exports = { RULES, check, sniff };
