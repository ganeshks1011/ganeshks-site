# Slipline Seattle signs / signals / junctions (builder loop 2)

Goal: original procedural street furniture for Seattle Slipline from
ASSETS-SEATTLE.md sections 3-7: street-name blades with real names
from map data, one-way / do-not-enter / stop / yield / turn-only /
parking / bus-stop signs, traffic signal heads on poles with mast
arms and a visual R/A/G cycle, kerb returns, readable sidewalk
corners, junction box, crosswalks/stop lines with edge lines trimmed
at junctions, direction arrows, and 3rd Ave bus-lane + Alaskan Way
cross-sections. Registry/data-driven placement from graph edges/nodes.
Visual only: no gameplay, fairness, sim, cone or HUD change.

Mode: capped builder round 01, local only, no deploy, nothing staged.
Touch games/slipline + this loop folder only. Other cities unchanged
(Seattle-gated render path; generic markings untouched elsewhere).

## Acceptance criteria

1. SIGN_REGISTRY painters (original, no copied artwork/logos): blade,
   oneWay, doNotEnter, stop, yield, turnOnly, parking, busStop,
   signal head. Post + SE shadow, exaggerated readable faces.
2. Placement builder cached per map, deterministic from NODES/EDGES/
   ADJ/ONEWAY + OSM signal points: corner geometry clears both kerb
   lines; blades paired at junctions, text only at nearest junctions;
   one-way/do-not-enter from ONEWAY truth; turn-only only where the
   graph/one-way data actually removes the straight exit; signals at
   degree>=3 junctions, phase by street axis, visual cycle only.
3. Ground: edge lines trimmed at junctions, kerb returns + sidewalk
   corner wedges, junction-box hatch at major signalised junctions,
   crosswalk style by control/class, stop line on controlled approach
   lane only, yield shark teeth, repeated world-sized direction
   arrows, double-yellow two-way / white dashes one-way, parking bays
   + kerb paint, 3rd Ave BUS ONLY lanes + diamonds, Alaskan Way
   median + cycle track + promenade edge.
4. Readability: signs after buildings, before cone edge/cars/HUD;
   distance fade, HUD-band fade, text rationed to nearest junctions,
   no glow except lit signal lamp. Baked static Seattle signal
   symbols suppressed (dynamic heads replace them, no duplicates).
5. Evidence round-01: contact sheet (large + 390) of every sign type
   + signal R/A/G via the game's own painters, 390x844 gameplay
   frames (3rd Ave, Alaskan Way, blade/signal junction, one-way).
6. Gates: npm test in games/slipline passes (incl. new furniture
   registry/placement/phase assertions); capture 0 page errors.
   Headless proves state, not feel; iPhone verdict owed post-deploy.

## Checkpoints

- [x] Read ASSETS-SEATTLE.md sections 3-7 + graph/one-way/signal data.
- [x] Registry painters + placement builder + ground markings.
- [x] Signal cycle + baked-symbol suppression + readability caps.
- [x] Contact sheet + 390 gameplay evidence; npm test.

## Score history

| Round | Score | P0 | P1 | Summary | Commit |
|---|---|---|---|---|---|
| 01 | 7.6 | 0 | 4 | fresh reviewer: registry 8.5, junction readability 7.2, ground 8.0, placement 7.5, perf evidence 6.5; P1s blade-pair overlap, yield/parking placement, signal density, perf unproven; npm test 10/10 re-run, capture 0 page errors; deployed as loop 2 v9 | s20270101-9 |

## Honest remainders (builder, pre-review)

- Signal cycle and all signs are visual only; cars/player do not obey
  them and one-way signs show real street direction even on levels
  where one-way enforcement is not yet active (L6+).
- Stop/yield: downtown degree>=3 junctions are signalised; stop signs
  sit where a minor street ends at an avenue in the graph, yield at
  Alaskan Way pier-crossing arms and bus-lane merges.
- 3rd Ave bus lanes are a cross-section treatment (tinted outer lanes
  + BUS ONLY + diamonds), not a lane-use sim; Alaskan Way median/
  cycle/promenade likewise visual.

## Builder round 01 notes

- Placement counts (validateStreetFurniture): blade 94, signal 176,
  doNotEnter 29, oneWay 45, stop 12, turnOnly 5, yield 2,
  parking 45, busStop 5 across 67 junctions. Blade text rationed to
  the 2 nearest junctions; small signs distance/HUD fade; signs draw
  after buildings, before cone edge/cars/HUD.
- Self-check fixes before capture final: sign offsets moved onto the
  sidewalk casing (were on building faces), blade pair separated
  along each arm (was a crossed unreadable X), BUS ONLY legend and
  band calmed, do-not-enter rationed, mast arms/poles boldened.
- Known remainders for reviewer: paired blades still overlap at the
  corner post (both names readable in frames, judge at 390); some
  parking P signs sit over extruded roof lean at the kerb line;
  cross-approach signal heads read sideways (true orientation);
  drawMsAvg ~12ms headless in capture (includes bake frames), iPhone
  fps unproven. No deploy, nothing staged.
