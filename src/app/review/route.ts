import { NextResponse } from "next/server";
import { BRAND } from "@/lib/brand";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

/**
 * jennings-media.com/review: a short link Nate shares himself (text, email signature, QR card)
 * that opens the Google "write a review" box. The site never sends it to anyone. Until the
 * Google review link is set in brand.ts it goes to the homepage. Not in the sitemap.
 * The fallback uses the public site URL: on Render, request.url is the internal localhost:10000.
 */
export function GET() {
  return NextResponse.redirect(BRAND.googleReviewUrl || `${env.siteUrl}/`, 307);
}
