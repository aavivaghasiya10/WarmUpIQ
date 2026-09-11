"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "~/lib/utils";

const LINKS = [
  { href: "/#personalization", label: "Personalization" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/#sports", label: "Sports" },
];

export function SiteNav() {
  const pathname = usePathname();
  // Don't offer the door you're already standing in.
  const onLogin = pathname === "/login";
  const onSignUp = pathname === "/sign-up";
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The open mobile sheet covers the page — don't let the page scroll behind
  // it, and let Escape close it.
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 transition-colors duration-300",
          scrolled
            ? "border-border/70 border-b bg-background/85 backdrop-blur-md"
            : "border-transparent border-b",
        )}
      >
        <div className="mx-auto flex h-[4.5rem] max-w-[86rem] items-center justify-between gap-8 px-5 sm:px-8 lg:px-12">
          <div className="flex items-center gap-5">
            <Link
              href="/"
              className="font-semibold text-[1.0625rem] tracking-tight"
            >
              WarmUpIQ
            </Link>
            <span aria-hidden className="hidden h-6 w-px bg-border sm:block" />
            <p className="hidden text-[0.72rem] text-muted-foreground leading-[1.35] sm:block">
              Your sport.
              <br />
              Your body.
            </p>
          </div>

          <nav className="hidden items-center gap-8 lg:flex">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="eyebrow whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
            {!onLogin && (
              <Link
                href="/login"
                className="eyebrow whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground"
              >
                Sign In
              </Link>
            )}
            {!onSignUp && (
              <Link
                href="/sign-up"
                className="whitespace-nowrap rounded-lg bg-primary px-5 py-2.5 font-medium text-[0.8125rem] text-primary-foreground transition-transform duration-200 hover:-translate-y-px hover:bg-primary/90"
              >
                {onLogin ? "Create Account" : "Generate Warm-Up"}
              </Link>
            )}
          </nav>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-label="Open menu"
            className="-mr-2 flex size-11 items-center justify-center rounded-lg text-foreground lg:hidden"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 top-0 z-50 flex flex-col bg-background lg:hidden">
          <div className="flex h-[4.5rem] items-center justify-between px-5">
            <span className="font-semibold text-[1.0625rem] tracking-tight">
              WarmUpIQ
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="-mr-2 flex size-11 items-center justify-center rounded-lg"
            >
              <X className="size-5" />
            </button>
          </div>
          <nav className="flex flex-1 flex-col gap-2 px-5 pt-6">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="display border-border border-b py-5 text-[2rem]"
              >
                {link.label}
              </Link>
            ))}
            {!onLogin && (
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="display border-border border-b py-5 text-[2rem]"
              >
                Sign In
              </Link>
            )}
            {!onSignUp && (
              <Link
                href="/sign-up"
                onClick={() => setMenuOpen(false)}
                className="mt-6 flex h-14 items-center justify-center rounded-xl bg-primary font-medium text-primary-foreground"
              >
                {onLogin ? "Create Account" : "Generate Warm-Up"}
              </Link>
            )}
          </nav>
        </div>
      )}
    </>
  );
}
