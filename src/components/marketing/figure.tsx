import Image from "next/image";
import { cn } from "~/lib/utils";

/**
 * One frame of the exercise line art, used as editorial imagery.
 *
 * The source art is a white silhouette on transparent (drawn for dark
 * backgrounds). `tone="ink"` recolors it to solid black via brightness-0 so it
 * reads on the cream canvas, flipping back to white under `.dark`;
 * `tone="cream"` stays white, for the ink panels that are dark in both themes.
 */
export function Figure({
  slug,
  frame = 2,
  alt = "",
  tone = "ink",
  className,
  sizes = "(min-width: 768px) 33vw, 60vw",
  priority = false,
}: {
  slug: string;
  frame?: 1 | 2 | 3;
  alt?: string;
  tone?: "ink" | "cream";
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={`/exercise-illustrations/${slug}/frame-${frame}.png`}
      alt={alt}
      aria-hidden={alt === "" ? true : undefined}
      fill
      sizes={sizes}
      priority={priority}
      className={cn(
        "object-contain",
        // Tailwind composes filters brightness-then-invert, so `dark:invert`
        // turns the blacked-out silhouette back to white.
        tone === "ink" ? "brightness-0 dark:invert" : "brightness-0 invert",
        className,
      )}
    />
  );
}
