/**
 * What each movement in the library actually prepares, and how much skill and
 * joint load it asks for.
 *
 * This is the source the `movement_demands` and `complexity` columns are
 * generated from (`node scripts/generate-demands-migration.mjs`). It lives in
 * the repo rather than only in the database so the classification is
 * reviewable in a diff: changing what "basketball" means is a code review, not
 * an invisible UPDATE.
 *
 * Why demands at all. Sport tags answer "is this listed for basketball?", a
 * question 60 of 177 exercises said yes to, so the answer carried almost no
 * information and a bicep curl was as basketball-ish as a skater hop. A demand
 * says what the movement prepares — landing, cutting, overhead work — and a
 * sport says which of those it needs (see src/lib/warmup/sport-demands.ts).
 * Relevance is then the overlap of the two, which is a thing you can check
 * against the literature rather than a list someone typed.
 *
 * DEMANDS
 *   jump_land          take-off and landing mechanics, impact absorption
 *   decelerate         stopping, eccentric braking, change-of-pace
 *   cut_lateral        side-to-side movement and change of direction
 *   accelerate         horizontal force, sprint and first-step work
 *   overhead           arm elevation above the head, serving/spiking/throwing
 *   rotate             trunk and hip rotation, striking and throwing
 *   hip_hinge          posterior chain, hamstring loading
 *   ankle_calf         ankle stiffness, calf and foot preparation
 *   grip_wrist         grip, wrist and forearm
 *   single_leg         unilateral stance and balance
 *   trunk_brace        anti-rotation / anti-extension trunk control
 *   shoulder_stability scapular control and rotator-cuff preparation
 *
 * COMPLEXITY (1-5) is skill and joint load together, not effort: how much
 * coordination, range and tissue tolerance the movement asks for before it can
 * be done safely. A jump squat is hard work but simple (3); a pistol squat is
 * the same muscles with a balance and knee-flexion demand most people cannot
 * meet (5). It is what lets intensity and age be told apart — "I want to work
 * hard" is not "I can fold into a deep single-leg squat".
 */

