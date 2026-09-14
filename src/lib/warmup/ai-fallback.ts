import "server-only";

import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { env } from "~/env";
import type { PrimaryGoal } from "~/lib/profile/schema";
import { bodyMassIndex, effectiveInjuryFlagsFor } from "./rules-engine";
import type { Exercise, RoutineRequest } from "./schema";

const AI_TIMEOUT_MS = 8_000;
/** Enough context to choose well without a prompt that costs more than it earns. */
const SHORTLIST_LIMIT = 60;

const GOAL_DESCRIPTION: Record<PrimaryGoal, string> = {
  injury_prevention:
    "injury prevention — favour mobility and activation work over explosive work",
  performance:
    "performance — favour loaded and explosive work once they are warm",
  general_fitness: "general fitness — a balanced warm-up",
};

/**
 * Everything the athlete told us, in the same words the rules engine scores on.
 *
 * Height and weight are here as well as in the ranking because the model can
 * use them for judgement the score cannot: a tall athlete and a short one do
 * not get the same value out of the same movement even when both are safe.
 */
function describeAthlete(req: RoutineRequest): string {
  const injuries = effectiveInjuryFlagsFor(req);
  const parts = [
    `Sport: ${req.sportId}`,
    `Body focus: ${req.bodyFocus}`,
    `Intensity: ${req.intensity}/5`,
    `Session length: ${req.sessionMinutes} minutes`,
    req.equipment.length > 0
      ? `Equipment available: ${req.equipment.join(", ")} (plus bodyweight)`
      : "Equipment available: none — bodyweight only",
  ];
  if (req.primaryGoal) {
    parts.push(`Training for: ${GOAL_DESCRIPTION[req.primaryGoal]}`);
  }
  if (injuries.length > 0)
    parts.push(`Areas to protect: ${injuries.join(", ")}`);
  if (req.injuryNotes) parts.push(`In their own words: "${req.injuryNotes}"`);
  if (req.previousInjuries) {
    parts.push(`Injury history on file: "${req.previousInjuries}"`);
  }
  if (req.age) parts.push(`Age: ${req.age}`);

  const bmi = bodyMassIndex(req.heightCm, req.weightKg);
  const body = [
    req.heightCm ? `${Math.round(req.heightCm)} cm` : null,
    req.weightKg ? `${Math.round(req.weightKg)} kg` : null,
    bmi ? `BMI ${bmi.toFixed(1)}` : null,
  ].filter(Boolean);
  if (body.length > 0) parts.push(`Build: ${body.join(", ")}`);

  return parts.join("\n");
}

function menu(candidates: Exercise[]): string {
  return candidates
    .map(
      (e) =>
        `- ${e.id}: ${e.name} | stage: ${e.movementType} | targets: ${e.bodyFocus.join("/")} | equipment: ${e.equipmentRequired.join(" + ") || "none"} | intensity ${e.intensityMin}-${e.intensityMax} | ${e.durationSeconds}s`,
    )
    .join("\n");
}

/**
 * Picks and orders a routine from the curated pool.
 *
 * The model *selects*, it does not invent. Everything in `candidates` has
 * already passed the rules engine's injury and equipment filters and has its
 * own verified illustration, so the equipment guarantee and the "every
 * exercise has an accurate animation" guarantee are structural — the output
 * schema is an enum of these exact ids, and the worst a bad response can do is
 * pick a less relevant (but still safe and illustrated) exercise.
 *
 * This is what the athlete's free-text injury note buys: keyword matching has
 * already excluded whole areas, and the model handles the nuance inside what
 * remains.
 *
 * Returns null on any failure; the caller falls back to the deterministic
 * ranking.
 */
