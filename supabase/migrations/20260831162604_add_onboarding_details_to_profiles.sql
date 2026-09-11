-- Second onboarding step: age, primary goal, and free-text injury history.
-- Nullable — the first onboarding step (name/height/weight) creates the
-- profiles row before these are known; `age is null` is how the app detects
-- an account that still needs to complete this second step (see
-- src/app/page.tsx and src/app/onboarding/page.tsx). No RLS/grant changes
-- needed: these are new columns on the existing profiles table, already
-- covered by its owner + admin policies and table-level grants.

alter table public.profiles
  add column age smallint check (age > 0 and age < 120),
  add column primary_goal text check (primary_goal in ('injury_prevention', 'performance', 'general_fitness')),
  add column previous_injuries text check (char_length(previous_injuries) <= 500);

comment on column public.profiles.age is 'Collected in onboarding step 2. Null means step 2 is not yet complete.';
comment on column public.profiles.primary_goal is 'One of: injury_prevention, performance, general_fitness. Collected in onboarding step 2.';
comment on column public.profiles.previous_injuries is 'Optional free-text injury history, collected in onboarding step 2.';
