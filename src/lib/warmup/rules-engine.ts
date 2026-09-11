import { isExerciseIconName } from "./icons";
import {
  type BodyFocus,
  type Exercise,
  type GeneratedExercise,
  type GeneratedRoutine,
  INJURY_FLAG_VALUES,
  type InjuryFlag,
  type RoutineRequest,
} from "./schema";

const MIN_EXERCISE_COUNT = 4;
const MAX_EXERCISE_COUNT = 12;
const COVERAGE_RATIO_THRESHOLD = 0.6;
const DURATION_TOLERANCE = 0.2;

const AVG_HEIGHT_CM = 170;
const AVG_WEIGHT_KG = 65;
const AVG_AGE = 16;
const MAX_DURATION_SCALE = 0.15;

// Simple keyword matching against the fixed contraindication vocabulary, so a
// free-text profile note like "sprained my ankle last year" has a real,
// deterministic effect on exercise selection — not just on the AI-fallback
// prompt. This is intentionally conservative: a false-positive match just
// excludes a few extra exercises (safe), never the reverse.
const INJURY_KEYWORDS: Record<InjuryFlag, string[]> = {
  knee: [
    "knee",
    "acl",
    "mcl",
    "pcl",
    "meniscus",
    "patella",
    "kneecap",
    "quad",
    "thigh",
    "it band",
    "itb",
  ],
  ankle: [
    "ankle",
    "achilles",
    "calf",
    "calves",
    "shin",
    "heel",
    "plantar",
    "foot",
    "feet",
    "toe",
  ],
  shoulder: [
    "shoulder",
    "rotator cuff",
    "rotator",
    "labrum",
    "ac joint",
    "delt",
    "collarbone",
    "clavicle",
    "impingement",
  ],
  back: [
    "back",
    "spine",
    "spinal",
    "lumbar",
    "disc",
    "sciatic",
    "si joint",
    "core",
  ],
  wrist: ["wrist", "carpal", "forearm", "hand", "thumb", "finger", "elbow"],
  hamstring: [
    "hamstring",
    "groin",
    "adductor",
    "hip flexor",
    "hip",
    "glute",
    "pelvis",
  ],
};

/**
 * Maps free-text injury notes onto the coarse contraindication vocabulary.
 *
 * This is now the *only* source of injury flags: the athlete types what is
 * bothering them and the keywords decide which areas to protect. The mapping
 * is deliberately generous — "my left calf is sore" protects the ankle group,
 * which is what carries the calf-loading work — because a false positive only
 * costs a few extra excluded exercises, while a false negative loads an
 * injury. Nuance the keywords miss is handled separately by passing the raw
 * note to the AI selector.
 */
export function deriveInjuryFlagsFromNotes(notes?: string): InjuryFlag[] {
  if (!notes) return [];
  const lower = notes.toLowerCase();
  return INJURY_FLAG_VALUES.filter((flag) =>
    INJURY_KEYWORDS[flag].some((keyword) => lower.includes(keyword)),
  );
}

/**
 * Every area to protect for this request: the flags already derived
 * server-side, plus anything the athlete's own words or stored history imply.
 * Union, never intersection — one source flagging an area is enough.
 */
export function effectiveInjuryFlagsFor(req: RoutineRequest): InjuryFlag[] {
  return Array.from(
    new Set([
      ...req.injuryFlags,
      ...deriveInjuryFlagsFromNotes(req.injuryNotes),
      ...deriveInjuryFlagsFromNotes(req.previousInjuries),
    ]),
  );
}

/**
 * Always available regardless of injury flags, intensity, or equipment — the
 * last resort so a routine can never fail to reach the schema's minimum
 * exercise count. There are several because padding must never repeat a
 * movement: MIN_EXERCISE_COUNT distinct fillers is the worst case.
 *
 * illustrationSlug is null: none of these has art in
 * public/exercise-illustrations, and pointing at a missing slug renders a
 * broken image rather than nothing.
 */
