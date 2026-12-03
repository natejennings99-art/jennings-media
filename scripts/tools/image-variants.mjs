// Pre-sizes gallery photos and showreel posters into small WebP copies so phones stop
// downloading the 1600px JPEG originals. The Next image optimizer stays off (it blew past
// the 512 MB Render instance), so src/lib/image-loader.ts points next/image at these files.
//
//   node scripts/tools/image-variants.mjs
//
// Writes public/media/w/<width>/<path>.webp and src/lib/image-variants.json. Re-run after
// adding photos to public/media/photos.
import { readdirSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import sharp from "sharp";

const WIDTHS = [640, 1080];
const root = process.cwd();
const photos = readdirSync(join(root, "public/media/photos"))
  .filter((f) => f.endsWith(".jpg"))
  .map((f) => `/media/photos/${f}`);
const posters = ["reel-1", "groom", "reel-2", "reel-3", "reel-4", "reel-5"].map((n) => `/media/video/${n}.jpg`);
const srcs = [...photos, ...posters].sort();

for (const src of srcs) {
  const input = join(root, "public", src);
  const { width = 0 } = await sharp(input).metadata();
  for (const w of WIDTHS) {
    const out = join(root, "public", variantPath(src, w));
    if (existsSync(out)) continue;
    mkdirSync(dirname(out), { recursive: true });
    await sharp(input).resize({ width: Math.min(w, width), withoutEnlargement: true }).webp({ quality: 72 }).toFile(out);
  }
}
writeFileSync(join(root, "src/lib/image-variants.json"), JSON.stringify({ widths: WIDTHS, srcs }, null, 2) + "\n");
console.log(`${srcs.length} images x ${WIDTHS.length} widths`);

function variantPath(src, w) {
  return `/media/w/${w}/${src.slice("/media/".length).replace(/\.jpg$/, ".webp")}`;
}
