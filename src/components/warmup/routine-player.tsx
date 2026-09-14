"use client";

import {
  ChevronLeft,
  ChevronRight,
  Info,
  Pause,
  Play,
  Repeat2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "~/components/ui/button";
import { Progress } from "~/components/ui/progress";
import { cn } from "~/lib/utils";
import type { GeneratedRoutine } from "~/lib/warmup/schema";
import { ExerciseIllustration } from "./exercise-illustration";
import { SwapExerciseDialog } from "./swap-exercise-dialog";

function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function RoutinePlayer({
  routine,
  onComplete,
  onSwap,
}: {
  routine: GeneratedRoutine;
  onComplete: () => void;
  /**
   * Replaces the exercise at `index`. Resolves to an error message, or null on
   * success. Omitted where the original request isn't available (a saved
   * routine has no record of the equipment it was built with, and a swap that
   * can't honour that isn't safe to offer).
   */
  onSwap?: (index: number, reason: string) => Promise<string | null>;
}) {
  const { exercises } = routine;
  const [hasStarted, setHasStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsRemaining, setSecondsRemaining] = useState(
    exercises[0]?.durationSeconds ?? 0,
  );
  const [isPaused, setIsPaused] = useState(false);
  const [swapOpen, setSwapOpen] = useState(false);

  const currentExercise = exercises[currentIndex];
  const isLastExercise = currentIndex === exercises.length - 1;
  const isFirstExercise = currentIndex === 0;
  const currentName = currentExercise?.name;

  const stateRef = useRef({
    hasStarted,
    isPaused,
    secondsRemaining,
    currentIndex,
    swapOpen,
  });
  stateRef.current = {
    hasStarted,
    isPaused,
    secondsRemaining,
    currentIndex,
    swapOpen,
  };

  // The clock belongs to whatever movement occupies this slot, so it restarts
  // both on advance and when a swap changes the exercise underneath it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: keyed on the slot's exercise identity, not on the exercises array reference.
  useEffect(() => {
    setSecondsRemaining(exercises[currentIndex]?.durationSeconds ?? 0);
  }, [currentIndex, currentName]);

  function handleAdvance() {
    const { currentIndex: index } = stateRef.current;
    if (index >= exercises.length - 1) {
      onComplete();
      return;
    }
    setCurrentIndex(index + 1);
  }

  // Navigation only moves a cursor over the already-generated list — nothing
  // is re-rolled, so going back lands on the exact same exercise.
  function handlePrevious() {
    setCurrentIndex((index) => Math.max(0, index - 1));
  }

  const advanceRef = useRef(handleAdvance);
  advanceRef.current = handleAdvance;

  // Single interval for the player's lifetime; reads latest state via a ref so
  // it never needs to restart when currentIndex/secondsRemaining/isPaused change.
  useEffect(() => {
    const interval = setInterval(() => {
      const {
        hasStarted: started,
        isPaused: paused,
        secondsRemaining: remaining,
        swapOpen: swapping,
      } = stateRef.current;
      if (!started || paused || swapping) return;

      const next = remaining - 1;
      if (next <= 0) {
        advanceRef.current();
        return;
      }
      setSecondsRemaining(next);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!currentExercise) return null;

  const overallProgress = (currentIndex / exercises.length) * 100;
  const exerciseProgress =
    ((currentExercise.durationSeconds - secondsRemaining) /
      currentExercise.durationSeconds) *
    100;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <div className="flex flex-col gap-2.5">
        <div className="flex items-baseline justify-between">
          <span className="eyebrow text-muted-foreground">
            Exercise {currentIndex + 1} of {exercises.length}
          </span>
          <span className="eyebrow text-muted-foreground">
            {formatClock(routine.totalDurationSeconds)} total
          </span>
        </div>
        <Progress value={overallProgress} />

        {/* Where you are in the routine, and a way to jump straight there. */}
        <div className="flex flex-wrap gap-1.5">
          {exercises.map((exercise, index) => (
            <button
              key={exercise.name}
              type="button"
              onClick={() => setCurrentIndex(index)}
              aria-label={`Go to exercise ${index + 1}: ${exercise.name}`}
              aria-current={index === currentIndex ? "step" : undefined}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors",
                index === currentIndex
                  ? "bg-primary"
                  : index < currentIndex
                    ? "bg-primary/40"
                    : "bg-border hover:bg-muted-foreground/40",
              )}
            />
          ))}
        </div>
      </div>

      <div className="rounded-3xl border border-border/70 bg-card px-5 py-8 text-center shadow-[0_24px_60px_-40px_rgb(0_0_0/0.4)] sm:px-10 sm:py-10">
        {currentExercise.illustrationSlug && (
          <div className="flex justify-center">
            <ExerciseIllustration
              slug={currentExercise.illustrationSlug}
              alt={`Demonstration of ${currentExercise.name}`}
              className="size-56 sm:size-72 lg:size-80"
              sizes="(min-width: 1024px) 320px, (min-width: 640px) 288px, 224px"
            />
          </div>
        )}

        <h2 className="mt-6 font-semibold text-[1.75rem] tracking-tight sm:text-[2.25rem]">
          {currentExercise.name}
        </h2>

        <ol className="mx-auto mt-4 flex max-w-md flex-col gap-2 text-left">
          {currentExercise.instructions.map((step, index) => (
            <li key={step} className="flex gap-3">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/12 font-medium text-[0.75rem] text-primary tabular-nums">
                {index + 1}
              </span>
              <span className="text-[1.0625rem] leading-relaxed sm:text-lg">
                {step}
              </span>
            </li>
          ))}
        </ol>

        {/* Only set when the demonstration shows equipment this athlete didn't
            tick. Anything genuinely required never reaches a routine, so this
            can always be read as reassurance rather than a warning. */}
        {currentExercise.equipmentNote && (
          <p className="mt-5 flex items-start gap-2 rounded-xl border border-border/70 bg-sand px-4 py-3 text-[0.9375rem] text-muted-foreground leading-snug">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
            {currentExercise.equipmentNote}
          </p>
        )}

        {hasStarted ? (
          <div className="mt-8">
            <p className="display text-[3.5rem] text-foreground leading-none tabular-nums sm:text-[4.5rem]">
              {formatClock(secondsRemaining)}
            </p>
            <Progress value={exerciseProgress} className="mt-4 h-2.5" />
          </div>
        ) : (
          <p className="mt-8 text-muted-foreground">
            {formatClock(currentExercise.durationSeconds)} — start when
            you&apos;re ready.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handlePrevious}
            disabled={isFirstExercise}
            aria-label="Previous exercise"
            className="shrink-0"
          >
            <ChevronLeft />
            <span className="hidden sm:inline">Back</span>
          </Button>

          {hasStarted ? (
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="flex-1"
              onClick={() => setIsPaused((prev) => !prev)}
            >
              {isPaused ? <Play /> : <Pause />}
              {isPaused ? "Resume" : "Pause"}
            </Button>
          ) : (
            <Button
              type="button"
              size="lg"
              className="flex-1"
              onClick={() => setHasStarted(true)}
            >
              <Play />
              Start Warm-Up
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleAdvance}
            aria-label={isLastExercise ? "Finish warm-up" : "Next exercise"}
            className="shrink-0"
          >
            <span className="hidden sm:inline">
              {isLastExercise ? "Finish" : "Next"}
            </span>
            <ChevronRight />
          </Button>
        </div>

        {onSwap && (
          <Button
            type="button"
            variant="ghost"
            size="lg"
            className="mx-auto text-muted-foreground hover:text-foreground"
            onClick={() => setSwapOpen(true)}
          >
            <Repeat2 />
            Swap Exercise
          </Button>
        )}
      </div>

      {onSwap && (
        <SwapExerciseDialog
          open={swapOpen}
          onOpenChange={setSwapOpen}
          exerciseName={currentExercise.name}
          onSwap={(reason) => onSwap(currentIndex, reason)}
        />
      )}
    </div>
  );
}
