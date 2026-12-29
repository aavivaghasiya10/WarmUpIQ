/**
 * What each sport actually asks of an athlete, as weights over the same
 * movement-demand vocabulary the exercise library is tagged with.
 *
 * This is the other half of sport specificity. An exercise says what it
 * prepares (`movement_demands`, see scripts/lib/exercise-demands.mjs); a sport
 * says how much it needs each of those. Relevance is the overlap, so
 * "is this a basketball exercise?" becomes a question with a real answer —
 * a skater hop scores because basketball needs lateral landing, and a bicep
 * curl does not, without anyone having to list 56 sports on either one.
 *
 * Weights are 0-1 and are *not* normalised: a sport with many high demands is
 * genuinely more demanding, and the ranker divides by the profile's own total
 * so a broad profile doesn't simply outscore a narrow one.
 *
 * Sources for the named profiles, all consulted December 2026:
 *  - Jeffreys, *The Warm-Up* (Human Kinetics) — the RAMP sequence this
 *    library's `movement_type` already follows.
 *  - FIFA 11+ (soccer): running, eccentric hamstring, single-leg balance,
 *    plyometrics; ~39% injury reduction pooled in BJSM 2017.
 *  - FIFA 11+ Shoulder (overhead sports): scapular and rotator-cuff work plus
 *    core control, trialled in volleyball.
 *  - Basket-Up (basketball): lower-limb activation with changes of direction,
 *    accelerations and decelerations.
 *  - Racquet-sport guidance (Emory, ACSM pickleball): internal/external
 *    shoulder rotation, lateral lunges, split-step and controlled stops.
 *    Evidence here is weaker than for soccer — see docs/sport-demands.md.
 */

export const MOVEMENT_DEMAND_VALUES = [
  "jump_land",
  "decelerate",
  "cut_lateral",
  "accelerate",
  "overhead",
  "rotate",
  "hip_hinge",
  "ankle_calf",
  "grip_wrist",
  "single_leg",
  "trunk_brace",
  "shoulder_stability",
] as const;
export type MovementDemand = (typeof MOVEMENT_DEMAND_VALUES)[number];

export type DemandProfile = Partial<Record<MovementDemand, number>>;

/**
 * The fallback for any sport without its own profile, and the profile the
 * "General / Any Sport" option uses directly: every quality present at a
 * moderate level, nothing emphasised. A balanced preparation for someone who
 * isn't playing anything in particular is a real answer, not an absence of
 * one — which is what "General" used to be, with five tagged exercises.
 */
const BALANCED: DemandProfile = {
  jump_land: 0.5,
  decelerate: 0.5,
  cut_lateral: 0.5,
  accelerate: 0.5,
  overhead: 0.5,
  rotate: 0.5,
  hip_hinge: 0.5,
  ankle_calf: 0.5,
  grip_wrist: 0.3,
  single_leg: 0.5,
  trunk_brace: 0.5,
  shoulder_stability: 0.5,
};

