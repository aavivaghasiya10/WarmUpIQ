import {
  ChevronRight,
  Dumbbell,
  Footprints,
  PersonStanding,
  RotateCw,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent } from "~/components/ui/card";
import { createClient } from "~/lib/supabase/server";
import type { BodyFocus } from "~/lib/warmup/schema";

const BODY_FOCUS_LABELS: Record<BodyFocus, string> = {
  legs: "Lower Body",
  upper: "Upper Body",
  core_spine: "Core & Spine",
  full_body: "Full Body",
};

const BODY_FOCUS_ICONS: Record<BodyFocus, typeof Footprints> = {
  legs: Footprints,
  upper: Dumbbell,
  core_spine: RotateCw,
  full_body: PersonStanding,
};

const BODY_FOCUS_STYLES: Record<BodyFocus, string> = {
  legs: "bg-teal/15 text-teal",
  upper: "bg-primary/15 text-primary",
  core_spine: "bg-amber/20 text-amber-foreground",
  full_body: "bg-secondary text-secondary-foreground",
};

interface SavedRoutineRow {
  id: string;
  body_focus: BodyFocus;
  session_minutes: number;
  intensity: number;
  created_at: string;
  // to-one FK, see the same note in src/app/admin/page.tsx.
  sports: { name: string } | null;
}

export default async function SavedRoutinesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data } = await supabase
    .from("saved_routines")
    .select(
      "id, body_focus, session_minutes, intensity, created_at, sports(name)",
    )
    .order("created_at", { ascending: false });

  const routines = (data ?? []) as unknown as SavedRoutineRow[];

  return (
    <main className="mx-auto w-full max-w-lg p-6">
      <h1 className="mb-1 text-2xl font-bold tracking-tight">Saved Routines</h1>
      <p className="text-muted-foreground mb-6 text-sm">
        {routines.length === 0
          ? "You haven't saved any warm-ups yet."
          : `${routines.length} saved ${routines.length === 1 ? "warm-up" : "warm-ups"}.`}
      </p>

      {routines.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-6 text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
              <Sparkles className="size-6" />
            </div>
            <p className="text-sm text-muted-foreground">
              Generate a warm-up on the home page and save it to see it here.
            </p>
            <Link
              href="/"
              className="text-sm font-medium text-primary underline underline-offset-2"
            >
              Build your first warm-up
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {routines.map((routine) => {
            const Icon = BODY_FOCUS_ICONS[routine.body_focus];
            return (
              <Link key={routine.id} href={`/routines/${routine.id}`}>
                <Card className="transition-colors hover:border-primary/40 hover:shadow-sm">
                  <CardContent className="flex items-center gap-4">
                    <div
                      className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${BODY_FOCUS_STYLES[routine.body_focus]}`}
                    >
                      <Icon className="size-5" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">
                        {routine.sports?.name ?? "Unknown sport"}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <Badge variant="secondary">
                          {BODY_FOCUS_LABELS[routine.body_focus]}
                        </Badge>
                        <span className="text-muted-foreground text-xs">
                          {routine.session_minutes} min · Intensity{" "}
                          {routine.intensity}/5
                        </span>
                      </div>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {new Date(routine.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <ChevronRight className="text-muted-foreground size-5 shrink-0" />
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
