/*
 * A small, self-contained preview of what the real rules engine does.
 *
 * The landing page needs to show — live, without an account and without a
 * round trip — that changing an input changes the routine. This mirrors the
 * shape of `src/lib/warmup/rules-engine.ts` against a hand-picked subset of
 * the same movement library (every slug here has illustration frames in
 * `public/exercise-illustrations`), but it is marketing surface only: the
 * real routine is always generated server-side from the full catalog.
 */

export type PreviewFocus = "legs" | "upper" | "core_spine" | "full_body";
export type PreviewEquipment = "none" | "resistance_band" | "dumbbells";

export interface PreviewMovement {
  slug: string;
  name: string;
  focus: PreviewFocus[];
  /** Sport ids this movement is prioritized for; empty = general pool. */
  sports: string[];
  minIntensity: number;
  maxIntensity: number;
  seconds: number;
  equipment: PreviewEquipment;
  /** Shown as the one-line coaching cue in the preview card. */
  cue: string;
}

const MOVEMENTS: PreviewMovement[] = [
  // — General preparation —
  {
    slug: "worlds-greatest-stretch",
    name: "World's Greatest Stretch",
    focus: ["full_body", "legs"],
    sports: [],
    minIntensity: 1,
    maxIntensity: 5,
    seconds: 60,
    equipment: "none",
    cue: "Open the hip, rotate through the thoracic spine.",
  },
  {
    slug: "leg-swings-stretch",
    name: "Leg Swings",
    focus: ["legs", "full_body"],
    sports: [],
    minIntensity: 1,
    maxIntensity: 4,
    seconds: 45,
    equipment: "none",
    cue: "Controlled arcs, growing to end range.",
  },
  {
    slug: "cat-cow-stretch",
    name: "Cat-Cow",
    focus: ["core_spine"],
    sports: [],
    minIntensity: 1,
    maxIntensity: 3,
    seconds: 40,
    equipment: "none",
    cue: "Segment the spine one vertebra at a time.",
  },
  {
    slug: "inchworm",
    name: "Inchworm",
    focus: ["full_body", "core_spine"],
    sports: [],
    minIntensity: 2,
    maxIntensity: 5,
    seconds: 45,
    equipment: "none",
    cue: "Walk the hands out, hold a tall plank.",
  },
  {
    slug: "jumping-jack",
    name: "Jumping Jacks",
    focus: ["full_body"],
    sports: [],
    minIntensity: 2,
    maxIntensity: 4,
    seconds: 45,
    equipment: "none",
    cue: "Raise core temperature before loading anything.",
  },
  {
    slug: "bodyweight-squat",
    name: "Bodyweight Squat",
    focus: ["legs"],
    sports: [],
    minIntensity: 1,
    maxIntensity: 4,
    seconds: 45,
    equipment: "none",
    cue: "Sit between the hips, keep the chest proud.",
  },
  {
    slug: "arm-circles",
    name: "Arm Circles",
    focus: ["upper"],
    sports: [],
    minIntensity: 1,
    maxIntensity: 3,
    seconds: 40,
    equipment: "none",
    cue: "Small to large, both directions.",
  },
  {
    slug: "glute-bridge",
    name: "Glute Bridge",
    focus: ["legs", "core_spine"],
    sports: [],
    minIntensity: 1,
    maxIntensity: 4,
    seconds: 45,
    equipment: "none",
    cue: "Drive through the heels, ribs stay down.",
  },
  {
    slug: "bird-dog",
    name: "Bird Dog",
    focus: ["core_spine"],
    sports: [],
    minIntensity: 1,
    maxIntensity: 4,
    seconds: 45,
    equipment: "none",
    cue: "Long from fingertip to heel, hips level.",
  },
  {
    slug: "plank-shoulder-tap",
    name: "Plank Shoulder Tap",
    focus: ["core_spine", "upper"],
    sports: [],
    minIntensity: 2,
    maxIntensity: 5,
    seconds: 40,
    equipment: "none",
    cue: "Resist the rotation — that is the exercise.",
  },
  {
    slug: "mountain-climber",
    name: "Mountain Climbers",
    focus: ["core_spine", "full_body"],
    sports: [],
    minIntensity: 3,
    maxIntensity: 5,
    seconds: 40,
    equipment: "none",
    cue: "Fast knees, quiet shoulders.",
  },
  {
    slug: "scapular-push-up",
    name: "Scapular Push-Up",
    focus: ["upper"],
    sports: [],
    minIntensity: 1,
    maxIntensity: 4,
    seconds: 40,
    equipment: "none",
    cue: "Protract and retract without bending the elbows.",
  },
  {
    slug: "torso-twist-stretch",
    name: "Standing Torso Twist",
    focus: ["core_spine", "upper"],
    sports: [],
    minIntensity: 1,
    maxIntensity: 3,
    seconds: 40,
    equipment: "none",
    cue: "Rotate from the ribcage, hips square.",
  },
  {
    slug: "walking-lunge",
    name: "Walking Lunge",
    focus: ["legs"],
    sports: [],
    minIntensity: 2,
    maxIntensity: 5,
    seconds: 50,
    equipment: "none",
    cue: "Long step, vertical shin, tall torso.",
  },
  {
    slug: "high-knees",
    name: "High Knees",
    focus: ["legs", "full_body"],
    sports: [],
    minIntensity: 3,
    maxIntensity: 5,
    seconds: 40,
    equipment: "none",
    cue: "Punch the knee up, stay on the forefoot.",
  },

  // — Sport-weighted —
  {
    slug: "skater-hop",
    name: "Skater Hops",
    focus: ["legs", "full_body"],
    sports: ["basketball", "volleyball", "tennis", "ice_hockey"],
    minIntensity: 3,
    maxIntensity: 5,
    seconds: 40,
    equipment: "none",
    cue: "Stick the landing before the next push.",
  },
  {
    slug: "lateral-shuffle",
    name: "Lateral Shuffle",
    focus: ["legs", "full_body"],
    sports: ["basketball", "tennis", "volleyball", "soccer"],
    minIntensity: 2,
    maxIntensity: 5,
    seconds: 45,
    equipment: "none",
    cue: "Low hips, feet never cross.",
  },
  {
    slug: "jump-squat",
    name: "Jump Squat",
    focus: ["legs"],
    sports: ["basketball", "volleyball"],
    minIntensity: 4,
    maxIntensity: 5,
    seconds: 35,
    equipment: "none",
    cue: "Prime the vertical — land soft, reset, repeat.",
  },
  {
    slug: "calf-raise",
    name: "Calf Raise",
    focus: ["legs"],
    sports: ["basketball", "volleyball", "sprinting"],
    minIntensity: 1,
    maxIntensity: 4,
    seconds: 40,
    equipment: "none",
    cue: "Build ankle stiffness for repeat take-offs.",
  },
  {
    slug: "lateral-lunge",
    name: "Lateral Lunge",
    focus: ["legs"],
    sports: ["soccer", "tennis", "basketball"],
    minIntensity: 2,
    maxIntensity: 5,
    seconds: 45,
    equipment: "none",
    cue: "Load the adductors before you cut on them.",
  },
  {
    slug: "hip-airplane",
    name: "Hip Airplane",
    focus: ["legs", "core_spine"],
    sports: ["soccer", "sprinting", "baseball"],
    minIntensity: 2,
    maxIntensity: 5,
    seconds: 45,
    equipment: "none",
    cue: "Rotate the standing hip, slowly.",
  },
  {
    slug: "fast-feet",
    name: "Fast Feet",
    focus: ["legs", "full_body"],
    sports: ["soccer", "basketball", "tennis"],
    minIntensity: 3,
    maxIntensity: 5,
    seconds: 30,
    equipment: "none",
    cue: "Ground contacts as short as you can make them.",
  },
  {
    slug: "hamstring-stretch",
    name: "Active Hamstring Sweep",
    focus: ["legs"],
    sports: ["sprinting", "soccer"],
    minIntensity: 1,
    maxIntensity: 4,
    seconds: 45,
    equipment: "none",
    cue: "Reach and release — no static holding yet.",
  },
  {
    slug: "single-leg-calf-raise",
    name: "Single-Leg Calf Raise",
    focus: ["legs"],
    sports: ["sprinting", "basketball"],
    minIntensity: 2,
    maxIntensity: 5,
    seconds: 40,
    equipment: "none",
    cue: "Full range, pause at the top.",
  },
  {
    slug: "seal-jack",
    name: "Seal Jacks",
    focus: ["full_body", "upper"],
    sports: ["sprinting", "soccer", "volleyball"],
    minIntensity: 2,
    maxIntensity: 5,
    seconds: 40,
    equipment: "none",
    cue: "Wide arms, steady rhythm — raise the heart rate.",
  },
  {
    slug: "cross-body-shoulder-stretch",
    name: "Cross-Body Shoulder Sweep",
    focus: ["upper"],
    sports: ["volleyball", "tennis", "baseball"],
    minIntensity: 1,
    maxIntensity: 3,
    seconds: 40,
    equipment: "none",
    cue: "Open the back of the shoulder before overhead work.",
  },
  {
    slug: "overhead-press",
    name: "Overhead Reach & Press",
    focus: ["upper"],
    sports: ["volleyball", "baseball"],
    minIntensity: 2,
    maxIntensity: 5,
    seconds: 40,
    equipment: "none",
    cue: "Find the overhead position before you attack it.",
  },
  {
    slug: "sprawl",
    name: "Sprawl",
    focus: ["full_body"],
    sports: ["basketball", "soccer"],
    minIntensity: 4,
    maxIntensity: 5,
    seconds: 35,
    equipment: "none",
    cue: "Hips to the floor, chest up, back to your feet.",
  },

  // — Equipment-gated —
  {
    slug: "band-pull-apart",
    name: "Band Pull-Apart",
    focus: ["upper"],
    sports: [],
    minIntensity: 1,
    maxIntensity: 5,
    seconds: 40,
    equipment: "resistance_band",
    cue: "Squeeze the shoulder blades, elbows soft.",
  },
  {
    slug: "banded-lateral-walk",
    name: "Banded Lateral Walk",
    focus: ["legs"],
    sports: [],
    minIntensity: 1,
    maxIntensity: 5,
    seconds: 45,
    equipment: "resistance_band",
    cue: "Constant tension, no heel drag.",
  },
  {
    slug: "banded-pallof-press",
    name: "Pallof Press",
    focus: ["core_spine"],
    sports: [],
    minIntensity: 2,
    maxIntensity: 5,
    seconds: 45,
    equipment: "resistance_band",
    cue: "Anti-rotation — stay square as you press out.",
  },
  {
    slug: "lateral-raise",
    name: "Light Lateral Raise",
    focus: ["upper"],
    sports: [],
    minIntensity: 1,
    maxIntensity: 4,
    seconds: 40,
    equipment: "dumbbells",
    cue: "Warm-up load only — think blood flow, not fatigue.",
  },
  {
    slug: "good-morning",
    name: "Light Good Morning",
    focus: ["legs", "core_spine"],
    sports: [],
    minIntensity: 2,
    maxIntensity: 5,
    seconds: 45,
    equipment: "dumbbells",
    cue: "Hinge at the hip, spine long throughout.",
  },
  {
    slug: "front-raise",
    name: "Front Raise",
    focus: ["upper"],
    sports: [],
    minIntensity: 1,
    maxIntensity: 4,
    seconds: 40,
    equipment: "dumbbells",
    cue: "Slow up, slower down.",
  },
];

