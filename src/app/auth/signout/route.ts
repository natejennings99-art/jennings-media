import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { env, features } from "@/lib/env";

export async function POST() {
  if (features.supabase) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  // The public site URL, not the request's own origin: behind Render's proxy that is https://localhost:10000.
  return NextResponse.redirect(`${env.siteUrl}/`, { status: 303 });
}
