import { MotionStudy } from "~/components/marketing/motion-study";

const NOTES = [
  "Built for your sport",
  "Fits the time and equipment you have",
  "Guided move by move",
];

/**
 * The editorial half of the auth pages — keeps the sign-in screens in the
 * same visual language as the landing instead of dropping to a bare form.
 */
export function AuthAside() {
  return (
    <div className="grain relative isolate hidden overflow-hidden rounded-[2rem] bg-sand px-12 py-14 lg:flex lg:flex-col">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(80% 70% at 10% 0%, color-mix(in oklch, var(--primary) 12%, transparent), transparent 60%)",
        }}
      />

      <p className="eyebrow text-muted-foreground">WarmUpIQ</p>
      <p className="display mt-8 max-w-[14ch] text-[clamp(2.5rem,3.4vw,3.5rem)]">
        Warm up with <em className="text-primary italic">purpose.</em>
      </p>

      <ul className="mt-10 space-y-3">
        {NOTES.map((note) => (
          <li
            key={note}
            className="flex items-baseline gap-3 text-[0.9375rem] text-muted-foreground"
          >
            <span aria-hidden className="text-primary">
              —
            </span>
            {note}
          </li>
        ))}
      </ul>

      <MotionStudy
        slug="worlds-greatest-stretch"
        alt=""
        className="-mx-6 -mb-14 mt-auto aspect-[16/11] w-[calc(100%+3rem)] pt-10"
      />
    </div>
  );
}
