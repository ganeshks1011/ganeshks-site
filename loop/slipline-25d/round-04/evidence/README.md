# Slipline 2.5D — round 04 evidence

Build `s20261231-20`, local only. **Not deployed, not committed, nothing staged.**
Render-only round: sim/graph/tuning untouched. Fixes target round-03 REVIEW
P0/P1 (score 8.6). Capture: `loop/slipline-25d/round-04/capture.cjs`,
390x844 @2x phone frames + 1280x800 desktop, headless Chromium CPU raster.
Staged frames settle 6 draws first (what a player sees after <0.5s).

## Root causes found and fixed

- **Blank/inconsistent roofs (P0-1)** had two causes. (1) Typical frames are
  dominated by baked ground-layer fabric, which was flat solid slabs. New baked
  `fabricRoof()` gives fabric the same material language as extruded roofs
  (membrane/metal/gravel/green, seam grids, mottling, parapet shadow/coping,
  spread clutter with shadows, SE wall strip with lit windows), zero per-frame
  cost. Seattle near-playable fabric + all generic-city fabric use it.
  (2) Dive-era detail-0 composites survived landing at 5 rebakes/frame, mixing
  flat and detailed roofs. Detail upgrades now bypass the turn rebake budget
  (14/frame). Extruded roofs: detail gate area>110, stronger material contrast,
  clutter max 14 spread over 0.62 of roof, no bare small roofs.
- **Walls/height (P0-2)**: facade curve steepened (3lv 16px, 8lv 32px,
  16lv 60px, max 69px); floor rows from real levels (2-14); shadow grid alpha
  0.15->0.34 on lifted base; lit checkerboard toned down (warm prob/alpha down,
  piers + floor lines up).
- **Other cities/topple (P0-3)**: fabric roofs in NYC/Tokyo/Chennai; facade cap
  min-dim x0.68 (filler x0.66), leanXR 0.34->0.27; independent colour hashes so
  neighbours stop repeating tone; wider filler aspect variation.
- **Landmarks (P0-4)**: Great Wheel moved to pier edge (-362,-18) so it is
  genuinely ahead from University St (gameplay-wheel-390 shows it in frame).
  Pike Place sign redrawn dynamically after buildings at true market position,
  centre segment only: fully legible in gameplay-waterfront-390. Space Needle
  is ~643m from the nearest playable road, so it cannot honestly appear in a
  gameplay frame; identity is intro + sightline icon, plus
  landmark-needle-390 (parked, intro scale, in city context).
- **Intro (P1)**: lean ramp delayed to sc 0.52-1.05 (no pop cluster at
  intro-1.5s sc0.405); beacons suppressed below sc1.15 and gated to 42+ levels
  (no red pins); police ring suppressed during intro.
- **Cone/HUD (P1)**: cone fill capped (chase max .30, unseen .34), feather/apex
  reduced; Chennai cone no longer white wash. Police locator = 4 diagonal arcs
  radius 44 with horizontal gap, clearing POLICE text. FOLLOW/eye pill
  placement rejects spots near police. POI pills get leader line + anchor dot.
- **Filler/trees/parks/menu (P1)**: park stripe/plaza contrast up; promenade
  trees darker with SE shadow + trunk; menu chips no longer shrink/cut
  mid-word (Delhi fully visible, chevron + fade scroll affordance).
- **Perf/memory (P1)**: composite cap 5.2M->4.2M px + eviction sweep beyond
  view radius (an earlier fixed-330m eviction thrashed at intro scale; fixed).

## Perf (CPU raster median ms, same method as round 03; load-sensitive)

| frame | R03 | R04 |
|---|---|---|
| intro-mid | 183.8 | 128.4 |
| chase-seen | 188.8 | 91.0 |
| turning | 187.6 | 98.5 (p90 147) |
| desktop | 206.9 | 108.7 |
| NYC | 94.9 | 97.3 |
| Chennai | 125.4 | 115.8 |
| Tokyo | 102.1 | 103.0 |
| 4x proxy settled | 497.9 | 290.4 |
| 4x proxy turning | 695 | 390.7 |
| Seattle bake | 2.1s | 1.6s |
| composite memory | 14.2MB | 8.6MB (23 composites) |

A/B extrusion on [86.9,81.2,77.9,80.6] vs off [80.7,88.5,84.9,80.7]: parity.
Absolute numbers swung ~2x with machine load across runs today; treat deltas
as directional. Headless CPU raster does not prove iPhone fps: real-device
verdict still owed before any ship claim.

## Gates

`npm test` in games/slipline: 4/4 pass (syntax+script order+version, maps/
themes, direction matrix, sim deterministic + save isolation). Page errors: [].

## Honest residuals for reviewer

- Needle geography above; wheel rim partly under HUD in its gameplay frame.
- Tokyo dense towers still lean over neighbours (reduced, not eliminated);
  shadow facades still dark navy on some headings.
- Turning frame plaza still grey; desktop green fabric patches read flat.
- Bake time and perf are load-sensitive; iPhone fps unproven.
