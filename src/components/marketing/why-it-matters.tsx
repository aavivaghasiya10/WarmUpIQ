import { Reveal } from "./reveal";

const POINTS = [
  {
    label: "Every sport is different",
    body: "Cutting sports need the hips. Overhead sports need the shoulders.",
  },
  {
    label: "Time changes the plan",
    body: "Five minutes and twenty minutes call for different routines.",
  },
  {
    label: "You use what you have",
    body: "Bodyweight always works. Equipment is a bonus, never a requirement.",
  },
  {
    label: "Your body has history",
    body: "An old injury changes what you should and shouldn't load.",
  },
];

export function WhyItMatters() {
  return (
    <section
      id="why"
      className="scroll-mt-24 px-3 pb-20 sm:px-5 sm:pb-28 lg:px-8 lg:pb-32"
    >
      <div className="mx-auto max-w-[86rem]">
        <Reveal>
          <p className="eyebrow text-muted-foreground">04 — Why it matters</p>
          <blockquote className="display mt-8 max-w-[20ch] text-[clamp(2.4rem,6.8vw,5.25rem)]">
            {/* Keep the compound from breaking across lines at "warm-". */}A
            generic <span className="whitespace-nowrap">warm-up</span> prepares
            a <em className="text-primary italic">generic</em> athlete.
          </blockquote>
        </Reveal>

        <Reveal delay={80}>
          <div className="mt-14 grid gap-x-16 gap-y-0 border-border border-t sm:mt-20 lg:grid-cols-2">
            {POINTS.map((point, index) => (
              <div
                key={point.label}
                className="flex items-start gap-6 border-border border-b py-8 sm:gap-10 sm:py-10"
              >
                <span className="eyebrow shrink-0 pt-1.5 text-primary tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="display text-[clamp(1.5rem,2.6vw,2rem)]">
                    {point.label}
                  </h3>
                  <p className="mt-3 max-w-[46ch] text-[0.9375rem] text-muted-foreground leading-[1.7] sm:text-base">
                    {point.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
