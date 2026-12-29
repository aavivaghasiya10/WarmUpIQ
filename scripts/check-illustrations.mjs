/**
 * Guards the promise that every exercise has its own accurate demonstration.
 *
 * Three failure modes, all of which have actually shipped before:
 *   1. an exercise with no illustration, or a slug whose assets were never
 *      downloaded (the athlete sees a blank or broken card);
 *   2. two exercises sharing one illustration (at least one of them is being
 *      shown the wrong movement — "Butt Kicks" and "High Knees" once shared
 *      an illustration this way);
 *   3. two *different* illustrations that look near-identical, which is the
 *      same problem wearing a disguise.
 *
 * (3) is measured rather than eyeballed: each illustration is reduced to a
 * binary silhouette per frame and compared pairwise by intersection-over-union.
 * Anything at or above SIMILARITY_LIMIT is treated as a duplicate.
 *
 * Run with `npm run check:illustrations`.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PNG } from "./lib/png-reader.mjs";

const ART = "public/exercise-illustrations";
const SEED = "supabase/seed.sql";
const FRAMES = [1, 2, 3];
const GRID = 64;
const ALPHA_THRESHOLD = 40;
/** Above this shape overlap, two illustrations read as the same movement. */
const SIMILARITY_LIMIT = 0.7;

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (/\.tsx?$/.test(entry.name)) yield full;
  }
}

function seedSlugs() {
  const sql = readFileSync(SEED, "utf8");
  // The slug is the last quoted string before the trailing demand array and
  // complexity, so it is anchored off `movement_type` rather than off the end
  // of the row — the row has grown a tail twice now, and anchoring on the end
  // silently parsed zero exercises each time.
  const rows = [
    ...sql.matchAll(
      /^\('((?:[^']|'')+)',.*?'(?:raise|mobility|activation|strength|power)', '([a-z0-9-]+)'/gm,
    ),
  ];
  return rows.map(([, name, slug]) => ({
    name: name.replace(/''/g, "'"),
    slug,
  }));
}

function silhouettes(slug) {
  return FRAMES.map((frame) => {
    const file = path.join(ART, slug, `frame-${frame}.png`);
    const { width, height, alpha } = PNG.read(file);
    const cell = new Uint8Array(GRID * GRID);
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        const sx = Math.floor((x * width) / GRID);
        const sy = Math.floor((y * height) / GRID);
        cell[y * GRID + x] = alpha[sy * width + sx] > ALPHA_THRESHOLD ? 1 : 0;
      }
    }
    return cell;
  });
}

function iou(a, b) {
  let inter = 0;
  let union = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] && b[i]) inter++;
    if (a[i] || b[i]) union++;
  }
  return union ? inter / union : 0;
}

const problems = [];
const exercises = seedSlugs();

if (exercises.length === 0) {
  problems.push(`Parsed no exercises out of ${SEED} — the parser is stale.`);
}

// 1. Coverage
for (const { name, slug } of exercises) {
  for (const frame of FRAMES) {
    const file = path.join(ART, slug, `frame-${frame}.png`);
    if (!existsSync(file)) problems.push(`${name}: missing ${file}`);
  }
}

// 2. Shared illustrations
const bySlug = new Map();
for (const { name, slug } of exercises) {
  if (!bySlug.has(slug)) bySlug.set(slug, []);
  bySlug.get(slug).push(name);
}
for (const [slug, names] of bySlug) {
  if (names.length > 1) {
    problems.push(
      `${slug} is shared by ${names.length} exercises: ${names.join(", ")}`,
    );
  }
}

// 3. Near-identical illustrations
const slugs = [...bySlug.keys()].filter((s) =>
  FRAMES.every((f) => existsSync(path.join(ART, s, `frame-${f}.png`))),
);
const shapes = new Map(slugs.map((s) => [s, silhouettes(s)]));
let worst = { score: 0, pair: "" };
for (let i = 0; i < slugs.length; i++) {
  for (let j = i + 1; j < slugs.length; j++) {
    const a = slugs[i];
    const b = slugs[j];
    const score =
      FRAMES.reduce(
        (sum, _, k) => sum + iou(shapes.get(a)[k], shapes.get(b)[k]),
        0,
      ) / FRAMES.length;
    if (score > worst.score) worst = { score, pair: `${a} vs ${b}` };
    if (score >= SIMILARITY_LIMIT) {
      problems.push(
        `${a} and ${b} look near-identical (shape overlap ${score.toFixed(3)})`,
      );
    }
  }
}

// 4. Slugs hardcoded in the app (marketing demo, product mockups) must resolve
// too — a deleted asset folder is invisible there until the page renders.
const hardcoded = new Set();
for (const file of walk("src")) {
  const source = readFileSync(file, "utf8");
  for (const [, slug] of source.matchAll(
    /slug(?:=|: )"([a-z0-9][a-z0-9-]+)"/g,
  )) {
    hardcoded.add(slug);
  }
}
for (const slug of hardcoded) {
  if (!existsSync(path.join(ART, slug))) {
    problems.push(`src references illustration "${slug}", which has no assets`);
  }
}

// 5. Unreferenced assets
for (const dir of readdirSync(ART)) {
  if (!bySlug.has(dir))
    problems.push(`${ART}/${dir} is not referenced by any exercise`);
}

console.log(`exercises: ${exercises.length}`);
console.log(`illustrations: ${slugs.length}`);
console.log(
  `closest pair: ${worst.pair} (${worst.score.toFixed(3)}, limit ${SIMILARITY_LIMIT})`,
);

if (problems.length > 0) {
  console.error(`\n${problems.length} problem(s):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log("\nEvery exercise has its own distinct illustration.");
