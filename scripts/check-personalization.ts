/**
 * Guards the promise the whole app rests on: that an athlete's answers change
 * the warm-up they get.
 *
 * It is easy to regress without noticing. A filter that quietly stops being
 * applied, a weight that drifts, an exercise library that grows lopsided —
 * none of these break a build or a type check, they just make every routine
 * look the same. So this measures it directly: take one profile, change a
 * single answer, and check the two routines actually differ.
 *
 * Overlap is the Jaccard index of the two exercise lists, taken as a median
 * over many generations so the ranker's jitter doesn't decide the verdict. The
 * bar for each input is its distance from the *self-overlap* baseline — two
 * runs of the identical request — because an input that changes no more than
 * regenerating does is an input that does nothing.
 *
 * Run with `npm run check:personalization` (also part of `npm run lint`).
 */
import { readFileSync } from "node:fs";
import {
  bestEffortRoutine,
  filterCandidates,
  generateRulesBasedRoutine,
} from "../src/lib/warmup/rules-engine";
import type {
  Exercise,
  GeneratedRoutine,
  RoutineRequest,
} from "../src/lib/warmup/schema";

const SEED = "supabase/seed.sql";
const SAMPLES = 61;
/** An input must pull overlap at least this far below the self-overlap baseline. */
const MIN_EFFECT = 0.08;

// --- read the library straight out of the seed, the way the DB will ---------