const SAFETY_NET_EXERCISES: Exercise[] = [
  {
    id: "safety-net-walk",
    name: "Walk in Place",
    instructions: [
      "Walk in place at a comfortable, steady pace.",
      "Swing your arms gently with each step.",
      "Breathe steadily for the full duration.",
    ],
    icon: "PersonStanding",
    bodyFocus: ["full_body"],
    sportTags: [],
    intensityMin: 1,
    intensityMax: 5,
    durationSeconds: 30,
    contraindications: [],
    illustrationSlug: null,
    equipment: "none",
  },
  {
    id: "safety-net-shoulder-rolls",
    name: "Shoulder Rolls",
    instructions: [
      "Stand tall with your arms relaxed at your sides.",
      "Roll your shoulders slowly backward in a full circle.",
      "Switch direction halfway through.",
    ],
    icon: "Activity",
    bodyFocus: ["upper"],
    sportTags: [],
    intensityMin: 1,
    intensityMax: 5,
    durationSeconds: 30,
    contraindications: [],
    illustrationSlug: null,
    equipment: "none",
  },
  {
    id: "safety-net-ankle-circles",
    name: "Ankle Circles",
    instructions: [
      "Stand on one leg, holding a wall if you need balance.",
      "Draw slow circles with the lifted foot.",
      "Swap legs halfway through.",
    ],
    icon: "Activity",
    bodyFocus: ["legs"],
    sportTags: [],
    intensityMin: 1,
    intensityMax: 5,
    durationSeconds: 30,
    contraindications: [],
    illustrationSlug: null,
    equipment: "none",
  },
  {
    id: "safety-net-standing-breath",
    name: "Standing Deep Breaths",
    instructions: [
      "Stand tall with your feet hip-width apart.",
      "Breathe in through your nose for four counts.",
      "Breathe out slowly through your mouth for six counts.",
    ],
    icon: "Activity",
    bodyFocus: ["core_spine"],
    sportTags: [],
    intensityMin: 1,
    intensityMax: 5,
    durationSeconds: 30,
    contraindications: [],
    illustrationSlug: null,
    equipment: "none",
  },
];

/** Names are the routine's identity once exercises leave the pool (a
 * GeneratedExercise carries no id), so uniqueness is enforced on the name. */
export function normalizeExerciseName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

function fisherYatesShuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

function excludesInjuries(exercise: Exercise, injuryFlags: string[]): boolean {
  return !exercise.contraindications.some((tag) => injuryFlags.includes(tag));
}

function matchesIntensity(exercise: Exercise, intensity: number): boolean {
  return (
    intensity >= exercise.intensityMin && intensity <= exercise.intensityMax
  );
}

function matchesBodyFocus(exercise: Exercise, bodyFocus: BodyFocus): boolean {
  // "full_body" is intentionally permissive: it should draw from every region
  // (legs/upper/core_spine/full_body) so the routine is a genuine mix, not just
  // the handful of exercises explicitly tagged "full_body".
  if (bodyFocus === "full_body") return true;
  return exercise.bodyFocus.includes(bodyFocus);
}

// Bodyweight ("none") exercises are always eligible; anything else requires
// the athlete to have actually checked that equipment off for this session.
function matchesEquipment(exercise: Exercise, equipment: string[]): boolean {
  return (
    exercise.equipment === "none" || equipment.includes(exercise.equipment)
  );
}

/**
 * Filter pipeline, order matters: injury exclusion is a hard safety constraint
 * applied first and never relaxed; equipment then drops anything the athlete
 * didn't check off this session (bodyweight exercises always pass); body
 * focus and intensity narrow the pool; sport-tag matches for the requested
 * sport are ranked ahead of everything else, which is always unioned in so
 * thin sport coverage doesn't starve the routine.
 *
 * "Everything else" is deliberately not just untagged exercises — an exercise
 * tagged for a *different* sport (e.g. "golf") is still a perfectly valid,
 * lower-priority candidate for this one; excluding it would silently shrink
 * the candidate pool as sport-tag coverage grows, with no benefit.
 *
 * Injury exclusion uses the union of the explicit per-session checkboxes and
 * whatever contraindication keywords turn up in the profile's free-text
 * injury history — either source excluding an area is enough, never fewer.
 */
