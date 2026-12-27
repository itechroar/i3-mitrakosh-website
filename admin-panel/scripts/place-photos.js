#!/usr/bin/env node
/* Resize photos and put them in the right slots.
   Usage:  npm run photos -- ./my-photos
   Name each file after its slot, e.g. home-team.jpg, services.png, careers.webp, office-1.jpg.
   Output goes to site/images/ as optimised JPG files (about 1600 px wide, under 300 KB). */
const fs = require('fs'), path = require('path'), sharp = require('sharp');
const dir = process.argv[2];
if (!dir || !fs.existsSync(dir)) { console.error('Usage: npm run photos -- <folder with your photos>'); process.exit(1); }
const siteDir = path.join(__dirname, '..', 'site');
const out = path.join(siteDir, 'images');
// The slots are whatever the site pages ask for: images/photo-<slot>.jpg and images/office-<n>.jpg
const SLOTS = [...new Set(fs.readdirSync(siteDir).filter(f => f.endsWith('.html')).flatMap(f => {
  const t = fs.readFileSync(path.join(siteDir, f), 'utf8');
  return [...t.matchAll(/images\/(?:photo-([a-z0-9-]+)|(office-\d))\.jpg/g)].map(m => m[1] || m[2]);
}))];
fs.mkdirSync(out, { recursive: true });
function slotFor(file) {
  const b = path.basename(file, path.extname(file)).toLowerCase().replace(/^photo[-_ ]/, '').replace(/[ _]+/g, '-');
  if (SLOTS.includes(b)) return b;
  const hit = SLOTS.filter(s => b.includes(s)).sort((x, y) => y.length - x.length)[0];
  if (hit) return hit;
  if (b.includes('home') || b.includes('team')) return SLOTS.find(s => s.startsWith('home')) || null;
  return b.includes('case') ? 'case-studies' : null;
}
(async () => {
  let n = 0;
  for (const f of fs.readdirSync(dir)) {
    if (!/\.(jpe?g|png|webp|avif|tiff?)$/i.test(f)) continue;
    const slot = slotFor(f);
    if (!slot) { console.log('skipped (no matching slot):', f); continue; }
    const name = slot.startsWith('office-') ? slot + '.jpg' : 'photo-' + slot + '.jpg';
    let width = slot.startsWith('office-') || slot.startsWith('home') ? 1600 : 1400, q = 80, buf;
    for (;;) {
      buf = await sharp(path.join(dir, f)).rotate().resize({ width, withoutEnlargement: true }).jpeg({ quality: q, mozjpeg: true }).toBuffer();
      if (buf.length <= 300 * 1024 || q <= 50) break;
      q -= 6; if (q < 62) width = Math.round(width * 0.85);
    }
    fs.writeFileSync(path.join(out, name), buf);
    console.log(`${f} -> site/images/${name} (${Math.round(buf.length / 1024)} KB)`); n++;
  }
  console.log(n ? `Done: ${n} photo(s) placed.` : 'No photos placed.');
})();
