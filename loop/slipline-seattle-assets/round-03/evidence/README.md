# Round 03 evidence — vehicles P1-A / P1-B fixes

Capture: `node capture.cjs` (headless Chromium, local server, Seattle
timezone). Zero page errors; full state in capture-report.json.
Local only, nothing deployed, nothing staged.

Round-02 reviewer P1s addressed:

P1-A tyres — gameplay corners, no tractor supercar/auto:
- One tyre pass per model (`tyreDims` in 07-render.js, shared by
  ground/satellite/top/shadow-rect passes). Auto/supercar previously
  drew BOTH the ground pass and the top pill pass, stacking two
  offset tyres per corner; now they draw only the top pass, pulled
  back to proud 1.8px / thick 3.9px (supercar) and 3.5px (auto) at
  gameplay sc 2.813, length 7.9/5.9px.
- Hero corners separate by VALUE, not push: carcass lifted off
  near-black (#20262f), pale sidewall ring, brighter hub, bright
  outer edge line; tread grooves finer than the sidewall. Sedan/cab
  proud 3.4px, patrol SUV 4.1px (gate-asserted ranges; dims in
  capture-report.json `crop.tyres`).

P1-B ambient — civil paint variety, no solid blocker:
- 12-paint muted civil deck (brick, sage, teal, khaki-tan, warm
  cream, maroon, burnt orange, forest, pale grey-green, brown,
  steel-teal, clay), each with its own roof/cabin tint; no mauve,
  no police slate/navy, no taxi yellow (gate-asserted RGB distance
  + value spread). Deck-stride assignment: the 10-car fleet carries
  10 distinct paints (capture-report.json `ambient1`).
- Forward-lane/junction rule (`ambientBlocker`, pure + gate-tested):
  a car already in the player's forward corridor (|lat| <= 14m)
  fades — same-direction from 82m, crossing from 74m, fast fade —
  and spawn rejects the corridor outright; crossing traffic still
  outside the corridor but timed to enter as the player arrives
  HOLDS (yields, brake lights) beside the route; opposing traffic
  passes in its own lane, exempt. Police get the same corridor fade.
- In-frame proof: 04/05 show varied civil traffic at the junction
  ahead with the khaki van holding outside the corridor
  (fwd 41-43m, lat -21m, alpha 0.92, `holding: true` in report),
  route arrow clear of it; sampled unstaged run recorded
  `solidCorridorViolations: 0` (no alpha>0.85 car in corridor
  within 70m).

Files:

- 01-contact-sheet-large.png — full 36-model fleet at sc 6.8.
- 02-contact-sheet-390.png — fleet at gameplay scale, 390 wide.
- 04-gameplay-seattle-390.png — autoplay gameplay, civil traffic
  holding at the junction ahead.
- 05-gameplay-patrol-suv-chase-390.png — forced seen scenario:
  patrol SUV chasing the yellow cab, traffic clear of the route.
- 06-gameplay-ambient-unstaged-390.png — unstaged ambient frame
  (sampled, not placed; see ambientSamples in capture-report.json).
- 09-crop-tyres-ambient-paints.png — enlarged policeSuv /
  policeSupercar / autoChennai tyres + ambient civil paint lineup
  at gameplay scale.

Gate: `npm test` in games/slipline — 9/9 pass. Headless proves
readability state, not feel; Ganesh iPhone verdict still owed.
