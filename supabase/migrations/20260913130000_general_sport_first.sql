-- Puts "General / Any Sport" at the top of the sport picker instead of the
-- bottom of a 56-item list.
--
-- It was sorted last (999) as the catch-all. But the people most likely to
-- want it — anyone who does not play a competitive sport and just wants to
-- warm up properly — are exactly the people least likely to scroll a list of
-- 56 sports looking for the one that says "none of these". Sorting is the
-- whole fix; the row is otherwise unchanged.

update public.sports set sort_order = 0 where id = 'general';
