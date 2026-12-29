import { cache } from "react";
import { createClient } from "~/lib/supabase/server";
import type { BodyFocus, Exercise, MovementType, Sport } from "./schema";

export const getSports = cache(async (): Promise<Sport[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sports")
    .select("id, name, category, is_general, sort_order")
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(`Failed to load sports: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    category: row.category,
    isGeneral: row.is_general,
    sortOrder: row.sort_order,
  }));
});

export const getExercisePool = cache(async (): Promise<Exercise[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("exercises")
    .select(
      "id, name, instructions, icon, body_focus, sport_tags, intensity_min, intensity_max, duration_seconds, contraindications, illustration_slug, equipment_required, equipment_optional, movement_type, movement_demands, complexity",
    );

  if (error) {
    throw new Error(`Failed to load exercises: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    instructions: row.instructions,
    icon: row.icon,
    bodyFocus: row.body_focus as BodyFocus[],
    sportTags: row.sport_tags,
    intensityMin: row.intensity_min,
    intensityMax: row.intensity_max,
    durationSeconds: row.duration_seconds,
    contraindications: row.contraindications,
    illustrationSlug: row.illustration_slug,
    equipmentRequired: row.equipment_required,
    equipmentOptional: row.equipment_optional,
    movementType: row.movement_type as MovementType,
    movementDemands: row.movement_demands ?? [],
    complexity: row.complexity ?? 3,
  }));
});