export function filterCandidates(
  pool: Exercise[],
  req: RoutineRequest,
  relax: { ignoreBodyFocus?: boolean; ignoreIntensity?: boolean } = {},
): Exercise[] {
  const effectiveInjuryFlags = Array.from(
    new Set([
      ...req.injuryFlags,
      ...deriveInjuryFlagsFromNotes(req.previousInjuries),
    ]),
  );
  // Injury and equipment are hard constraints — `relax` can never reach them.
  const safe = pool.filter((e) => excludesInjuries(e, effectiveInjuryFlags));
  const equipped = safe.filter((e) => matchesEquipment(e, req.equipment));
  const inIntensity = relax.ignoreIntensity
    ? equipped
    : equipped.filter((e) => matchesIntensity(e, req.intensity));
  const focusMatched = relax.ignoreBodyFocus
    ? inIntensity
    : inIntensity.filter((e) => matchesBodyFocus(e, req.bodyFocus));

  const sportSpecific = focusMatched.filter((e) =>
    e.sportTags.includes(req.sportId),
  );
  const rest = focusMatched.filter((e) => !e.sportTags.includes(req.sportId));

  // Dedupe on both id and name: two rows sharing a name would otherwise put
  // what the athlete sees as the same movement into one routine twice.
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  const ranked: Exercise[] = [];
  for (const exercise of [...sportSpecific, ...rest]) {
    const nameKey = normalizeExerciseName(exercise.name);
    if (seenIds.has(exercise.id) || seenNames.has(nameKey)) continue;
    seenIds.add(exercise.id);
    seenNames.add(nameKey);
    ranked.push(exercise);
  }
  return ranked;
}

/**
 * Ranked replacements for one exercise in an existing routine.
 *
 * Relevance first, then graded relaxation: an exact match on every input, then
 * the same minus body focus, then minus intensity. Injury exclusions and
 * equipment are never relaxed — a "no equipment" athlete must not be handed a
 * kettlebell movement no matter how thin the pool gets. Anything already in
 * the routine (including the exercise being replaced) is dropped, so a swap
 * can never introduce a duplicate.
 */
export function buildSwapCandidates(
  pool: Exercise[],
  req: RoutineRequest,
  excludeNames: Iterable<string>,
): Exercise[] {
  const excluded = new Set(
    Array.from(excludeNames, (name) => normalizeExerciseName(name)),
  );

  const tiers = [
    filterCandidates(pool, req),
    filterCandidates(pool, req, { ignoreBodyFocus: true }),
    filterCandidates(pool, req, {
      ignoreBodyFocus: true,
      ignoreIntensity: true,
    }),
  ];

  const seen = new Set<string>();
  const ranked: Exercise[] = [];
  for (const tier of tiers) {
    for (const exercise of tier) {
      const key = normalizeExerciseName(exercise.name);
      if (excluded.has(key) || seen.has(key)) continue;
      seen.add(key);
      ranked.push(exercise);
    }
  }
  return ranked;
}

export function computeTargetCount(
  candidates: Exercise[],
  sessionMinutes: number,
): number {
  if (candidates.length === 0) return MIN_EXERCISE_COUNT;
  const meanDuration =
    candidates.reduce((sum, e) => sum + e.durationSeconds, 0) /
    candidates.length;
  const raw = Math.round((sessionMinutes * 60) / meanDuration);
  return Math.min(MAX_EXERCISE_COUNT, Math.max(MIN_EXERCISE_COUNT, raw));
}

/** Exact coverage-threshold condition that triggers the AI fallback (see plan §2). */
export function needsAiFallback(
  candidates: Exercise[],
  targetCount: number,
): boolean {
  return (
    candidates.length < MIN_EXERCISE_COUNT ||
    candidates.length / targetCount < COVERAGE_RATIO_THRESHOLD
  );
}

function roundRobin(groups: Exercise[][]): Exercise[] {
  const result: Exercise[] = [];
  const maxLen = Math.max(...groups.map((g) => g.length), 0);
  for (let i = 0; i < maxLen; i++) {
    for (const group of groups) {
      const item = group[i];
      if (item) result.push(item);
    }
  }
  return result;
}

