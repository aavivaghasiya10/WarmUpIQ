import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { MotionStudy } from "./motion-study";

export function Hero() {
  return (
    <section className="px-3 pb-3 sm:px-5 sm:pb-5 lg:px-8 lg:pb-6">
      <div className="grain relative isolate overflow-hidden rounded-[1.5rem] bg-sand px-6 pt-12 pb-10 sm:rounded-[2rem] sm:px-10 sm:pt-14 lg:rounded-[2.5rem] lg:px-14 lg:pt-16 lg:pb-0 xl:px-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(90% 80% at 12% -10%, color-mix(in oklch, var(--primary) 13%, transparent), transparent 60%)",
          }}
        />

        <MotionStudy
          slug="skater-hop"
          alt=""
          className="-z-10 pointer-events-none absolute top-[6%] right-[-4%] hidden aspect-[4/3] w-[30%] opacity-[0.09] lg:block"
        />

        <p className="eyebrow text-muted-foreground">
          Personalized warm-ups · 40+ sports
        </p>

        <h1 className="display mt-5 max-w-[19ch] text-[clamp(2.6rem,6.6vw,5.75rem)]">
          Warm up with <em className="italic">purpose.</em>
          <br />
          Built for how you <em className="text-primary italic">move.</em>
        </h1>

        {/* The headline sets the tone; this says plainly what the app is, so
            that lands in the first screenful rather than further down. */}
        <p className="mt-5 max-w-[42ch] text-[1.125rem] text-muted-foreground leading-[1.55] sm:text-[1.3125rem]">
          We create personalized warm-up routines.
        </p>

        <div className="mt-8 grid gap-8 lg:mt-2 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="relative lg:col-span-7">
            <MotionStudy
              slug="worlds-greatest-stretch"
              alt="An athlete moving through a deep lunge with a thoracic rotation"
              className="aspect-[4/3] w-full max-w-[32rem] sm:-mb-10 sm:aspect-[16/11] lg:-mb-6 lg:max-w-none"
              priority
            />

            {/* A live sliver of the product, so the hero shows the thing itself. */}
            <div className="pointer-events-none relative mt-2 w-full rounded-2xl border border-border/60 bg-card/95 p-4 shadow-[0_18px_40px_-24px_rgb(0_0_0/0.45)] backdrop-blur-sm sm:absolute sm:right-4 sm:bottom-6 sm:mt-0 sm:w-[15.5rem] lg:right-0 lg:bottom-12">
              <div className="flex items-center justify-between">
                <span className="eyebrow text-muted-foreground">
                  Exercise 3 / 9
                </span>
                <span className="font-mono text-[0.72rem] text-primary tabular-nums">
                  0:45
                </span>
              </div>
              <p className="mt-2.5 font-medium text-[0.95rem] leading-snug">
                World&apos;s Greatest Stretch
              </p>
              <p className="mt-1 text-[0.78rem] text-muted-foreground leading-snug">
                Open the hip, rotate through the thoracic spine.
              </p>
              <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full w-[38%] rounded-full bg-primary" />
              </div>
            </div>
          </div>

          <div className="max-w-md lg:col-span-5 lg:pb-20">
            <p className="text-[1.0625rem] text-pretty leading-[1.65] sm:text-lg">
              Pick your sport, your focus, and how long you have. Get a warm-up
              made for you — guided move by move.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link
                href="/sign-up"
                className="group inline-flex h-12 items-center gap-2.5 rounded-xl bg-primary pr-5 pl-6 font-medium text-[0.9375rem] text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-12px_color-mix(in_oklch,var(--primary)_70%,transparent)]"
              >
                Generate Your Warm-Up
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <a
                href="#how-it-works"
                className="group inline-flex items-center gap-2 font-medium text-[0.9375rem] underline-offset-[6px] hover:underline"
              >
                See how it works
                <span
                  aria-hidden
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                >
                  ↓
                </span>
              </a>
            </div>

            <p className="eyebrow mt-7 text-muted-foreground">
              Free · Ready in a minute
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
