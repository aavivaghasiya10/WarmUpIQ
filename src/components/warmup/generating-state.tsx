import { Loader2 } from "lucide-react";

export function GeneratingState() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4 text-center">
      <Loader2 className="size-7 animate-spin text-primary" />
      <p className="display text-[2rem]">Building your warm-up</p>
      <p className="text-muted-foreground">
        Matching movements to your sport and session.
      </p>
    </div>
  );
}
