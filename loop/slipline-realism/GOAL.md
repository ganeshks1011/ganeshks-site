# Slipline realism — capped goal loop

Goal: Slipline reads as a realistic top-down city chase at 390px,
not a sticker game. Ganesh steer (2027-01-01): tyres protrude too
much. Wheels sit mostly under the body inside dark arch cutouts on
every vehicle model in every city; car proportions/materials
(paint, glass, chrome, plastic), lighting, roads, buildings and
rain reflections move toward photographic values without losing
the game.

## Caps (Ganesh default, 2027-01-01)

- Max 3 rounds / 90 min total. Ship gate: no P0 (P1s fixed or
  explicitly rejected with evidence). Scope freeze: new findings
  go to backlog, not into the loop. Verify locally every round;
  deploy/verify live once at the end, coordinator's call (version
  bump coordinated then; other city lanes may be committing).
  Plateau (flat rounds) stops the loop with the ceiling named.
- Builder never self-scores; a fresh reviewer scores each round
  from evidence. No deploy inside the loop.

## Readability guardrail (non-negotiable)

Sight cones, EXIT, HUD and the player stay glanceable at 390px.
Realism that hides a cone edge, the exit, or which car is the
player is a P0, however photographic it looks. Player ring,
police light bar/cone colours and HUD are not realism targets.

## Acceptance criteria

1. Tyres: outer tyre face flush to ~1px proud of the flank at
   gameplay scale (sc 2.813) on normal cars (was ~3.4px sedan),
   thinner section, dark arch cutout over the paint at every
   axle, rim/hub detail inside the arch, front wheels steer.
   Same rule every registry model (player/police/traffic/parked/
   auto/supercar/bus/truck), shadow and skid/spray anchors follow
   the same tyreDims source.
2. Materials: paint clear-coat without white wash, glass darker
   with sky reflection, chrome beltline/trim, black plastic
   rocker/bumper/valance, headlight housings with lens detail,
   segmented tail lights. No duplicate mirror tabs.
3. Lighting: headlight beam/pool and identity underglow at
   photographic strength (direction and police/player identity
   still read); wet reflection only when the road is wet.
4. Roads/buildings/rain: no regression to baked street/building
   realism; rain reflections/spray anchor to the inset tyres.
5. No regressions: overlap geometry, sim, cones, EXIT, HUD
   untouched; `npm test` passes in games/slipline.

## Evidence per round

loop/slipline-realism/round-NN/evidence/: Seattle chase 390
(dry + rain), contact sheets of every city player+police large,
traffic/registry models large, wheel close-ups with steering,
tyre measurements for every model, capture script + report.
Local only; no deploy/score inside the builder round.

## Score history

| Round | Score | P0/P1 | Summary | Commit |
|---|---|---|---|---|
| 01 | 6.8 | P1-1..5 | builder: tyre inset/arch + materials/lighting | - |
| 02 | 7.4 | P1-1/2/4 open | builder: soft contact shadow, rain spray/reflection, nose ticks + pool, glass/chrome, long vehicles | - |
| 03 | pending reviewer | - | builder: elliptical shadow + inset footprint, spray halved, glass/chrome white toned, clean evidence, s38 bump prepared | - |
