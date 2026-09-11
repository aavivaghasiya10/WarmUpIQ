"use server";

import { redirect } from "next/navigation";
import { type SignInInput, SignInSchema } from "~/lib/auth/schema";
import { createClient } from "~/lib/supabase/server";

export async function signInWithPassword(input: SignInInput) {
  const parsed = SignInSchema.parse(input);

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.email,
    password: parsed.password,
  });

  if (error) {
    return { status: "error" as const, message: error.message };
  }

  redirect("/");
}
