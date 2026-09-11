"use server";

import { redirect } from "next/navigation";
import { type ProfileInput, ProfileInputSchema } from "~/lib/profile/schema";
import { createClient } from "~/lib/supabase/server";

export async function completeOnboarding(input: ProfileInput) {
  const parsed = ProfileInputSchema.parse(input);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    name: parsed.name,
    email: user.email,
    height_cm: parsed.heightCm,
    weight_kg: parsed.weightKg,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    throw new Error(`Failed to save profile: ${error.message}`);
  }

  redirect("/onboarding/details");
}
