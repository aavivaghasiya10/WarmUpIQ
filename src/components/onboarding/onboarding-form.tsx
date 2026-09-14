"use client";

import {
  CalendarDays,
  type LucideIcon,
  Mail,
  Ruler,
  Scale,
  Target,
  User,
} from "lucide-react";
import { useState, useTransition } from "react";
import { completeOnboarding } from "~/app/onboarding/actions";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { PRIMARY_GOAL_VALUES, type PrimaryGoal } from "~/lib/profile/schema";
import {
  cmToFeetInches,
  feetInchesToCm,
  kgToPounds,
  poundsToKg,
} from "~/lib/profile/units";
import { cn } from "~/lib/utils";

const PRIMARY_GOAL_LABELS: Record<PrimaryGoal, string> = {
  injury_prevention: "Injury prevention",
  performance: "Performance",
  general_fitness: "General fitness",
};

// Bounds that keep every submission inside the `profiles` check constraints
// once converted: 8'11" is 271.8 cm (< 300) and 1100 lb is 498.9 kg (< 500).
const MAX_FEET = 8;
const MAX_POUNDS = 1100;

/*
 * All six fields render as the same box — same height, radius, border, and
 * padding — whether the control inside is a plain input, a unit-suffixed
 * pair, or a select. The 3.5rem height matches the scale of the selection
 * boxes on the personalization step that follows, so the two pages feel like
 * one flow rather than a form and then an app.
 */
const FIELD_BOX =
  "h-14 w-full rounded-xl border border-input bg-card px-4 text-base shadow-xs transition-[color,box-shadow]";

const FIELD_FOCUS_WITHIN =
  "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50";

// Inputs that sit inside a composite box: the box draws the border and the
// focus ring, so the control itself is bare.
const BARE_INPUT =
  "w-full min-w-0 bg-transparent tabular-nums outline-none placeholder:text-muted-foreground";

// Spinner arrows crowd the narrow feet/inches fields and add nothing the
// keyboard doesn't; drop them everywhere so the six boxes stay identical.
const NO_SPINNER =
  "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

const UNIT = "shrink-0 text-muted-foreground text-sm";

function Field({
  label,
  htmlFor,
  icon: Icon,
  children,
}: {
  label: string;
  htmlFor: string;
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={htmlFor} className="flex items-center gap-1.5">
        <Icon className="size-4 text-primary" />
        {label}
      </Label>
      {/* mt-auto keeps every box on the same baseline even when a label in the
          neighbouring column wraps to a second line. */}
      <div className="mt-auto">{children}</div>
    </div>
  );
}

