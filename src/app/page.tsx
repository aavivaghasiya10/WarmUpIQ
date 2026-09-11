import { redirect } from "next/navigation";
import { FinalCta } from "~/components/marketing/final-cta";
import { Hero } from "~/components/marketing/hero";
import { HowItWorks } from "~/components/marketing/how-it-works";
import { Personalization } from "~/components/marketing/personalization";
import { SportsIndex } from "~/components/marketing/sports-index";
import { WhyItMatters } from "~/components/marketing/why-it-matters";
import { WarmupFlow } from "~/components/warmup/warmup-flow";
import { createClient } from "~/lib/supabase/server";
import { getSports } from "~/lib/warmup/data";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Signed out, "/" is the marketing landing. Signed in, it is the generator —
  // which is what the app has always been at this route.
  if (!user) {
    return (
      <main>
        <Hero />
        <Personalization />
        <HowItWorks />
        <SportsIndex />
        <WhyItMatters />
        <FinalCta />
      </main>
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, age")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile) redirect("/onboarding");
  if (profile.age === null) redirect("/onboarding/details");

  const sports = await getSports();

  return (
    <main>
      <WarmupFlow sports={sports} />
    </main>
  );
}
