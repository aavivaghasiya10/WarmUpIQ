import { redirect } from "next/navigation";
import { OnboardingForm } from "~/components/onboarding/onboarding-form";
import type { PrimaryGoal } from "~/lib/profile/schema";
import { createClient } from "~/lib/supabase/server";

export default async function OnboardingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("name, age, height_cm, weight_kg, primary_goal")
    .eq("id", user.id)
    .maybeSingle();

  // Onboarding is a single page: a profile with an age on it is complete.
  // Anything less — including a row left half-filled by the old two-step
  // flow — falls through and prefills the form rather than asking twice.
  if (profile?.age != null) redirect("/");

  const metadata = user.user_metadata as Record<string, unknown>;
  const defaultName =
    profile?.name ||
    (typeof metadata.full_name === "string" && metadata.full_name) ||
    (typeof metadata.name === "string" && metadata.name) ||
    "";

  return (
    <main className="relative isolate flex min-h-[calc(100vh-4.5rem)] flex-col justify-center px-4 py-14 sm:px-6 sm:py-16">
      {/* The same warm orange wash the hero and auth pages sit on, so the
          canvas reads as one surface across the whole app. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(75% 55% at 50% 0%, color-mix(in oklch, var(--primary) 11%, transparent), transparent 62%)",
        }}
      />

      <OnboardingForm
        defaultName={defaultName}
        email={user.email ?? ""}
        defaultHeightCm={profile?.height_cm ?? null}
        defaultWeightKg={profile?.weight_kg ?? null}
        defaultPrimaryGoal={(profile?.primary_goal as PrimaryGoal) ?? null}
      />
    </main>
  );
}
