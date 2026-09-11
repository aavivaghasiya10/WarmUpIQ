"use client";

import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  buildPreviewRoutine,
  INTENSITY_LABELS,
  PREVIEW_EQUIPMENT_LABELS,
  PREVIEW_FOCUS_LABELS,
  PREVIEW_SPORTS,
  type PreviewEquipment,
  type PreviewFocus,
} from "~/lib/marketing/preview";
import { cn } from "~/lib/utils";
import { Reveal } from "./reveal";

const FOCUS_ORDER: PreviewFocus[] = [
  "full_body",
  "legs",
  "upper",
  "core_spine",
];
const EQUIPMENT_ORDER: PreviewEquipment[] = [
  "none",
  "resistance_band",
  "dumbbells",
];
const MINUTES = [5, 10, 15, 20];

/** How each choice reads inside the generated sentence. */
const FOCUS_PHRASES: Record<PreviewFocus, string> = {
  full_body: "full-body",
  legs: "lower-body",
  upper: "upper-body",
  core_spine: "core and spine",
};
const INTENSITY_PHRASES = [
  "easy",
  "light",
  "moderate",
  "hard",
  "max-effort",
] as const;

/** An inline, text-first option — selection reads as a rule, not a chip. */
function Option({
  selected,
  onSelect,
  children,
}: {
  selected: boolean;
  onSelect: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "-mx-1 relative px-1 py-1 text-[0.95rem] transition-colors duration-200",
        selected
          ? "text-foreground"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
      <span
        aria-hidden
        className={cn(
          "absolute inset-x-1 -bottom-0.5 h-[2px] rounded-full bg-primary transition-opacity duration-200",
          selected ? "opacity-100" : "opacity-0",
        )}
      />
    </button>
  );
}

/** One of the five choices: numbered label on the left, control on the right. */
function Row({
  index,
  label,
  children,
}: {
  index: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-border border-t py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
      <span className="eyebrow shrink-0">
        <span className="text-primary">{index}</span>
        <span className="text-foreground"> {label}</span>
      </span>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:justify-end">
        {children}
      </div>
    </div>
  );
}

/** One line of the resulting warm-up's spec sheet. */
function Spec({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline gap-6 border-peach-border border-t py-3.5">
      <dt className="eyebrow w-16 shrink-0 text-peach-muted">{label}</dt>
      <dd className="flex-1 text-[0.95rem] leading-snug">{children}</dd>
    </div>
  );
}

