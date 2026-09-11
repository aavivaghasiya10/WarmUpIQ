"use client";

import { useState, useTransition } from "react";
import { completeOnboardingDetails } from "~/app/onboarding/details/actions";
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
import { Textarea } from "~/components/ui/textarea";
import { PRIMARY_GOAL_VALUES, type PrimaryGoal } from "~/lib/profile/schema";

const PRIMARY_GOAL_LABELS: Record<PrimaryGoal, string> = {
  injury_prevention: "Injury prevention",
  performance: "Performance",
  general_fitness: "General fitness",
};

export function OnboardingDetailsForm() {
  const [age, setAge] = useState("");
  const [primaryGoal, setPrimaryGoal] = useState<PrimaryGoal | undefined>(
    undefined,
  );
  const [previousInjuries, setPreviousInjuries] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    const parsedAge = Number.parseInt(age, 10);
    if (!Number.isFinite(parsedAge) || parsedAge <= 0) {
      setError("Please enter a valid age.");
      return;
    }
    if (!primaryGoal) {
      setError("Please select a primary goal.");
      return;
    }

    startTransition(async () => {
      try {
        await completeOnboardingDetails({
          age: parsedAge,
          primaryGoal,
          previousInjuries: previousInjuries.trim() || undefined,
        });
      } catch (err) {
        console.error("Failed to save onboarding details:", err);
        setError("Something went wrong saving your details. Please try again.");
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto flex w-full max-w-sm flex-col gap-6 p-6"
    >
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Almost there</h1>
        <p className="text-muted-foreground text-sm">
          A few more details to help personalize your warm-ups.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="age">Age</Label>
        <Input
          id="age"
          type="number"
          inputMode="numeric"
          min={1}
          placeholder="e.g. 16"
          value={age}
          onChange={(event) => setAge(event.target.value)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="primary-goal">Primary goal</Label>
        <Select
          value={primaryGoal}
          onValueChange={(value) => setPrimaryGoal(value as PrimaryGoal)}
        >
          <SelectTrigger id="primary-goal" className="w-full">
            <SelectValue placeholder="Select a goal" />
          </SelectTrigger>
          <SelectContent>
            {PRIMARY_GOAL_VALUES.map((goal) => (
              <SelectItem key={goal} value={goal}>
                {PRIMARY_GOAL_LABELS[goal]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="previous-injuries">Previous injuries (optional)</Label>
        <Textarea
          id="previous-injuries"
          placeholder="e.g. sprained left ankle in 2023"
          value={previousInjuries}
          onChange={(event) => setPreviousInjuries(event.target.value)}
          maxLength={500}
        />
      </div>

      {error && <p className="text-destructive text-sm">{error}</p>}

      <Button type="submit" size="lg" disabled={isPending}>
        {isPending ? "Saving..." : "Continue"}
      </Button>
    </form>
  );
}
