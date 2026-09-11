"use client";

import { useState, useTransition } from "react";
import { generateRoutine, swapExercise } from "~/app/warmup/actions";
import type {
  GeneratedRoutine,
  RoutineRequestInput,
  Sport,
} from "~/lib/warmup/schema";
import { CompletionScreen } from "./completion-screen";
import { GeneratingState } from "./generating-state";
import { RoutinePlayer } from "./routine-player";
import { SetupForm } from "./setup-form";
import { WarmupShell } from "./warmup-shell";

type Stage = "setup" | "player" | "done";

export function WarmupFlow({ sports }: { sports: Sport[] }) {
  const [stage, setStage] = useState<Stage>("setup");
  const [routine, setRoutine] = useState<GeneratedRoutine | null>(null);
  const [lastRequest, setLastRequest] = useState<RoutineRequestInput | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleGenerate(request: RoutineRequestInput) {
    setLastRequest(request);
    setError(null);
    startTransition(async () => {
      try {
        const result = await generateRoutine(request);
        setRoutine(result);
        setStage("player");
      } catch (err) {
        console.error("Failed to generate routine:", err);
        setError(
          "Something went wrong generating your warm-up. Please try again.",
        );
      }
    });
  }

  /**
   * Swaps one exercise in place. The whole routine's names go to the server so
   * the replacement can't duplicate anything already in the session, and the
   * original request goes with it so the athlete's equipment and injury
   * constraints still bind.
   */
  async function handleSwap(
    index: number,
    reason: string,
  ): Promise<string | null> {
    if (!routine || !lastRequest) return "Couldn't swap right now.";
    const current = routine.exercises[index];
    if (!current) return "Couldn't swap right now.";

    try {
      const replacement = await swapExercise({
        request: lastRequest,
        currentName: current.name,
        usedNames: routine.exercises.map((exercise) => exercise.name),
        durationSeconds: current.durationSeconds,
        reason: reason || undefined,
      });

      if (!replacement) {
        return "No other exercise fits your equipment and focus. Try skipping this one.";
      }

      setRoutine((previous) => {
        if (!previous) return previous;
        const exercises = previous.exercises.map((exercise, i) =>
          i === index ? replacement : exercise,
        );
        return {
          ...previous,
          exercises,
          totalDurationSeconds: exercises.reduce(
            (sum, exercise) => sum + exercise.durationSeconds,
            0,
          ),
        };
      });
      return null;
    } catch (err) {
      console.error("Failed to swap exercise:", err);
      return "Something went wrong. Please try again.";
    }
  }

  return (
    <WarmupShell>
      {isPending ? (
        <GeneratingState />
      ) : stage === "player" && routine ? (
        <RoutinePlayer
          routine={routine}
          onComplete={() => setStage("done")}
          onSwap={handleSwap}
        />
      ) : stage === "done" && routine && lastRequest ? (
        <CompletionScreen
          routine={routine}
          sessionMinutes={lastRequest.sessionMinutes}
          onRegenerate={() => handleGenerate(lastRequest)}
          onNewSetup={() => {
            setRoutine(null);
            setStage("setup");
          }}
        />
      ) : (
        <SetupForm sports={sports} onSubmit={handleGenerate} error={error} />
      )}
    </WarmupShell>
  );
}