export function Personalization() {
  const [sportIndex, setSportIndex] = useState(0);
  const [focus, setFocus] = useState<PreviewFocus>("full_body");
  const [intensity, setIntensity] = useState(3);
  const [minutes, setMinutes] = useState(10);
  const [equipment, setEquipment] = useState<PreviewEquipment>("none");

  const sport = PREVIEW_SPORTS[sportIndex];

  // The routine is never listed here — only its shape. The section is about
  // how the choices are used, not about parading a sample workout.
  const routine = useMemo(
    () =>
      buildPreviewRoutine({
        sportId: sport.id,
        focus,
        intensity,
        minutes,
        equipment,
      }),
    [sport.id, focus, intensity, minutes, equipment],
  );

  const stepSport = (delta: number) =>
    setSportIndex(
      (current) =>
        (current + delta + PREVIEW_SPORTS.length) % PREVIEW_SPORTS.length,
    );

  // Remounting on any change replays the rise, so the result visibly re-forms.
  const signature = `${sport.id}-${focus}-${intensity}-${minutes}-${equipment}`;

  return (
    <section
      id="personalization"
      className="scroll-mt-24 px-3 py-20 sm:px-5 sm:py-28 lg:px-8 lg:py-32"
    >
      <div className="mx-auto max-w-[86rem]">
        <Reveal>
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow text-muted-foreground">
                01 — Personalization
              </p>
              <h2 className="display mt-5 max-w-[15ch] text-[clamp(2.25rem,5.6vw,4.25rem)]">
                You choose five things. We build the{" "}
                <em className="text-primary italic">rest.</em>
              </h2>
            </div>
            <p className="max-w-md text-[1.0625rem] text-muted-foreground leading-[1.65] lg:col-span-5 lg:pb-2">
              Try it — every change here changes the warm-up you&apos;d get.
            </p>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-[minmax(0,34rem)_auto_minmax(0,29rem)] lg:items-center lg:justify-between lg:gap-10">
            {/* The five choices */}
            <div>
              <Row index="01" label="Sport">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => stepSport(-1)}
                    aria-label="Previous sport"
                    className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <span className="min-w-[8.5rem] text-center font-medium text-[0.95rem]">
                    {sport.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepSport(1)}
                    aria-label="Next sport"
                    className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              </Row>

              <Row index="02" label="Body focus">
                {FOCUS_ORDER.map((value) => (
                  <Option
                    key={value}
                    selected={value === focus}
                    onSelect={() => setFocus(value)}
                  >
                    {PREVIEW_FOCUS_LABELS[value]}
                  </Option>
                ))}
              </Row>

              <Row index="03" label="Intensity">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    {INTENSITY_LABELS.map((label, index) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => setIntensity(index + 1)}
                        aria-label={`Intensity: ${label}`}
                        aria-pressed={index + 1 === intensity}
                        className="group px-0.5 py-2"
                      >
                        <span
                          className={cn(
                            "block h-1.5 w-7 rounded-full transition-colors duration-200",
                            index < intensity
                              ? "bg-primary"
                              : "bg-border group-hover:bg-muted-foreground/40",
                          )}
                        />
                      </button>
                    ))}
                  </div>
                  <span className="w-[4.5rem] font-medium text-[0.95rem]">
                    {INTENSITY_LABELS[intensity - 1]}
                  </span>
                </div>
              </Row>

              <Row index="04" label="Session length">
                {MINUTES.map((value) => (
                  <Option
                    key={value}
                    selected={value === minutes}
                    onSelect={() => setMinutes(value)}
                  >
                    {value} min
                  </Option>
                ))}
              </Row>

              <Row index="05" label="Equipment">
                {EQUIPMENT_ORDER.map((value) => (
                  <Option
                    key={value}
                    selected={value === equipment}
                    onSelect={() => setEquipment(value)}
                  >
                    {PREVIEW_EQUIPMENT_LABELS[value]}
                  </Option>
                ))}
              </Row>
            </div>

            {/* Choices in, warm-up out */}
            <div
              aria-hidden
              className="flex items-center gap-3 lg:flex-col lg:gap-2"
            >
              <span className="h-px flex-1 bg-border lg:h-16 lg:w-px lg:flex-none" />
              <ArrowRight className="size-5 rotate-90 text-primary lg:rotate-0" />
              <span className="h-px flex-1 bg-border lg:h-16 lg:w-px lg:flex-none" />
            </div>

            {/* What gets built */}
            <div className="rounded-[1.25rem] bg-peach px-7 py-8 text-peach-foreground sm:rounded-[1.75rem] sm:px-9 sm:py-10">
              <p className="eyebrow text-peach-muted">Your warm-up</p>

              <p
                key={signature}
                className="animate-rise display mt-5 text-[clamp(1.75rem,3vw,2.375rem)]"
              >
                {minutes} minutes of {INTENSITY_PHRASES[intensity - 1]}{" "}
                {FOCUS_PHRASES[focus]} prep for {sport.name.toLowerCase()}.
              </p>

              <dl className="mt-8">
                <Spec label="Opens">{routine.exercises[0]?.name}</Spec>
                <Spec label="Kit">{PREVIEW_EQUIPMENT_LABELS[equipment]}</Spec>
                <Spec label="Targets">{sport.emphasis.toLowerCase()}</Spec>
              </dl>

              <Link
                href="/sign-up"
                className="group mt-8 inline-flex items-center gap-2 font-medium text-[0.9375rem] text-primary underline-offset-[6px] hover:underline"
              >
                Generate this warm-up
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
