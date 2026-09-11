"use server";

import { redirect } from "next/navigation";
import { type SignUpInput, SignUpSchema } from "~/lib/auth/schema";
import { createClient } from "~/lib/supabase/server";

export async function signUpWithPassword(
  input: SignUpInput & { emailRedirectTo: string },
) {
  const parsed = SignUpSchema.parse(input);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.email,
    password: parsed.password,
    options: { emailRedirectTo: input.emailRedirectTo },
  });

  if (error) {
    return { status: "error" as const, message: error.message };
  }

  // If email confirmation is disabled for this project, signUp returns a
  // session immediately — otherwise session is null until the user clicks
  // the confirmation link (handled by src/app/auth/confirm/route.ts).
  if (data.session) {
    redirect("/");
  }

  return { status: "check-email" as const };
}
