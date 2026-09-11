"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "~/app/auth/actions";
import { SiteNav } from "~/components/marketing/site-nav";
import { Button } from "~/components/ui/button";
import { isAdminEmail } from "~/lib/admin";
import { cn } from "~/lib/utils";

const links = [
  { href: "/", label: "Generate" },
  { href: "/routines", label: "Saved Routines" },
];

function NavTab({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      className={cn(
        "relative flex h-[4.5rem] items-center text-[0.9375rem] transition-colors hover:text-foreground",
        isActive ? "text-foreground" : "text-muted-foreground",
      )}
    >
      {label}
      <span
        className={cn(
          "-bottom-px absolute inset-x-0 h-[2px] rounded-full bg-primary transition-opacity",
          isActive ? "opacity-100" : "opacity-0",
        )}
      />
    </Link>
  );
}

export function Navbar({ user }: { user: { email: string | null } | null }) {
  const pathname = usePathname();

  // Signed out, every page gets the marketing chrome: section anchors, the
  // sign-in/sign-up pair, and a mobile sheet.
  if (!user) return <SiteNav />;

  return (
    <nav className="border-border/70 border-b">
      <div className="mx-auto flex h-[4.5rem] max-w-[86rem] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="font-semibold text-[1.0625rem] tracking-tight"
          >
            WarmUpIQ
          </Link>
          {user && (
            <div className="flex gap-6">
              {links.map((link) => (
                <NavTab key={link.href} href={link.href} label={link.label} />
              ))}
              {isAdminEmail(user.email) && (
                <NavTab href="/admin" label="Admin" />
              )}
            </div>
          )}
        </div>

        {user ? (
          <div className="flex items-center gap-4">
            <span className="hidden text-muted-foreground text-sm sm:inline">
              {user.email}
            </span>
            <form action={signOut}>
              <Button type="submit" variant="ghost" size="sm">
                Sign out
              </Button>
            </form>
          </div>
        ) : pathname === "/sign-up" ? (
          <Link
            href="/login"
            className="eyebrow text-muted-foreground transition-colors hover:text-foreground"
          >
            Sign In
          </Link>
        ) : (
          <div className="flex items-center gap-6">
            {pathname !== "/login" && (
              <Link
                href="/login"
                className="eyebrow hidden text-muted-foreground transition-colors hover:text-foreground sm:block"
              >
                Sign In
              </Link>
            )}
            <Link
              href="/sign-up"
              className="whitespace-nowrap rounded-lg bg-primary px-4 py-2.5 font-medium text-[0.8125rem] text-primary-foreground transition-transform duration-200 hover:-translate-y-px sm:px-5"
            >
              {pathname === "/login" ? "Create Account" : "Generate Warm-Up"}
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
