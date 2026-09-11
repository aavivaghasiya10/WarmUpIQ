import { Pause, SkipForward } from "lucide-react";
import { ExerciseIllustration } from "~/components/warmup/exercise-illustration";
import { cn } from "~/lib/utils";
import { Reveal } from "./reveal";

const STEPS = [
  {
    index: "01",
    title: "Tell us about your session",
    body: "Sport, focus, intensity, time, equipment.",
  },
  {
    index: "02",
    title: "We pick the moves",
    body: "Matched to your sport and put in the right order.",
  },
  {
    index: "03",
    title: "You follow along",
    body: "Every move has a demo, a cue, and a timer.",
  },
];

function Annotation({
  children,
  side,
}: {
  children: React.ReactNode;
  side: "left" | "right";
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-4",
        side === "left" ? "flex-row" : "flex-row-reverse",
      )}
    >
      <p
        className={cn(
          "eyebrow max-w-[10.5rem] whitespace-normal text-muted-foreground leading-[1.7]",
          side === "left" ? "text-right" : "text-left",
        )}
      >
        {children}
      </p>
      <span aria-hidden className="h-px w-14 shrink-0 bg-border lg:w-20" />
    </div>
  );
}

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 px-3 pb-20 sm:px-5 sm:pb-28 lg:px-8 lg:pb-32"
    >
      <div className="mx-auto max-w-[86rem]">
        <Reveal>
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow text-muted-foreground">02 — How it works</p>
              <h2 className="display mt-5 max-w-[16ch] text-[clamp(2.25rem,5.6vw,4.25rem)]">
                Three steps. Then you&apos;re{" "}
                <em className="text-primary italic">moving.</em>
              </h2>
            </div>
            <p className="max-w-md text-[1.0625rem] text-muted-foreground leading-[1.65] lg:col-span-5 lg:pb-2">
              No sports science needed. Answer five questions and go.
            </p>
          </div>
        </Reveal>

        <Reveal delay={60}>
          <ol className="mt-14 grid gap-px overflow-hidden border-border border-t sm:grid-cols-3">
            {STEPS.map((step) => (
              <li
                key={step.index}
                className="border-border border-b last:border-b-0 sm:border-r sm:border-b-0 sm:last:border-r-0"
              >
                <div className="py-7 pr-6 sm:py-9">
                  <span className="display block text-[2.75rem] text-primary leading-none">
                    {step.index}
                  </span>
                  <h3 className="mt-4 font-medium text-[1.0625rem]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 max-w-[34ch] text-[0.9375rem] text-muted-foreground leading-[1.6]">
                    {step.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>

        {/* The product itself, at full size. */}
        <Reveal delay={100}>
          <div className="grain relative mt-6 overflow-hidden rounded-[1.5rem] bg-sand px-5 py-12 sm:rounded-[2rem] sm:px-10 sm:py-16 lg:rounded-[2.5rem] lg:px-16 lg:py-20">
            <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-6">
              <div className="hidden justify-end lg:flex">
                <Annotation side="left">Every move is demonstrated</Annotation>
              </div>

              <div className="mx-auto w-full max-w-[25rem]">
                <div className="rounded-[1.25rem] border border-border/70 bg-card p-5 shadow-[0_30px_70px_-40px_rgb(0_0_0/0.5)] sm:rounded-[1.5rem] sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="eyebrow text-muted-foreground">
                      Exercise 4 of 9
                    </span>
                    <span className="eyebrow text-muted-foreground">
                      Basketball
                    </span>
                  </div>
                  <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full w-[42%] rounded-full bg-primary" />
                  </div>

                  <div className="mt-7 flex justify-center">
                    <ExerciseIllustration
                      slug="lateral-shuffle"
                      alt="An athlete shuffling laterally in an athletic stance"
                      size={168}
                    />
                  </div>

                  <h3 className="mt-5 text-center font-semibold text-[1.375rem] tracking-tight">
                    Lateral Shuffle
                  </h3>
                  <div className="mt-3 space-y-1.5 text-center text-[0.9375rem] text-muted-foreground leading-relaxed">
                    <p>Drop into an athletic stance, hips low.</p>
                    <p>Push off the outside foot — feet never cross.</p>
                  </div>

                  <p className="display mt-6 text-center text-[3.25rem] text-foreground tabular-nums">
                    0:45
                  </p>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full w-[18%] rounded-full bg-primary" />
                  </div>

                  <div className="mt-6 flex items-center justify-center gap-3">
                    <span className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-5 font-medium text-[0.875rem]">
                      <Pause className="size-3.5" />
                      Pause
                    </span>
                    <span className="inline-flex h-10 items-center gap-2 rounded-lg px-4 font-medium text-[0.875rem] text-muted-foreground">
                      <SkipForward className="size-3.5" />
                      Skip
                    </span>
                  </div>
                </div>
              </div>

              <div className="hidden flex-col gap-10 lg:flex">
                <Annotation side="right">Cues, not just names</Annotation>
                <Annotation side="right">Timed from start to finish</Annotation>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