/** Shape of a whole category, used by every sport in it without its own entry. */
const CATEGORY_PROFILES: Record<string, DemandProfile> = {
  team: {
    accelerate: 0.9,
    decelerate: 0.85,
    cut_lateral: 0.85,
    jump_land: 0.6,
    hip_hinge: 0.7,
    single_leg: 0.6,
    trunk_brace: 0.6,
    ankle_calf: 0.6,
    rotate: 0.4,
    shoulder_stability: 0.3,
    overhead: 0.2,
    grip_wrist: 0.2,
  },
  racquet: {
    cut_lateral: 0.95,
    decelerate: 0.85,
    rotate: 0.8,
    shoulder_stability: 0.8,
    overhead: 0.7,
    accelerate: 0.6,
    grip_wrist: 0.6,
    ankle_calf: 0.6,
    single_leg: 0.5,
    trunk_brace: 0.5,
    jump_land: 0.3,
    hip_hinge: 0.3,
  },
  combat: {
    rotate: 0.85,
    trunk_brace: 0.85,
    hip_hinge: 0.7,
    grip_wrist: 0.7,
    cut_lateral: 0.6,
    shoulder_stability: 0.6,
    decelerate: 0.5,
    accelerate: 0.5,
    single_leg: 0.4,
    overhead: 0.3,
    ankle_calf: 0.3,
    jump_land: 0.2,
  },
  endurance: {
    accelerate: 0.8,
    hip_hinge: 0.85,
    ankle_calf: 0.85,
    single_leg: 0.7,
    trunk_brace: 0.6,
    decelerate: 0.4,
    jump_land: 0.3,
    cut_lateral: 0.2,
    rotate: 0.2,
    shoulder_stability: 0.3,
    overhead: 0.2,
    grip_wrist: 0.1,
  },
  winter: {
    decelerate: 0.85,
    cut_lateral: 0.85,
    single_leg: 0.8,
    trunk_brace: 0.7,
    hip_hinge: 0.6,
    ankle_calf: 0.6,
    rotate: 0.5,
    jump_land: 0.5,
    accelerate: 0.4,
    shoulder_stability: 0.3,
    overhead: 0.2,
    grip_wrist: 0.2,
  },
  gymnastics: {
    overhead: 0.8,
    shoulder_stability: 0.8,
    trunk_brace: 0.9,
    jump_land: 0.8,
    single_leg: 0.7,
    hip_hinge: 0.6,
    rotate: 0.6,
    decelerate: 0.6,
    ankle_calf: 0.6,
    grip_wrist: 0.5,
    accelerate: 0.4,
    cut_lateral: 0.3,
  },
  individual_field: {
    rotate: 0.8,
    accelerate: 0.7,
    hip_hinge: 0.6,
    trunk_brace: 0.6,
    shoulder_stability: 0.6,
    single_leg: 0.5,
    decelerate: 0.5,
    cut_lateral: 0.5,
    grip_wrist: 0.5,
    overhead: 0.4,
    ankle_calf: 0.4,
    jump_land: 0.3,
  },
  strength: {
    hip_hinge: 0.9,
    trunk_brace: 0.85,
    shoulder_stability: 0.7,
    overhead: 0.7,
    grip_wrist: 0.6,
    decelerate: 0.5,
    single_leg: 0.4,
    accelerate: 0.4,
    rotate: 0.3,
    ankle_calf: 0.3,
    jump_land: 0.3,
    cut_lateral: 0.2,
  },
  water: {
    shoulder_stability: 0.8,
    trunk_brace: 0.8,
    overhead: 0.7,
    rotate: 0.6,
    hip_hinge: 0.6,
    single_leg: 0.5,
    decelerate: 0.5,
    grip_wrist: 0.4,
    cut_lateral: 0.4,
    accelerate: 0.4,
    ankle_calf: 0.3,
    jump_land: 0.3,
  },
  general: BALANCED,
};

/**
 * Sports whose demands are specific enough that the category shape would
 * misrepresent them. Everything else inherits its category.
 */
const SPORT_PROFILES: Record<string, DemandProfile> = {
  // Jump, land, stop, cut — and ankles, which is where basketball gets hurt.
  basketball: {
    jump_land: 1.0,
    decelerate: 0.95,
    cut_lateral: 0.95,
    accelerate: 0.85,
    ankle_calf: 0.8,
    single_leg: 0.7,
    trunk_brace: 0.6,
    hip_hinge: 0.6,
    overhead: 0.4,
    shoulder_stability: 0.35,
    rotate: 0.35,
    grip_wrist: 0.15,
  },
  // FIFA 11+'s own emphasis: running, eccentric hamstring, single-leg balance.
  soccer: {
    accelerate: 1.0,
    hip_hinge: 0.95,
    cut_lateral: 0.85,
    decelerate: 0.8,
    single_leg: 0.8,
    trunk_brace: 0.65,
    ankle_calf: 0.6,
    rotate: 0.4,
    jump_land: 0.4,
    shoulder_stability: 0.2,
    overhead: 0.15,
    grip_wrist: 0.1,
  },
  // Repeated jumping and landing, and a shoulder that works above the head all
  // game — a third of volleyball injuries are upper-extremity.
  volleyball: {
    jump_land: 1.0,
    overhead: 0.9,
    shoulder_stability: 0.9,
    ankle_calf: 0.8,
    decelerate: 0.7,
    cut_lateral: 0.7,
    trunk_brace: 0.6,
    accelerate: 0.5,
    rotate: 0.5,
    single_leg: 0.4,
    hip_hinge: 0.4,
    grip_wrist: 0.2,
  },
  // Rotation through the trunk, court coverage, and an overhead serve.
  tennis: {
    rotate: 0.95,
    cut_lateral: 0.9,
    shoulder_stability: 0.9,
    overhead: 0.8,
    decelerate: 0.8,
    accelerate: 0.7,
    grip_wrist: 0.65,
    ankle_calf: 0.6,
    single_leg: 0.5,
    trunk_brace: 0.6,
    hip_hinge: 0.4,
    jump_land: 0.3,
  },
  // A smaller court than tennis: less sprinting, more short lateral bursts and
  // sudden stops, and the shoulder complaint the ACSM guidance leads with.
  pickleball: {
    cut_lateral: 1.0,
    decelerate: 0.9,
    shoulder_stability: 0.8,
    ankle_calf: 0.7,
    rotate: 0.65,
    overhead: 0.6,
    grip_wrist: 0.6,
    single_leg: 0.55,
    trunk_brace: 0.5,
    accelerate: 0.5,
    hip_hinge: 0.4,
    jump_land: 0.3,
  },
  american_football: {
    accelerate: 1.0,
    decelerate: 0.9,
    hip_hinge: 0.9,
    cut_lateral: 0.8,
    trunk_brace: 0.75,
    single_leg: 0.6,
    jump_land: 0.55,
    ankle_calf: 0.5,
    rotate: 0.5,
    shoulder_stability: 0.5,
    grip_wrist: 0.4,
    overhead: 0.3,
  },
  general: BALANCED,
};

