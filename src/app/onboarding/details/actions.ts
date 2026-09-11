"use server";

import { redirect } from "next/navigation";
import {
  type OnboardingDetailsInput,
  OnboardingDetailsSchema,
} from "~/lib/profile/schema";
import { createClient } from "~/lib/supabase/server";

export async function completeOnboardingDetails(input: OnboardingDetailsInput) {
  const parsed = OnboardingDetailsSchema.parse(input);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("profiles")
    .update({
      age: parsed.age,
      primary_goal: parsed.primaryGoal,
      previous_injuries: parsed.previousInjuries || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) {
    throw new Error(`Failed to save onboarding details: ${error.message}`);
  }

  redirect("/");
}
