-- Links each exercise to a demonstration illustration from the "workout-guide"
-- asset pack (bryllim/workout-guide, CC BY-SA 4.0, derived from Everkinetic).
-- Nullable: not every WarmUpIQ exercise has a good movement match in that
-- 302-exercise library, and unmatched exercises simply render without an
-- illustration rather than a misleading one. No FK — the illustration assets
-- are static files under public/exercise-illustrations/<slug>/, not a table.
-- Existing select policies on public.exercises already cover this column
-- (RLS is row-level, not column-level), so no policy changes are needed.

alter table public.exercises
  add column if not exists illustration_slug text;

comment on column public.exercises.illustration_slug is 'Slug into the bundled workout-guide illustration set (public/exercise-illustrations/<slug>/frame-N.png), or null if no good match exists.';
