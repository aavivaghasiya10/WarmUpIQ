"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CompletionScreen } from "~/components/warmup/completion-screen";
import { RoutinePlayer } from "~/components/warmup/routine-player";
import { WarmupShell } from "~/components/warmup/warmup-shell";
import type { GeneratedRoutine } from "~/lib/warmup/schema";

type Stage = "player" | "done";

export function SavedRoutineReplay({
  routine,
  sessionMinutes,
}: {
  routine: GeneratedRoutine;
  sessionMinutes: number;
}) {
  const [stage, setStage] = useState<Stage>("player");
  const router = useRouter();

  if (stage === "done") {
    return (
      <WarmupShell>
        <CompletionScreen
          routine={routine}
          sessionMinutes={sessionMinutes}
          showSaveButton={false}
          regenerateLabel="Do This Warm-Up Again"
          newSetupLabel="Back to Saved Routines"
          onRegenerate={() => setStage("player")}
          onNewSetup={() => router.push("/routines")}
        />
      </WarmupShell>
    );
  }

  return (
    <WarmupShell>
      <RoutinePlayer routine={routine} onComplete={() => setStage("done")} />
    </WarmupShell>
  );
}
