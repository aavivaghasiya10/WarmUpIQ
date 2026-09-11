"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "~/lib/utils";

/*
 * Each illustration ships three key poses (start / middle / end). Cycling
 * 1 -> 2 -> 3 -> 2 reads as a continuous demonstration rather than a snap back
 * to the start.
 *
 * The three frames are stacked and crossfaded rather than swapped, and the
 * fade lasts as long as the step it belongs to — so the image is always
 * mid-blend and never holds still, which is what separates a demonstration
 * from a slideshow. All three are in the DOM from the first paint, so no step
 * waits on a network fetch.
 *
 * Three poses is the ceiling here: the illustration source publishes three,
 * and its own upstream (Everkinetic) publishes two. Real video was evaluated
 * and rejected — see the research note in docs/exercise-visuals.md.
 */
const FRAME_SEQUENCE = [1, 2, 3, 2] as const;
const FRAME_INTERVAL_MS = 900;

export function ExerciseIllustration({
  slug,
  alt,
  size = 160,
  className,
  sizes,
}: {
  slug: string;
  alt: string;
  /** Fixed pixel size. Ignored when `className` sets the box responsively. */
  size?: number;
  /** Responsive sizing for the box, e.g. "size-56 sm:size-72". */
  className?: string;
  /** `sizes` hint for the underlying images; defaults to the fixed size. */
  sizes?: string;
}) {
  const [step, setStep] = useState(0);
  const [animated, setAnimated] = useState(true);

  // Restart the loop whenever the exercise changes.
  // biome-ignore lint/correctness/useExhaustiveDependencies: slug isn't read in the body, but the effect must restart (reset step, re-arm the interval) whenever it changes.
  useEffect(() => {
    setStep(0);

    // Someone who asked for less motion gets the mid-pose, held still: the
    // movement is still legible, it just isn't moving.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAnimated(false);
      setStep(1);
      return;
    }

    setAnimated(true);
    const interval = setInterval(() => {
      setStep((s) => (s + 1) % FRAME_SEQUENCE.length);
    }, FRAME_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [slug]);

  const activeFrame = FRAME_SEQUENCE[step];

  return (
    <div
      className={cn("relative shrink-0", className)}
      style={className ? undefined : { width: size, height: size }}
    >
      {[1, 2, 3].map((frame) => (
        <Image
          key={frame}
          src={`/exercise-illustrations/${slug}/frame-${frame}.png`}
          alt={frame === 1 ? alt : ""}
          fill
          sizes={sizes ?? `${size}px`}
          className={cn(
            // Source art is a white silhouette on transparent (made for dark
            // backgrounds) — brightness-0 recolors it to solid black so it
            // reads against this app's light cards, keeping the alpha edges.
            "object-contain brightness-0",
            animated && "transition-opacity ease-in-out",
            frame === activeFrame ? "opacity-100" : "opacity-0",
          )}
          // Matching the fade to the step means one blend runs straight into
          // the next, with no static hold between poses.
          style={
            animated
              ? { transitionDuration: `${FRAME_INTERVAL_MS}ms` }
              : undefined
          }
          priority={frame === 1}
        />
      ))}
    </div>
  );
}
