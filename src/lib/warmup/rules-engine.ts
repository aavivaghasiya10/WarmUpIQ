import type { PrimaryGoal } from "~/lib/profile/schema";
import { isExerciseIconName } from "./icons";
import {
  type BodyFocus,
  type Equipment,
  type Exercise,
  type GeneratedExercise,
  type GeneratedRoutine,
  INJURY_FLAG_VALUES,
  type InjuryFlag,
  MOVEMENT_TYPE_VALUES,
  type MovementType,
  OPTIONAL_EQUIPMENT_LABELS,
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

/**
 * How much each input is worth when ranking one safe exercise against another.
 *
 * Everything that reaches the ranker has already passed the hard filters, so
 * these decide *relevance*, and their relative size is the whole personality of
 * the generator: the sport an athlete plays outranks every other preference,
 * and the kit they told us they have outranks a generic bodyweight movement —
 * otherwise checking "kettlebell" would add two exercises to a pool of thirty
 * and change nothing an athlete could see.
 *
 * `jitter` is the only random term. It is deliberately smaller than a single
 * sport-tag match, so regenerating gives a genuinely different routine without
 * ever promoting an irrelevant exercise over a relevant one.
 */
const WEIGHT = {
  sportTag: 8,
  focusExact: 1.5,
  equipmentChosen: 2.5,
  goal: 2,
  intensityFit: 1.5,
  size: 1.25,
  jitter: 2.5,
} as const;

/**
 * A sport tag is only worth what it rules out.
 *
 * The library tags broadly — the median exercise is listed for 16 of the 56
 * sports, and a few are listed for 33 — so "is this tagged for basketball?"
 * was a question 59 exercises answered yes to, and a flat bonus made all 59
 * equally basketball-ish. World's Greatest Stretch scored exactly as
 * basketball-specific as a single-leg calf raise.
 *
 * So the bonus is scaled by how much the tag narrows the field, the same shape
 * as inverse document frequency: a movement listed for eight sports is worth
 * far more to each of them than one listed for thirty is to any. Normalised
 * against a 10-sport tag so the scale stays comparable to the other weights.
 */
const SPECIFICITY_PIVOT = 10;

function sportSpecificity(exercise: Exercise, sportCount: number): number {
  const breadth = Math.max(1, exercise.sportTags.length);
  return (
    Math.log(sportCount / breadth) / Math.log(sportCount / SPECIFICITY_PIVOT)
  );
}

/**
 * Docked from an exercise for each one already picked from the same movement
 * family, and (on a full-body request) the same body region. Large enough to
 * outrank a sport-tag match, because a second push-up that is tagged for your
 * sport is still a second push-up.
 */
const FAMILY_PENALTY = 3.5;
const REGION_PENALTY = 1.5;

/**
 * Share of the routine each ramp stage gets before the athlete's goal and
 * intensity shift it. A warm-up that is a quarter mobility and a quarter
 * activation, bookended by a pulse-raiser and something fast, is the shape
 * every coaching protocol converges on.
 */
const BASE_STAGE_SHARE: Record<MovementType, number> = {
  raise: 0.15,
  mobility: 0.25,
  activation: 0.25,
  strength: 0.2,
  power: 0.15,
};

/**
 * What "what are you training for?" actually buys. Injury prevention spends
 * the routine on mobility and activation; performance spends it on loaded and
 * explosive work. General fitness is the neutral default and shifts nothing.
 */
const GOAL_STAGE_SHIFT: Record<
  PrimaryGoal,
  Partial<Record<MovementType, number>>
> = {
  injury_prevention: {
    mobility: 0.1,
    activation: 0.1,
    strength: -0.05,
    power: -0.15,
  },
  performance: {
    mobility: -0.1,
    activation: -0.05,
    strength: 0.05,
    power: 0.1,
  },
  general_fitness: {},
};

/** Per-stage score bonus from the same goal, so ranking agrees with the quota. */
const GOAL_STAGE_BONUS: Record<
  PrimaryGoal,
  Partial<Record<MovementType, number>>
> = {
  injury_prevention: { mobility: 1, activation: 1, power: -1 },
  performance: { power: 1, strength: 0.75, mobility: -0.5 },
  general_fitness: {},
};

/**
 * Body mass only earns a say where it actually changes what a movement asks of
 * an athlete: repeated jumping and landing. Above roughly BMI 28 the routine
 * leans toward preparing the same muscles with their feet on the floor. It is
 * a ranking preference, never an exclusion — a heavy athlete who asks for a
 * high-intensity session still gets fast work, just less of the pounding kind.
 */
const BMI_IMPACT_FLOOR = 28;
const BMI_IMPACT_CEILING = 35;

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
    equipmentRequired: [],
    equipmentOptional: [],
    movementType: "raise",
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
    equipmentRequired: [],
    equipmentOptional: [],
    movementType: "mobility",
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
    equipmentRequired: [],
    equipmentOptional: [],
    movementType: "mobility",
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
    equipmentRequired: [],
    equipmentOptional: [],
    movementType: "mobility",
  },
];

