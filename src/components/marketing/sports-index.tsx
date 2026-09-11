import { Figure } from "./figure";
import { Reveal } from "./reveal";

/**
 * Three sports, side by side. The point is the contrast between them, so the
 * section shows it directly rather than making the reader work through a
 * browsable catalog.
 */
const CONTRASTS = [
  {
    name: "Volleyball",
    slug: "seal-jack",
    emphasis: "Overhead shoulder, thoracic rotation, take-off",
  },
  {
    name: "Soccer",
    slug: "lateral-lunge",
    emphasis: "Adductors, hamstrings, change of direction",
  },
  {
    name: "Basketball",
    slug: "skater-hop",
    emphasis: "Ankle stiffness, lateral hips, repeat vertical",
  },
];

export function SportsIndex() {
  return (
    <section
      id="sports"
      className="scroll-mt-24 px-3 pb-20 sm:px-5 sm:pb-28 lg:px-8 lg:pb-32"
    >
      <div className="rounded-[1.5rem] bg-peach px-6 py-14 text-peach-foreground sm:rounded-[2rem] sm:px-10 sm:py-16 lg:rounded-[2.5rem] lg:px-16 lg:py-20">
        <div className="mx-auto max-w-[74rem]">
          <Reveal>
            <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <p className="eyebrow text-peach-muted">03 — Sport-specific</p>
                <h2 className="display mt-5 max-w-[16ch] text-[clamp(2.25rem,5.6vw,4.25rem)]">
                  A volleyball warm-up isn&apos;t a{" "}
                  <em className="text-primary italic">soccer</em> one.
                </h2>
              </div>
              <p className="max-w-md text-[1.0625rem] text-peach-muted leading-[1.65] lg:col-span-5 lg:pb-2">
                Each sport breaks down in a different place.
              </p>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <ul className="mt-10 grid border-peach-border border-t sm:grid-cols-3 lg:mt-12">
              {CONTRASTS.map((sport) => (
                <li
                  key={sport.name}
                  className="border-peach-border border-b py-8 sm:border-r sm:border-b-0 sm:px-8 sm:py-9 sm:last:border-r-0 sm:first:pl-0 sm:last:pr-0"
                >
                  <div className="relative aspect-square w-24 sm:w-28">
                    <Figure slug={sport.slug} frame={2} sizes="112px" />
                  </div>
                  <h3 className="display mt-5 text-[clamp(1.5rem,2.4vw,2rem)]">
                    {sport.name}
                  </h3>
                  <p className="mt-2 max-w-[24ch] text-[0.9375rem] text-peach-muted leading-snug">
                    {sport.emphasis}
                  </p>
                </li>
              ))}
            </ul>

            <p className="eyebrow mt-8 text-peach-muted">
              Plus 40+ more sports
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
