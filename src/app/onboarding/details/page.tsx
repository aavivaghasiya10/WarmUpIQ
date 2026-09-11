import { redirect } from "next/navigation";
import { OnboardingDetailsForm } from "~/components/onboarding/onboarding-details-form";
import { createClient } from "~/lib/supabase/server";

export default async function OnboardingDetailsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, age")
    .eq("id", user.id)
    .maybeSingle();

  // Step 1 (name/height/weight) must be completed first.
  if (!profile) redirect("/onboarding");
  // Step 2 already completed.
  if (profile.age !== null) redirect("/");

  return (
    <main className="flex min-h-[calc(100vh-4.5rem)] flex-col justify-center">
      <OnboardingDetailsForm />
    </main>
  );
}
