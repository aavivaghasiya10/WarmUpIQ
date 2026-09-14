import { Reveal } from "./reveal";

/* Four answers to one question: what does the app actually do with what you
   tell it. Each label names the input, each body says what changes. */
const POINTS = [
  {
    label: "Your sport",
    body: "Cutting and sprinting load the hips. Throwing and serving load the shoulders.",
  },
  {
    label: "Your time",
    body: "Five minutes and twenty minutes are not the same routine.",
  },
  {
    label: "Your equipment",
    body: "With nothing at all it still works. Whatever you have gets used.",
  },
  {
    label: "Your injuries",
    body: "Tell us what hurts and we leave those movements out.",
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
            {/* Keep the compound from breaking across lines at "warm-". */}No
            two athletes need the <em className="text-primary italic">same</em>{" "}
            <span className="whitespace-nowrap">warm-up</span>.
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
