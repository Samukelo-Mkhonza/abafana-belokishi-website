// Regenerates the web-sized images in public/images/web from the originals.
// Run after adding or replacing a source image: `npm run images`.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SRC = 'assets-source';
const OUT = 'public/images/web';

// Assign stands small in the lower half of his photo, under a tree. Cut in on
// him so his face reads at the sizes the site shows it.
const CROPS = {
  assign: { left: 210, top: 400, width: 660, height: 660 },
};

const jobs = [
  // The AB mark on its own, cut out of the 2026 artwork by extract-logo-mark.py.
  { src: 'ab-mark-2026-white.png', out: 'logo-dark.webp', width: 256, alpha: true },
  { src: 'ab-mark-2026-black.png', out: 'logo-light.webp', width: 256, alpha: true },
  { src: 'The Get Back - Cover 1.jpeg', out: 'the-get-back.webp', width: 640 },
  { src: 'abafana_youtube_banner_mobilesafe_2560x1440.png', out: 'podcast-banner.webp', width: 1600 },
  { src: 'abafana_youtube_banner_mobilesafe_2560x1440.png', out: 'podcast-banner-sm.webp', width: 800 },
  ...['king-fergo', 'structure', 'sab', 'assign'].flatMap(slug => {
    const ext = slug === 'sab' ? 'jpg' : 'JPG';
    const src = `artists/${slug}-ab-profile-photo.${ext}`;
    const crop = CROPS[slug];
    return [
      { src, out: `artists/${slug}.webp`, width: 720, square: true, crop },
      { src, out: `artists/${slug}-sm.webp`, width: 360, square: true, crop },
      // The hero line-up shows each photo a quarter of a phone screen wide.
      { src, out: `artists/${slug}-xs.webp`, width: 180, square: true, crop },
    ];
  }),
];

// The 2026 logo artwork: 2048px squares, mark and ENTERTAINMENT centred on cream
// (light) or near-black (dark), with a wide margin all round.
const LOGO_LIGHT = path.join(SRC, 'ab-logo-2026-light.jpg');
const LOGO_DARK = path.join(SRC, 'ab-logo-2026-dark.jpg');
const MARK_BLACK = path.join(SRC, 'ab-mark-2026-black.png');
const CREAM = { r: 242, g: 241, b: 237 };

// Home-screen icons show the whole logo, cut in from the artwork's margin so
// it fills the tile. At favicon sizes ENTERTAINMENT can't be read, so those
// show the mark alone.
const LOGO_TILE = { left: 373, top: 401, width: 1300, height: 1300 };
const icons = [
  { out: 'favicon-32.png', size: 32, mark: true },
  { out: 'apple-touch-icon.png', size: 180 },
  { out: 'icon-192.png', size: 192 },
  { out: 'icon-512.png', size: 512 },
];

// The mark centred on a cream square, with a little room round it.
function markTile(size) {
  const inner = Math.round(size * 0.86);
  return sharp(MARK_BLACK)
    .resize(inner, inner, { fit: 'contain', background: { ...CREAM, alpha: 0 } })
    .extend({
      top: Math.floor((size - inner) / 2),
      bottom: Math.ceil((size - inner) / 2),
      left: Math.floor((size - inner) / 2),
      right: Math.ceil((size - inner) / 2),
      background: { ...CREAM, alpha: 0 },
    })
    .flatten({ background: CREAM });
}
const logoTile = (size) => sharp(LOGO_LIGHT).extract(LOGO_TILE).resize(size, size);

await mkdir(path.join(OUT, 'artists'), { recursive: true });

for (const { src, out, width, square, alpha, crop } of jobs) {
  let image = sharp(path.join(SRC, src)).rotate();
  if (crop) image = image.extract(crop);
  await image
    .resize(square ? { width, height: width, fit: 'cover', position: 'attention' } : { width, withoutEnlargement: true })
    // Logos keep their transparency; quality must stay high or edges band.
    .webp(alpha ? { quality: 90, alphaQuality: 100 } : { quality: 78 })
    .toFile(path.join(OUT, out));
}

// Black on cream reads best at small sizes and on both browser themes.
for (const { out, size, mark } of icons) {
  await (mark ? markTile(size) : logoTile(size)).png().toFile(path.join(OUT, out));
}

// Google Search only shows a favicon that is square and a multiple of 48px,
// and falls back to /favicon.ico, so ship one there with a 48px frame.
const icoSizes = [16, 32, 48];
const frames = await Promise.all(icoSizes.map((size) => markTile(size).png().toBuffer()));
const header = Buffer.alloc(6 + 16 * frames.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(frames.length, 4);
let offset = header.length;
frames.forEach((png, i) => {
  const entry = 6 + 16 * i;
  header.writeUInt8(icoSizes[i], entry);
  header.writeUInt8(icoSizes[i], entry + 1);
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(png.length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += png.length;
});
await writeFile('public/favicon.ico', Buffer.concat([header, ...frames]));

// 1200x630 is the size WhatsApp, Facebook and X all crop link previews to:
// the full-width band of the dark artwork that holds the logo.
await sharp(LOGO_DARK)
  .extract({ left: 0, top: 513, width: 2048, height: 1075 })
  .resize(1200, 630)
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(path.join(OUT, 'og-image.jpg'));

console.log(`Wrote ${jobs.length + icons.length + 1} images to ${OUT}, plus public/favicon.ico`);
