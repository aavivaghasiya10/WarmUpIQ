# Database Migrations

All database schema changes must go through Supabase CLI migrations — never modify the database manually.

## Workflow

1. Create a new migration:
   ```bash
   npx supabase migration new <short_description>
   ```
   This creates a timestamped SQL file in `supabase/migrations/`.

2. Write your SQL in the generated file. Follow these rules:
   - Add a header comment explaining the purpose
   - Always enable RLS: `alter table <table> enable row level security;`
   - Write granular RLS policies: one per operation (`select`, `insert`, `update`, `delete`) and per role (`anon`, `authenticated`). Never use `FOR ALL`.
   - Use `if not exists` / `if exists` guards where appropriate
   - Add indexes on columns referenced in RLS policies that are not already primary keys

3. Test locally:
   ```bash
   npx supabase db reset
   ```
   This destroys and recreates the local DB, replaying all migrations from scratch.

4. Check migration status:
   ```bash
   npx supabase migration list
   ```

5. Deploy to remote (after `supabase link`):
   ```bash
   npx supabase db push --dry-run   # preview first
   npx supabase db push             # apply
   ```

## Exercise library

Every row in `public.exercises` must have its own illustration: `illustration_slug` is `not null` and uniquely indexed, and the assets live in `public/exercise-illustrations/<slug>/frame-{1,2,3}.png`. Adding an exercise means first adding a verified illustration for it — the name and instructions have to describe the movement that illustration actually shows. Two exercises must never share a slug, because that means at least one athlete is being shown the wrong movement.

Illustrations come from [bryllim/workout-guide](https://github.com/bryllim/workout-guide) (CC BY-SA 4.0, adapted from Everkinetic); its `manifest.json` is the source of truth for what art exists. The attribution in the app footer covers these assets and must stay. `npm run check:illustrations` (part of `npm run lint`) enforces all of this, including a shape-overlap check that fails if two illustrations look near-identical. See `docs/exercise-visuals.md` for why this is frame animation rather than video.

Equipment has three states, and the difference matters:

- **`equipment_required`** — everything the movement needs. Every entry must be in the athlete's selection or the exercise is never offered. A bench, a doorframe and a wall count, because assuming them is how an athlete who answered "no equipment" ended up with wall sits and doorway rows.
- **`equipment_optional`** — kit the *illustration* shows that the movement does not need. Never filters. When the athlete hasn't got it, `equipmentNoteFor` attaches a line to the exercise ("The bench shown is optional — you don't need it here"), because an unexplained bench in a demonstration reads as the app ignoring what you told it.
- **Neither** — nothing needed and nothing shown.

When adding an exercise, do both checks. Read the instructions back and ask what you are quietly assuming; then *look at the illustration* and ask what is in the picture. The second check is the one that gets skipped — the first audit did exactly that and missed sixteen exercises demonstrated with benches, dumbbells, handrails and an agility ladder. If the picture shows a different movement rather than the same one with props, no note can fix it: the exercise has to go.

`EQUIPMENT_GROUPS` in `src/lib/warmup/schema.ts` is what the setup form offers, grouped for scanning; `SELECTABLE_EQUIPMENT_VALUES` is derived from it. Medicine balls, foam rollers, cones and agility ladders stay out because the illustration source has no art for them and a control with nothing behind it does nothing. Kettlebell, jump rope and stability ball are backed by one or two exercises each — all the source has — so the generator reserves a slot for any equipment the athlete checked off (`ensureEquipmentRepresented`), and a thin category still shows up rather than being outscored into invisibility.

`movement_type` is the ramp stage a movement belongs to — `raise`, `mobility`, `activation`, `strength`, `power` — and every row must have one. It decides the order a routine is performed in and how the athlete's training goal is spent, so a new exercise with the wrong stage doesn't just sit in the wrong place, it changes who gets offered it.

## Personalization

Every answer the athlete gives has to change the warm-up they get: sport, body focus, intensity, session length, equipment, training goal, injuries, and build. `npm run check:personalization` (part of `npm run lint`) measures this directly — it generates routines, changes one input at a time, and fails if any input stops mattering, if a routine could break the equipment or injury guarantees, or if a session runs to the wrong length. Adding a weight to the ranker or an exercise to the library without running it is how this silently regresses.

### Sport specificity

A sport tag is worth what it rules out, not that it exists. The library tags broadly — the median exercise is listed for about a sixth of the catalogue — so a flat bonus made 59 exercises equally "basketball". `sportSpecificity` scales the bonus by how much the tag narrows the field, so a movement listed for eight sports outranks one listed for thirty.

Two structural traps caused most of the cross-sport sameness, and both are easy to reintroduce:

- **A thin ramp stage.** Bodyweight plyometrics at moderate intensity come down to about five movements; asking for two of them every routine returns the same two. `fitQuotaToPools` caps any stage at a third of what it actually has.
- **Treating `full_body` as a fourth region.** Only a handful of bodyweight movements carry that tag, so balancing legs/upper/core/full_body kept reaching for the same ones to fill the last bucket. A whole-body movement now counts a share toward each real region instead.

The guard asserts all of this: cross-sport overlap, the share of a routine actually tagged for the chosen sport, and a ceiling on how often any one exercise may appear regardless of sport.

## Rules

- Never reset or revert a migration that has been deployed to production — always roll forward
- Never modify an existing migration file after it has been applied — create a new one instead
- Commit all migration files to version control
