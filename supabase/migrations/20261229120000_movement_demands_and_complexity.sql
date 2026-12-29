-- Adds what each movement prepares, and how much skill it asks for.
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
-- `node scripts/generate-demands-migration.mjs`.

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

update public.exercises set movement_demands = array['overhead','shoulder_stability']::text[], complexity = 1 where illustration_slug = 'arm-circles';
update public.exercises set movement_demands = array['rotate','trunk_brace']::text[], complexity = 1 where illustration_slug = 'cat-cow-stretch';
update public.exercises set movement_demands = array['rotate','hip_hinge','cut_lateral']::text[], complexity = 3 where illustration_slug = 'worlds-greatest-stretch';
update public.exercises set movement_demands = array['hip_hinge','accelerate']::text[], complexity = 1 where illustration_slug = 'leg-swings-stretch';
update public.exercises set movement_demands = array['overhead','shoulder_stability']::text[], complexity = 1 where illustration_slug = 'doorway-chest-stretch';
update public.exercises set movement_demands = array['overhead']::text[], complexity = 1 where illustration_slug = 'childs-pose';
update public.exercises set movement_demands = array['accelerate','hip_hinge']::text[], complexity = 1 where illustration_slug = 'kneeling-hip-flexor-stretch';
update public.exercises set movement_demands = array['hip_hinge']::text[], complexity = 1 where illustration_slug = 'hamstring-stretch';
update public.exercises set movement_demands = array['single_leg','decelerate']::text[], complexity = 2 where illustration_slug = 'standing-quad-stretch';
update public.exercises set movement_demands = array['hip_hinge']::text[], complexity = 1 where illustration_slug = 'seated-forward-fold-stretch';
update public.exercises set movement_demands = array['overhead','shoulder_stability']::text[], complexity = 1 where illustration_slug = 'cross-body-shoulder-stretch';
update public.exercises set movement_demands = array['ankle_calf']::text[], complexity = 1 where illustration_slug = 'wall-calf-stretch';
update public.exercises set movement_demands = array['cut_lateral']::text[], complexity = 1 where illustration_slug = 'butterfly-stretch';
update public.exercises set movement_demands = array['cut_lateral','single_leg','decelerate']::text[], complexity = 4 where illustration_slug = 'cossack-squat';
update public.exercises set movement_demands = array['single_leg','rotate','hip_hinge']::text[], complexity = 5 where illustration_slug = 'hip-airplane';
update public.exercises set movement_demands = array['hip_hinge']::text[], complexity = 1 where illustration_slug = 'toe-touch';
update public.exercises set movement_demands = array['hip_hinge']::text[], complexity = 1 where illustration_slug = 'glute-bridge';
update public.exercises set movement_demands = array['hip_hinge','single_leg']::text[], complexity = 3 where illustration_slug = 'single-leg-glute-bridge';
update public.exercises set movement_demands = array['hip_hinge','single_leg','trunk_brace']::text[], complexity = 3 where illustration_slug = 'glute-bridge-march';
update public.exercises set movement_demands = array['hip_hinge']::text[], complexity = 1 where illustration_slug = 'frog-pump';
update public.exercises set movement_demands = array['hip_hinge']::text[], complexity = 1 where illustration_slug = 'donkey-kick';
update public.exercises set movement_demands = array['cut_lateral','hip_hinge']::text[], complexity = 1 where illustration_slug = 'fire-hydrant';
update public.exercises set movement_demands = array['cut_lateral']::text[], complexity = 1 where illustration_slug = 'clamshell';
update public.exercises set movement_demands = array['cut_lateral']::text[], complexity = 1 where illustration_slug = 'side-lying-hip-abduction';
update public.exercises set movement_demands = array['cut_lateral']::text[], complexity = 1 where illustration_slug = 'side-lying-leg-raise';
update public.exercises set movement_demands = array['trunk_brace','single_leg']::text[], complexity = 2 where illustration_slug = 'bird-dog';
update public.exercises set movement_demands = array['trunk_brace']::text[], complexity = 2 where illustration_slug = 'dead-bug';
update public.exercises set movement_demands = array['trunk_brace','hip_hinge']::text[], complexity = 2 where illustration_slug = 'superman';
update public.exercises set movement_demands = array['shoulder_stability','overhead']::text[], complexity = 2 where illustration_slug = 'reverse-snow-angel';
update public.exercises set movement_demands = array['shoulder_stability','overhead']::text[], complexity = 2 where illustration_slug = 'prone-y-raise';
update public.exercises set movement_demands = array['shoulder_stability']::text[], complexity = 2 where illustration_slug = 'prone-t-raise';
update public.exercises set movement_demands = array['shoulder_stability','trunk_brace']::text[], complexity = 3 where illustration_slug = 'scapular-push-up';
update public.exercises set movement_demands = array['trunk_brace']::text[], complexity = 2 where illustration_slug = 'plank';
update public.exercises set movement_demands = array['trunk_brace','cut_lateral']::text[], complexity = 3 where illustration_slug = 'side-plank';
update public.exercises set movement_demands = array['trunk_brace','shoulder_stability']::text[], complexity = 3 where illustration_slug = 'bear-plank';
update public.exercises set movement_demands = array['trunk_brace']::text[], complexity = 4 where illustration_slug = 'hollow-body-hold';
update public.exercises set movement_demands = array['decelerate']::text[], complexity = 2 where illustration_slug = 'wall-sit';
update public.exercises set movement_demands = array['ankle_calf','jump_land']::text[], complexity = 1 where illustration_slug = 'calf-raise';
update public.exercises set movement_demands = array['ankle_calf','jump_land','single_leg']::text[], complexity = 3 where illustration_slug = 'single-leg-calf-raise';
update public.exercises set movement_demands = array['shoulder_stability']::text[], complexity = 1 where illustration_slug = 'wall-push-up';
update public.exercises set movement_demands = array['shoulder_stability','trunk_brace']::text[], complexity = 2 where illustration_slug = 'incline-push-up';
update public.exercises set movement_demands = array['shoulder_stability','trunk_brace']::text[], complexity = 3 where illustration_slug = 'push-up';
update public.exercises set movement_demands = array['trunk_brace','rotate']::text[], complexity = 2 where illustration_slug = 'heel-tap';
update public.exercises set movement_demands = array['rotate','trunk_brace']::text[], complexity = 2 where illustration_slug = 'bicycle-crunch';
update public.exercises set movement_demands = array['trunk_brace']::text[], complexity = 2 where illustration_slug = 'reverse-crunch';
update public.exercises set movement_demands = array['rotate','trunk_brace']::text[], complexity = 3 where illustration_slug = 'russian-twist';
update public.exercises set movement_demands = array['trunk_brace']::text[], complexity = 3 where illustration_slug = 'flutter-kick';
update public.exercises set movement_demands = array['trunk_brace']::text[], complexity = 3 where illustration_slug = 'lying-leg-raise';
update public.exercises set movement_demands = array['trunk_brace']::text[], complexity = 4 where illustration_slug = 'v-up';
update public.exercises set movement_demands = array['trunk_brace']::text[], complexity = 4 where illustration_slug = 'hollow-rock';
update public.exercises set movement_demands = array['jump_land','ankle_calf']::text[], complexity = 1 where illustration_slug = 'jumping-jack';
update public.exercises set movement_demands = array['accelerate','ankle_calf']::text[], complexity = 2 where illustration_slug = 'high-knees';
update public.exercises set movement_demands = array['accelerate','ankle_calf','cut_lateral']::text[], complexity = 2 where illustration_slug = 'fast-feet';
update public.exercises set movement_demands = array['cut_lateral','decelerate','ankle_calf']::text[], complexity = 2 where illustration_slug = 'lateral-shuffle';
update public.exercises set movement_demands = array['cut_lateral','jump_land','decelerate','single_leg']::text[], complexity = 3 where illustration_slug = 'skater-hop';
update public.exercises set movement_demands = array['jump_land','decelerate']::text[], complexity = 3 where illustration_slug = 'jump-squat';
update public.exercises set movement_demands = array['accelerate','trunk_brace']::text[], complexity = 3 where illustration_slug = 'squat-thrust';
update public.exercises set movement_demands = array['decelerate','accelerate','trunk_brace']::text[], complexity = 4 where illustration_slug = 'sprawl';
update public.exercises set movement_demands = array['accelerate','trunk_brace','jump_land']::text[], complexity = 3 where illustration_slug = 'half-burpee';
update public.exercises set movement_demands = array['jump_land','accelerate','trunk_brace']::text[], complexity = 4 where illustration_slug = 'burpee';
update public.exercises set movement_demands = array['accelerate','trunk_brace']::text[], complexity = 3 where illustration_slug = 'mountain-climber';
update public.exercises set movement_demands = array['trunk_brace','cut_lateral','jump_land']::text[], complexity = 3 where illustration_slug = 'plank-jack';
update public.exercises set movement_demands = array['trunk_brace','shoulder_stability']::text[], complexity = 3 where illustration_slug = 'plank-shoulder-tap';
update public.exercises set movement_demands = array['trunk_brace','shoulder_stability','accelerate']::text[], complexity = 3 where illustration_slug = 'bear-crawl';
update public.exercises set movement_demands = array['shoulder_stability','trunk_brace']::text[], complexity = 3 where illustration_slug = 'crab-walk';
update public.exercises set movement_demands = array['hip_hinge','trunk_brace','shoulder_stability']::text[], complexity = 3 where illustration_slug = 'inchworm';
update public.exercises set movement_demands = array['decelerate','jump_land']::text[], complexity = 1 where illustration_slug = 'bodyweight-squat';
update public.exercises set movement_demands = array['decelerate','single_leg']::text[], complexity = 2 where illustration_slug = 'forward-lunge';
update public.exercises set movement_demands = array['cut_lateral','decelerate','single_leg']::text[], complexity = 3 where illustration_slug = 'lateral-lunge';
update public.exercises set movement_demands = array['cut_lateral','single_leg','rotate']::text[], complexity = 3 where illustration_slug = 'curtsy-lunge';
update public.exercises set movement_demands = array['jump_land','ankle_calf']::text[], complexity = 2 where illustration_slug = 'jump-rope';
update public.exercises set movement_demands = array['shoulder_stability']::text[], complexity = 1 where illustration_slug = 'band-pull-apart';
update public.exercises set movement_demands = array['shoulder_stability','overhead']::text[], complexity = 2 where illustration_slug = 'banded-face-pull';
update public.exercises set movement_demands = array['shoulder_stability','grip_wrist']::text[], complexity = 2 where illustration_slug = 'banded-row';
update public.exercises set movement_demands = array['overhead','shoulder_stability']::text[], complexity = 2 where illustration_slug = 'banded-lat-pulldown';
update public.exercises set movement_demands = array['cut_lateral','decelerate']::text[], complexity = 2 where illustration_slug = 'banded-lateral-walk';
update public.exercises set movement_demands = array['cut_lateral','accelerate']::text[], complexity = 2 where illustration_slug = 'banded-monster-walk';
update public.exercises set movement_demands = array['cut_lateral']::text[], complexity = 1 where illustration_slug = 'banded-clamshell';
update public.exercises set movement_demands = array['hip_hinge']::text[], complexity = 2 where illustration_slug = 'banded-glute-bridge';
update public.exercises set movement_demands = array['decelerate','jump_land']::text[], complexity = 2 where illustration_slug = 'banded-squat';
update public.exercises set movement_demands = array['cut_lateral','single_leg']::text[], complexity = 2 where illustration_slug = 'banded-standing-hip-abduction';
update public.exercises set movement_demands = array['trunk_brace','rotate']::text[], complexity = 3 where illustration_slug = 'banded-pallof-press';
update public.exercises set movement_demands = array['rotate','trunk_brace']::text[], complexity = 3 where illustration_slug = 'banded-woodchop';
update public.exercises set movement_demands = array['trunk_brace']::text[], complexity = 3 where illustration_slug = 'banded-dead-bug';
update public.exercises set movement_demands = array['hip_hinge']::text[], complexity = 2 where illustration_slug = 'banded-donkey-kick';
update public.exercises set movement_demands = array['cut_lateral','hip_hinge']::text[], complexity = 2 where illustration_slug = 'banded-fire-hydrant';
update public.exercises set movement_demands = array['hip_hinge']::text[], complexity = 2 where illustration_slug = 'banded-frog-pump';
update public.exercises set movement_demands = array['hip_hinge','single_leg']::text[], complexity = 2 where illustration_slug = 'banded-kickback';
update public.exercises set movement_demands = array['hip_hinge']::text[], complexity = 2 where illustration_slug = 'banded-hip-thrust';
update public.exercises set movement_demands = array['cut_lateral']::text[], complexity = 1 where illustration_slug = 'banded-seated-hip-abduction';
update public.exercises set movement_demands = array['shoulder_stability']::text[], complexity = 2 where illustration_slug = 'lateral-raise';
update public.exercises set movement_demands = array['overhead','shoulder_stability']::text[], complexity = 2 where illustration_slug = 'front-raise';
update public.exercises set movement_demands = array['shoulder_stability']::text[], complexity = 2 where illustration_slug = 'rear-delt-fly';
update public.exercises set movement_demands = array['shoulder_stability','hip_hinge']::text[], complexity = 3 where illustration_slug = 'dumbbell-bent-over-row';
update public.exercises set movement_demands = array['shoulder_stability','rotate']::text[], complexity = 3 where illustration_slug = 'one-arm-dumbbell-row';
update public.exercises set movement_demands = array['overhead','shoulder_stability']::text[], complexity = 3 where illustration_slug = 'standing-dumbbell-press';
update public.exercises set movement_demands = array['grip_wrist']::text[], complexity = 1 where illustration_slug = 'bicep-curl';
update public.exercises set movement_demands = array['shoulder_stability']::text[], complexity = 1 where illustration_slug = 'tricep-kickback';
update public.exercises set movement_demands = array['shoulder_stability','grip_wrist']::text[], complexity = 1 where illustration_slug = 'dumbbell-shrug';
update public.exercises set movement_demands = array['decelerate','jump_land']::text[], complexity = 3 where illustration_slug = 'goblet-squat';
update public.exercises set movement_demands = array['hip_hinge','accelerate']::text[], complexity = 3 where illustration_slug = 'dumbbell-romanian-deadlift';
update public.exercises set movement_demands = array['hip_hinge','single_leg']::text[], complexity = 4 where illustration_slug = 'single-leg-romanian-deadlift';
update public.exercises set movement_demands = array['decelerate','single_leg']::text[], complexity = 2 where illustration_slug = 'reverse-lunge';
update public.exercises set movement_demands = array['single_leg','decelerate']::text[], complexity = 3 where illustration_slug = 'split-squat';
update public.exercises set movement_demands = array['single_leg','accelerate']::text[], complexity = 2 where illustration_slug = 'step-up';
update public.exercises set movement_demands = array['decelerate','single_leg','accelerate']::text[], complexity = 3 where illustration_slug = 'walking-lunge';
update public.exercises set movement_demands = array['cut_lateral','decelerate','single_leg']::text[], complexity = 3 where illustration_slug = 'dumbbell-lateral-lunge';
update public.exercises set movement_demands = array['trunk_brace']::text[], complexity = 2 where illustration_slug = 'dumbbell-side-bend';
update public.exercises set movement_demands = array['grip_wrist','trunk_brace']::text[], complexity = 2 where illustration_slug = 'farmer-carry';
update public.exercises set movement_demands = array['hip_hinge']::text[], complexity = 2 where illustration_slug = 'dumbbell-glute-bridge';
update public.exercises set movement_demands = array['grip_wrist']::text[], complexity = 1 where illustration_slug = 'wrist-extension';
update public.exercises set movement_demands = array['hip_hinge','accelerate']::text[], complexity = 4 where illustration_slug = 'kettlebell-swing';
update public.exercises set movement_demands = array['hip_hinge','accelerate']::text[], complexity = 3 where illustration_slug = 'kettlebell-romanian-deadlift';
update public.exercises set movement_demands = array['shoulder_stability','hip_hinge']::text[], complexity = 3 where illustration_slug = 'barbell-row';
update public.exercises set movement_demands = array['hip_hinge','trunk_brace']::text[], complexity = 4 where illustration_slug = 'good-morning';
update public.exercises set movement_demands = array['overhead','shoulder_stability']::text[], complexity = 3 where illustration_slug = 'overhead-press';
update public.exercises set movement_demands = array['hip_hinge']::text[], complexity = 3 where illustration_slug = 'barbell-glute-bridge';
update public.exercises set movement_demands = array['grip_wrist']::text[], complexity = 1 where illustration_slug = 'wrist-curl';
update public.exercises set movement_demands = array['hip_hinge']::text[], complexity = 3 where illustration_slug = 'stability-ball-hamstring-curl';
update public.exercises set movement_demands = array['shoulder_stability','trunk_brace']::text[], complexity = 2 where illustration_slug = 'knee-push-up';
update public.exercises set movement_demands = array['shoulder_stability','trunk_brace']::text[], complexity = 3 where illustration_slug = 'wide-push-up';
update public.exercises set movement_demands = array['shoulder_stability','trunk_brace']::text[], complexity = 4 where illustration_slug = 'diamond-push-up';
update public.exercises set movement_demands = array['overhead','shoulder_stability']::text[], complexity = 4 where illustration_slug = 'pike-push-up';
update public.exercises set movement_demands = array['shoulder_stability','overhead']::text[], complexity = 4 where illustration_slug = 'decline-push-up';
update public.exercises set movement_demands = array['shoulder_stability','overhead','hip_hinge']::text[], complexity = 4 where illustration_slug = 'hindu-push-up';
update public.exercises set movement_demands = array['shoulder_stability','cut_lateral']::text[], complexity = 5 where illustration_slug = 'archer-push-up';
update public.exercises set movement_demands = array['shoulder_stability','jump_land']::text[], complexity = 5 where illustration_slug = 'explosive-push-up';
update public.exercises set movement_demands = array['overhead','shoulder_stability','trunk_brace']::text[], complexity = 5 where illustration_slug = 'wall-walk';
update public.exercises set movement_demands = array['shoulder_stability','grip_wrist']::text[], complexity = 2 where illustration_slug = 'doorway-row';
update public.exercises set movement_demands = array['trunk_brace']::text[], complexity = 1 where illustration_slug = 'crunch';
update public.exercises set movement_demands = array['trunk_brace','cut_lateral']::text[], complexity = 4 where illustration_slug = 'side-plank-hip-dip';
update public.exercises set movement_demands = array['cut_lateral','trunk_brace']::text[], complexity = 5 where illustration_slug = 'copenhagen-plank';
update public.exercises set movement_demands = array['single_leg','decelerate','cut_lateral']::text[], complexity = 5 where illustration_slug = 'skater-squat';
update public.exercises set movement_demands = array['decelerate']::text[], complexity = 5 where illustration_slug = 'sissy-squat';
update public.exercises set movement_demands = array['single_leg','decelerate']::text[], complexity = 4 where illustration_slug = 'assisted-pistol-squat';
update public.exercises set movement_demands = array['single_leg','decelerate']::text[], complexity = 3 where illustration_slug = 'step-down';
update public.exercises set movement_demands = array['single_leg','decelerate']::text[], complexity = 4 where illustration_slug = 'single-leg-box-squat';
update public.exercises set movement_demands = array['hip_hinge','accelerate']::text[], complexity = 5 where illustration_slug = 'nordic-hamstring-curl';
update public.exercises set movement_demands = array['overhead','shoulder_stability','rotate']::text[], complexity = 3 where illustration_slug = 'arnold-press';
update public.exercises set movement_demands = array['overhead','shoulder_stability']::text[], complexity = 2 where illustration_slug = 'seated-dumbbell-press';
update public.exercises set movement_demands = array['grip_wrist']::text[], complexity = 1 where illustration_slug = 'hammer-curl';
update public.exercises set movement_demands = array['shoulder_stability']::text[], complexity = 3 where illustration_slug = 'dumbbell-fly';
update public.exercises set movement_demands = array['shoulder_stability']::text[], complexity = 2 where illustration_slug = 'bent-over-rear-delt-raise';
update public.exercises set movement_demands = array['grip_wrist']::text[], complexity = 1 where illustration_slug = 'concentration-curl';
update public.exercises set movement_demands = array['overhead']::text[], complexity = 2 where illustration_slug = 'dumbbell-overhead-tricep-extension';
update public.exercises set movement_demands = array['overhead']::text[], complexity = 2 where illustration_slug = 'single-arm-dumbbell-tricep-extension';
update public.exercises set movement_demands = array['single_leg','decelerate']::text[], complexity = 4 where illustration_slug = 'bulgarian-split-squat';
update public.exercises set movement_demands = array['decelerate','cut_lateral']::text[], complexity = 3 where illustration_slug = 'dumbbell-sumo-squat';
update public.exercises set movement_demands = array['hip_hinge']::text[], complexity = 3 where illustration_slug = 'dumbbell-hip-thrust';
update public.exercises set movement_demands = array['cut_lateral','single_leg','rotate']::text[], complexity = 4 where illustration_slug = 'dumbbell-curtsy-lunge';
update public.exercises set movement_demands = array['single_leg','decelerate']::text[], complexity = 4 where illustration_slug = 'front-foot-elevated-split-squat';
update public.exercises set movement_demands = array['hip_hinge']::text[], complexity = 3 where illustration_slug = 'dumbbell-sumo-deadlift';
update public.exercises set movement_demands = array['rotate','trunk_brace']::text[], complexity = 4 where illustration_slug = 'weighted-russian-twist';
update public.exercises set movement_demands = array['decelerate','jump_land']::text[], complexity = 4 where illustration_slug = 'squat';
update public.exercises set movement_demands = array['decelerate','trunk_brace']::text[], complexity = 4 where illustration_slug = 'front-squat';
update public.exercises set movement_demands = array['hip_hinge','accelerate']::text[], complexity = 4 where illustration_slug = 'romanian-deadlift';
update public.exercises set movement_demands = array['hip_hinge']::text[], complexity = 3 where illustration_slug = 'hip-thrust';
update public.exercises set movement_demands = array['shoulder_stability','grip_wrist']::text[], complexity = 2 where illustration_slug = 'shrug';
update public.exercises set movement_demands = array['shoulder_stability']::text[], complexity = 3 where illustration_slug = 'upright-row';
update public.exercises set movement_demands = array['overhead','accelerate','shoulder_stability']::text[], complexity = 4 where illustration_slug = 'push-press';
update public.exercises set movement_demands = array['shoulder_stability','hip_hinge']::text[], complexity = 4 where illustration_slug = 'pendlay-row';
update public.exercises set movement_demands = array['overhead','shoulder_stability','rotate']::text[], complexity = 3 where illustration_slug = 'landmine-press';
update public.exercises set movement_demands = array['grip_wrist']::text[], complexity = 1 where illustration_slug = 'ez-bar-curl';
update public.exercises set movement_demands = array['grip_wrist','overhead','shoulder_stability']::text[], complexity = 2 where illustration_slug = 'dead-hang';
update public.exercises set movement_demands = array['grip_wrist','overhead','shoulder_stability']::text[], complexity = 3 where illustration_slug = 'active-hang';
update public.exercises set movement_demands = array['shoulder_stability','overhead','grip_wrist']::text[], complexity = 4 where illustration_slug = 'scapular-pull-up';
update public.exercises set movement_demands = array['trunk_brace','grip_wrist','overhead']::text[], complexity = 4 where illustration_slug = 'hanging-knee-raise';
update public.exercises set movement_demands = array['shoulder_stability','grip_wrist']::text[], complexity = 3 where illustration_slug = 'inverted-row';
update public.exercises set movement_demands = array['overhead','grip_wrist','shoulder_stability']::text[], complexity = 5 where illustration_slug = 'pull-up';
update public.exercises set movement_demands = array['overhead','grip_wrist','shoulder_stability']::text[], complexity = 5 where illustration_slug = 'chin-up';
update public.exercises set movement_demands = array['shoulder_stability']::text[], complexity = 3 where illustration_slug = 'bench-dip';
update public.exercises set movement_demands = array['hip_hinge','trunk_brace']::text[], complexity = 3 where illustration_slug = 'back-extension';
update public.exercises set movement_demands = array['hip_hinge']::text[], complexity = 3 where illustration_slug = 'glute-focused-back-extension';
update public.exercises set movement_demands = array['trunk_brace']::text[], complexity = 4 where illustration_slug = 'decline-sit-up';
update public.exercises set movement_demands = array['overhead','shoulder_stability']::text[], complexity = 5 where illustration_slug = 'feet-elevated-pike-push-up';
update public.exercises set movement_demands = array['single_leg','decelerate']::text[], complexity = 5 where illustration_slug = 'pistol-squat';
update public.exercises set movement_demands = array['shoulder_stability','cut_lateral']::text[], complexity = 5 where illustration_slug = 'typewriter-push-up';
