/**
 * Prints the routine the generator actually produces for a named athlete, so
 * changes to the library or the ranker can be judged by what an athlete would
 * see rather than by whether the build passed.
 *
 * It runs the same rules-engine pipeline the server action does, against the
 * same library, minus the AI fallback — the fallback only fires when the pool
 * is too thin and it selects from this same pool, so the deterministic path is
 * what is worth looking at.
 *
 *   npx tsx scripts/preview-routines.ts            # every profile
 *   npx tsx scripts/preview-routines.ts basketball # profiles matching a word
 *   npx tsx scripts/preview-routines.ts --demands  # also show why each was picked
 */
import {
  bestEffortRoutine,
  complexityCeilingFor,
  generateRulesBasedRoutine,
} from "../src/lib/warmup/rules-engine";
import type {
  GeneratedRoutine,
  RoutineRequest,
} from "../src/lib/warmup/schema";
import { demandProfileFor } from "../src/lib/warmup/sport-demands";
import { loadPool } from "./lib/load-pool";

const pool = loadPool();
const byName = new Map(pool.map((exercise) => [exercise.name, exercise]));

function generate(req: RoutineRequest): GeneratedRoutine {
  const { routine, targetCount } = generateRulesBasedRoutine(pool, req);
  return routine ?? bestEffortRoutine(pool, req, targetCount);
}

interface Profile {
  label: string;
  req: RoutineRequest;
}

function profile(
  label: string,
  patch: Partial<RoutineRequest> & Pick<RoutineRequest, "sportId">,
): Profile {
  return {
    label,
    req: {
      bodyFocus: "full_body",
      sessionMinutes: 10,
      intensity: 3,
      injuryFlags: [],
      equipment: [],
      primaryGoal: "general_fitness",
      ...patch,
    } as RoutineRequest,
  };
}

/**
 * The profiles the brief asked for, plus the pairs that have to differ from
 * each other for the app's claims to be true.
 */
const PROFILES: Profile[] = [
  profile("A · 17, basketball, upper, hard, bands", {
    sportId: "basketball",
    sportCategory: "team",
    bodyFocus: "upper",
    intensity: 5,
    equipment: ["resistance_band"],
    age: 17,
    heightCm: 185,
    weightKg: 73,
  }),
  profile("B · 70, basketball, upper, easy, shoulder history", {
    sportId: "basketball",
    sportCategory: "team",
    bodyFocus: "upper",
    intensity: 1,
    age: 70,
    heightCm: 173,
    weightKg: 91,
    previousInjuries: "previous shoulder injury",
  }),
  profile("C · 35, soccer, lower, moderate, no kit", {
    sportId: "soccer",
    sportCategory: "team",
    bodyFocus: "legs",
    intensity: 3,
    age: 35,
    heightCm: 178,
    weightKg: 76,
  }),
  profile("D · 45, pickleball, full body, moderate, knee history", {
    sportId: "pickleball",
    sportCategory: "racquet",
    bodyFocus: "full_body",
    intensity: 3,
    age: 45,
    heightCm: 170,
    weightKg: 80,
    previousInjuries: "previous knee injury",
  }),
  profile("E · 60, tennis, full body, easy, no kit", {
    sportId: "tennis",
    sportCategory: "racquet",
    bodyFocus: "full_body",
    intensity: 2,
    age: 60,
    heightCm: 168,
    weightKg: 70,
  }),
  profile("F · 16, volleyball, upper, hard, no kit", {
    sportId: "volleyball",
    sportCategory: "team",
    bodyFocus: "upper",
    intensity: 5,
    age: 16,
    heightCm: 180,
    weightKg: 68,
  }),
  profile("G · 16, general, full body, moderate, no kit", {
    sportId: "general",
    sportCategory: "general",
    bodyFocus: "full_body",
    intensity: 3,
    age: 16,
    heightCm: 175,
    weightKg: 70,
  }),
];

const args = process.argv.slice(2);
const showDemands = args.includes("--demands");
const filters = args.filter((arg) => !arg.startsWith("--"));

const selected =
  filters.length > 0
    ? PROFILES.filter((p) =>
        filters.some((f) => p.label.toLowerCase().includes(f.toLowerCase())),
      )
    : PROFILES;

for (const { label, req } of selected) {
  const routine = generate(req);
  const minutes = (routine.totalDurationSeconds / 60).toFixed(1);
  const asked = req.sessionMinutes;
  const ceiling = complexityCeilingFor(req);
  const profileWeights = demandProfileFor(req.sportId, req.sportCategory);

  console.log(`\n${"─".repeat(72)}`);
  console.log(label);
  console.log(
    `  asked ${asked} min → got ${minutes} min · complexity ceiling ${ceiling}`,
  );

  const topDemands = Object.entries(profileWeights)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([demand, weight]) => `${demand} ${weight.toFixed(2)}`);
  console.log(`  sport needs: ${topDemands.join(", ")}`);
  console.log();

  let missingArt = 0;
  for (const exercise of routine.exercises) {
    const source = byName.get(exercise.name);
    if (!exercise.illustrationSlug) missingArt++;
    const stage = source ? source.movementType.padEnd(10) : "?".padEnd(10);
    const complexity = source ? `c${source.complexity}` : "c?";
    const demands =
      showDemands && source ? `  ← ${source.movementDemands.join(", ")}` : "";
    console.log(
      `   ${stage} ${complexity}  ${exercise.name.padEnd(34)} ${String(exercise.durationSeconds).padStart(3)}s${demands}`,
    );
  }

  if (missingArt > 0) {
    console.log(`\n  ⚠ ${missingArt} exercise(s) with no illustration`);
  }
}

// --- how different are two sports, really? ---------------------------------

function overlap(a: RoutineRequest, b: RoutineRequest, runs = 31): number {
  let total = 0;
  for (let i = 0; i < runs; i++) {
    const left = new Set(generate(a).exercises.map((e) => e.name));
    const right = new Set(generate(b).exercises.map((e) => e.name));
    const shared = [...left].filter((name) => right.has(name)).length;
    total += shared / new Set([...left, ...right]).size;
  }
  return total / runs;
}

if (filters.length === 0) {
  console.log(`\n${"─".repeat(72)}`);
  console.log(
    "cross-sport overlap (same athlete, same answers, sport changed)",
  );
  console.log();
  const base = {
    bodyFocus: "full_body",
    sessionMinutes: 10,
    intensity: 3,
    injuryFlags: [],
    equipment: [],
    age: 20,
    heightCm: 178,
    weightKg: 75,
    primaryGoal: "general_fitness",
  } as unknown as RoutineRequest;

  const pairs: [string, string, string, string][] = [
    ["basketball", "team", "soccer", "team"],
    ["basketball", "team", "volleyball", "team"],
    ["tennis", "racquet", "pickleball", "racquet"],
    ["soccer", "team", "tennis", "racquet"],
    ["volleyball", "team", "american_football", "team"],
  ];
  for (const [left, leftCat, right, rightCat] of pairs) {
    const score = overlap(
      { ...base, sportId: left, sportCategory: leftCat },
      { ...base, sportId: right, sportCategory: rightCat },
    );
    console.log(
      `  ${left.padEnd(18)} vs ${right.padEnd(18)} ${score.toFixed(2)}`,
    );
  }
}

console.log();
