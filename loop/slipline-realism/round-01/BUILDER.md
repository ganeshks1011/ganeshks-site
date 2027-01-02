# Round 01 builder notes (no self-score, no deploy)

## Tyres (Ganesh: protruding too much)
- tyreDims (07-render) is the single source: outer face solved to
  proud = 3.4% of body width (~0.8px sedan at sc 2.813, was 3.4px;
  patrol SUV 4.1 -> 0.9px; bus 4.0 -> 0.9px; auto 1.8 -> 1.2px,
  exposed rear wheels keep a little more). Section thinner
  (sedan 5.0 -> 3.5px). All 47 registry models max proud 1.2px.
- drawWheelArches: dark arch cutout over paint/livery hugging the
  local flank (flankHalfAt: supercar front taper, auto rear curve),
  inset tyre + alloy rim band + spoke ticks inside, front tyres
  steer inside the fixed arch (clip). One arch pass for every
  model; old auto/supercar top pills and satellite flat pass gone.
- drawTyre: near-black carcass, tread ribs/grooves, rim band.
  White sidewall ring + bright outer edge removed (that outline
  was the protruding-pill read).
- Parked vehicles, shadow rects, skid marks and rain spray
  anchors all follow the same inset dims.

## Materials / lighting
- Paint white-wash gradient and clear-coat softened; side-face
  shade deepened (white police flank no longer a grey slab).
- Glass darker, windshield alpha down + sky reflection streak.
- Chrome beltline, black plastic rockers, grille + chrome slats,
  rear diffuser (07b finish); duplicate protruding mirror tabs
  removed, drawCar mirrors smaller black-plastic with painted cap.
- Headlight dark housings + projector core, tail housings.
- gfxCarFinish double-lean fixed (ctx already on leaned body top;
  creases/trim now align with the painted body).
- Underglow and headlight pool/beam at photographic strength;
  wet body reflection only when RAIN.wet > 0.05 (was glowing on
  dry asphalt); planar rain reflection alpha/smear reduced.
- Roads/buildings: no baked-layer change this round (kerb AO,
  facade/roof realism already in); guardrail cone/EXIT/HUD/player
  ring untouched and visible in chase frames.

## Evidence
evidence/capture.cjs (fresh local server, 390x844) ->
seattle-chase-390.png, seattle-chase-rain-390.png,
cities-player-police-1/2.png (14 cities player+police large),
traffic-registry-models.png, wheel-closeups.png (steering),
capture-report.json (tyre dims all 47 models). baseline-* is the
pre-change capture with the same script. Page errors: none.

## Tests / coordination checkpoint
- Relevant gates pass: syntax/version, maps/themes, vehicle
  registry (new flush-tyre assertions for every model), rain.
- Full npm test at capture time: 23/30; 7 city tests failing in
  the concurrent city lane's in-progress work (it is actively
  editing 01a/01b/03/04/07j/07l/09/index + new 07n-dubai, and
  shared 07-render.js + tests/gates.test.mjs outside my hunks).
- NOT staged/committed/deployed, no version bump: staging whole
  shared files would sweep the city lane's WIP. Coordinator to
  stage my hunks explicitly once that lane lands, bump version
  once at deploy end, reviewer scores from evidence.
- My files: games/slipline/src/07-render.js (tyre/arch/material/
  lighting hunks), src/07b-graphics.js, src/07a-rain.js (spray
  anchor), tests/gates.test.mjs (tyre assertions only),
  loop/slipline-realism/GOAL.md + round-01/.
