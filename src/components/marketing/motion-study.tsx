import { cn } from "~/lib/utils";
import { Figure } from "./figure";

/**
 * A stroboscopic motion study: the three pose frames of one movement laid
 * over each other, trailing off in opacity. Reads as a single athlete caught
 * mid-movement rather than three separate illustrations.
 */
export function MotionStudy({
  slug,
  alt,
  tone = "ink",
  className,
  priority = false,
}: {
  slug: string;
  alt: string;
  tone?: "ink" | "cream";
  className?: string;
  priority?: boolean;
}) {
  return (
    <div className={cn("relative", className)}>
      <div className="absolute inset-y-[7%] left-[6%] hidden w-[58%] opacity-[0.10] sm:block">
        <Figure slug={slug} frame={1} tone={tone} sizes="40vw" />
      </div>
      <div className="absolute inset-y-[3%] left-[21%] hidden w-[62%] opacity-[0.22] sm:block">
        <Figure slug={slug} frame={2} tone={tone} sizes="45vw" />
      </div>
      <div className="absolute inset-0 left-0 w-full sm:left-[36%] sm:w-[64%]">
        <Figure
          slug={slug}
          frame={3}
          alt={alt}
          tone={tone}
          sizes="50vw"
          priority={priority}
        />
      </div>
    </div>
  );
}