function splitFields(row: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let inString = false;
  let current = "";
  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    if (inString) {
      if (char === "'" && row[i + 1] === "'") {
        current += "''";
        i++;
        continue;
      }
      if (char === "'") inString = false;
      current += char;
      continue;
    }
    if (char === "'") {
      inString = true;
      current += char;
      continue;
    }
    if (char === "[" || char === "(") depth++;
    if (char === "]" || char === ")") depth--;
    if (char === "," && depth === 0) {
      out.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  if (current.trim()) out.push(current.trim());
  return out;
}

const unquote = (value: string) =>
  value.replace(/^'/, "").replace(/'$/, "").replace(/''/g, "'");

function textArray(value: string): string[] {
  const match = value.match(/^array\[([\s\S]*)\]::text\[\]$/);
  if (!match || !match[1].trim()) return [];
  return splitFields(match[1]).map(unquote);
}

function loadPool(): Exercise[] {
  const sql = readFileSync(SEED, "utf8");
  const body = sql.slice(
    sql.indexOf("values", sql.indexOf("insert into public.exercises")) + 6,
  );
  const rows: string[] = [];
  let depth = 0;
  let inString = false;
  let current = "";
  for (let i = 0; i < body.length; i++) {
    const char = body[i];
    if (inString) {
      if (char === "'" && body[i + 1] === "'") {
        current += "''";
        i++;
        continue;
      }
      if (char === "'") inString = false;
      current += char;
      continue;
    }
    if (char === "'") {
      inString = true;
      current += char;
      continue;
    }
    if (char === "(") {
      depth++;
      if (depth === 1) {
        current = "";
        continue;
      }
    }
    if (char === ")") {
      depth--;
      if (depth === 0) {
        rows.push(current);
        current = "";
        continue;
      }
    }
    if (depth === 0 && char === ";") break;
    if (depth > 0) current += char;
  }

  return rows.map((row, index) => {
    const f = splitFields(row);
    return {
      id: `seed-${index}`,
      name: unquote(f[0]),
      instructions: textArray(f[1]),
      icon: unquote(f[2]),
      bodyFocus: textArray(f[3]) as Exercise["bodyFocus"],
      sportTags: textArray(f[4]),
      intensityMin: Number(f[5]),
      intensityMax: Number(f[6]),
      durationSeconds: Number(f[7]),
      contraindications: textArray(f[8]),
      equipmentRequired: textArray(f[9]),
      equipmentOptional: textArray(f[10]),
      movementType: unquote(f[11]) as Exercise["movementType"],
      illustrationSlug: unquote(f[12]),
    };
  });
}

// --- generate and compare --------------------------------------------------

const pool = loadPool();
const byName = new Map(pool.map((exercise) => [exercise.name, exercise]));

function generate(req: RoutineRequest): GeneratedRoutine {
  const { routine, targetCount } = generateRulesBasedRoutine(pool, req);
  return routine ?? bestEffortRoutine(pool, req, targetCount);
}

/**
 * Mean, not median: a Jaccard score over twelve exercises only takes a handful
 * of distinct values, so a median jumps between them and makes this check
 * flicker around its threshold from run to run.
 */
function meanOverlap(a: RoutineRequest, b: RoutineRequest): number {
  let total = 0;
  for (let i = 0; i < SAMPLES; i++) {
    const left = new Set(generate(a).exercises.map((e) => e.name));
    const right = new Set(generate(b).exercises.map((e) => e.name));
    const shared = [...left].filter((name) => right.has(name)).length;
    total += shared / new Set([...left, ...right]).size;
  }
  return total / SAMPLES;
}

const BASE = {
  sportId: "basketball",
  bodyFocus: "full_body",
  sessionMinutes: 10,
  intensity: 3,
  injuryFlags: [],
  equipment: [],
  heightCm: 188,
  weightKg: 91,
  age: 17,
  primaryGoal: "general_fitness",
} as unknown as RoutineRequest;

/**
 * Equipment, session length and training goal are deliberately absent, because
 * an overlap score is the wrong instrument for all three. Each is asserted
 * directly further down: session length against the clock, equipment against
 * representation, the goal against the mix of ramp stages it exists to shift.
 *
 * Equipment is the clearest example — selecting dumbbells swaps three
 * exercises out of twelve, a real and visible change, but one that still sits
 * inside the run-to-run spread of the same request.
 */
const INPUTS: [string, Partial<RoutineRequest>, Partial<RoutineRequest>][] = [
  ["sport", { sportId: "basketball" }, { sportId: "swimming" }],
  ["sport (again)", { sportId: "soccer" }, { sportId: "wrestling" }],
  ["body focus", { bodyFocus: "legs" }, { bodyFocus: "upper" }],
  ["intensity", { intensity: 1 }, { intensity: 5 }],
  [
    "injuries",
    { injuryFlags: [] },
    { injuryFlags: ["knee", "ankle"] as never },
  ],
];

const problems: string[] = [];
const baseline = meanOverlap(BASE, BASE);

console.log(`exercises: ${pool.length}`);
console.log(
  `self-overlap baseline: ${baseline.toFixed(2)} (two runs of the same request)\n`,
);
console.log(`${"input".padEnd(18)} overlap  effect`);
for (const [label, left, right] of INPUTS) {
  const overlap = meanOverlap({ ...BASE, ...left }, { ...BASE, ...right });
  const effect = baseline - overlap;
  console.log(
    `${label.padEnd(18)}   ${overlap.toFixed(2)}   ${effect >= MIN_EFFECT ? "ok" : "TOO SMALL"} (${effect.toFixed(2)})`,
  );
  if (effect < MIN_EFFECT) {
    problems.push(
      `Changing ${label} barely changes the routine: overlap ${overlap.toFixed(2)} vs a ${baseline.toFixed(2)} baseline.`,
    );
  }
}

// --- hard guarantees, swept across the whole input space -------------------

const SPORTS = [
  "basketball",
  "swimming",
  "golf",
  "soccer",
  "wrestling",
  "gymnastics",
  "cycling",
  "general",
];
const FOCUSES = ["legs", "upper", "core_spine", "full_body"];
const KITS = [
  [],
  ["dumbbells"],
  ["dumbbells", "bench_step"],
  ["resistance_band", "barbell"],
  ["kettlebell"],
  ["stability_ball"],
  ["jump_rope"],
  ["pull_up_bar"],
  ["wall", "doorway"],
];
const INJURIES = [
  [],
  ["knee"],
  ["shoulder", "wrist"],
  ["knee", "ankle", "back"],
];
const GOALS = ["injury_prevention", "performance", "general_fitness"];

let checked = 0;
for (const sportId of SPORTS)
  for (const bodyFocus of FOCUSES)
    for (const intensity of [1, 3, 5])
      for (const equipment of KITS) {
        checked++;
        const injuryFlags = INJURIES[checked % INJURIES.length];
        const req = {
          ...BASE,
          sportId,
          bodyFocus,
          intensity,
          equipment,
          injuryFlags,
          primaryGoal: GOALS[checked % GOALS.length],
          sessionMinutes: [5, 10, 15, 30][checked % 4],
        } as unknown as RoutineRequest;

        const routine = generate(req);
        const names = routine.exercises.map((e) => e.name);
        const where = `${sportId}/${bodyFocus}/i${intensity}/[${equipment.join("+") || "bodyweight"}]`;

        if (names.length < 4)
          problems.push(`${where}: only ${names.length} exercises`);
        if (new Set(names).size !== names.length)
          problems.push(`${where}: repeats an exercise`);

        for (const name of names) {
          const source = byName.get(name);
          if (!source) continue; // safety-net filler, not a library row
          const missing = source.equipmentRequired.filter(
            (item) => !equipment.includes(item),
          );
          if (missing.length > 0)
            problems.push(
              `${where}: ${name} needs ${missing.join(" + ")}, which wasn't selected`,
            );
          const clash = source.contraindications.find((tag) =>
            injuryFlags.includes(tag),
          );
          if (clash)
            problems.push(`${where}: ${name} loads the flagged ${clash}`);
          if (!source.illustrationSlug)
            problems.push(`${where}: ${name} has no illustration`);
          if (
            intensity < source.intensityMin ||
            intensity > source.intensityMax
          )
            problems.push(
              `${where}: ${name} is outside intensity ${intensity}`,
            );
        }

        // Anything the picture shows but the athlete hasn't got has to be
        // explained on the card. This is the promise that stops a bench in an
        // illustration reading as "the app ignored what I told it".
        for (const exercise of routine.exercises) {
          const source = byName.get(exercise.name);
          if (!source) continue;
          const unexplained = source.equipmentOptional.filter(
            (item) => !equipment.includes(item),
          );
          if (unexplained.length > 0 && !exercise.equipmentNote)
            problems.push(
              `${where}: ${exercise.name} shows ${unexplained.join(" + ")} with no note saying it's optional`,
            );
          if (unexplained.length === 0 && exercise.equipmentNote)
            problems.push(
              `${where}: ${exercise.name} carries an optional-equipment note but shows nothing the athlete lacks`,
            );
        }

        // Kit the athlete checked off has to actually turn up — but only when
        // the library has something for it that also clears the body focus and
        // intensity they asked for. An upper-body session can't use the two
        // kettlebell movements, both of which train legs.
        const eligible = filterCandidates(pool, req);
        for (const item of equipment) {
          if (!eligible.some((e) => e.equipmentRequired.includes(item)))
            continue;
          if (
            !names.some((name) =>
              byName.get(name)?.equipmentRequired.includes(item),
            )
          )
            problems.push(
              `${where}: no ${item} exercise, though one was eligible`,
            );
        }
      }

console.log(`\nswept ${checked} requests for safety and equipment guarantees`);

// --- a sport's warm-up has to be that sport's warm-up ---------------------
// Two separate failures live here. One is routines that overlap across sports;
// the other is a handful of exercises that turn up in almost every routine no
// matter what was picked. A library can look varied on the first measure and
// still fail the second.

const SPORT_SAMPLE = [
  "basketball",
  "soccer",
  "volleyball",
  "tennis",
  "swimming",
  "wrestling",
  "golf",
  "distance_running",
  "gymnastics",
  "cycling",
];
/** At most this share of a sport's routines may be any one exercise. */
const MAX_UBIQUITY = 0.65;
/** At least this share of a routine must be tagged for the chosen sport. */
const MIN_SPORT_SHARE = 0.6;
/** Two different sports' routines may overlap at most this much. */
const MAX_CROSS_SPORT_OVERLAP = 0.3;

const appearance = new Map<string, number>();
let sportTaggedSlots = 0;
let totalSlots = 0;
for (const sportId of SPORT_SAMPLE) {
  const req = { ...BASE, sportId } as RoutineRequest;
  for (let i = 0; i < SAMPLES; i++) {
    for (const exercise of generate(req).exercises) {
      const share = 1 / (SAMPLES * SPORT_SAMPLE.length);
      appearance.set(
        exercise.name,
        (appearance.get(exercise.name) ?? 0) + share,
      );
      totalSlots++;
      if (byName.get(exercise.name)?.sportTags.includes(sportId))
        sportTaggedSlots++;
    }
  }
}

let crossSport = 0;
let sportPairs = 0;
for (let i = 0; i < SPORT_SAMPLE.length; i++)
  for (let j = i + 1; j < SPORT_SAMPLE.length; j++) {
    crossSport += meanOverlap(
      { ...BASE, sportId: SPORT_SAMPLE[i] } as RoutineRequest,
      { ...BASE, sportId: SPORT_SAMPLE[j] } as RoutineRequest,
    );
    sportPairs++;
  }
const meanCrossSport = crossSport / sportPairs;
const sportShare = sportTaggedSlots / totalSlots;
const reachable = pool.filter((e) => e.equipmentRequired.length === 0).length;
const everSelected = appearance.size;
const worst = [...appearance].sort((a, b) => b[1] - a[1]).slice(0, 5);

console.log("\nsport specificity:");
console.log(
  `  mean overlap between two sports   ${meanCrossSport.toFixed(2)}  (limit ${MAX_CROSS_SPORT_OVERLAP})`,
);
console.log(
  `  routine tagged for the chosen sport ${(sportShare * 100).toFixed(0)}%  (floor ${MIN_SPORT_SHARE * 100}%)`,
);
console.log(
  `  bodyweight library actually used   ${everSelected}/${reachable}`,
);
console.log(
  `  most repeated: ${worst.map(([n, r]) => `${n} ${(r * 100).toFixed(0)}%`).join(", ")}`,
);

if (meanCrossSport > MAX_CROSS_SPORT_OVERLAP)
  problems.push(
    `Two different sports get overlapping routines (${meanCrossSport.toFixed(2)} of their exercises are shared).`,
  );
if (sportShare < MIN_SPORT_SHARE)
  problems.push(
    `Only ${(sportShare * 100).toFixed(0)}% of a routine is tagged for the sport the athlete picked.`,
  );
for (const [name, rate] of worst)
  if (rate > MAX_UBIQUITY)
    problems.push(
      `${name} appears in ${(rate * 100).toFixed(0)}% of routines regardless of sport.`,
    );

// --- the training goal has to change the shape of the routine -------------
// The goal doesn't swap the exercise list wholesale, it moves the budget
// between ramp stages, so that is what gets measured.

function stageMix(req: RoutineRequest): Record<string, number> {
  const totals: Record<string, number> = {};
  for (let i = 0; i < SAMPLES; i++) {
    for (const exercise of generate(req).exercises) {
      const stage = byName.get(exercise.name)?.movementType ?? "unknown";
      totals[stage] = (totals[stage] ?? 0) + 1 / SAMPLES;
    }
  }
  return totals;
}

const prevention = stageMix({
  ...BASE,
  primaryGoal: "injury_prevention",
} as RoutineRequest);
const performance = stageMix({
  ...BASE,
  primaryGoal: "performance",
} as RoutineRequest);
const careful = (mix: Record<string, number>) =>
  (mix.mobility ?? 0) + (mix.activation ?? 0);
const hard = (mix: Record<string, number>) =>
  (mix.strength ?? 0) + (mix.power ?? 0);

console.log("\ntraining goal (average exercises per ramp stage):");
for (const [label, mix] of [
  ["injury prevention", prevention],
  ["performance", performance],
] as const) {
  const parts = ["raise", "mobility", "activation", "strength", "power"].map(
    (stage) => `${stage} ${(mix[stage] ?? 0).toFixed(1)}`,
  );
  console.log(`  ${label.padEnd(18)} ${parts.join("  ")}`);
}
if (careful(prevention) <= careful(performance) + 1) {
  problems.push(
    "Injury prevention no longer buys meaningfully more mobility and activation work than performance does.",
  );
}
if (hard(performance) <= hard(prevention) + 1) {
  problems.push(
    "Performance no longer buys meaningfully more strength and power work than injury prevention does.",
  );
}

// --- session length has to land on the clock ------------------------------
// Measured directly rather than by overlap: asking for 30 minutes and asking
// for 5 mostly changes how long you are working, not which movements you do.

console.log("\nsession length:");
let previousSeconds = 0;
for (const sessionMinutes of [5, 10, 15, 20, 25, 30]) {
  const totals: number[] = [];
  for (let i = 0; i < SAMPLES; i++) {
    totals.push(
      generate({ ...BASE, sessionMinutes } as RoutineRequest)
        .totalDurationSeconds,
    );
  }
  const mean = totals.reduce((sum, value) => sum + value, 0) / totals.length;
  const requested = sessionMinutes * 60;
  const drift = Math.abs(mean - requested) / requested;
  console.log(
    `  asked ${String(sessionMinutes).padStart(2)} min -> got ${(mean / 60).toFixed(1)} min  (${(drift * 100).toFixed(0)}% off)`,
  );
  if (drift > 0.25) {
    problems.push(
      `A ${sessionMinutes}-minute session produces ${(mean / 60).toFixed(1)} minutes of work.`,
    );
  }
  if (mean <= previousSeconds) {
    problems.push(
      `A ${sessionMinutes}-minute session is no longer than the one below it.`,
    );
  }
  previousSeconds = mean;
}

if (problems.length > 0) {
  console.error(`\n${problems.length} problem(s):`);
  for (const problem of [...new Set(problems)].slice(0, 25))
    console.error(`  - ${problem}`);
  process.exit(1);
}
console.log(
  "\nEvery input measurably changes the routine, and every routine is safe.",
);
