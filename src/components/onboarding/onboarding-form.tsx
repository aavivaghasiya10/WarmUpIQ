"use client";

import { useState, useTransition } from "react";
import { completeOnboarding } from "~/app/onboarding/actions";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";

export function OnboardingForm({
  defaultName,
  email,
}: {
  defaultName: string;
  email: string;
}) {
  const [name, setName] = useState(defaultName);
  const [heightCm, setHeightCm] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    const parsedHeight = Number.parseFloat(heightCm);
    const parsedWeight = Number.parseFloat(weightKg);

    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!Number.isFinite(parsedHeight) || parsedHeight <= 0) {
      setError("Please enter a valid height.");
      return;
    }
    if (!Number.isFinite(parsedWeight) || parsedWeight <= 0) {
      setError("Please enter a valid weight.");
      return;
    }

    startTransition(async () => {
      try {
        await completeOnboarding({
          name: name.trim(),
          heightCm: parsedHeight,
          weightKg: parsedWeight,
        });
      } catch (err) {
        console.error("Failed to save profile:", err);
        setError("Something went wrong saving your profile. Please try again.");
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto flex w-full max-w-sm flex-col gap-6 p-6"
    >
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome to WarmUpIQ
        </h1>
        <p className="text-muted-foreground text-sm">
          Just a couple of details so we can personalize your warm-ups. This
          stays private to your account.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Your name"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" value={email} readOnly disabled />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="height">Height (cm)</Label>
          <Input
            id="height"
            type="number"
            inputMode="numeric"
            min={0}
            placeholder="e.g. 170"
            value={heightCm}
            onChange={(event) => setHeightCm(event.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="weight">Weight (kg)</Label>
          <Input
            id="weight"
            type="number"
            inputMode="numeric"
            min={0}
            placeholder="e.g. 65"
            value={weightKg}
            onChange={(event) => setWeightKg(event.target.value)}
          />
        </div>
      </div>

      {error && <p className="text-destructive text-sm">{error}</p>}

      <Button type="submit" size="lg" disabled={isPending}>
        {isPending ? "Saving..." : "Continue"}
      </Button>
    </form>
  );
}
