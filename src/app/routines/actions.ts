"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "~/lib/supabase/server";
import { GeneratedRoutineSchema } from "~/lib/warmup/schema";

const SaveRoutineInputSchema = GeneratedRoutineSchema.extend({
  sessionMinutes: z.number().int().positive(),
});
export type SaveRoutineInput = z.infer<typeof SaveRoutineInputSchema>;

/** Snapshots a generated routine into the caller's own saved_routines rows —
 * ownership is set server-side from the session, never trusted from the client. */
export async function saveRoutine(input: SaveRoutineInput): Promise<void> {
  const parsed = SaveRoutineInputSchema.parse(input);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("saved_routines").insert({
    user_id: user.id,
    sport_id: parsed.sportId,
    body_focus: parsed.bodyFocus,
    session_minutes: parsed.sessionMinutes,
    intensity: parsed.intensity,
    exercises: parsed.exercises,
  });

  if (error) {
    throw new Error(`Failed to save routine: ${error.message}`);
  }
}
