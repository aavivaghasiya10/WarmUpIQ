/**
 * Reads the exercise library straight out of `supabase/seed.sql`, the way the
 * database will see it.
 *
 * Shared by the personalization guard and the routine preview tool so there is
 * one parser to keep in step with the seed's column list — it has drifted
 * twice already, and a stale parser fails by quietly returning no exercises.
 */
import { readFileSync } from "node:fs";
import type { Exercise } from "../../src/lib/warmup/schema";

const SEED = "supabase/seed.sql";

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

export function loadPool(): Exercise[] {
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
      movementDemands: textArray(f[13]),
      complexity: Number(f[14]),
    };
  });
}

/**
 * The sport catalog, as `id -> category`.
 *
 * Needed because the demand profile for a sport without its own entry comes
 * from its category, and a script that leaves the category out silently ranks
 * two thirds of the catalog against the same balanced profile — which looks
 * exactly like a generator that can't tell sports apart.
 */
export function loadSportCategories(): Record<string, string> {
  const sql = readFileSync(SEED, "utf8");
  const rows = [
    ...sql.matchAll(
      /^\('([a-z_]+)','[^']*','([a-z_]+)',(?:true|false),\d+\)/gm,
    ),
  ];
  if (rows.length === 0) {
    throw new Error("parsed no sports out of the seed — the parser is stale");
  }
  return Object.fromEntries(rows.map(([, id, category]) => [id, category]));
}
