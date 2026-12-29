-- Corrects exercises whose illustration does not match the name, the written
-- instructions, or the equipment declared for them.
--
-- Found by looking at all 177 illustrations one at a time against their text.
-- The shape-overlap guard in check:illustrations cannot catch any of this: it
-- proves two pictures differ from each other, not that a picture shows the
-- movement its row describes.
--
-- Three kinds of fix, and the first is the one that matters:
--   * two rows are deleted, because no wording could rescue the picture;
--   * two have their equipment re-declared, so the kit in the drawing is
--     explained rather than silently contradicting the athlete's answer;
--   * the rest have their instructions reworded to describe what is drawn.
--
-- Deleting a library row does not touch saved routines: those store their own
-- copy of the exercises, and nothing references public.exercises by key.

-- Skater Squat is drawn as a wide lateral lunge — a different movement, and one
-- already in the library as Lateral Lunge. Side-Lying Leg Raise is the same
-- movement as Side-Lying Hip Abduction with near-identical art, so a routine
-- could serve both; its sport coverage moves to the row that stays.
update public.exercises
set sport_tags = array['american_football','cheerleading','cricket','cross_country','dance_team','distance_running','diving','field_hockey','figure_skating','gymnastics','lacrosse','rugby','soccer','sprinting','triathlon','ultimate_frisbee']::text[]
where illustration_slug = 'side-lying-hip-abduction';

delete from public.exercises
where illustration_slug in ('skater-squat', 'side-lying-leg-raise');

-- The Clamshell drawing has a band round the knees. The movement does not need
-- one, so it becomes optional rather than required: the athlete keeps the
-- exercise and gets told the band is not needed.
update public.exercises
set equipment_optional = array['resistance_band']::text[]
where illustration_slug = 'clamshell';

-- No weights appear in the Prone Y-Raise drawing, so there is nothing to call
-- optional; the note would have described kit that is not in the picture.
update public.exercises
set equipment_optional = array[]::text[]
where illustration_slug = 'prone-y-raise';

-- Both wrist drills are drawn standing, not seated with the forearms resting on
-- the thighs.
update public.exercises
set instructions = array['Stand holding a light bar, arms down and palms forward.','Curl the bar up using your wrists only.','Lower slowly, keeping your elbows still.']::text[]
where illustration_slug = 'wrist-curl';

update public.exercises
set instructions = array['Stand holding dumbbells, arms down and palms back.','Lift the backs of your hands using your wrists only.','Lower slowly, keeping your elbows still.']::text[]
where illustration_slug = 'wrist-extension';

-- Two dumbbells at the sides, not one held at the chest.
update public.exercises
set instructions = array['Hold a dumbbell in each hand at your sides.','Step wide and sit into that hip.','Push back to the middle and switch sides.']::text[]
where illustration_slug = 'dumbbell-lateral-lunge';

-- One dumbbell outside each foot, not a single one between them.
update public.exercises
set instructions = array['Stand wide with a dumbbell outside each foot.','Push your hips back and grip it with a long spine.','Drive your hips forward to stand tall.']::text[]
where illustration_slug = 'dumbbell-sumo-deadlift';

-- The Step Up drawing is bodyweight, so dumbbells stop being required. This
-- widens who can be offered it, which is the correct reading of the picture.
update public.exercises
set instructions = array['Face a sturdy box or step with your arms relaxed.','Drive through the top foot to stand tall.','Lower with control and switch legs.']::text[],
    equipment_required = array['bench_step']::text[]
where illustration_slug = 'step-up';

-- The torso is propped on the forearms, not flat on the floor.
update public.exercises
set instructions = array['Lie back propped on your forearms, legs straight.','Lift both heels just off the floor.','Kick in small, quick alternating beats.']::text[]
where illustration_slug = 'flutter-kick';

-- The stretch is drawn with the heel raised on a support; bench_step is already
-- declared optional, so the wording just needs to allow it.
update public.exercises
set instructions = array['Extend one leg, heel on the floor or a low step.','Hinge at the hips and reach toward the toes.','Keep your back long, then switch sides.']::text[]
where illustration_slug = 'hamstring-stretch';

-- The figure steadies itself on a rail rather than holding both arms out.
update public.exercises
set instructions = array['Stand on one foot, steadying yourself on a rail if you need to.','Press up onto the ball of that foot.','Lower slowly, then switch legs.']::text[]
where illustration_slug = 'single-leg-calf-raise';

-- "Hold a support" hid the fact that the band needs a low anchor, which is what
-- the drawing shows.
update public.exercises
set instructions = array['Anchor a band low on something sturdy, looped round one ankle.','Press that leg straight back.','Return with control, then switch sides.']::text[]
where illustration_slug = 'banded-kickback';

-- The picture is a straight barbell, not an EZ bar.
update public.exercises
set name = 'Barbell Curl'
where illustration_slug = 'ez-bar-curl';
