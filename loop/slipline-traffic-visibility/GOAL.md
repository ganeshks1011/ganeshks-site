# Traffic visibility (capped loop, max 3 rounds/90min, ship gate no P0)
Goal: ambient traffic never hides near player (Ganesh screenshots 2027-01-01).
Criteria: no fade/despawn within view; spawn/recycle offscreen only; same-lane traffic pulls to kerb + player overtakes toward centre, both visible; crossing holds or clears; parked (lights off) vs moving (head/tail lights) distinct; density visible in normal play; video approach test.
Root cause: AMBIENT_FADE_PLAYER=38m, same-lane corridor fade 82m, crossing 74m, police 32m — coded to vanish.
