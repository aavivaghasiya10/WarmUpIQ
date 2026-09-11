import { z } from "zod";
import { EXERCISE_ICON_NAMES } from "./icons";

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

// "none" (bodyweight) is the always-available baseline and isn't a selectable
// value here — an empty array means bodyweight-only, matching injuryFlags'
// empty-means-none convention.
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
] as const;
export type Equipment = (typeof EQUIPMENT_VALUES)[number];

/**
 * The equipment actually offered in the setup form.
 *
 * Every exercise must have its own verified illustration, and the illustration
 * library has nothing for medicine balls, foam rollers, cones, or agility
 * ladders — so there are no exercises for them, and offering them would be a
 * control that silently does nothing. They stay in `EQUIPMENT_VALUES` (saved
 * routines and the column's check constraint still reference them) but are not
 * selectable until there is art to back them.
 */
export const SELECTABLE_EQUIPMENT_VALUES = [
  "resistance_band",
  "dumbbells",
  "kettlebell",
  "barbell",
  "jump_rope",
  "stability_ball",
] as const satisfies readonly Equipment[];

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
  // Derived from injuryNotes server-side, so a client can't clear its own
  // injury exclusions by sending an empty list.
  injuryFlags: true,
});
export type RoutineRequestInput = z.infer<typeof RoutineRequestInputSchema>;

// Icon is constrained to the fixed lucide allowlist so the UI never renders
// an unknown/broken icon regardless of which path (rules engine or AI) produced it.
// illustrationSlug is only ever set by the rules engine (from the curated
// exercise pool) — AI-fallback exercises don't have one and render without
// a demo illustration.
export const GeneratedExerciseSchema = z.object({
  name: z.string().min(1).max(80),
  instructions: z.array(z.string().min(1).max(200)).min(2).max(6),
  icon: z.enum(EXERCISE_ICON_NAMES as [string, ...string[]]),
  durationSeconds: z.number().int().positive().max(180),
  illustrationSlug: z.string().nullable().optional(),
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
  equipment: string;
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
