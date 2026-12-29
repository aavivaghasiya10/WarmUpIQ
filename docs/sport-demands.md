# Sport demands: what the warm-up is actually preparing

Researched December 2026, when "make the warm-ups genuinely sport-specific"
turned out to need a different question than the one the library was answering.

## The problem with sport tags

Every exercise carried a hand-written list of the sports it suits. The median
exercise listed 15 of 56 sports and some listed 33, so "is this tagged for
basketball?" was a question 60 of 177 exercises answered yes to. A flat bonus
made all 60 equally basketball-ish, and an inverse-document-frequency scaling
(already in place) only ranked them by how many *other* sports they claimed —
not by whether they prepare anything basketball does.

The measurable symptom: ask for basketball and soccer with every other answer
identical, and six of twelve exercises matched.

## What replaced it

Two vocabularies that meet in the middle.

An **exercise** declares the qualities it prepares
(`exercises.movement_demands`, classified in
`scripts/lib/exercise-demands.mjs`):

`jump_land`, `decelerate`, `cut_lateral`, `accelerate`, `overhead`, `rotate`,
`hip_hinge`, `ankle_calf`, `grip_wrist`, `single_leg`, `trunk_brace`,
`shoulder_stability`.

A **sport** declares how much it needs each one
(`src/lib/warmup/sport-demands.ts`). Relevance is the overlap, weighted toward
the *average* relevance of what a movement trains rather than its raw coverage
— a mountain climber should not score well everywhere just by having three
demands.

Sport tags are kept and still scored, at roughly a quarter of the weight. They
encode judgement the vocabulary cannot: a doorway chest stretch belongs in a
swimmer's warm-up for reasons no demand captures.

## Sources

The framework is Ian Jeffreys' RAMP sequence — Raise, Activate, Mobilise,
Potentiate — which the library's existing `movement_type` column already
follows, and which decides the order a routine runs in.

| Sport | What the evidence emphasises | Where it came from |
| --- | --- | --- |
| Soccer | Running mechanics, eccentric hamstring work, single-leg balance, plyometrics | FIFA 11+; pooled injury-risk reduction of ~39% in a 2017 BJSM meta-analysis, and a separate meta-analysis finding reduced ankle injuries at moderate certainty |
| Basketball | Lower-limb activation with changes of direction, accelerations and decelerations; landing mechanics | Basket-Up trial; STOP-X in players with dynamic knee valgus; youth jump-landing work |
| Volleyball | Scapular and rotator-cuff preparation, core control, repeated jumping and landing, ankles | FIFA 11+ Shoulder trial in young volleyball players; VolleyVeilig; ~34% of volleyball injuries are upper-extremity |
| Tennis / pickleball | Internal and external shoulder rotation, lateral lunges, split-step and controlled stops | Emory racquet-sport handout; ACSM pickleball guidance via secondary reporting |
| American football | Acceleration and horizontal force, deceleration, posterior chain | Sprint-vs-Nordic comparisons in soccer populations, applied across running-based sports |

Everything outside that table inherits its **category** profile (team,
racquet, combat, endurance, winter, gymnastics, individual_field, strength,
water), and anything without a category falls back to a balanced profile. The
balanced profile is also what "General / Any Sport" uses directly, which is an
improvement on what it had before: five tagged exercises.

## Where the evidence is thin

Worth knowing before treating any of this as settled.

- **Racquet sports.** No controlled trial compares warm-up protocols against
  injury rates in tennis or pickleball. The profiles are built from program
  descriptions and from neuromuscular-warm-up evidence transferred out of
  other sports.
- **Sport-specific beats generic?** Not clearly. The Basket-Up trial found no
  countermovement-jump advantage over the generic FIFA 11+. What the evidence
  supports well is that a *dynamic, neuromuscular* warm-up beats a static one;
  which specific movements are in it is far less established.
- **American football.** The searching turned up essentially no
  football-specific warm-up sequencing. Its profile is inference from
  running-based sports.
- **Age.** Coaching guidance consistently favours a longer, more gradual
  warm-up for masters athletes, but the direct evidence is thin and one study
  of masters sprinters found a short progressive warm-up performed comparably.
  This is why age lowers the *complexity* ceiling in the generator and never
  the intensity the athlete asked for: the claim that an older athlete needs
  less skill and joint demand is better supported than the claim that they
  need an easier session.

## Checking it

`npm run check:personalization` measures the result rather than trusting it:
cross-sport overlap, the share of a routine tagged for the chosen sport, and a
ceiling on how often any one exercise appears regardless of sport. Cross-sport
overlap went from 0.42 to 0.19 against a limit of 0.30 while that work was
done. `npx tsx scripts/preview-routines.ts` prints the routines themselves,
which is the check that catches what a number cannot.
