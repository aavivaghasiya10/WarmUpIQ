import { z } from "zod";

export const PRIMARY_GOAL_VALUES = [
  "injury_prevention",
  "performance",
  "general_fitness",
] as const;
export type PrimaryGoal = (typeof PRIMARY_GOAL_VALUES)[number];

// Onboarding is a single page, so everything the profile needs arrives at
// once. Email is intentionally excluded — it's read-only, sourced from the
// verified identity, never independently editable.
//
// Height and weight are metric here even though the form collects imperial:
// the conversion happens in the form, via ~/lib/profile/units. The bounds are
// exclusive to match the `profiles` check constraints exactly.
export const ProfileInputSchema = z.object({
  name: z.string().trim().min(1).max(100),
  age: z.number().int().min(1).max(119),
  heightCm: z.number().positive().lt(300),
  weightKg: z.number().positive().lt(500),
  primaryGoal: z.enum(PRIMARY_GOAL_VALUES),
});
export type ProfileInput = z.infer<typeof ProfileInputSchema>;