export async function selectRoutineWithAi(params: {
  req: RoutineRequest;
  candidates: Exercise[];
  targetCount: number;
}): Promise<Exercise[] | null> {
  const { req, candidates, targetCount } = params;
  if (!env.ANTHROPIC_API_KEY) return null;

  const shortlist = candidates.slice(0, SHORTLIST_LIMIT);
  if (shortlist.length < 4) return null;
  const ids = shortlist.map((e) => e.id) as [string, ...string[]];
  const count = Math.min(
    Math.max(targetCount, 4),
    Math.min(12, shortlist.length),
  );

  try {
    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    const response = await client.messages.parse(
      {
        model: "claude-opus-5",
        max_tokens: 1500,
        system:
          "You build warm-up routines for young athletes by choosing from a fixed list. " +
          "Every option in the list is already safe for this athlete's injuries and " +
          "available equipment, so your job is relevance and ordering: prepare the " +
          "specific demands of their sport, respect the body focus they asked for, and " +
          "pay attention to anything they said about pain or injury — avoid options that " +
          "load an area they mentioned, even if the option is technically permitted. " +
          "Order the routine by its ramp stage — raise, then mobility, then activation, " +
          "then strength, then power — and within that, from general movements to " +
          "sport-specific ones. Respect what they are training for. " +
          "Never choose the same exercise twice. Do not give medical advice.",
        messages: [
          {
            role: "user",
            content:
              `${describeAthlete(req)}\n\n` +
              `Choose exactly ${count} distinct exercise ids, in the order they should be performed, from:\n${menu(shortlist)}`,
          },
        ],
        output_config: {
          format: zodOutputFormat(
            z.object({ exerciseIds: z.array(z.enum(ids)).min(4).max(12) }),
          ),
          effort: "low",
        },
      },
      { signal: AbortSignal.timeout(AI_TIMEOUT_MS) },
    );

    const chosen = response.parsed_output?.exerciseIds;
    if (!chosen) return null;

    const byId = new Map(shortlist.map((e) => [e.id, e]));
    const seen = new Set<string>();
    const selected: Exercise[] = [];
    for (const id of chosen) {
      if (seen.has(id)) continue;
      const exercise = byId.get(id);
      if (!exercise) continue;
      seen.add(id);
      selected.push(exercise);
    }
    return selected.length >= 4 ? selected : null;
  } catch (error) {
    console.warn(
      "AI routine selection failed, falling back to the ranked order:",
      error instanceof Error ? error.message : error,
    );
    return null;
  }
}

/**
 * Picks the best replacement for one exercise, given the athlete's own reason.
 *
 * Same contract as `selectRoutineWithAi`: choose from a pre-filtered list,
 * never invent. Returns null on any failure.
 */
export async function chooseSwapWithAi(params: {
  req: RoutineRequest;
  replacedName: string;
  reason: string;
  candidates: Exercise[];
}): Promise<string | null> {
  const { req, replacedName, reason, candidates } = params;
  if (!env.ANTHROPIC_API_KEY) return null;

  const shortlist = candidates.slice(0, 30);
  if (shortlist.length === 0) return null;
  const ids = shortlist.map((e) => e.id) as [string, ...string[]];

  try {
    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    const response = await client.messages.parse(
      {
        model: "claude-opus-5",
        max_tokens: 500,
        system:
          "You substitute one warm-up exercise for another. Choose only from the " +
          "provided list — every option is already safe for this athlete's " +
          "injuries and available equipment. Honour the athlete's stated reason: " +
          "if a body part hurts, avoid options that load it; if they dislike a " +
          "movement pattern, pick a different pattern. Otherwise stay as close as " +
          "you can to the purpose of the exercise being replaced.",
        messages: [
          {
            role: "user",
            content:
              `${describeAthlete(req)}\n\n` +
              `Replacing: "${replacedName}".\n` +
              `Athlete's reason: "${reason}"\n\n` +
              `Choose one id from:\n${menu(shortlist)}`,
          },
        ],
        output_config: {
          format: zodOutputFormat(z.object({ id: z.enum(ids) })),
          effort: "low",
        },
      },
      { signal: AbortSignal.timeout(AI_TIMEOUT_MS) },
    );
    return response.parsed_output?.id ?? null;
  } catch (error) {
    console.warn(
      "AI swap chooser failed, falling back to ranked order:",
      error instanceof Error ? error.message : error,
    );
    return null;
  }
}