export interface PreviewSport {
  id: string;
  name: string;
  /** The preparation problem this sport actually has. */
  emphasis: string;
}

export const PREVIEW_SPORTS: PreviewSport[] = [
  {
    id: "basketball",
    name: "Basketball",
    emphasis: "Ankle stiffness, lateral hips, repeat vertical",
  },
  {
    id: "soccer",
    name: "Soccer",
    emphasis: "Adductors, hamstrings, change of direction",
  },
  {
    id: "volleyball",
    name: "Volleyball",
    emphasis: "Overhead shoulder, thoracic rotation, take-off",
  },
  {
    id: "tennis",
    name: "Tennis",
    emphasis: "Rotational core, shoulder, split-step reaction",
  },
  {
    id: "sprinting",
    name: "Sprinting",
    emphasis: "Posterior chain, hip flexion, ground contact",
  },
  {
    id: "baseball",
    name: "Baseball",
    emphasis: "Throwing shoulder, hip-shoulder separation",
  },
];

export const PREVIEW_FOCUS_LABELS: Record<PreviewFocus, string> = {
  full_body: "Full Body",
  legs: "Lower Body",
  upper: "Upper Body",
  core_spine: "Core & Spine",
};

export const PREVIEW_EQUIPMENT_LABELS: Record<PreviewEquipment, string> = {
  none: "Bodyweight",
  resistance_band: "Resistance Band",
  dumbbells: "Dumbbells",
};

