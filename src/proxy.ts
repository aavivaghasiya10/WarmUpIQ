import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { env } from "~/env";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  // Refresh the auth token
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // UX-only redirect layer: avoids briefly flashing a protected page before
  // bouncing to /login. This is NOT the real security boundary — every
  // protected page re-checks auth.getUser() itself, and Postgres RLS is what
  // actually protects the data regardless of what this middleware does.
  const { pathname } = request.nextUrl;
  const isAuthEntryRoute = pathname === "/login" || pathname === "/sign-up";
  const isAuthRoute = isAuthEntryRoute || pathname.startsWith("/auth/");
  // "/" serves the marketing landing when signed out and the generator when
  // signed in, so it must stay reachable without a session.
  const isPublicRoute = isAuthRoute || pathname === "/";

  if (!user && !isPublicRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (user && isAuthEntryRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
