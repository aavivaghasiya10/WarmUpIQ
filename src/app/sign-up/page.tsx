import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthAside } from "~/components/auth/auth-aside";
import { GoogleSignInButton } from "~/components/auth/google-signin-button";
import { SignUpForm } from "~/components/auth/sign-up-form";
import { createClient } from "~/lib/supabase/server";

export default async function SignUpPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/");

  return (
    <main className="px-3 pb-3 sm:px-5 sm:pb-5 lg:px-8 lg:pb-6">
      <div className="grid min-h-[calc(100vh-6rem)] gap-6 lg:grid-cols-2">
        <AuthAside />

        <div className="flex items-center justify-center px-2 py-12 sm:py-16">
          <div className="w-full max-w-sm">
            <p className="eyebrow text-muted-foreground">Create account</p>
            <h1 className="display mt-5 text-[clamp(2.25rem,5vw,3rem)]">
              Start moving with{" "}
              <em className="text-primary italic">purpose.</em>
            </h1>
            <p className="mt-4 text-[0.9375rem] text-muted-foreground leading-[1.6]">
              Set up once. Then get a warm-up in under a minute.
            </p>

            <div className="mt-9 flex flex-col gap-5">
              <GoogleSignInButton />

              <div className="flex w-full items-center gap-4">
                <div className="h-px flex-1 bg-border" />
                <span className="eyebrow text-muted-foreground">or</span>
                <div className="h-px flex-1 bg-border" />
              </div>

              <SignUpForm />
            </div>

            <p className="mt-8 text-[0.9375rem] text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-foreground underline underline-offset-4"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
