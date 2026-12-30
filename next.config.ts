import type { NextConfig } from "next";

const supabaseHost = (() => {
  try {
    return process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : null;
  } catch {
    return null;
  }
})();

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(self)" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://connect.facebook.net https://js.stripe.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "media-src 'self' blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://www.google-analytics.com https://*.google-analytics.com https://www.googletagmanager.com https://connect.facebook.net https://api.stripe.com",
      "frame-src 'self' https://js.stripe.com https://checkout.stripe.com https://my.matterport.com https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com",
      "frame-ancestors 'self'",
      "base-uri 'self'",
      "form-action 'self' https://checkout.stripe.com",
      "object-src 'none'",
      "upgrade-insecure-requests",
    ].join("; "),
  },
];

const staticCache = [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/portfolio", destination: "/work", permanent: true },
      // Dec 29 2026, Nate: no free offers. The old offer pages now go to paid work. Temporary so
      // a page can come back; the page files are still in the repo.
      { source: "/free-listing-reel", destination: "/pricing", permanent: false },
      { source: "/instagram-audit", destination: "/book-a-call", permanent: false },
      { source: "/test-reel", destination: "/book-a-call", permanent: false },
      // "Creators wanted" links in hiring posts can use either name; the page is /join.
      { source: "/creators", destination: "/join", permanent: false },
      { source: "/creators-wanted", destination: "/join", permanent: false },
      { source: "/portfolio/:slug", destination: "/work", permanent: true },
      // Real-estate service pages that used to live at /services/<slug> now live in the pricing table.
      { source: "/services/:slug(photography|drone-photography|drone-video|cinematic-video|social-media-reel|matterport-3d-tour|floor-plans|virtual-twilight|twilight-photography|property-website|marketing-kit)", destination: "/pricing", permanent: true },
    ];
  },
  images: {
    // Resizing on the fly (especially AVIF) blew past the 512 MB instance limit, so there is no optimizer:
    // the loader serves pre-sized WebP copies from /public/media/w (scripts/tools/image-variants.mjs)
    // and every other image as the original file.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "*.supabase.co" },
      ...(supabaseHost && !supabaseHost.endsWith(".supabase.co") ? [{ protocol: "https" as const, hostname: supabaseHost }] : []),
    ],
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  async headers() {
    return [
      { source: "/:path*", headers: process.env.NODE_ENV === "production" ? securityHeaders : securityHeaders.slice(0, 4) },
      // Films and photos in /public: let browsers keep them for a week instead of re-checking every visit,
      // then serve the cached copy while refreshing for up to 30 more days. Not "immutable": these filenames
      // are not content-hashed (hero.mp4, spa-bath.jpg), so a replaced file must still reach visitors.
      ...["/media/:path*", "/photos/:path*"].map((source) => ({ source, headers: staticCache })),
    ];
  },
};

export default nextConfig;