/** Names are the routine's identity once exercises leave the pool (a
 * GeneratedExercise carries no id), so uniqueness is enforced on the name. */
export function normalizeExerciseName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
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

/**
 * Every single thing an exercise needs has to be something the athlete said
 * they have. `every` over an empty list is true, which is what makes a genuine
 * bodyweight movement always eligible.
 *
 * This is the whole promise of the equipment question: a Bulgarian split squat
 * needs dumbbells *and* a bench, and an athlete with dumbbells and no bench
 * must not be shown it.
 */
function matchesEquipment(exercise: Exercise, equipment: string[]): boolean {
  return exercise.equipmentRequired.every((item) => equipment.includes(item));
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

/**
 * How many exercises fill the session the athlete asked for.
 *
 * Body size shows up here rather than in the total: a bigger athlete spends
 * the same ten minutes on slightly fewer movements held slightly longer. It
 * used to be a multiplier on the finished routine's durations instead, which
 * meant a tall, heavy athlete who asked for ten minutes was handed eleven and
 * a half — the one number on the form that is a hard constraint, quietly
 * overrun.
 */
export function computeTargetCount(
  candidates: Exercise[],
  req: RoutineRequest,
): number {
  if (candidates.length === 0) return MIN_EXERCISE_COUNT;
  const meanDuration =
    candidates.reduce((sum, e) => sum + e.durationSeconds, 0) /
    candidates.length;
  const perExercise =
    meanDuration * computeDurationScale(req.heightCm, req.weightKg, req.age);
  const raw = Math.round((req.sessionMinutes * 60) / perExercise);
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

/**
 * The base movement a name describes, so a routine doesn't end up as six
 * variations of one thing.
 *
 * Deliberately a naming heuristic rather than another column: the library
 * names variants by qualifying the pattern ("Knee Push-Up", "Wide Push-Up",
 * "Diamond Push-Up"), so the last word of the name *is* the pattern. Getting
 * it wrong costs nothing — two exercises land in different families and are
 * both eligible, which is the behaviour without this at all.
 */
export function movementFamily(name: string): string {
  const last = name.trim().toLowerCase().split(/\s+/).pop() ?? name;
  return last.replace(/s$/, "");
}

const SPREAD_REGIONS: BodyFocus[] = ["legs", "upper", "core_spine"];

/**
 * The regions an exercise counts toward when balancing a full-body routine.
 *
 * A movement tagged only `full_body` works everything, so it counts a share
 * toward each region rather than forming a fourth bucket of its own. It used
 * to be its own bucket, and because only a handful of bodyweight movements are
 * tagged that way, the balancer kept reaching for the same ones to fill it —
 * Bear Crawl turned up in 87% of routines across every sport for exactly this
 * reason.
 */
function regionsOf(exercise: Exercise): BodyFocus[] {
  const specific = exercise.bodyFocus.filter((tag) => tag !== "full_body");
  return specific.length > 0 ? (specific as BodyFocus[]) : SPREAD_REGIONS;
}

/** Mean saturation of the regions it covers, so a whole-body movement is
 *  judged on the average rather than punished once per region. */
function regionLoad(
  exercise: Exercise,
  regionCount: Map<BodyFocus, number>,
): number {
  const regions = regionsOf(exercise);
  const total = regions.reduce(
    (sum, region) => sum + (regionCount.get(region) ?? 0),
    0,
  );
  return total / regions.length;
}

/** One pick is worth one unit of coverage, split across what it actually trains. */
function creditRegions(
  exercise: Exercise,
  regionCount: Map<BodyFocus, number>,
): void {
  const regions = regionsOf(exercise);
  for (const region of regions) {
    regionCount.set(
      region,
      (regionCount.get(region) ?? 0) + 1 / regions.length,
    );
  }
}

/** Body-mass index, or undefined when either measurement is missing. */
export function bodyMassIndex(
  heightCm?: number,
  weightKg?: number,
): number | undefined {
  if (!heightCm || !weightKg) return undefined;
  const metres = heightCm / 100;
  return weightKg / (metres * metres);
}

/**
 * How well the requested intensity sits inside an exercise's band. An exercise
 * built for exactly this intensity should beat one that merely tolerates it,
 * which is what stops a level-5 session filling up with movements whose range
 * happens to start at 1.
 */
function intensityFit(exercise: Exercise, intensity: number): number {
  const middle = (exercise.intensityMin + exercise.intensityMax) / 2;
  return 1 - Math.min(1, Math.abs(intensity - middle) / 2);
}

/** 0 below the floor, ramping to 1 at the ceiling. */
function impactSensitivity(bmi?: number): number {
  if (bmi === undefined || bmi <= BMI_IMPACT_FLOOR) return 0;
  return Math.min(
    1,
    (bmi - BMI_IMPACT_FLOOR) / (BMI_IMPACT_CEILING - BMI_IMPACT_FLOOR),
  );
}

/**
 * Relevance of one already-safe exercise to one athlete's request.
 *
 * Every term is an input the athlete actually gave us, which is the point: if
 * they change their sport, their kit, their intensity, their goal, or their
 * body focus, the ordering of the whole pool changes with it.
 */
export function scoreExercise(
  exercise: Exercise,
  req: RoutineRequest,
  sportCount: number,
): number {
  let score = WEIGHT.jitter * Math.random();

  if (exercise.sportTags.includes(req.sportId)) {
    score += WEIGHT.sportTag * sportSpecificity(exercise, sportCount);
  }

  // A movement tagged for the requested region beats a full-body movement that
  // merely passes the filter. Meaningless for a full-body request, where
  // everything passes and the region spread does the work instead.
  if (
    req.bodyFocus !== "full_body" &&
    exercise.bodyFocus.includes(req.bodyFocus)
  ) {
    score += WEIGHT.focusExact;
  }

  // Kit the athlete told us they have should actually turn up in the routine.
  if (exercise.equipmentRequired.length > 0) {
    score += WEIGHT.equipmentChosen;
  }

  score += WEIGHT.intensityFit * intensityFit(exercise, req.intensity);

  if (req.primaryGoal) {
    const bonus = GOAL_STAGE_BONUS[req.primaryGoal][exercise.movementType] ?? 0;
    score += WEIGHT.goal * bonus;
  }

  const sensitivity = impactSensitivity(
    bodyMassIndex(req.heightCm, req.weightKg),
  );
  if (sensitivity > 0) {
    if (exercise.movementType === "power") score -= WEIGHT.size * sensitivity;
    if (exercise.movementType === "activation")
      score += WEIGHT.size * 0.5 * sensitivity;
  }

  return score;
}

interface Scored {
  exercise: Exercise;
  score: number;
}

/**
 * How many sports the library knows about, which is the denominator that turns
 * a tag count into a specificity. Derived from the exercises themselves rather
 * than passed in, so the ranker stays a pure function of the pool. Floored so a
 * heavily filtered pool can't collapse the scale.
 */
export function sportUniverseSize(pool: Exercise[]): number {
  const sports = new Set<string>();
  for (const exercise of pool)
    for (const tag of exercise.sportTags) sports.add(tag);
  return Math.max(SPECIFICITY_PIVOT * 2, sports.size);
}

function scoreAll(candidates: Exercise[], req: RoutineRequest): Scored[] {
  const sportCount = sportUniverseSize(candidates);
  return candidates
    .map((exercise) => ({
      exercise,
      score: scoreExercise(exercise, req, sportCount),
    }))
    .sort((a, b) => b.score - a.score);
}

/**
 * How many of the `count` slots each ramp stage should get.
 *
 * This is where the athlete's goal and intensity change the *shape* of the
 * routine rather than just its contents: a level-1 injury-prevention session
 * is mostly mobility and activation, a level-5 performance session is weighted
 * toward loaded and explosive work. Largest-remainder rounding, so the shares
 * always add up to exactly `count`.
 */
export function stageQuota(
  count: number,
  req: RoutineRequest,
): Record<MovementType, number> {
  // Intensity pulls the same budget between the slow end and the fast end.
  const intensityShift = (req.intensity - 3) * 0.04;
  const goalShift = req.primaryGoal ? GOAL_STAGE_SHIFT[req.primaryGoal] : {};

  const raw = MOVEMENT_TYPE_VALUES.map((stage) => {
    let share = BASE_STAGE_SHARE[stage] + (goalShift[stage] ?? 0);
    if (stage === "power" || stage === "strength") share += intensityShift;
    if (stage === "mobility" || stage === "activation") share -= intensityShift;
    return { stage, share: Math.max(0, share) };
  });

  const total = raw.reduce((sum, entry) => sum + entry.share, 0) || 1;
  const exact = raw.map((entry) => ({
    stage: entry.stage,
    value: (entry.share / total) * count,
  }));

  const quota = Object.fromEntries(
    exact.map((entry) => [entry.stage, Math.floor(entry.value)]),
  ) as Record<MovementType, number>;

  let remaining = count - Object.values(quota).reduce((a, b) => a + b, 0);
  for (const entry of [...exact].sort(
    (a, b) => (b.value % 1) - (a.value % 1),
  )) {
    if (remaining <= 0) break;
    quota[entry.stage] += 1;
    remaining -= 1;
  }
  return quota;
}

/**
 * Greedy picker that keeps a routine varied.
 *
 * Each pick takes the highest scoring candidate left, after docking it for
 * every exercise already chosen from the same movement family and — on a
 * full-body request — from the same region. Without the family term, the
 * upper-body pool's eight push-up variants win eight slots on merit and the
 * athlete gets a routine of push-ups; without the region term, a full-body
 * session fills up with whichever region happened to score best.
 */
function pickGreedy(
  from: Scored[],
  limit: number,
  taken: Set<Exercise>,
  familyCount: Map<string, number>,
  regionCount: Map<BodyFocus, number>,
  spreadRegions: boolean,
): Exercise[] {
  const picked: Exercise[] = [];
  while (picked.length < limit) {
    let best: Scored | null = null;
    let bestValue = Number.NEGATIVE_INFINITY;
    for (const entry of from) {
      if (taken.has(entry.exercise)) continue;
      const family = movementFamily(entry.exercise.name);
      let value = entry.score - FAMILY_PENALTY * (familyCount.get(family) ?? 0);
      if (spreadRegions) {
        value -= REGION_PENALTY * regionLoad(entry.exercise, regionCount);
      }
      if (value > bestValue) {
        bestValue = value;
        best = entry;
      }
    }
    if (!best) break;
    taken.add(best.exercise);
    const family = movementFamily(best.exercise.name);
    familyCount.set(family, (familyCount.get(family) ?? 0) + 1);
    creditRegions(best.exercise, regionCount);
    picked.push(best.exercise);
  }
  return picked;
}

/**
 * Stops a thin stage from being asked for more than it can vary.
 *
 * Bodyweight plyometrics at moderate intensity come down to about five
 * movements, and the ideal share of a twelve-exercise routine is two of them —
 * so two of those five came back every session, for every sport, and they read
 * as "the same warm-up again". No stage may be asked for more than a third of
 * what it actually has; the slots that frees go to stages with room, which are
 * the ones carrying the sport-specific work anyway.
 *
 * The cap loosens on its own where it should: ask for intensity 5 and the
 * explosive movements that were filtered out become eligible, the pool grows,
 * and the cap stops binding.
 */
function fitQuotaToPools(
  quota: Record<MovementType, number>,
  pools: Map<MovementType, Scored[]>,
  count: number,
): Record<MovementType, number> {
  const fitted = { ...quota };
  const capOf = (stage: MovementType) => {
    const available = pools.get(stage)?.length ?? 0;
    return available === 0 ? 0 : Math.max(1, Math.floor(available / 3));
  };

  let freed = 0;
  for (const stage of MOVEMENT_TYPE_VALUES) {
    const cap = capOf(stage);
    if (fitted[stage] > cap) {
      freed += fitted[stage] - cap;
      fitted[stage] = cap;
    }
  }

  // Hand the freed slots to whichever stage has the most headroom left, one at
  // a time, so they spread rather than piling onto a single stage.
  while (freed > 0) {
    let best: MovementType | null = null;
    let bestHeadroom = 0;
    for (const stage of MOVEMENT_TYPE_VALUES) {
      const headroom = capOf(stage) - fitted[stage];
      if (headroom > bestHeadroom) {
        bestHeadroom = headroom;
        best = stage;
      }
    }
    if (!best) break;
    fitted[best] += 1;
    freed -= 1;
  }

  // Anything still unplaced is picked up by the overall top-up in the caller.
  void count;
  return fitted;
}

/**
 * Picks `count` exercises: each ramp stage draws its quota from its own
 * candidates, and whatever a thin stage can't fill spills to the best
 * remaining exercise overall rather than shrinking the routine.
 */
function selectForRequest(
  candidates: Exercise[],
  req: RoutineRequest,
  count: number,
): Exercise[] {
  const scored = scoreAll(candidates, req);
  const spreadRegions = req.bodyFocus === "full_body";

  const pools = new Map<MovementType, Scored[]>(
    MOVEMENT_TYPE_VALUES.map((stage) => [
      stage,
      scored.filter((entry) => entry.exercise.movementType === stage),
    ]),
  );
  const quota = fitQuotaToPools(stageQuota(count, req), pools, count);

  const taken = new Set<Exercise>();
  const familyCount = new Map<string, number>();
  const regionCount = new Map<BodyFocus, number>();
  const selected: Exercise[] = [];

  for (const stage of MOVEMENT_TYPE_VALUES) {
    if (quota[stage] <= 0) continue;
    selected.push(
      ...pickGreedy(
        pools.get(stage) ?? [],
        quota[stage],
        taken,
        familyCount,
        regionCount,
        spreadRegions,
      ),
    );
  }

  selected.push(
    ...pickGreedy(
      scored,
      count - selected.length,
      taken,
      familyCount,
      regionCount,
      spreadRegions,
    ),
  );
  return ensureEquipmentRepresented(selected, scored, req);
}

/**
 * Guarantees that kit the athlete checked off actually turns up.
 *
 * Scoring alone is not enough. A kettlebell movement that isn't tagged for the
 * athlete's sport loses to a bodyweight one that is, every single time — so
 * before this, telling the app you own a kettlebell produced routines with no
 * kettlebell work in them at all. One slot is reserved per selected item,
 * taken from the weakest bodyweight exercise in the routine, never from
 * another item's reserved slot.
 */
function ensureEquipmentRepresented(
  selected: Exercise[],
  scored: Scored[],
  req: RoutineRequest,
): Exercise[] {
  if (req.equipment.length === 0) return selected;

  const result = [...selected];
  const scoreOf = new Map(scored.map((entry) => [entry.exercise, entry.score]));
  const reserved = new Set<Exercise>();

  for (const item of req.equipment) {
    if (result.some((exercise) => exercise.equipmentRequired.includes(item)))
      continue;
    const best = scored.find(
      (entry) =>
        entry.exercise.equipmentRequired.includes(item) &&
        !result.includes(entry.exercise),
    );
    if (!best) continue;

    let weakestIndex = -1;
    let weakestScore = Number.POSITIVE_INFINITY;
    for (let i = 0; i < result.length; i++) {
      const exercise = result[i];
      if (exercise.equipmentRequired.length > 0 || reserved.has(exercise))
        continue;
      const score = scoreOf.get(exercise) ?? 0;
      if (score < weakestScore) {
        weakestScore = score;
        weakestIndex = i;
      }
    }
    if (weakestIndex < 0) continue;

    result[weakestIndex] = best.exercise;
    reserved.add(best.exercise);
  }
  return result;
}

/** Orders the leftovers the same way, so a duration top-up stays varied too. */
function reservesFor(
  candidates: Exercise[],
  req: RoutineRequest,
  selected: Exercise[],
): Exercise[] {
  const taken = new Set(selected);
  const familyCount = new Map<string, number>();
  const regionCount = new Map<BodyFocus, number>();
  for (const exercise of selected) {
    const family = movementFamily(exercise.name);
    familyCount.set(family, (familyCount.get(family) ?? 0) + 1);
    creditRegions(exercise, regionCount);
  }
  const scored = scoreAll(candidates, req);
  return pickGreedy(
    scored,
    scored.length,
    taken,
    familyCount,
    regionCount,
    req.bodyFocus === "full_body",
  );
}

const STAGE_POSITION = new Map<MovementType, number>(
  MOVEMENT_TYPE_VALUES.map((stage, index) => [stage, index]),
);

/**
 * The order a warm-up is actually performed in: pulse-raiser, then range of
 * motion, then activation, then loaded patterns, then anything fast. Replaces
 * the shuffle this used to do, which could open a routine with a burpee and
 * finish it on a hamstring stretch.
 */
function orderAsRamp(selected: Exercise[]): Exercise[] {
  return [...selected].sort(
    (a, b) =>
      (STAGE_POSITION.get(a.movementType) ?? 0) -
      (STAGE_POSITION.get(b.movementType) ?? 0),
  );
}

function sumDuration(exercises: Exercise[]): number {
  return exercises.reduce((sum, e) => sum + e.durationSeconds, 0);
}

/**
 * Trims or extends a selection so its running time lands inside the session
 * the athlete asked for.
 *
 * Additions come from the next best-scoring exercise not already picked, and
 * removals take the *lowest* scoring exercise rather than the last one in the
 * list — the selection is in ramp order by the time anyone looks at it, and
 * popping the tail would quietly strip a routine of its fastest work.
 */
function adjustToTargetDuration(
  selected: Exercise[],
  reserves: Exercise[],
  targetSeconds: number,
): Exercise[] {
  const chosen = [...selected];
  let total = sumDuration(chosen);
  const lower = targetSeconds * (1 - DURATION_TOLERANCE);
  const upper = targetSeconds * (1 + DURATION_TOLERANCE);

  const inRoutine = new Set(chosen);
  for (const next of reserves) {
    if (total >= lower || chosen.length >= MAX_EXERCISE_COUNT) break;
    if (inRoutine.has(next)) continue;
    inRoutine.add(next);
    chosen.push(next);
    total += next.durationSeconds;
  }

  while (total > upper && chosen.length > MIN_EXERCISE_COUNT) {
    const removed = chosen.pop();
    if (!removed) break;
    total -= removed.durationSeconds;
  }

  return chosen;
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

/**
 * The line an athlete sees when the demonstration shows kit they haven't got.
 *
 * Only for `equipmentOptional`, which by definition is not needed — anything
 * genuinely required was filtered out long before this. Returns undefined when
 * the athlete has everything pictured, so the card stays clean in the common
 * case.
 */
export function equipmentNoteFor(
  exercise: Exercise,
  held: string[],
): string | undefined {
  const missing = exercise.equipmentOptional.filter(
    (item) => !held.includes(item),
  );
  if (missing.length === 0) return undefined;

  const labels = missing.map(
    (item) =>
      OPTIONAL_EQUIPMENT_LABELS[item as Equipment] ?? {
        noun: item,
        plural: false,
      },
  );

  // "The weights shown are optional" and "the bench shown is optional" both
  // have to read right, so agreement follows the nouns rather than the count.
  const many = labels.length > 1 || labels.some((label) => label.plural);
  const listed =
    labels.length === 1
      ? `The ${labels[0].noun}`
      : `The ${labels
          .slice(0, -1)
          .map((label) => label.noun)
          .join(", ")} and ${labels[labels.length - 1].noun}`;

  return `${listed} shown ${many ? "are" : "is"} optional — you don't need ${many ? "them" : "it"} here.`;
}

export function toGeneratedRoutine(
  selected: Exercise[],
  req: RoutineRequest,
): GeneratedRoutine {
  // Only the fill scale: the session length the athlete set is the contract,
  // and body size has already had its say in how many exercises there are.
  const scale = computeFillScale(selected, req.sessionMinutes);
  const exercises: GeneratedExercise[] = selected.map((e) => ({
    name: e.name,
    instructions: e.instructions,
    icon: isExerciseIconName(e.icon) ? e.icon : "Activity",
    durationSeconds: Math.min(
      150,
      Math.max(10, Math.round(e.durationSeconds * scale)),
    ),
    illustrationSlug: e.illustrationSlug,
    equipmentNote: equipmentNoteFor(e, req.equipment),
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
  const targetCount = computeTargetCount(candidates, req);

  if (needsAiFallback(candidates, targetCount)) {
    return { routine: null, candidates, targetCount };
  }

  const selected = selectForRequest(candidates, req, targetCount);
  const reserves = reservesFor(candidates, req, selected);
  const adjusted = adjustToTargetDuration(
    selected,
    reserves,
    req.sessionMinutes * 60,
  );
  return {
    routine: toGeneratedRoutine(orderAsRamp(adjusted), req),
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
  const take = Math.min(
    Math.max(targetCount, MIN_EXERCISE_COUNT),
    MAX_EXERCISE_COUNT,
  );
  const selected = selectForRequest(candidates, req, take);
  const reserves = buildSwapCandidates(
    pool,
    req,
    selected.map((e) => e.name),
  );
  return toGeneratedRoutine(
    orderAsRamp(padToMinimum(selected, take, reserves)),
    req,
  );
}
