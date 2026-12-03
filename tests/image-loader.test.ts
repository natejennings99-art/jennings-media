import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import imageLoader from "@/lib/image-loader";
import variants from "@/lib/image-variants.json";
import { REEL_CLIPS } from "@/lib/content/work";
import { HOME_PHOTOS } from "@/lib/content/photos";

test("every pre-sized image variant the loader can point at exists", () => {
  for (const src of variants.srcs) {
    assert.ok(existsSync(join(process.cwd(), "public", src)), `${src} is missing`);
    for (const w of variants.widths) {
      const url = imageLoader({ src, width: w });
      assert.ok(existsSync(join(process.cwd(), "public", url)), `${url} is missing`);
    }
  }
});

test("phones get small WebP copies; wide screens and unlisted images get the original", () => {
  assert.equal(imageLoader({ src: "/media/photos/spa-bath.jpg", width: 384 }), "/media/w/640/photos/spa-bath.webp");
  assert.equal(imageLoader({ src: "/media/photos/spa-bath.jpg", width: 828 }), "/media/w/1080/photos/spa-bath.webp");
  assert.equal(imageLoader({ src: "/media/photos/spa-bath.jpg", width: 1920 }), "/media/photos/spa-bath.jpg");
  assert.equal(imageLoader({ src: "/media/stock/restaurants.jpg", width: 640 }), "/media/stock/restaurants.jpg");
  assert.equal(imageLoader({ src: "https://images.unsplash.com/x", width: 640 }), "https://images.unsplash.com/x");
});

test("the homepage photo wall and showreel posters all have pre-sized copies", () => {
  for (const src of [...HOME_PHOTOS.map((p) => p.src), ...REEL_CLIPS.map((c) => c.poster)]) assert.ok(variants.srcs.includes(src), src);
});