/** @type {Record<string, { demands: string[], complexity: number }>} */
export const EXERCISE_DEMANDS = {
  // --- raise ---------------------------------------------------------------
  "jumping-jack": { demands: ["jump_land", "ankle_calf"], complexity: 1 },
  "high-knees": { demands: ["accelerate", "ankle_calf"], complexity: 2 },
  "fast-feet": {
    demands: ["accelerate", "ankle_calf", "cut_lateral"],
    complexity: 2,
  },
  "lateral-shuffle": {
    demands: ["cut_lateral", "decelerate", "ankle_calf"],
    complexity: 2,
  },
  "jump-rope": { demands: ["jump_land", "ankle_calf"], complexity: 2 },

  // --- mobility ------------------------------------------------------------
  "arm-circles": { demands: ["overhead", "shoulder_stability"], complexity: 1 },
  "cat-cow-stretch": { demands: ["rotate", "trunk_brace"], complexity: 1 },
  "worlds-greatest-stretch": {
    demands: ["rotate", "hip_hinge", "cut_lateral"],
    complexity: 3,
  },
  "leg-swings-stretch": { demands: ["hip_hinge", "accelerate"], complexity: 1 },
  "doorway-chest-stretch": {
    demands: ["overhead", "shoulder_stability"],
    complexity: 1,
  },
  "childs-pose": { demands: ["overhead"], complexity: 1 },
  "kneeling-hip-flexor-stretch": {
    demands: ["accelerate", "hip_hinge"],
    complexity: 1,
  },
  "hamstring-stretch": { demands: ["hip_hinge"], complexity: 1 },
  "standing-quad-stretch": {
    demands: ["single_leg", "decelerate"],
    complexity: 2,
  },
  "seated-forward-fold-stretch": { demands: ["hip_hinge"], complexity: 1 },
  "cross-body-shoulder-stretch": {
    demands: ["overhead", "shoulder_stability"],
    complexity: 1,
  },
  "wall-calf-stretch": { demands: ["ankle_calf"], complexity: 1 },
  "butterfly-stretch": { demands: ["cut_lateral"], complexity: 1 },
  "cossack-squat": {
    demands: ["cut_lateral", "single_leg", "decelerate"],
    complexity: 4,
  },
  "hip-airplane": {
    demands: ["single_leg", "rotate", "hip_hinge"],
    complexity: 5,
  },
  "toe-touch": { demands: ["hip_hinge"], complexity: 1 },
  inchworm: {
    demands: ["hip_hinge", "trunk_brace", "shoulder_stability"],
    complexity: 3,
  },
  "dead-hang": {
    demands: ["grip_wrist", "overhead", "shoulder_stability"],
    complexity: 2,
  },

  // --- activation ----------------------------------------------------------
  "glute-bridge": { demands: ["hip_hinge"], complexity: 1 },
  "single-leg-glute-bridge": {
    demands: ["hip_hinge", "single_leg"],
    complexity: 3,
  },
  "glute-bridge-march": {
    demands: ["hip_hinge", "single_leg", "trunk_brace"],
    complexity: 3,
  },
  "frog-pump": { demands: ["hip_hinge"], complexity: 1 },
  "donkey-kick": { demands: ["hip_hinge"], complexity: 1 },
  "fire-hydrant": { demands: ["cut_lateral", "hip_hinge"], complexity: 1 },
  clamshell: { demands: ["cut_lateral"], complexity: 1 },
  "side-lying-hip-abduction": { demands: ["cut_lateral"], complexity: 1 },
  "bird-dog": { demands: ["trunk_brace", "single_leg"], complexity: 2 },
  "dead-bug": { demands: ["trunk_brace"], complexity: 2 },
  superman: { demands: ["trunk_brace", "hip_hinge"], complexity: 2 },
  "reverse-snow-angel": {
    demands: ["shoulder_stability", "overhead"],
    complexity: 2,
  },
  "prone-y-raise": {
    demands: ["shoulder_stability", "overhead"],
    complexity: 2,
  },
  "prone-t-raise": { demands: ["shoulder_stability"], complexity: 2 },
  "scapular-push-up": {
    demands: ["shoulder_stability", "trunk_brace"],
    complexity: 3,
  },
  plank: { demands: ["trunk_brace"], complexity: 2 },
  "side-plank": { demands: ["trunk_brace", "cut_lateral"], complexity: 3 },
  "bear-plank": {
    demands: ["trunk_brace", "shoulder_stability"],
    complexity: 3,
  },
  "hollow-body-hold": { demands: ["trunk_brace"], complexity: 4 },
  "wall-sit": { demands: ["decelerate"], complexity: 2 },
  "calf-raise": { demands: ["ankle_calf", "jump_land"], complexity: 1 },
  "single-leg-calf-raise": {
    demands: ["ankle_calf", "jump_land", "single_leg"],
    complexity: 3,
  },
  "wall-push-up": { demands: ["shoulder_stability"], complexity: 1 },
  "heel-tap": { demands: ["trunk_brace", "rotate"], complexity: 2 },
  "bicycle-crunch": { demands: ["rotate", "trunk_brace"], complexity: 2 },
  "reverse-crunch": { demands: ["trunk_brace"], complexity: 2 },
  "russian-twist": { demands: ["rotate", "trunk_brace"], complexity: 3 },
  "flutter-kick": { demands: ["trunk_brace"], complexity: 3 },
  "lying-leg-raise": { demands: ["trunk_brace"], complexity: 3 },
  "plank-shoulder-tap": {
    demands: ["trunk_brace", "shoulder_stability"],
    complexity: 3,
  },
  "band-pull-apart": { demands: ["shoulder_stability"], complexity: 1 },
  "banded-face-pull": {
    demands: ["shoulder_stability", "overhead"],
    complexity: 2,
  },
  "banded-lateral-walk": {
    demands: ["cut_lateral", "decelerate"],
    complexity: 2,
  },
  "banded-monster-walk": {
    demands: ["cut_lateral", "accelerate"],
    complexity: 2,
  },
  "banded-clamshell": { demands: ["cut_lateral"], complexity: 1 },
  "banded-glute-bridge": { demands: ["hip_hinge"], complexity: 2 },
  "banded-standing-hip-abduction": {
    demands: ["cut_lateral", "single_leg"],
    complexity: 2,
  },
  "banded-pallof-press": { demands: ["trunk_brace", "rotate"], complexity: 3 },
  "banded-dead-bug": { demands: ["trunk_brace"], complexity: 3 },
  "banded-donkey-kick": { demands: ["hip_hinge"], complexity: 2 },
  "banded-fire-hydrant": {
    demands: ["cut_lateral", "hip_hinge"],
    complexity: 2,
  },
  "banded-frog-pump": { demands: ["hip_hinge"], complexity: 2 },
  "banded-kickback": { demands: ["hip_hinge", "single_leg"], complexity: 2 },
  "banded-seated-hip-abduction": { demands: ["cut_lateral"], complexity: 1 },
  "dumbbell-side-bend": { demands: ["trunk_brace"], complexity: 2 },
  "wrist-extension": { demands: ["grip_wrist"], complexity: 1 },
  "wrist-curl": { demands: ["grip_wrist"], complexity: 1 },
  "doorway-row": {
    demands: ["shoulder_stability", "grip_wrist"],
    complexity: 2,
  },
  crunch: { demands: ["trunk_brace"], complexity: 1 },
  "side-plank-hip-dip": {
    demands: ["trunk_brace", "cut_lateral"],
    complexity: 4,
  },
  "copenhagen-plank": {
    demands: ["cut_lateral", "trunk_brace"],
    complexity: 5,
  },
  "bent-over-rear-delt-raise": {
    demands: ["shoulder_stability"],
    complexity: 2,
  },
  shrug: { demands: ["shoulder_stability", "grip_wrist"], complexity: 2 },
  "active-hang": {
    demands: ["grip_wrist", "overhead", "shoulder_stability"],
    complexity: 3,
  },
  "scapular-pull-up": {
    demands: ["shoulder_stability", "overhead", "grip_wrist"],
    complexity: 4,
  },
  "hanging-knee-raise": {
    demands: ["trunk_brace", "grip_wrist", "overhead"],
    complexity: 4,
  },
  "back-extension": { demands: ["hip_hinge", "trunk_brace"], complexity: 3 },
  "glute-focused-back-extension": { demands: ["hip_hinge"], complexity: 3 },

  // --- power ---------------------------------------------------------------
  "skater-hop": {
    demands: ["cut_lateral", "jump_land", "decelerate", "single_leg"],
    complexity: 3,
  },
  "jump-squat": { demands: ["jump_land", "decelerate"], complexity: 3 },
  "squat-thrust": { demands: ["accelerate", "trunk_brace"], complexity: 3 },
  sprawl: {
    demands: ["decelerate", "accelerate", "trunk_brace"],
    complexity: 4,
  },
  "half-burpee": {
    demands: ["accelerate", "trunk_brace", "jump_land"],
    complexity: 3,
  },
  burpee: {
    demands: ["jump_land", "accelerate", "trunk_brace"],
    complexity: 4,
  },
  "mountain-climber": { demands: ["accelerate", "trunk_brace"], complexity: 3 },
  "plank-jack": {
    demands: ["trunk_brace", "cut_lateral", "jump_land"],
    complexity: 3,
  },
  "kettlebell-swing": { demands: ["hip_hinge", "accelerate"], complexity: 4 },
  "explosive-push-up": {
    demands: ["shoulder_stability", "jump_land"],
    complexity: 5,
  },
  "push-press": {
    demands: ["overhead", "accelerate", "shoulder_stability"],
    complexity: 4,
  },

  // --- strength ------------------------------------------------------------
  "incline-push-up": {
    demands: ["shoulder_stability", "trunk_brace"],
    complexity: 2,
  },
  "knee-push-up": {
    demands: ["shoulder_stability", "trunk_brace"],
    complexity: 2,
  },
  "push-up": { demands: ["shoulder_stability", "trunk_brace"], complexity: 3 },
  "wide-push-up": {
    demands: ["shoulder_stability", "trunk_brace"],
    complexity: 3,
  },
  "diamond-push-up": {
    demands: ["shoulder_stability", "trunk_brace"],
    complexity: 4,
  },
  "decline-push-up": {
    demands: ["shoulder_stability", "overhead"],
    complexity: 4,
  },
  "archer-push-up": {
    demands: ["shoulder_stability", "cut_lateral"],
    complexity: 5,
  },
  "typewriter-push-up": {
    demands: ["shoulder_stability", "cut_lateral"],
    complexity: 5,
  },
  "hindu-push-up": {
    demands: ["shoulder_stability", "overhead", "hip_hinge"],
    complexity: 4,
  },
  "pike-push-up": {
    demands: ["overhead", "shoulder_stability"],
    complexity: 4,
  },
  "feet-elevated-pike-push-up": {
    demands: ["overhead", "shoulder_stability"],
    complexity: 5,
  },
  "wall-walk": {
    demands: ["overhead", "shoulder_stability", "trunk_brace"],
    complexity: 5,
  },
  "v-up": { demands: ["trunk_brace"], complexity: 4 },
  "hollow-rock": { demands: ["trunk_brace"], complexity: 4 },
  "decline-sit-up": { demands: ["trunk_brace"], complexity: 4 },
  "weighted-russian-twist": {
    demands: ["rotate", "trunk_brace"],
    complexity: 4,
  },
  "banded-woodchop": { demands: ["rotate", "trunk_brace"], complexity: 3 },
  "bear-crawl": {
    demands: ["trunk_brace", "shoulder_stability", "accelerate"],
    complexity: 3,
  },
  "crab-walk": {
    demands: ["shoulder_stability", "trunk_brace"],
    complexity: 3,
  },
  "bodyweight-squat": { demands: ["decelerate", "jump_land"], complexity: 1 },
  "banded-squat": { demands: ["decelerate", "jump_land"], complexity: 2 },
  "goblet-squat": { demands: ["decelerate", "jump_land"], complexity: 3 },
  "front-squat": { demands: ["decelerate", "trunk_brace"], complexity: 4 },
  squat: { demands: ["decelerate", "jump_land"], complexity: 4 },
  "dumbbell-sumo-squat": {
    demands: ["decelerate", "cut_lateral"],
    complexity: 3,
  },
  "sissy-squat": { demands: ["decelerate"], complexity: 5 },
  "forward-lunge": { demands: ["decelerate", "single_leg"], complexity: 2 },
  "reverse-lunge": { demands: ["decelerate", "single_leg"], complexity: 2 },
  "walking-lunge": {
    demands: ["decelerate", "single_leg", "accelerate"],
    complexity: 3,
  },
  "lateral-lunge": {
    demands: ["cut_lateral", "decelerate", "single_leg"],
    complexity: 3,
  },
  "dumbbell-lateral-lunge": {
    demands: ["cut_lateral", "decelerate", "single_leg"],
    complexity: 3,
  },
  "curtsy-lunge": {
    demands: ["cut_lateral", "single_leg", "rotate"],
    complexity: 3,
  },
  "dumbbell-curtsy-lunge": {
    demands: ["cut_lateral", "single_leg", "rotate"],
    complexity: 4,
  },
  "split-squat": { demands: ["single_leg", "decelerate"], complexity: 3 },
  "front-foot-elevated-split-squat": {
    demands: ["single_leg", "decelerate"],
    complexity: 4,
  },
  "bulgarian-split-squat": {
    demands: ["single_leg", "decelerate"],
    complexity: 4,
  },
  "single-leg-box-squat": {
    demands: ["single_leg", "decelerate"],
    complexity: 4,
  },
  "assisted-pistol-squat": {
    demands: ["single_leg", "decelerate"],
    complexity: 4,
  },
  "pistol-squat": { demands: ["single_leg", "decelerate"], complexity: 5 },
  "step-up": { demands: ["single_leg", "accelerate"], complexity: 2 },
  "step-down": { demands: ["single_leg", "decelerate"], complexity: 3 },
  "nordic-hamstring-curl": {
    demands: ["hip_hinge", "accelerate"],
    complexity: 5,
  },
  "stability-ball-hamstring-curl": { demands: ["hip_hinge"], complexity: 3 },
  "romanian-deadlift": { demands: ["hip_hinge", "accelerate"], complexity: 4 },
  "dumbbell-romanian-deadlift": {
    demands: ["hip_hinge", "accelerate"],
    complexity: 3,
  },
  "kettlebell-romanian-deadlift": {
    demands: ["hip_hinge", "accelerate"],
    complexity: 3,
  },
  "single-leg-romanian-deadlift": {
    demands: ["hip_hinge", "single_leg"],
    complexity: 4,
  },
  "dumbbell-sumo-deadlift": { demands: ["hip_hinge"], complexity: 3 },
  "good-morning": { demands: ["hip_hinge", "trunk_brace"], complexity: 4 },
  "hip-thrust": { demands: ["hip_hinge"], complexity: 3 },
  "banded-hip-thrust": { demands: ["hip_hinge"], complexity: 2 },
  "dumbbell-hip-thrust": { demands: ["hip_hinge"], complexity: 3 },
  "barbell-glute-bridge": { demands: ["hip_hinge"], complexity: 3 },
  "dumbbell-glute-bridge": { demands: ["hip_hinge"], complexity: 2 },
  "farmer-carry": { demands: ["grip_wrist", "trunk_brace"], complexity: 2 },
  "banded-row": {
    demands: ["shoulder_stability", "grip_wrist"],
    complexity: 2,
  },
  "banded-lat-pulldown": {
    demands: ["overhead", "shoulder_stability"],
    complexity: 2,
  },
  "inverted-row": {
    demands: ["shoulder_stability", "grip_wrist"],
    complexity: 3,
  },
  "barbell-row": {
    demands: ["shoulder_stability", "hip_hinge"],
    complexity: 3,
  },
  "pendlay-row": {
    demands: ["shoulder_stability", "hip_hinge"],
    complexity: 4,
  },
  "dumbbell-bent-over-row": {
    demands: ["shoulder_stability", "hip_hinge"],
    complexity: 3,
  },
  "one-arm-dumbbell-row": {
    demands: ["shoulder_stability", "rotate"],
    complexity: 3,
  },
  "pull-up": {
    demands: ["overhead", "grip_wrist", "shoulder_stability"],
    complexity: 5,
  },
  "chin-up": {
    demands: ["overhead", "grip_wrist", "shoulder_stability"],
    complexity: 5,
  },
  "overhead-press": {
    demands: ["overhead", "shoulder_stability"],
    complexity: 3,
  },
  "standing-dumbbell-press": {
    demands: ["overhead", "shoulder_stability"],
    complexity: 3,
  },
  "seated-dumbbell-press": {
    demands: ["overhead", "shoulder_stability"],
    complexity: 2,
  },
  "arnold-press": {
    demands: ["overhead", "shoulder_stability", "rotate"],
    complexity: 3,
  },
  "landmine-press": {
    demands: ["overhead", "shoulder_stability", "rotate"],
    complexity: 3,
  },
  "upright-row": { demands: ["shoulder_stability"], complexity: 3 },
  "lateral-raise": { demands: ["shoulder_stability"], complexity: 2 },
  "front-raise": { demands: ["overhead", "shoulder_stability"], complexity: 2 },
  "rear-delt-fly": { demands: ["shoulder_stability"], complexity: 2 },
  "dumbbell-fly": { demands: ["shoulder_stability"], complexity: 3 },
  "dumbbell-shrug": {
    demands: ["shoulder_stability", "grip_wrist"],
    complexity: 1,
  },
  "bench-dip": { demands: ["shoulder_stability"], complexity: 3 },
  "bicep-curl": { demands: ["grip_wrist"], complexity: 1 },
  "hammer-curl": { demands: ["grip_wrist"], complexity: 1 },
  "concentration-curl": { demands: ["grip_wrist"], complexity: 1 },
  "ez-bar-curl": { demands: ["grip_wrist"], complexity: 1 },
  "tricep-kickback": { demands: ["shoulder_stability"], complexity: 1 },
  "dumbbell-overhead-tricep-extension": {
    demands: ["overhead"],
    complexity: 2,
  },
  "single-arm-dumbbell-tricep-extension": {
    demands: ["overhead"],
    complexity: 2,
  },
};
