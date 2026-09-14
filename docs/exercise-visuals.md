# Exercise visuals: why frame animations, not video

Researched September 2026, when the question "should each exercise have a
smooth instructional video instead of an animation?" came up. Short answer:
no source exists that can honestly cover this library, and the one free video
option found had already gone offline. Revisit if that changes.

## What the app needs

177 warm-up movements — dynamic mobility, activation and plyometric drills, not
gym lifts. Each one needs a demonstration that matches its name, instructions
and actual movement. A demonstration that is *close* is worse than useless: an
athlete who copies the wrong movement is being actively misled.

So the bar is: accurate per-exercise coverage of **warm-up drills**, a licence
that permits use in this app, stable delivery, and fast loading on a phone at
the side of a pitch.

## Sources evaluated

| Source | Media | Warm-up drill coverage | Licence | Verdict |
| --- | --- | --- | --- | --- |
| [bryllim/workout-guide](https://github.com/bryllim/workout-guide) *(in use)* | 302 exercises × 3 frames, SVG + PNG (177 in use) | Good — arm circles, leg swings, high knees, skater hops, world's greatest stretch | CC BY-SA 4.0, attributed in the footer | **Chosen** |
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
exercise — if it cannot cover all 177, a hybrid would mean some exercises have
video and others do not, which looks broken.
