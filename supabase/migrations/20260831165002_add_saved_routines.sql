-- Saved routines: lets a signed-in user bookmark a generated warm-up
-- (sport, body focus, session length, intensity, and the exact exercise list
-- produced) so they can view or replay it later. Owner-only, no admin policy —
-- unlike routine_generation_events, this is personal saved content, not a
-- usage log the admin needs visibility into.

create table if not exists public.saved_routines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sport_id text not null references public.sports(id),
  body_focus text not null check (body_focus in ('legs', 'upper', 'core_spine', 'full_body')),
  session_minutes integer not null check (session_minutes > 0),
  intensity smallint not null check (intensity >= 1 and intensity <= 5),
  exercises jsonb not null check (jsonb_typeof(exercises) = 'array'),
  created_at timestamptz not null default now()
);

comment on table public.saved_routines is 'User-saved snapshots of generated warm-up routines, for later viewing/replay.';

create index if not exists saved_routines_user_id_idx on public.saved_routines (user_id);

alter table public.saved_routines enable row level security;

create policy saved_routines_select_own on public.saved_routines
  for select to authenticated using (auth.uid() = user_id);

create policy saved_routines_insert_own on public.saved_routines
  for insert to authenticated with check (auth.uid() = user_id);

grant select, insert on public.saved_routines to authenticated;
-- No grant to anon at all — anonymous requests get a 404, not a permission error.
