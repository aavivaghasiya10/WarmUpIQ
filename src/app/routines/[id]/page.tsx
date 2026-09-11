import { notFound, redirect } from "next/navigation";
import { SavedRoutineReplay } from "~/components/routines/saved-routine-replay";
import { createClient } from "~/lib/supabase/server";
import type {
  BodyFocus,
  GeneratedExercise,
  GeneratedRoutine,
} from "~/lib/warmup/schema";

interface SavedRoutineDetailRow {
  sport_id: string;
  body_focus: BodyFocus;
  session_minutes: number;
  intensity: number;
  exercises: GeneratedExercise[];
}

export default async function SavedRoutineDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data } = await supabase
    .from("saved_routines")
    .select("sport_id, body_focus, session_minutes, intensity, exercises")
    .eq("id", id)
    .maybeSingle();

  if (!data) notFound();

  const row = data as unknown as SavedRoutineDetailRow;

  const routine: GeneratedRoutine = {
    sportId: row.sport_id,
    bodyFocus: row.body_focus,
    intensity: row.intensity,
    totalDurationSeconds: row.exercises.reduce(
      (sum, e) => sum + e.durationSeconds,
      0,
    ),
    source: "rules",
    exercises: row.exercises,
  };

  return (
    <main>
      <SavedRoutineReplay
        routine={routine}
        sessionMinutes={row.session_minutes}
      />
    </main>
  );
}
