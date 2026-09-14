-- Seeds the sports catalog into every environment, not just local.
--
-- Why: the catalog only lived in supabase/seed.sql, which runs on `supabase db
-- reset` locally but never against a remote project. The production project
-- was pushed all six migrations and still had zero rows in public.sports, so
-- the sport picker rendered empty. Reference data the app cannot function
-- without belongs in a migration; seed.sql keeps its copy for local resets.
--
-- Idempotent: `on conflict (id) do nothing`, so environments that already have
-- the catalog (dev) are untouched.

insert into public.sports (id, name, category, is_general, sort_order) values
('soccer','Soccer','team',false,10),
('basketball','Basketball','team',false,20),
('volleyball','Volleyball','team',false,30),
('american_football','American Football','team',false,40),
('rugby','Rugby','team',false,50),
('field_hockey','Field Hockey','team',false,60),
('ultimate_frisbee','Ultimate Frisbee','team',false,70),
('team_handball','Team Handball','team',false,80),
('lacrosse','Lacrosse','team',false,90),
('water_polo','Water Polo','team',false,100),
('tennis','Tennis','racquet',false,110),
('badminton','Badminton','racquet',false,120),
('squash','Squash','racquet',false,130),
('table_tennis','Table Tennis','racquet',false,140),
('pickleball','Pickleball','racquet',false,150),
('wrestling','Wrestling','combat',false,160),
('judo','Judo','combat',false,170),
('boxing','Boxing','combat',false,180),
('taekwondo','Taekwondo','combat',false,190),
('karate','Karate','combat',false,200),
('brazilian_jiu_jitsu','Brazilian Jiu-Jitsu','combat',false,210),
('sprinting','Sprinting','endurance',false,220),
('distance_running','Distance Running','endurance',false,230),
('cross_country','Cross Country','endurance',false,240),
('triathlon','Triathlon','endurance',false,250),
('swimming','Swimming','endurance',false,260),
('cycling','Cycling','endurance',false,270),
('alpine_skiing','Alpine Skiing','winter',false,280),
('snowboarding','Snowboarding','winter',false,290),
('ice_hockey','Ice Hockey','winter',false,300),
('figure_skating','Figure Skating','winter',false,310),
('gymnastics','Gymnastics','gymnastics',false,320),
('cheerleading','Cheerleading','gymnastics',false,330),
('dance_team','Dance Team','gymnastics',false,340),
('golf','Golf','individual_field',false,350),
('baseball','Baseball','individual_field',false,360),
('softball','Softball','individual_field',false,370),
('cricket','Cricket','individual_field',false,380),
('archery','Archery','individual_field',false,390),
('fencing','Fencing','individual_field',false,400),
('netball','Netball','team',false,410),
('racquetball','Racquetball','racquet',false,420),
('indoor_volleyball','Indoor Volleyball','team',false,430),
('weightlifting','Weightlifting','strength',false,440),
('crossfit_style_training','CrossFit-Style Training','strength',false,450),
('track_cycling','Track Cycling','strength',false,460),
('rowing','Rowing','strength',false,470),
('powerlifting','Powerlifting','strength',false,480),
('surfing','Surfing','water',false,490),
('skateboarding','Skateboarding','individual_field',false,500),
('martial_arts_general','Martial Arts (General)','combat',false,510),
('mountain_biking','Mountain Biking','endurance',false,520),
('climbing','Climbing','individual_field',false,530),
('water_skiing','Water Skiing','water',false,540),
('diving','Diving','water',false,550),
('general','General / Any Sport','general',true,999)
on conflict (id) do nothing;
