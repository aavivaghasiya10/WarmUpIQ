import { redirect } from "next/navigation";
import { OnboardingForm } from "~/components/onboarding/onboarding-form";
import { createClient } from "~/lib/supabase/server";

export default async function OnboardingPage() {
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
  if (profile) redirect(profile.age === null ? "/onboarding/details" : "/");

  const metadata = user.user_metadata as Record<string, unknown>;
  const defaultName =
    (typeof metadata.full_name === "string" && metadata.full_name) ||
    (typeof metadata.name === "string" && metadata.name) ||
    "";

  return (
    <main className="flex min-h-[calc(100vh-4.5rem)] flex-col justify-center">
      <OnboardingForm defaultName={defaultName} email={user.email ?? ""} />
    </main>
  );
}
