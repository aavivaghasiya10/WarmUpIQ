import { z } from "zod";

// Email is intentionally excluded — it's read-only, sourced from the
// Google-verified identity, never independently editable.
export const ProfileInputSchema = z.object({
  name: z.string().trim().min(1).max(100),
  heightCm: z.number().positive().max(300),
  weightKg: z.number().positive().max(500),
});
export type ProfileInput = z.infer<typeof ProfileInputSchema>;

export const PRIMARY_GOAL_VALUES = [
  "injury_prevention",
  "performance",
  "general_fitness",
] as const;
export type PrimaryGoal = (typeof PRIMARY_GOAL_VALUES)[number];

// Second onboarding step, shown after ProfileInputSchema — previousInjuries
// is optional free text, everything else is required to complete the step.
export const OnboardingDetailsSchema = z.object({
  age: z.number().int().min(1).max(119),
  primaryGoal: z.enum(PRIMARY_GOAL_VALUES),
  previousInjuries: z.string().trim().max(500).optional(),
});
export type OnboardingDetailsInput = z.infer<typeof OnboardingDetailsSchema>;
