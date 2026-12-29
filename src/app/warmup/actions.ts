"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import type { PrimaryGoal } from "~/lib/profile/schema";
import { createClient } from "~/lib/supabase/server";
import {
  chooseSwapWithAi,
  selectRoutineWithAi,
} from "~/lib/warmup/ai-fallback";
import { getExercisePool, getSports } from "~/lib/warmup/data";
import { isExerciseIconName } from "~/lib/warmup/icons";
import {
  bestEffortRoutine,
  buildSwapCandidates,
  deriveInjuryFlagsFromNotes,
  equipmentNoteFor,
  generateRulesBasedRoutine,
  normalizeExerciseName,
  toGeneratedRoutine,
} from "~/lib/warmup/rules-engine";
import {
  type Exercise,
  type GeneratedExercise,
  type GeneratedRoutine,
  type RoutineRequest,
  type RoutineRequestInput,
  RoutineRequestInputSchema,
} from "~/lib/warmup/schema";

/**
 * Orchestrates warm-up generation: the rules engine handles the overwhelming
 * majority of requests instantly; the AI fallback only fires for "un-ordinary"
 * combinations the rules engine can't cover (see needsAiFallback). Any AI
 * failure degrades silently to a best-effort rules-engine routine — this
 * action must never throw for a UX reason, only for genuinely invalid input.
 *
 * Height, weight, age, training goal and previous injuries are looked up
 * server-side from the caller's own profile rather than accepted from the
 * client — the client can no longer supply (or spoof) this
 * personalization/medical-history data.
 */
export async function generateRoutine(
  input: RoutineRequestInput,
): Promise<GeneratedRoutine> {
  const parsedInput = RoutineRequestInputSchema.parse(input);
  const { req, userId } = await resolveRequest(parsedInput);
  const supabase = await createClient();

  const pool = await getExercisePool();

  const { routine, targetCount } = generateRulesBasedRoutine(pool, req);

  let result = routine;
  if (!result) {
    // The strict pool was too thin to cover the session. Widen it the safe way
    // — injuries and equipment still bind — and let the model choose from that
    // list, which is where a free-text note like "my left calf hurts" earns
    // its keep. Any failure degrades to the deterministic ranking.
    const relaxed = buildSwapCandidates(pool, req, []);
    const selected = await selectRoutineWithAi({
      req,
      candidates: relaxed,
      targetCount,
    });
    result = selected
      ? { ...toGeneratedRoutine(selected, req), source: "ai" as const }
      : bestEffortRoutine(pool, req, targetCount);
  }

  try {
    await supabase.from("routine_generation_events").insert({
      user_id: userId,
      sport_id: req.sportId,
      source: result.source,
    });
  } catch (error) {
    // Usage logging must never break generation.
    console.warn("Failed to log routine_generation_event:", error);
  }

  return result;
}

const SwapExerciseInputSchema = z.object({
  request: RoutineRequestInputSchema,
  /** The exercise being replaced. */
  currentName: z.string().min(1).max(120),
  /** Every name currently in the routine, so the replacement is never a repeat. */
  usedNames: z.array(z.string().min(1).max(120)).max(24),
  /** The slot's length, reused so a swap never changes total session time. */
  durationSeconds: z.number().int().positive().max(180),
  /** Optional free text: "this hurts my calves", "I don't have a band". */
  reason: z.string().max(300).optional(),
});
export type SwapExerciseInput = z.infer<typeof SwapExerciseInputSchema>;

/** Builds the same server-trusted request `generateRoutine` uses. */
async function resolveRequest(
  input: RoutineRequestInput,
): Promise<{ req: RoutineRequest; userId: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("height_cm, weight_kg, age, primary_goal, previous_injuries")
    .eq("id", user.id)
    .maybeSingle();

  const previousInjuries = profile?.previous_injuries ?? undefined;

  // The sport's category picks a demand profile for sports that haven't got
  // one of their own, so a warm-up for water polo still ranks against the
  // shape of a water sport rather than against nothing. Cached per request.
  const sports = await getSports();
  const sportCategory = sports.find(
    (sport) => sport.id === input.sportId,
  )?.category;

  return {
    userId: user.id,
    req: {
      ...input,
      // Derived here, never accepted from the client: the athlete types what
      // hurts and the server decides which areas that protects.
      injuryFlags: Array.from(
        new Set([
          ...deriveInjuryFlagsFromNotes(input.injuryNotes),
          ...deriveInjuryFlagsFromNotes(previousInjuries),
        ]),
      ),
      heightCm: profile?.height_cm ?? undefined,
      weightKg: profile?.weight_kg ?? undefined,
      age: profile?.age ?? undefined,
      primaryGoal: (profile?.primary_goal as PrimaryGoal | null) ?? undefined,
      previousInjuries,
      sportCategory,
    },
  };
}

/**
 * Replaces one exercise in an in-progress routine.
 *
 * Candidates come from the same rules-engine filter the routine was built
 * with, so the athlete's injuries and — critically — their equipment
 * selection still bind: a "no equipment" session can never be handed a
 * dumbbell movement. Everything already in the routine is excluded, so a swap
 * cannot create a duplicate. The AI only ranks that safe shortlist when the
 * athlete gives a reason; without one (or if the model is unavailable) the
 * deterministic ranking is used, preferring the same body region as the
 * exercise being replaced.
 *
 * Returns null when nothing safe is left to offer.
 */
export async function swapExercise(
  input: SwapExerciseInput,
): Promise<GeneratedExercise | null> {
  const parsed = SwapExerciseInputSchema.parse(input);
  const { req } = await resolveRequest(parsed.request);

  const pool = await getExercisePool();
  const excluded = new Set([parsed.currentName, ...parsed.usedNames]);
  const candidates = buildSwapCandidates(pool, req, excluded);
  if (candidates.length === 0) return null;

  // The replaced exercise is only in the pool for rules-built routines; AI
  // routines have no matching row, and then there is no region to prefer.
  const replaced = pool.find(
    (e) =>
      normalizeExerciseName(e.name) ===
      normalizeExerciseName(parsed.currentName),
  );

  let chosen: Exercise | undefined;

  const reason = parsed.reason?.trim();
  if (reason) {
    const id = await chooseSwapWithAi({
      req,
      replacedName: parsed.currentName,
      reason,
      candidates,
    });
    chosen = candidates.find((e) => e.id === id);
  }

  if (!chosen && replaced) {
    const region = replaced.bodyFocus.find((tag) => tag !== "full_body");
    chosen = candidates.find((e) => region && e.bodyFocus.includes(region));
  }
  chosen ??= candidates[0];

  // Reuse the replaced slot's duration so a swap never changes session length.
  const durationSeconds = Math.min(
    180,
    Math.max(10, Math.round(parsed.durationSeconds)),
  );

  return {
    name: chosen.name,
    instructions: chosen.instructions,
    icon: isExerciseIconName(chosen.icon) ? chosen.icon : "Activity",
    durationSeconds,
    illustrationSlug: chosen.illustrationSlug,
    // A swapped-in exercise gets the same "the bench shown is optional" note a
    // generated one would; without this the note vanishes the moment an
    // athlete swaps something.
    equipmentNote: equipmentNoteFor(chosen, req.equipment),
  };
}
