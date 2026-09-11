import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "~/lib/supabase/server";

// Completes the Google OAuth loop: Google redirects here with a `code`,
// which we exchange for a session. This URL is the app's own callback —
// distinct from the Supabase-hosted callback Google itself redirects to.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}