/**
 * The demand profile to rank against for one sport.
 *
 * Falls back to the sport's category, then to the balanced profile, so a sport
 * nobody has written a profile for still gets a sensible warm-up rather than
 * an empty one.
 */
export function demandProfileFor(
  sportId: string,
  category?: string,
): DemandProfile {
  return (
    SPORT_PROFILES[sportId] ??
    (category ? CATEGORY_PROFILES[category] : undefined) ??
    BALANCED
  );
}

/**
 * Which demands belong to which body region, used to turn a sport's demand
 * profile into how a full-body routine should be split across the body.
 */
const REGION_DEMANDS: Record<string, MovementDemand[]> = {
  legs: [
    "jump_land",
    "decelerate",
    "cut_lateral",
    "accelerate",
    "hip_hinge",
    "ankle_calf",
    "single_leg",
  ],
  upper: ["overhead", "shoulder_stability", "grip_wrist"],
  core_spine: ["rotate", "trunk_brace"],
};

/**
 * How much of a full-body routine each region deserves for this sport.
 *
 * A "full body" request means the athlete wants the whole body prepared, not
 * that every region deserves an identical third of the routine. Splitting it
 * evenly was quietly the largest source of cross-sport sameness: basketball
 * and soccer both have modest upper-body demands, so both had a third of the
 * routine filled from the same small pool of sport-agnostic upper and core
 * work, and six of twelve exercises matched. Weighting the split by what the
 * sport actually asks for gives a volleyball player real shoulder preparation
 * and a soccer player more of the hips and hamstrings they run on.
 *
 * Floored at 0.15 so no region is ever dropped from a full-body warm-up.
 */
export function regionWeightsFor(
  profile: DemandProfile,
): Record<string, number> {
  const raw = Object.fromEntries(
    Object.entries(REGION_DEMANDS).map(([region, demands]) => {
      const mean =
        demands.reduce((sum, demand) => sum + (profile[demand] ?? 0), 0) /
        demands.length;
      return [region, Math.max(0.15, mean)];
    }),
  );
  const total =
    Object.values(raw).reduce((sum, weight) => sum + weight, 0) || 1;
  return Object.fromEntries(
    Object.entries(raw).map(([region, weight]) => [region, weight / total]),
  );
}

/** How much of the sport's top demands a movement covers, 0-1. */
function breadthMatch(
  demands: readonly string[],
  profile: DemandProfile,
): number {
  const ceiling = Object.values(profile)
    .sort((a, b) => b - a)
    .slice(0, 3)
    .reduce((sum, weight) => sum + weight, 0);
  if (ceiling <= 0) return 0;

  const earned = demands.reduce(
    (sum, demand) => sum + (profile[demand as MovementDemand] ?? 0),
    0,
  );
  return Math.min(1, earned / ceiling);
}

/**
 * How well one exercise's demands match one sport's, as 0-1.
 *
 * Mostly the *average* relevance of what this movement trains, with a quarter
 * of the score left for how much of the sport's top demands it covers.
 *
 * The average has to lead, and that took a measurement to establish. Scoring
 * purely on coverage — the sum of the sport's weights over its top three —
 * rewards a movement for having many demands whether or not this sport wants
 * them, so a mountain climber scored respectably for everything. The gap it
 * left between basketball and soccer was smaller than the ranker's own jitter
 * term, and cross-sport overlap went from 0.13 to 0.42: the routines stopped
 * telling the sports apart. Averaging asks the sharper question — is
 * *everything* this movement does relevant here? — and a skater hop separates
 * from a bicep curl by a margin that survives the jitter.
 *
 * The coverage quarter is kept so that, between two movements of equal average
 * relevance, the one preparing more of what the sport needs still wins.
 */
const BREADTH_SHARE = 0.25;

export function demandMatch(
  demands: readonly string[],
  profile: DemandProfile,
): number {
  if (demands.length === 0) return 0;

  const mean =
    demands.reduce(
      (sum, demand) => sum + (profile[demand as MovementDemand] ?? 0),
      0,
    ) / demands.length;

  return (
    (1 - BREADTH_SHARE) * mean + BREADTH_SHARE * breadthMatch(demands, profile)
  );
}