/** Interleaves across body regions so the exercises actually picked span the
 * whole body, not just whichever region happened to shuffle to the front. */
function orderByRegion(candidates: Exercise[]): Exercise[] {
  const groups: Record<BodyFocus, Exercise[]> = {
    legs: [],
    upper: [],
    core_spine: [],
    full_body: [],
  };
  for (const exercise of candidates) {
    const specificTag = exercise.bodyFocus.find((tag) => tag !== "full_body");
    groups[specificTag ?? "full_body"].push(exercise);
  }
  return roundRobin([
    groups.legs,
    groups.upper,
    groups.core_spine,
    groups.full_body,
  ]);
}

/** Orders candidates for selection. Sport-tagged exercises are shuffled and
 * placed ahead of the untagged general pool — not just ranked earlier by
 * filterCandidates and then re-mixed away — so a routine is built from every
 * available sport-specific exercise before it ever reaches into the generic
 * pool to fill remaining slots. This is what actually makes two different
 * sports produce different routines instead of drawing from the same shuffled
 * generic bucket. For full-body sessions, each tier is further interleaved
 * across body regions so the exercises picked still span the whole body. */
function orderForSelection(
  candidates: Exercise[],
  bodyFocus: BodyFocus,
  sportId: string,
): Exercise[] {
  const sportSpecific = fisherYatesShuffle(
    candidates.filter((e) => e.sportTags.includes(sportId)),
  );
  const general = fisherYatesShuffle(
    candidates.filter((e) => !e.sportTags.includes(sportId)),
  );

  if (bodyFocus !== "full_body") return [...sportSpecific, ...general];
  return [...orderByRegion(sportSpecific), ...orderByRegion(general)];
}

function sumDuration(exercises: Exercise[]): number {
  return exercises.reduce((sum, e) => sum + e.durationSeconds, 0);
}

function adjustToTargetDuration(
  ordered: Exercise[],
  targetCount: number,
  targetSeconds: number,
): Exercise[] {
  const selected = ordered.slice(0, targetCount);
  let total = sumDuration(selected);
  const lower = targetSeconds * (1 - DURATION_TOLERANCE);
  const upper = targetSeconds * (1 + DURATION_TOLERANCE);

  let cursor = targetCount;
  while (
    total < lower &&
    cursor < ordered.length &&
    selected.length < MAX_EXERCISE_COUNT
  ) {
    const next = ordered[cursor];
    selected.push(next);
    total += next.durationSeconds;
    cursor++;
  }

  while (total > upper && selected.length > MIN_EXERCISE_COUNT) {
    const removed = selected.pop();
    if (!removed) break;
    total -= removed.durationSeconds;
  }

  return selected;
}

/**
 * Tops a thin selection up to the schema minimum without ever repeating a
 * movement: first from the wider ranked pool it was drawn from, then from the
 * always-safe fillers. Repeating an exercise inside one routine reads as a bug
 * to the athlete, so it is never an option.
 */
function padToMinimum(
  selected: Exercise[],
  min: number,
  reserves: Exercise[],
): Exercise[] {
  if (selected.length >= min) return selected;

  const padded = [...selected];
  const used = new Set(padded.map((e) => normalizeExerciseName(e.name)));

  for (const exercise of [...reserves, ...SAFETY_NET_EXERCISES]) {
    if (padded.length >= min) break;
    const key = normalizeExerciseName(exercise.name);
    if (used.has(key)) continue;
    used.add(key);
    padded.push(exercise);
  }

  return padded;
}

function computeDurationScale(
  heightCm?: number,
  weightKg?: number,
  age?: number,
): number {
  if (!heightCm && !weightKg && !age) return 1;
  const deltas: number[] = [];
  if (heightCm) deltas.push((heightCm - AVG_HEIGHT_CM) / AVG_HEIGHT_CM);
  if (weightKg) deltas.push((weightKg - AVG_WEIGHT_KG) / AVG_WEIGHT_KG);
  if (age) deltas.push((age - AVG_AGE) / AVG_AGE);
  const avgDelta = deltas.reduce((sum, d) => sum + d, 0) / deltas.length;
  const clamped = Math.max(
    -MAX_DURATION_SCALE,
    Math.min(MAX_DURATION_SCALE, avgDelta),
  );
  return 1 + clamped;
}

