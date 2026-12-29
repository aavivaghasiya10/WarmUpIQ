/**
 * Writes the `movement_demands` / `complexity` columns into both places the
 * exercise library lives: `supabase/seed.sql` (local resets) and a migration
 * (every other environment).
 *
 * Generated rather than hand-edited because there are 177 rows and the
 * classification itself lives in scripts/lib/exercise-demands.mjs, keyed by
 * illustration slug — the one identifier that is stable across both files and
 * unique per exercise. Re-run it after changing that map.
 *
 *   node scripts/generate-demands-migration.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { EXERCISE_DEMANDS } from "./lib/exercise-demands.mjs";

const SEED = "supabase/seed.sql";
const MIGRATION =
  "supabase/migrations/20261229120000_movement_demands_and_complexity.sql";

const sql = readFileSync(SEED, "utf8");
const insertAt = sql.indexOf("insert into public.exercises");
if (insertAt < 0) throw new Error("exercise insert not found in seed.sql");

const header = sql.slice(0, insertAt);
const body = sql.slice(insertAt);

// Each row ends `, 'movement_type', 'illustration-slug'),` or `);` — and,
// once this script has run, with the demands and complexity it appended. Both
// shapes are matched and the tail is rewritten either way, so re-running after
// an edit to the demand map does what the header promises. Matching only the
// original shape made this a one-shot script that failed with "parser stale"
// the second time, which reads like the seed is corrupt rather than like the
// work is already done.
const ROW_TAIL =
  /, '(raise|mobility|activation|strength|power)', '([a-z0-9-]+)'(?:, array\[[^\]]*\]::text\[\], \d+)?\)(,|;)$/gm;

const seen = [];
const rewritten = body.replace(ROW_TAIL, (_match, movementType, slug, end) => {
  const entry = EXERCISE_DEMANDS[slug];
  if (!entry) throw new Error(`No demand mapping for illustration "${slug}"`);
  seen.push(slug);
  const demands = entry.demands.map((d) => `'${d}'`).join(",");
  return `, '${movementType}', '${slug}', array[${demands}]::text[], ${entry.complexity})${end}`;
});

if (seen.length === 0)
  throw new Error("matched no exercise rows — parser stale");

const unmapped = Object.keys(EXERCISE_DEMANDS).filter(
  (slug) => !seen.includes(slug),
);
if (unmapped.length > 0) {
  throw new Error(`mapped but not in seed.sql: ${unmapped.join(", ")}`);
}

// Widen the column list the insert names, unless a previous run already did.
const WIDENED =
  "movement_type, illustration_slug, movement_demands, complexity) values";
const withColumns = rewritten.includes(WIDENED)
  ? rewritten
  : rewritten.replace("movement_type, illustration_slug) values", WIDENED);
if (!withColumns.includes(WIDENED)) {
  throw new Error("could not widen the seed's column list");
}

writeFileSync(SEED, header + withColumns);

// --- the migration ---------------------------------------------------------

const updates = seen
  .map((slug) => {
    const entry = EXERCISE_DEMANDS[slug];
    const demands = entry.demands.map((d) => `'${d}'`).join(",");
    return `update public.exercises set movement_demands = array[${demands}]::text[], complexity = ${entry.complexity} where illustration_slug = '${slug}';`;
  })
  .join("\n");

const migration = `-- Adds what each movement prepares, and how much skill it asks for.
--
-- Why movement_demands: sport_tags answered "is this listed for basketball?",
-- and 60 of 177 exercises said yes, so the answer carried almost no
-- information — a bicep curl ranked as basketball-specific as a skater hop.
-- A demand says what the movement actually prepares (landing, cutting,
-- overhead work) and a sport profile says how much of each it needs
-- (src/lib/warmup/sport-demands.ts), so relevance becomes an overlap that can
-- be checked against the literature instead of a list someone typed.
-- sport_tags is kept and still scored, at a lower weight: it encodes
-- judgement the vocabulary cannot, like a doorway chest stretch belonging in
-- a swimmer's warm-up.
--
-- Why complexity: intensity is how hard the athlete wants to work, which is
-- not the same as how much skill, range and tissue tolerance a movement
-- demands. Without the distinction a 70-year-old asking for an easy
-- upper-body session was offered scapular push-ups, because the exercise's
-- intensity band happened to start at 1. Complexity gives the generator a
-- ceiling it can lower with age without ever lowering the effort the athlete
-- asked for (src/lib/warmup/rules-engine.ts, complexityCeilingFor).
--
-- Classification source: scripts/lib/exercise-demands.mjs, keyed by
-- illustration slug. Re-generate with
-- \`node scripts/generate-demands-migration.mjs\`.

alter table public.exercises
  add column if not exists movement_demands text[] not null default '{}',
  add column if not exists complexity smallint not null default 3;

alter table public.exercises
  drop constraint if exists exercises_movement_demands_chk;
alter table public.exercises
  add constraint exercises_movement_demands_chk check (
    movement_demands <@ array[
      'jump_land','decelerate','cut_lateral','accelerate','overhead','rotate',
      'hip_hinge','ankle_calf','grip_wrist','single_leg','trunk_brace',
      'shoulder_stability'
    ]::text[]
  );

alter table public.exercises
  drop constraint if exists exercises_complexity_chk;
alter table public.exercises
  add constraint exercises_complexity_chk check (complexity between 1 and 5);

comment on column public.exercises.movement_demands is 'Athletic qualities this movement prepares. Matched against a sport''s demand profile in src/lib/warmup/sport-demands.ts to rank sport relevance.';
comment on column public.exercises.complexity is 'Skill and joint load, 1-5. Distinct from intensity: the generator lowers the complexity ceiling with age without lowering the requested effort.';

-- No index on movement_demands. GIN is the right type for array containment,
-- but nothing queries it that way: getExercisePool selects the whole table
-- unfiltered and the demand matching happens in TypeScript, so an index here
-- would only cost write overhead on a 177-row table that Postgres will scan
-- sequentially regardless.

${updates}
`;

writeFileSync(MIGRATION, migration);

console.log(`rows rewritten: ${seen.length}`);
console.log(`seed:      ${SEED}`);
console.log(`migration: ${MIGRATION}`);
