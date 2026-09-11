import type { ReactNode } from "react";
import { cn } from "~/lib/utils";

/**
 * The warm ground every warm-up screen sits on.
 *
 * A plain white page is hard to look at mid-session and reads as unfinished;
 * this is the sand surface with a soft ember wash at the top, so the white
 * exercise card in front of it has something to sit against.
 */
export function WarmupShell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className="relative isolate min-h-[calc(100vh-4.5rem)] bg-sand">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(65% 45% at 50% 0%, color-mix(in oklch, var(--primary) 14%, transparent), transparent 70%)",
        }}
      />
      <div
        className={cn(
          "flex min-h-[calc(100vh-4.5rem)] flex-col justify-center px-4 py-10 sm:px-6",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
