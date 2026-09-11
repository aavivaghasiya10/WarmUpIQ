"use client";

import { Bookmark, BookmarkCheck, PartyPopper } from "lucide-react";
import { useState } from "react";
import { saveRoutine } from "~/app/routines/actions";
import { Button } from "~/components/ui/button";
import type { GeneratedRoutine } from "~/lib/warmup/schema";

export function CompletionScreen({
  routine,
  sessionMinutes,
  onRegenerate,
  onNewSetup,
  regenerateLabel = "Generate Another Warm-Up",
  newSetupLabel = "Start Over",
  showSaveButton = true,
}: {
  routine: GeneratedRoutine;
  sessionMinutes: number;
  onRegenerate: () => void;
  onNewSetup: () => void;
  regenerateLabel?: string;
  newSetupLabel?: string;
  showSaveButton?: boolean;
}) {
  const [saveState, setSaveState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");

  async function handleSave() {
    setSaveState("saving");
    try {
      await saveRoutine({ ...routine, sessionMinutes });
      setSaveState("saved");
    } catch (err) {
      console.error("Failed to save routine:", err);
      setSaveState("error");
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6">
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-border/70 bg-card px-6 py-10 text-center shadow-[0_24px_60px_-40px_rgb(0_0_0/0.4)]">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/12 text-primary">
          <PartyPopper className="size-7" />
        </span>
        <h2 className="display text-[2.25rem]">Nice work.</h2>
        <p className="text-muted-foreground">
          You&apos;re warmed up and ready to go — {routine.exercises.length}{" "}
          movements done.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {showSaveButton && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleSave}
            disabled={saveState === "saving" || saveState === "saved"}
          >
            {saveState === "saved" ? <BookmarkCheck /> : <Bookmark />}
            {saveState === "saved"
              ? "Saved"
              : saveState === "saving"
                ? "Saving..."
                : "Save This Warm-Up"}
          </Button>
        )}
        {saveState === "error" && (
          <p className="text-destructive text-center text-sm">
            Failed to save. Please try again.
          </p>
        )}
        <Button type="button" size="lg" onClick={onRegenerate}>
          {regenerateLabel}
        </Button>
        <Button type="button" variant="outline" size="lg" onClick={onNewSetup}>
          {newSetupLabel}
        </Button>
      </div>
    </div>
  );
}
