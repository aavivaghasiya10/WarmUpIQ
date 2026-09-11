"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "~/lib/utils";

/**
 * Reveals its children once, the first time they scroll into view.
 *
 * Starts visible and only arms itself after mount, so the content is present
 * for crawlers and if JS never runs. Anything already on screen at mount —
 * or any visitor who prefers reduced motion — skips the animation entirely
 * rather than fading in content the reader is already looking at.
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  /** Stagger, in ms, for siblings revealed together. */
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const alreadyOnScreen =
      node.getBoundingClientRect().top < window.innerHeight;

    if (reducedMotion || alreadyOnScreen) {
      setShown(true);
      return;
    }

    setArmed(true);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        armed && "transition-[opacity,transform] duration-700 ease-out",
        armed && !shown && "translate-y-6 opacity-0",
        className,
      )}
      style={armed && shown ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