export function OnboardingForm({
  defaultName,
  email,
  defaultHeightCm,
  defaultWeightKg,
  defaultPrimaryGoal,
}: {
  defaultName: string;
  email: string;
  defaultHeightCm: number | null;
  defaultWeightKg: number | null;
  defaultPrimaryGoal: PrimaryGoal | null;
}) {
  const defaultHeight = defaultHeightCm
    ? cmToFeetInches(defaultHeightCm)
    : null;

  const [name, setName] = useState(defaultName);
  const [age, setAge] = useState("");
  const [weightLbs, setWeightLbs] = useState(
    defaultWeightKg ? String(kgToPounds(defaultWeightKg)) : "",
  );
  const [heightFeet, setHeightFeet] = useState(
    defaultHeight ? String(defaultHeight.feet) : "",
  );
  const [heightInches, setHeightInches] = useState(
    defaultHeight ? String(defaultHeight.inches) : "",
  );
  const [primaryGoal, setPrimaryGoal] = useState<PrimaryGoal | undefined>(
    defaultPrimaryGoal ?? undefined,
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const parsedAge = Number.parseInt(age, 10);
    const parsedPounds = Number.parseFloat(weightLbs);
    const parsedFeet = Number.parseInt(heightFeet, 10);
    // Inches are optional — a plain "6 ft" means six feet exactly.
    const parsedInches = heightInches.trim()
      ? Number.parseInt(heightInches, 10)
      : 0;

    if (!trimmedName) {
      setError("Please enter your name.");
      return;
    }
    if (!Number.isFinite(parsedAge) || parsedAge < 1 || parsedAge > 119) {
      setError("Please enter an age between 1 and 119.");
      return;
    }
    if (
      !Number.isFinite(parsedPounds) ||
      parsedPounds <= 0 ||
      parsedPounds > MAX_POUNDS
    ) {
      setError("Please enter your weight in pounds.");
      return;
    }
    if (
      !Number.isFinite(parsedFeet) ||
      parsedFeet < 1 ||
      parsedFeet > MAX_FEET
    ) {
      setError("Please enter your height in feet and inches.");
      return;
    }
    if (
      !Number.isFinite(parsedInches) ||
      parsedInches < 0 ||
      parsedInches > 11
    ) {
      setError("Inches must be between 0 and 11.");
      return;
    }
    if (!primaryGoal) {
      setError("Please choose what you're training for.");
      return;
    }

    startTransition(async () => {
      try {
        await completeOnboarding({
          name: trimmedName,
          age: parsedAge,
          heightCm: feetInchesToCm(parsedFeet, parsedInches),
          weightKg: poundsToKg(parsedPounds),
          primaryGoal,
        });
      } catch (err) {
        console.error("Failed to save profile:", err);
        setError("Something went wrong saving your profile. Please try again.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-2xl">
      <div className="text-center">
        <p className="eyebrow text-muted-foreground">Getting started</p>
        <h1 className="display mt-5 text-[clamp(2.25rem,5vw,3.25rem)]">
          Tell us about <em className="text-primary italic">you.</em>
        </h1>
        <p className="mx-auto mt-4 max-w-[44ch] text-[0.9375rem] text-muted-foreground leading-[1.6]">
          Six details, so every warm-up is built around your body. This stays
          private to your account.
        </p>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        <Field label="Name" htmlFor="name" icon={User}>
          <Input
            id="name"
            autoComplete="name"
            placeholder="Your name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={cn(FIELD_BOX, "md:text-base")}
          />
        </Field>

        <Field label="Email" htmlFor="email" icon={Mail}>
          {/* Read-only by design: the address comes from the verified identity
              on the account, it is never edited here. */}
          <Input
            id="email"
            type="email"
            value={email}
            readOnly
            aria-readonly
            className={cn(
              FIELD_BOX,
              "md:text-base cursor-default text-muted-foreground focus-visible:ring-0",
            )}
          />
        </Field>

        <Field label="Age" htmlFor="age" icon={CalendarDays}>
          <Input
            id="age"
            type="number"
            inputMode="numeric"
            min={1}
            max={119}
            placeholder="ex. 16"
            value={age}
            onChange={(event) => setAge(event.target.value)}
            className={cn(FIELD_BOX, NO_SPINNER, "md:text-base tabular-nums")}
          />
        </Field>

        <Field label="Weight" htmlFor="weight" icon={Scale}>
          <div
            className={cn(
              FIELD_BOX,
              FIELD_FOCUS_WITHIN,
              "flex items-center gap-2",
            )}
          >
            <input
              id="weight"
              type="number"
              inputMode="decimal"
              min={1}
              max={MAX_POUNDS}
              placeholder="ex. 155"
              value={weightLbs}
              onChange={(event) => setWeightLbs(event.target.value)}
              className={cn(BARE_INPUT, NO_SPINNER)}
            />
            <span className={UNIT}>lbs</span>
          </div>
        </Field>

        <Field label="Height" htmlFor="height-feet" icon={Ruler}>
          <div
            className={cn(
              FIELD_BOX,
              FIELD_FOCUS_WITHIN,
              "flex items-center gap-2",
            )}
          >
            <input
              id="height-feet"
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_FEET}
              placeholder="ex. 6"
              value={heightFeet}
              onChange={(event) => setHeightFeet(event.target.value)}
              className={cn(BARE_INPUT, NO_SPINNER)}
            />
            <span className={UNIT}>ft</span>
            <span aria-hidden className="h-6 w-px shrink-0 bg-border" />
            <input
              id="height-inches"
              type="number"
              inputMode="numeric"
              min={0}
              max={11}
              placeholder="ex. 2"
              aria-label="Height, inches"
              value={heightInches}
              onChange={(event) => setHeightInches(event.target.value)}
              className={cn(BARE_INPUT, NO_SPINNER)}
            />
            <span className={UNIT}>in</span>
          </div>
        </Field>

        <Field
          label="What you're training for"
          htmlFor="primary-goal"
          icon={Target}
        >
          <Select
            value={primaryGoal}
            onValueChange={(value) => setPrimaryGoal(value as PrimaryGoal)}
          >
            <SelectTrigger
              id="primary-goal"
              className={cn(
                FIELD_BOX,
                "data-[size=default]:h-14 justify-between font-normal",
              )}
            >
              <SelectValue placeholder="Pick a goal" />
            </SelectTrigger>
            <SelectContent>
              {PRIMARY_GOAL_VALUES.map((goal) => (
                <SelectItem key={goal} value={goal}>
                  {PRIMARY_GOAL_LABELS[goal]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>

      {error && <p className="mt-5 text-destructive text-sm">{error}</p>}

      <Button
        type="submit"
        size="lg"
        disabled={isPending}
        className="mt-8 h-14 w-full rounded-xl text-base"
      >
        {isPending ? "Saving..." : "Continue"}
      </Button>
    </form>
  );
}
