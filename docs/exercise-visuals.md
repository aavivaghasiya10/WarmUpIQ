# Exercise visuals: why frame animations, not video

Researched September 2026, when the question "should each exercise have a
smooth instructional video instead of an animation?" came up. Short answer:
no source exists that can honestly cover this library, and the one free video
option found had already gone offline. Revisit if that changes.

## What the app needs

175 warm-up movements — dynamic mobility, activation and plyometric drills, not
gym lifts. Each one needs a demonstration that matches its name, instructions
and actual movement. A demonstration that is *close* is worse than useless: an
athlete who copies the wrong movement is being actively misled.

So the bar is: accurate per-exercise coverage of **warm-up drills**, a licence
that permits use in this app, stable delivery, and fast loading on a phone at
the side of a pitch.

## Sources evaluated

| Source | Media | Warm-up drill coverage | Licence | Verdict |
| --- | --- | --- | --- | --- |
| [bryllim/workout-guide](https://github.com/bryllim/workout-guide) *(in use)* | 302 exercises × 3 frames, SVG + PNG (175 in use) | Good — arm circles, leg swings, high knees, skater hops, world's greatest stretch | CC BY-SA 4.0, attributed in the footer | **Chosen** |
| [wger](https://github.com/wger-project/wger) | 78 videos for 949 exercises (8%) | Poor | CC BY-SA 3.0, but per-video and user-contributed | Rejected — coverage, and the videos are ~34 MB HEVC `.MOV`, unplayable in most browsers |
| [ExerciseDB / AscendAPI](https://github.com/ExerciseDB/exercisedb-api) | 15k videos claimed | Gym-focused | Code AGPL-3.0; **media terms unstated** | Rejected — cannot confirm the right to use the media |
| [MuscleWiki API](https://api.musclewiki.com/) | 7,700 videos | Unconfirmed for drills | $39.99–$99.99/mo; no redistribution; unversioned API | Rejected — cost + unconfirmed coverage |
| [YMove](https://ymove.app/exercise-api) | 1,107 HD videos over HLS | Some stretching/mobility | $19–$299/mo, metered by video-minutes; white-label on Pro+ | Closest paid option; still unverified per-exercise |
| `arhxam/free-exercise-db-with-videos` | 593 videos claimed | — | MIT claimed | **Repo 404, site 410 Gone** — vanished between being indexed and being checked |
| [yuhonas/free-exercise-db](https://github.com/yuhonas/free-exercise-db) | Stills only (2 JPGs each) | Gym-focused | Unlicense | Rejected — no video, wrong exercises |
| Gym Visual (via [hasaneyldrm/exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset)) | 1,324 GIFs | None — "primary resistance and isolation exercises" | © Gym Visual; separate commercial licence required | Rejected — licence and coverage |

## Why frames win here

Every video option fails at least one of the three hard requirements:

- **Coverage.** Video libraries are built for gym training. None confirms it
  can demonstrate "world's greatest stretch" or "banded monster walk".
  A library that covers 60% of the movements would put us straight back to
  approximating — the exact problem this work exists to fix.
- **Licence.** The two with real coverage claims either do not state media
  terms at all, or forbid redistribution in ways that need a contract.
- **Stability.** `free-exercise-db-with-videos` disappeared during this
  research. A third-party CDN is a runtime dependency that can take the core
  of the product offline.

Against that, the current assets are self-hosted (12 MB total, no network
dependency beyond our own origin), permissively licensed with attribution
already in place, and — the decisive point — **verified 1:1**: each exercise
exists *because* an accurate illustration for it exists, not the other way
round.

## Guard

`npm run check:illustrations` (also part of `npm run lint`) fails the build if
any exercise has a missing frame, two exercises share an illustration, or two
illustrations score ≥ 0.70 shape overlap. That last check is what stops a
repeat of "Butt Kicks" and "High Knees" looking like the same movement.

## If you want to revisit video

YMove is the one worth a trial: HLS delivery, a stated stretching/mobility
category, and white-labelling above the Pro tier. Before committing, get a
trial key and check their catalogue against `supabase/seed.sql` exercise by
exercise — if it cannot cover all 175, a hybrid would mean some exercises have
video and others do not, which looks broken.

## The unused 127: why the library stops at 175

Re-checked December 2026, when expanding the library looked like the obvious
way to fix thin pools (low-intensity upper body) and under-served demands
(only five pulse-raisers, eight ankle/calf movements).

The source has 302 illustrations and the app uses 175. The remaining 127 are
not spare warm-up art: they are cable stacks, Smith machines, leg press, lat
pulldown, bench press and the rest of a commercial gym floor. Everkinetic, the
upstream the art is adapted from, was checked too — it is the same catalogue
(293 entries) and the same bias.

Four looked promising from their names and metadata. All four were downloaded
and **looked at**, and all four were rejected:

| Slug | Manifest says | The art actually shows |
| --- | --- | --- |
| `seal-jack` | Seal Jack, Bodyweight | Straddle leg raises on a parallel-bar station |
| `torso-twist-stretch` | Torso Twists, Bodyweight, a stretch | A seated Russian twist holding a weight plate |
| `lying-hamstring-walkout` | Lying Hamstring Walkout, Bodyweight | A supine leg curl with both feet in suspension straps |
| `seated-knee-tuck` | Seated Knee Tuck, Bodyweight | Knee tucks on a captain's-chair dip station |

Two things to carry forward. The manifest's `equipment` field is **not
reliable** — three of those four are labelled Bodyweight and three of them show
equipment, which is the same class of error that once put wall sits in front of
an athlete who said they had nothing. And a plausible name plus plausible
metadata is not verification: the only check that caught these was rendering
the three frames and looking at them.

So the library is 175 because 175 is how many accurate warm-up demonstrations
exist here, and a thin pool is handled by ranking and graceful relaxation
rather than by adding a movement whose picture shows something else.


## The full sweep: looking at all 177

Every illustration was opened and compared against its own name, instructions
and equipment columns — not sampled. The method matters, because the automated
guard cannot do this job: `check:illustrations` proves two pictures differ from
each other, which is a different claim from a picture showing the movement its
row describes. Both exercises deleted below passed that guard.

155 were correct. What the other 22 were, and what happened to them:

**Deleted, because no wording could rescue the picture (2).**
`skater-squat` is drawn as a wide lateral lunge — a different movement, and one
the library already has as Lateral Lunge. `side-lying-leg-raise` is the same
movement as Side-Lying Hip Abduction with near-identical art, so one routine
could serve both; its sport coverage moved to the row that stayed.

**Equipment re-declared (2).** The Clamshell drawing has a band round the
knees, which nothing declared, so an athlete who answered "no equipment" saw
one with no explanation — exactly the failure `equipment_optional` exists to
prevent. Prone Y-Raise had the opposite problem: dumbbells declared optional
and none in the picture, so the note described kit that was not there.

**Instructions reworded to describe what is drawn (10).** Both wrist drills are
performed standing, not seated with the forearms on the thighs; Step Up is
bodyweight, so dumbbells stopped being required; Dumbbell Lateral Lunge holds
two, Dumbbell Sumo Deadlift has one outside each foot, Flutter Kick is propped
on the forearms, Hamstring Stretch rests the heel on a step, Single-Leg Calf
Raise steadies on a rail, Banded Kickback needs a low anchor, and EZ-Bar Curl
is drawn with a straight barbell, so it is now Barbell Curl.

**Known and accepted (8).** These are limits of three still frames, not errors,
and re-auditing them will keep producing the same list:

- `active-hang` and `dead-hang` differ in scapular engagement, which is nearly
  invisible in line art. The instructions carry the difference.
- `plank`, `bear-plank` and `hollow-body-hold` say "hold" while the frames
  animate. A still-frame format cannot show stillness.
- `explosive-push-up` and `jump-squat` are defined by an airborne moment the
  source does not draw.
- `calf-raise`, `hip-airplane` and `leg-swings-stretch` are drawn with a rail.
  This is already correct: `wall`'s optional-equipment label is the word
  "rail", so the note reads accurately.

One correction worth recording, because the same mistake is easy to repeat:
`squat` and `front-squat` look identical at thumbnail size and were initially
flagged as a mix-up. Viewed full-screen, `squat` clearly has the bar on the
traps and `front-squat` a genuine front rack. Judge a rack position at full
size or not at all.
