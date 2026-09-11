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

`SELECTABLE_EQUIPMENT_VALUES` in `src/lib/warmup/schema.ts` is the equipment the setup form offers — a subset of `EQUIPMENT_VALUES`, limited to equipment the illustration library can actually cover. Do not offer equipment with no exercises behind it.

## Rules

- Never reset or revert a migration that has been deployed to production — always roll forward
- Never modify an existing migration file after it has been applied — create a new one instead
- Commit all migration files to version control
