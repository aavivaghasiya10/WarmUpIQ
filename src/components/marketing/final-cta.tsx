import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { MotionStudy } from "./motion-study";
import { Reveal } from "./reveal";

export function FinalCta() {
  return (
    <section className="px-3 pb-3 sm:px-5 sm:pb-5 lg:px-8 lg:pb-6">
      <div className="grain relative isolate overflow-hidden rounded-[1.5rem] bg-sand px-6 py-16 text-center sm:rounded-[2rem] sm:px-10 sm:py-24 lg:rounded-[2.5rem] lg:py-32">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(70% 90% at 50% 110%, color-mix(in oklch, var(--primary) 15%, transparent), transparent 65%)",
          }}
        />
        <MotionStudy
          slug="high-knees"
          alt=""
          className="-z-10 pointer-events-none absolute inset-x-0 bottom-0 mx-auto aspect-[5/3] w-[min(46rem,110%)] opacity-[0.07]"
        />

        <Reveal>
          <p className="eyebrow text-muted-foreground">Ready when you are</p>
          <h2 className="display mx-auto mt-7 max-w-[13ch] text-[clamp(2.75rem,8.5vw,6.25rem)] text-balance">
            Start moving with <em className="text-primary italic">purpose.</em>
          </h2>
          <p className="mx-auto mt-6 max-w-[42ch] text-[1.0625rem] text-muted-foreground leading-[1.65]">
            Set up once. Every warm-up after that is built for you.
          </p>

          <div className="mt-9 flex flex-col items-center gap-5 sm:flex-row sm:justify-center sm:gap-10">
            <Link
              href="/sign-up"
              className="group inline-flex h-12 items-center gap-2.5 rounded-xl bg-primary pr-5 pl-6 font-medium text-[0.9375rem] text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-12px_color-mix(in_oklch,var(--primary)_70%,transparent)]"
            >
              Generate Your Warm-Up
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/login"
              className="font-medium text-[0.9375rem] underline-offset-[6px] hover:underline"
            >
              I already have an account
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
