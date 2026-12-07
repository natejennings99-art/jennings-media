import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/auth/redirect";
import { env } from "@/lib/env";

/** OAuth / PKCE magic-link / password-reset callback. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  // The public site URL, not the request's own origin: behind Render's proxy that is https://localhost:10000.
  const origin = env.siteUrl;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  return NextResponse.redirect(`${origin}/login?error=link&next=${encodeURIComponent(next)}`);
}
