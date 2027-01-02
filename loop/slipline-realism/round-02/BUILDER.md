# Round 02 builder notes (no self-score, no deploy)

Fixes round-01 REVIEW P1-1..P1-5. City lane preserved: only
explicit hunks in `games/slipline/src/07-render.js`,
`src/07a-rain.js`, `src/07b-graphics.js`,
`tests/gates.test.mjs` (round-02 assertions only), plus this
loop folder. No version bump, no staging, no deploy. The
concurrent city lane's files/hunks (incl. its package.json
version bump during this round) were not touched.

## P1-1 Soft contact shadow, no slab
- Cast shadow offset capped at 2.2px (was up to 10px); penumbra
  sprite alpha raised, layers soft fringe + contact AO.
- Darkest at the four tyre contact patches: concentric soft
  ellipses anchored to `carWheelRects`/`tyreDims`.
- Side/rear face graded down to contact-shadow value at the
  ground edge (0.44 -> 0.72), footprint edge stroke softened,
  body extrusion cap 12.5 -> 9.5px so the exposed face is a
  shaded flank, not a pale rectangular slab behind the bumper.

## P1-2 Rain spray / reflection visible at speed
- Spray: bigger/longer-lived particles, faster rooster tail,
  draw alpha up, streak lines stronger; `sprayFans` now counts
  fast wet sources so the report proves it.
- Wet body reflection: gfx alpha 0.22/0.18 -> 0.34/0.27,
  trailed further behind, longer smear; drawCar wet smear
  0.16 -> 0.26 with mid stop; headlight/taillight wet streaks
  0.24/0.19 -> 0.38/0.30.
- Evidence: `rain-at-speed-spray-390.png` primed at speed
  32.6, wet 0.85: spray 95, sprayFans 4, reflections 14,
  gfx reflections 3 (capture-report.json). Capture now redraws
  after priming (sheet froze rAF, which was why round-01
  spray read 0 in the frame).

## P1-3 Floating nose ticks removed, headlight pool attached
- Root cause: detail painters run in the cabin-lean frame, so
  plates at L/2 floated ahead of the body-top nose. `plate()`
  and the police push bumper now undo the cabin lean (body-top
  frame); ticks sit on the nose/rear edge.
- Headlight pool centre moved to just ahead of the housings
  with a bright core + mid falloff; beam starts under the nose
  and `beamAlpha` base raised (player 0.36). Wheel close-ups
  now draw the lights pass so the pool is judgeable.

## P1-4 Glass / chrome sticker fix
- Windshield fill 0.40 -> 0.20, white edge 0.28 -> 0.10 and
  thinner, sky streak replaced by two broken low-alpha
  segments (0.08), rear glass 0.28 -> 0.16, glass outline
  0.28 -> 0.13, body rim highlight 0.40 -> 0.16.
- Chrome beltline 0.55 white -> 0.30 toned segment under the
  glasshouse only; grille slats and crease highlight toned.

## P1-5 Long vehicles wheels / roofs
- Proportions widened: bus wid 1.18 -> 1.30, truck/fireTruck
  1.14 -> 1.26, limousine 1.02 -> 1.08.
- Long-body arches deeper/longer (`longBody` in tyreDims:
  archDepth 1.22x thick, archLen 1.36x), arch lip brighter,
  rim band larger/brighter so both axles read.
- Roofs: panel seams at readable contrast + longitudinal
  seams + vent pods (truck/fire/ambulance/van), bus AC pods
  kept, limousine sunroof + roof seams. New
  `long-vehicles.png` sheet at large scale, labels clear.
- P2 evidence: `parked.png` labelled parked sheet; traffic
  sheet labels no longer overlap (smaller scale). Skid anchor
  is the same tyreDims source (`layTyreMarks`), asserted via
  the flush-tyre gates; no separate skid still.

## Evidence
evidence/capture.cjs -> cities-player-police-1/2.png,
traffic-registry-models.png, long-vehicles.png, parked.png,
wheel-closeups.png (pool attached, steering), seattle-chase-
390.png, seattle-chase-rain-390.png, rain-at-speed-spray-
390.png, capture-report.json. Page errors: none.

## Tests
`npm test` in games/slipline: 31/31 pass (full suite,
including concurrent city lane). New round-02 assertions:
long-vehicle width/flush/arch factor, beam strength, shadow
offset cap + contact patches, plate/bumper lean undo, no
glass slash, toned chrome, wet reflection, spray alpha/fans.
