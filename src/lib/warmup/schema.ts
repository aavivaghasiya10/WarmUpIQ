import { z } from "zod";
import { PRIMARY_GOAL_VALUES } from "~/lib/profile/schema";
import { EXERCISE_ICON_NAMES } from "./icons";

/**
 * The stage of a warm-up a movement belongs to, in the order a routine runs
 * them: raise the heart rate, open the joints, switch the muscles on, load
 * the patterns, then move fast. Stored per exercise, and the reason a routine
 * ramps rather than arriving in a random order.
 */
export const MOVEMENT_TYPE_VALUES = [
  "raise",
  "mobility",
  "activation",
  "strength",
  "power",
] as const;
export type MovementType = (typeof MOVEMENT_TYPE_VALUES)[number];

export const BODY_FOCUS_VALUES = [
  "legs",
  "upper",
  "core_spine",
  "full_body",
] as const;
export type BodyFocus = (typeof BODY_FOCUS_VALUES)[number];

export const INJURY_FLAG_VALUES = [
  "knee",
  "ankle",
  "shoulder",
  "back",
  "wrist",
  "hamstring",
] as const;
export type InjuryFlag = (typeof INJURY_FLAG_VALUES)[number];

// Slider bounds for session length, in minutes.
export const SESSION_MINUTES_MIN = 5;
export const SESSION_MINUTES_MAX = 30;
export const SESSION_MINUTES_STEP = 5;

// Bodyweight is the always-available baseline and isn't a value here — an
// empty array means the athlete has nothing, matching injuryFlags'
// empty-means-none convention.
//
// `bench_step`, `pull_up_bar`, `doorway` and `wall` look like scenery rather
// than equipment, which is exactly why they are here: a bench, a doorframe and
// a wall were all being silently assumed, so an athlete who said "no equipment"
// was handed wall sits and doorway rows.
export const EQUIPMENT_VALUES = [
  "resistance_band",
  "dumbbells",
  "kettlebell",
  "medicine_ball",
  "foam_roller",
  "jump_rope",
  "cones",
  "agility_ladder",
  "barbell",
  "stability_ball",
  "bench_step",
  "pull_up_bar",
  "doorway",
  "wall",
] as const;
export type Equipment = (typeof EQUIPMENT_VALUES)[number];

/**
 * The equipment the setup form offers, grouped the way an athlete would think
 * about it rather than as one flat wall of checkboxes.
 *
 * Medicine balls, foam rollers, cones and agility ladders are deliberately
 * absent: every exercise needs its own verified illustration and the source
 * library has none for them, so offering them would be a control that silently
 * does nothing. They stay in `EQUIPMENT_VALUES` so older saved requests still
 * parse.
 */
/**
 * How each piece of kit is described when the athlete is told it's optional.
 * Phrased as the thing in the picture, because that's what prompted the
 * question — someone looking at a bench they haven't got.
 */
export const OPTIONAL_EQUIPMENT_LABELS: Partial<
  Record<Equipment, { noun: string; plural: boolean }>
> = {
  dumbbells: { noun: "weights", plural: true },
  bench_step: { noun: "bench", plural: false },
  wall: { noun: "rail", plural: false },
  agility_ladder: { noun: "ladder", plural: false },
  pull_up_bar: { noun: "bar", plural: false },
  resistance_band: { noun: "band", plural: false },
  stability_ball: { noun: "ball", plural: false },
  kettlebell: { noun: "kettlebell", plural: false },
  barbell: { noun: "bar", plural: false },
  jump_rope: { noun: "rope", plural: false },
  medicine_ball: { noun: "ball", plural: false },
  foam_roller: { noun: "roller", plural: false },
  cones: { noun: "cones", plural: true },
  doorway: { noun: "doorframe", plural: false },
};

export const EQUIPMENT_GROUPS = [
  {
    label: "Weights",
    items: ["dumbbells", "kettlebell", "barbell"],
  },
  {
    label: "Gear",
    items: ["resistance_band", "jump_rope", "stability_ball"],
  },
  {
    label: "Around you",
    items: ["bench_step", "pull_up_bar", "doorway", "wall"],
  },
] as const satisfies readonly { label: string; items: readonly Equipment[] }[];

export const SELECTABLE_EQUIPMENT_VALUES = EQUIPMENT_GROUPS.flatMap(
  (group) => group.items,
) as Equipment[];

/** Free-text injury input is capped so it stays a note, not an essay. */
export const INJURY_NOTES_MAX_LENGTH = 300;

