"use client";

import { Repeat2 } from "lucide-react";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Textarea } from "~/components/ui/textarea";
import { cn } from "~/lib/utils";

/** One tap covers the common reasons; the box is there for anything else. */
const QUICK_REASONS = [
  "I don't have the equipment for this",
  "This hurts",
  "I don't like this movement",
  "It's too hard right now",
];

export function SwapExerciseDialog({
  open,
  onOpenChange,
  exerciseName,
  onSwap,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exerciseName: string;
  /** Resolves to an error message, or null on success. */
  onSwap: (reason: string) => Promise<string | null>;
}) {
  const [reason, setReason] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setReason("");
    setError(null);
    setIsPending(false);
  }

  async function handleSwap() {
    setIsPending(true);
    setError(null);
    const message = await onSwap(reason.trim());
    if (message) {
      setError(message);
      setIsPending(false);
      return;
    }
    reset();
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Swap this exercise</DialogTitle>
          <DialogDescription>
            We&apos;ll replace {exerciseName} with something else that fits your
            sport, equipment, and session.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <p className="text-muted-foreground text-sm">
              Why? Optional, but it gets you a better match.
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_REASONS.map((quick) => (
                <button
                  key={quick}
                  type="button"
                  onClick={() => setReason(quick)}
                  aria-pressed={reason === quick}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-left text-[0.8125rem] transition-colors",
                    reason === quick
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border text-muted-foreground hover:border-input hover:text-foreground",
                  )}
                >
                  {quick}
                </button>
              ))}
            </div>
          </div>

          <Textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={300}
            rows={3}
            placeholder="e.g. this is hurting my calves"
            aria-label="Reason for swapping this exercise"
          />

          {error && <p className="text-destructive text-sm">{error}</p>}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type="button" onClick={handleSwap} disabled={isPending}>
            <Repeat2 />
            {isPending ? "Finding one..." : "Swap Exercise"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