/** Most exercises in the library are short (15-60s), so a 12-exercise cap can't
 * reach a 15-minute session on count alone. Rather than ballooning the exercise
 * count, scale each selected exercise's duration up to fill the session length —
 * fewer moves held longer reads as a warm-up; two dozen 20s exercises doesn't. */
function computeFillScale(
  selected: Exercise[],
  sessionMinutes: number,
): number {
  const total = sumDuration(selected);
  if (total <= 0) return 1;
  const raw = (sessionMinutes * 60) / total;
  return Math.max(1, Math.min(4, raw));
}

export function toGeneratedRoutine(
  selected: Exercise[],
  req: RoutineRequest,
): GeneratedRoutine {
  const scale =
    computeDurationScale(req.heightCm, req.weightKg, req.age) *
    computeFillScale(selected, req.sessionMinutes);
  const exercises: GeneratedExercise[] = selected.map((e) => ({
    name: e.name,
    instructions: e.instructions,
    icon: isExerciseIconName(e.icon) ? e.icon : "Activity",
    durationSeconds: Math.min(
      150,
      Math.max(10, Math.round(e.durationSeconds * scale)),
    ),
    illustrationSlug: e.illustrationSlug,
  }));
  const totalDurationSeconds = exercises.reduce(
    (sum, e) => sum + e.durationSeconds,
    0,
  );

  return {
    sportId: req.sportId,
    bodyFocus: req.bodyFocus,
    intensity: req.intensity,
    totalDurationSeconds,
    source: "rules",
    exercises,
  };
}

export interface RulesEngineResult {
  routine: GeneratedRoutine | null;
  candidates: Exercise[];
  targetCount: number;
}

/** Runs the full rules-engine pipeline. Returns `routine: null` when the
 * coverage threshold isn't met — callers should invoke the AI fallback in that
 * case, using `candidates`/`targetCount` to build a best-effort routine if the
 * fallback also fails (see `bestEffortRoutine`). */
export function generateRulesBasedRoutine(
  pool: Exercise[],
  req: RoutineRequest,
): RulesEngineResult {
  const candidates = filterCandidates(pool, req);
  const targetCount = computeTargetCount(candidates, req.sessionMinutes);

  if (needsAiFallback(candidates, targetCount)) {
    return { routine: null, candidates, targetCount };
  }

  const ordered = orderForSelection(candidates, req.bodyFocus, req.sportId);
  const adjusted = adjustToTargetDuration(
    ordered,
    targetCount,
    req.sessionMinutes * 60,
  );
  const finalOrder = fisherYatesShuffle(adjusted);
  return {
    routine: toGeneratedRoutine(finalOrder, req),
    candidates,
    targetCount,
  };
}

/**
 * Never fails: used when the AI fallback also errors out, so the UX never
 * shows an error screen even for a pathologically thin candidate pool.
 *
 * When the exact-match pool can't fill the session — most often because the
 * athlete flagged several injuries — the routine is topped up with real
 * exercises found by relaxing body focus and then intensity, and only then
 * with the generic fillers. Relevance degrades gracefully; injury exclusions
 * and equipment never do, and no movement is ever used twice.
 */
export function bestEffortRoutine(
  pool: Exercise[],
  req: RoutineRequest,
  targetCount: number,
): GeneratedRoutine {
  const candidates = filterCandidates(pool, req);
  const ordered = orderForSelection(candidates, req.bodyFocus, req.sportId);
  const take = Math.min(
    Math.max(targetCount, MIN_EXERCISE_COUNT),
    MAX_EXERCISE_COUNT,
  );
  const selected = ordered.slice(0, take);
  const reserves = buildSwapCandidates(
    pool,
    req,
    selected.map((e) => e.name),
  );
  return toGeneratedRoutine(padToMinimum(selected, take, reserves), req);
}