export const RoutineRequestSchema = z.object({
  sportId: z.string().min(1),
  bodyFocus: z.enum(BODY_FOCUS_VALUES),
  sessionMinutes: z.number().int().positive(),
  intensity: z.number().int().min(1).max(5),
  /**
   * Coarse body areas to protect. Derived server-side from `injuryNotes` and
   * the profile's stored history — never sent by the client, so the hard
   * safety filter can't be weakened from the browser.
   */
  injuryFlags: z.array(z.enum(INJURY_FLAG_VALUES)),
  /** What the athlete actually typed, e.g. "some pain in my left calf". */
  injuryNotes: z.string().max(INJURY_NOTES_MAX_LENGTH).optional(),
  equipment: z.array(z.enum(EQUIPMENT_VALUES)),
  heightCm: z.number().positive().optional(),
  weightKg: z.number().positive().optional(),
  age: z.number().int().positive().optional(),
  previousInjuries: z.string().optional(),
  /**
   * What the athlete said they are training for, from their profile. Shifts
   * the mix of ramp stages in the routine — injury prevention buys more
   * mobility and activation work, performance buys more strength and power.
   */
  primaryGoal: z.enum(PRIMARY_GOAL_VALUES).optional(),
  /**
   * The chosen sport's category, resolved server-side from the catalog. Only
   * used to pick a demand profile for a sport that hasn't got its own, so a
   * sport nobody has profiled still ranks against something sensible.
   */
  sportCategory: z.string().optional(),
});
export type RoutineRequest = z.infer<typeof RoutineRequestSchema>;

// What the client is allowed to send: height/weight/age/previousInjuries are
// looked up server-side from the caller's profile instead (see
// src/app/warmup/actions.ts), so a client can no longer spoof its own
// personalization or medical-history data.
export const RoutineRequestInputSchema = RoutineRequestSchema.omit({
  heightCm: true,
  weightKg: true,
  age: true,
  previousInjuries: true,
  primaryGoal: true,
  sportCategory: true,
  // Derived from injuryNotes server-side, so a client can't clear its own
  // injury exclusions by sending an empty list.
  injuryFlags: true,
});
export type RoutineRequestInput = z.infer<typeof RoutineRequestInputSchema>;

// Icon is constrained to the fixed lucide allowlist so the UI never renders
// an unknown/broken icon regardless of which path (rules engine or AI) produced it.
// illustrationSlug carries the verified demonstration for the movement, and
// every path that produces a GeneratedExercise sets it: the rules engine and
// the duration top-up draw from the curated pool, the AI fallback *selects
// from that same pool* rather than inventing movements, and the safety-net
// fillers carry their own slugs. So an exercise reaching the athlete without a
// demonstration is a bug, not a degraded mode — `npm run check:illustrations`
// holds the library end of that promise.
export const GeneratedExerciseSchema = z.object({
  name: z.string().min(1).max(80),
  instructions: z.array(z.string().min(1).max(200)).min(2).max(6),
  icon: z.enum(EXERCISE_ICON_NAMES as [string, ...string[]]),
  durationSeconds: z.number().int().positive().max(180),
  illustrationSlug: z.string().nullable().optional(),
  /**
   * Set when the illustration shows equipment this athlete doesn't have and
   * the movement doesn't need — "The bench shown is optional." Absent when
   * there is nothing to explain, which is the usual case.
   */
  equipmentNote: z.string().max(120).optional(),
});
export type GeneratedExercise = z.infer<typeof GeneratedExerciseSchema>;

export const GeneratedRoutineSchema = z.object({
  sportId: z.string(),
  bodyFocus: z.enum(BODY_FOCUS_VALUES),
  intensity: z.number().int().min(1).max(5),
  totalDurationSeconds: z.number().int().positive(),
  source: z.enum(["rules", "ai"]),
  exercises: z.array(GeneratedExerciseSchema).min(4).max(12),
});
export type GeneratedRoutine = z.infer<typeof GeneratedRoutineSchema>;

export interface Sport {
  id: string;
  name: string;
  category: string;
  isGeneral: boolean;
  sortOrder: number;
}

export interface Exercise {
  id: string;
  name: string;
  instructions: string[];
  icon: string;
  bodyFocus: BodyFocus[];
  sportTags: string[];
  intensityMin: number;
  intensityMax: number;
  durationSeconds: number;
  contraindications: string[];
  illustrationSlug: string | null;
  /**
   * The athletic qualities this movement prepares, from the vocabulary in
   * `~/lib/warmup/sport-demands`. Matched against the chosen sport's demand
   * profile, which is what makes a basketball warm-up differ from a soccer
   * one by something other than a list of tags.
   */
  movementDemands: string[];
  /**
   * Skill and joint load, 1-5 — how much coordination, range and tissue
   * tolerance the movement asks for. Distinct from intensity, which is how
   * hard the athlete wants to work: a jump squat is hard but simple, a pistol
   * squat is the same muscles with a demand most people can't meet.
   */
  complexity: number;
  /** Everything needed to perform it. Empty means the floor and nothing else. */
  equipmentRequired: string[];
  /**
   * Equipment the illustration shows but the movement does not need. Never
   * filters; it only decides whether the athlete is told the kit is optional.
   */
  equipmentOptional: string[];
  movementType: MovementType;
}

export interface SavedRoutine {
  id: string;
  sportId: string;
  sportName: string;
  bodyFocus: BodyFocus;
  sessionMinutes: number;
  intensity: number;
  exercises: GeneratedExercise[];
  createdAt: string;
}