export const INTENSITY_LABELS = [
  "Easy",
  "Light",
  "Moderate",
  "Hard",
  "Max",
] as const;

export interface PreviewSelection {
  sportId: string;
  focus: PreviewFocus;
  intensity: number;
  minutes: number;
  equipment: PreviewEquipment;
}

export interface PreviewRoutine {
  exercises: { slug: string; name: string; seconds: number; cue: string }[];
  totalSeconds: number;
}

/**
 * Score-and-fill selection: sport-specific movements outrank general ones,
 * on-focus outranks off-focus, and the list is filled until the requested
 * session length is used up. Deterministic — the same inputs always render
 * the same routine, so the preview never flickers between renders.
 */
export function buildPreviewRoutine(
  selection: PreviewSelection,
): PreviewRoutine {
  const { sportId, focus, intensity, minutes, equipment } = selection;
  const budgetSeconds = minutes * 60;

  const scored = MOVEMENTS.filter(
    (movement) =>
      intensity >= movement.minIntensity &&
      intensity <= movement.maxIntensity &&
      (movement.equipment === "none" || movement.equipment === equipment),
  )
    .map((movement) => {
      const sportMatch = movement.sports.includes(sportId);
      const focusMatch =
        focus === "full_body"
          ? movement.focus.includes("full_body")
          : movement.focus.includes(focus);

      let score = 0;
      if (sportMatch) score += 5;
      if (focusMatch) score += 5;
      // A specific focus is a request, not a hint — without this penalty a
      // sport-tagged leg movement outranks every on-focus one and an
      // "upper body" warm-up opens with a calf raise.
      if (focus !== "full_body" && !focusMatch) score -= 4;
      // A full-body request should still sample the regions, not only
      // movements literally tagged full_body.
      if (focus === "full_body" && !focusMatch) score += 1;
      // Equipment the athlete actually has should get used.
      if (movement.equipment !== "none") score += 4;
      // Nudge toward the middle of the movement's intensity window.
      score -= Math.abs(
        intensity - (movement.minIntensity + movement.maxIntensity) / 2,
      );
      return { movement, score };
    })
    .sort(
      (a, b) =>
        b.score - a.score || a.movement.name.localeCompare(b.movement.name),
    );

  const exercises: PreviewRoutine["exercises"] = [];
  let totalSeconds = 0;

  for (const { movement } of scored) {
    if (totalSeconds + movement.seconds > budgetSeconds) continue;
    exercises.push({
      slug: movement.slug,
      name: movement.name,
      seconds: movement.seconds,
      cue: movement.cue,
    });
    totalSeconds += movement.seconds;
    if (exercises.length >= 12) break;
  }

  return { exercises, totalSeconds };
}
