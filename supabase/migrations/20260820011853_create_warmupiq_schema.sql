-- WarmUpIQ content schema: sports catalog and exercise library.
-- Public, read-only reference data (no user accounts exist in V1).
-- Content is managed via migrations/seed.sql only — no write policies are granted.

-- Sports ---------------------------------------------------------------

create table if not exists public.sports (
  id text primary key,
  name text not null,
  category text not null,
  is_general boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

comment on table public.sports is 'Catalog of sports for warm-up sport-tag matching. is_general marks the fallback pool used when a specific sport lacks enough tagged exercises.';

create index if not exists sports_category_idx on public.sports (category);

alter table public.sports enable row level security;

create policy sports_select_anon on public.sports
  for select
  to anon
  using (true);

create policy sports_select_authenticated on public.sports
  for select
  to authenticated
  using (true);

-- Exercises --------------------------------------------------------------

create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  instructions text[] not null,
  icon text not null,
  body_focus text[] not null,
  sport_tags text[] not null default '{}',
  intensity_min smallint not null,
  intensity_max smallint not null,
  duration_seconds integer not null,
  contraindications text[] not null default '{}',
  equipment text not null default 'none',
  created_at timestamptz not null default now(),
  constraint exercises_intensity_range_chk check (
    intensity_min >= 1 and intensity_min <= 5
    and intensity_max >= intensity_min and intensity_max <= 5
  ),
  constraint exercises_body_focus_chk check (
    body_focus <@ array['legs', 'upper', 'core_spine', 'full_body']::text[]
    and cardinality(body_focus) > 0
  ),
  constraint exercises_instructions_chk check (cardinality(instructions) > 0),
  constraint exercises_duration_chk check (duration_seconds > 0)
);

comment on table public.exercises is 'Curated warm-up exercise library. Filtered by sport tag, body focus, intensity range, and injury contraindications by the rules engine (src/lib/warmup/rules-engine.ts).';

create index if not exists exercises_sport_tags_gin_idx on public.exercises using gin (sport_tags);
create index if not exists exercises_body_focus_gin_idx on public.exercises using gin (body_focus);
create index if not exists exercises_contraindications_gin_idx on public.exercises using gin (contraindications);
create index if not exists exercises_intensity_idx on public.exercises (intensity_min, intensity_max);

alter table public.exercises enable row level security;

create policy exercises_select_anon on public.exercises
  for select
  to anon
  using (true);

create policy exercises_select_authenticated on public.exercises
  for select
  to authenticated
  using (true);

-- Explicit Data API exposure ----------------------------------------------
-- New tables are not auto-exposed to PostgREST roles by default (see
-- supabase/config.toml's `auto_expose_new_tables` note), so grant SELECT
-- explicitly. RLS policies above still govern row visibility.

grant usage on schema public to anon, authenticated;
grant select on public.sports to anon, authenticated;
grant select on public.exercises to anon, authenticated;
