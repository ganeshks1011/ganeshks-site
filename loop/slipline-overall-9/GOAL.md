# Slipline overall — goal loop to 9+

Goal: Slipline (games/slipline/, live s20270101-4 at loop start) plays,
reads and retains at 9+/10 overall on a 390px phone, judged from
evidence by a fresh reviewer each round. Builder never self-scores.
No deploy inside the loop; coordinator decides ship.

Baseline council (pre-round-1): gameplay 7.8, UI 6.4,
perf/retention 5.8.

## Acceptance criteria

1. Cone + one threat meter: sight-cone edge is unmistakable at 390px
   in patrol / being-seen / chase states (edge readable where the
   player steers, not only fill tint). Exactly ONE threat meter on
   screen: no duplicate status fill + catch bar + player arc + eye
   percentages stacking the same danger fact.
2. Marker teaching: EXIT (open/locked), eye/BEING SEEN, FOLLOW,
   CHASE, ? last-known, garage (P), roadblock are each decodable on
   first run: icon + short label at the marker or a first-run intro
   card naming it. No unexplained glyphs.
3. Tuning parity, all 14 cities (Seattle, Toronto, Mumbai, Delhi,
   Bengaluru, Chennai, Las Vegas, London, New York, Tokyo, Paris,
   Sydney, Dubai, Pondicherry): seeded sim table L1/L3/L5 autoplay
   escape/chase in sane bands (no 0% escape level, no zero-chase L1,
   no too-calm city), spotted runs can still escape (escape possible
   after being seen), straight/no-input driver busts or times out
   (never free-escapes). Bands stated in the sim evidence.
4. Perf: map bake chunked so menu/start never freezes on one long
   task; old-city canvases freed on switch; fps + frame-time captured
   headless in evidence (instrument in hooks, numbers in evidence).
   Headless fps proves state, not iPhone feel.
5. 2.5D obvious + readable + turn-stable (Ganesh playtest
   2027-01-01: "the 2.5d on the buildings moving when the car turns
   is a bit weird" — overrides queue): building walls visibly
   extruded at 390px gameplay zoom (balanced 20-56px walls),
   roads/cars/cones still readable over/around them. Extrusion is
   world-locked: roof offset fixed in world direction by building
   height, scene rotates rigidly through a turn, no facade
   swimming/popping/rebake steps during heading change. Cars too
   (Ganesh steer 2027-01-01 "Make the cars 2.5d"): player/police
   extruded body height, side panels, cabin height, ground wheels,
   shadow in the same stable world direction as buildings;
   per-city taxi/auto/supercar silhouettes preserved. Evidence:
   turn video + heading-sweep frames + car lineup, not assertion.
6. Retention visible: daily challenge + streak, ghost, share slip,
   level progress surfaced where a player actually sees them
   (menu/result), not buried.
7. Constraints held: car centred by default; no on-screen arrows for
   touch; police model always (no RULE/MODEL choice); homepage =
   title + Map + Start + teaching line; city picks its car; police
   visible only inside siren range; escape possible after spotted;
   same-side swipe alternates exits; Seattle 5s zoom intro, no
   tap-to-skip.
8. Gates: `npm test` in games/slipline green. Evidence per round:
   390px screenshots (menu/teaching, chase cone+meter, result slip,
   share), sim table all cities, fps/bake timings, video if feasible.

## Score history

| Round | Score | P0/P1 | Summary | Commit |
|---|---|---|---|---|
| baseline | gameplay 7.8 / UI 6.4 / perf-retention 5.8 (council) | cone near-invisible, triple meter, Vegas L5 0/16, Tokyo L1 zero chase, Pondicherry too calm, bake freeze, no iPhone fps | pre-loop | s20270101-4 live |
