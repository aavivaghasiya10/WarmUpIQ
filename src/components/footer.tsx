import Link from "next/link";

// The illustration attribution is required by the CC BY-SA 4.0 license covering
// the exercise art (bryllim/workout-guide, itself adapted from Everkinetic):
// credit, license link, and a note that the assets were adapted
// (rasterized/recolored). Do not drop it from this footer.
export function Footer({ signedIn }: { signedIn: boolean }) {
  return (
    <footer className="px-3 pb-3 sm:px-5 sm:pb-5 lg:px-8 lg:pb-6">
      <div className="rounded-[1.5rem] bg-sand px-6 py-10 text-foreground sm:rounded-[2rem] sm:px-10 sm:py-12 lg:rounded-[2.5rem] lg:px-16">
        <div className="mx-auto flex max-w-[86rem] flex-col gap-10">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-semibold text-lg tracking-tight">WarmUpIQ</p>
              <p className="display mt-3 max-w-[16ch] text-[clamp(1.5rem,3.4vw,2.25rem)]">
                Your sport. Your body. Your warm-up.
              </p>
            </div>

            <nav className="flex flex-wrap gap-x-8 gap-y-3">
              {signedIn ? (
                <>
                  <Link
                    href="/"
                    className="eyebrow text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Generate
                  </Link>
                  <Link
                    href="/routines"
                    className="eyebrow text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Saved Routines
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/#personalization"
                    className="eyebrow text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Personalization
                  </Link>
                  <Link
                    href="/#how-it-works"
                    className="eyebrow text-muted-foreground transition-colors hover:text-foreground"
                  >
                    How It Works
                  </Link>
                  <Link
                    href="/#sports"
                    className="eyebrow text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Sports
                  </Link>
                  <Link
                    href="/login"
                    className="eyebrow text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/sign-up"
                    className="eyebrow text-primary transition-opacity hover:opacity-80"
                  >
                    Generate Warm-Up
                  </Link>
                </>
              )}
            </nav>
          </div>

          <div className="flex flex-col gap-3 border-border border-t pt-6">
            <p className="text-[0.78rem] text-muted-foreground leading-relaxed">
              Created by Aavi Vaghasiya
            </p>

            <p className="text-[0.78rem] text-muted-foreground leading-relaxed">
              Exercise illustrations adapted from{" "}
              <a
                href="https://bryllim.github.io/workout-guide/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-foreground"
              >
                Workout Guide
              </a>{" "}
              by Bryl Lim, in turn adapted from{" "}
              <a
                href="https://github.com/everkinetic/data"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-foreground"
              >
                Everkinetic
              </a>
              , licensed{" "}
              <a
                href="https://creativecommons.org/licenses/by-sa/4.0/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-foreground"
              >
                CC BY-SA 4.0
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
