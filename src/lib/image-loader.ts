import variants from "./image-variants.json";

/**
 * next/image loader. The on-the-fly optimizer stays off (it blew past the 512 MB instance),
 * so photos listed in image-variants.json point at pre-sized WebP copies made by
 * scripts/tools/image-variants.mjs; anything wider than the largest copy, and every other
 * image, is served as the original file, exactly as before.
 */
const SRCS = new Set(variants.srcs);

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  if (!SRCS.has(src)) return src;
  const w = variants.widths.find((v) => v >= width);
  if (!w) return src;
  return `/media/w/${w}/${src.slice("/media/".length).replace(/\.jpg$/, ".webp")}`;
}
