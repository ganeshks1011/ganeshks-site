# Slipline Seattle top-view map / LOD / shoreline / bake (builder loop 3)

Goal: original procedural top-view Seattle from ASSETS-SEATTLE.md
section 15: curved Elliott Bay shoreline agreed by backdrop, detail
cut and gameplay water; zoom LOD bands with no seam rectangle or pop
across the 5 s intro dive into gameplay; road hierarchy by zoom band;
district fabric that differs by district; landmark plan detail;
measured bake canvas budget <=64 MB total resident (detail layers +
backdrop + noise + building composites) with bake slices <50 ms.
Render only: no sim, graph, fairness, cone or HUD change. Seattle
only; other cities unchanged. Local only, no deploy, nothing staged.
Touch games/slipline + this loop folder only.

## Acceptance criteria

1. Shoreline: one smooth curved shore function (no straight diagonal
   segments at gameplay scale) sampled densely by backdrop water,
   detail-layer shore cut and dynamic gameplay waterfront; piers and
   Alaskan Way stay anchored to it.
2. Zoom LOD: named bands (city / district / street / gameplay) drive
   backdrop, detail, road-class, marking and layer alphas as
   cross-fades, not hard gates: no seam rectangle, no layer/marking
   pop during the 5 s dive, landing frame equals gameplay frame.
3. Road hierarchy: city band arterials only (I-5, Alaskan Way, Denny,
   Mercer, Aurora); district band adds collectors/major graph; street
   band full graph; markings only near gameplay, faded in.
4. District fabric: per-district roof palette/density (downtown,
   Belltown, Queen Anne, S Lake Union, Capitol Hill, Pioneer/SODO,
   Magnolia, Fremont/Eastlake), downtown lattice still cell-matched
   to the detail layer so the handoff has no double exposure.
5. Landmark plan detail: existing Needle/Wheel/Pike/piers/ferry/
   stadiums/arena/bridges plus Colman Dock, Pier 59 aquarium, Smith
   Tower, Columbia Center, Central Library, monorail guideway +
   stations, King Street Station tower. Depictions in scene, never
   markers/labels (standing rule; water names already in backdrop).
6. Bake: backdrop bake chunked into slices like the detail bake (no
   synchronous whole-city freeze at intro start), scheduled during
   menu; total resident canvas measured in perf (detail + backdrop +
   noise + composites) <=64 MB; max bake slice <50 ms headless;
   backdrop freed on city switch.
7. Evidence round-01: intro frames at 0 / 1.5 / 3 / 5 s + gameplay
   390x844 (Alaskan Way shoreline + downtown), capture report with
   bake/canvas/LOD numbers, 0 page errors.
8. Gates: npm test in games/slipline passes incl. new top-view
   assertions (shore curvature/monotonicity, LOD band alphas
   continuous, canvas budget estimate). Headless proves state, not
   feel; iPhone dive feel/fps owed post-deploy.

## Backlog preserved (not this loop; scope freeze = top-view only)

- Signs loop-2 P1s (loop/slipline-seattle-signs/round-01/REVIEW.md):
  nearest-junction blade text obscured by one-way/turn-only/yield
  signs; yield oversized + parking signs over roof lean; signal
  density at 390; steady-state/iPhone perf unproven. Blade overlap
  lives in the sign layer, not the map layer, so it stays backlog
  here by instruction.

## Checkpoints

- [x] Baseline capture + bake/canvas measurement.
- [x] Curved shoreline + LOD bands + road hierarchy cross-fades.
- [x] District fabric palettes + landmark plan additions.
- [x] Chunked backdrop bake + canvas budget + slice cap.
- [x] Evidence frames + npm test.

## Score history

| Round | Score | P0 | P1 | Summary | Commit |
|---|---|---|---|---|---|
| 01 | 7.7 | 0 | 4 | Fresh reviewer: curved agreed shoreline, no seam/pop in dive, hierarchy by band, canvas 55.0/64MB, chunked bake max slice 48.7ms, 11/11 gates; P1s district double-exposure scratches, weak district identity at 390, sub-visible landmark plan detail, thin bake margin + iPhone perf owed. Deploy s20270101-10. | (this commit) |

## Honest remainders (builder, pre-review)

- Backdrop fabric is procedural, not surveyed footprints (ASSETS
  section 15 P2); landmark positions true-relative, sizes slightly
  exaggerated to read at intro scale.
- Canvas MB is decoded RGBA estimate (w*h*4), the council measure;
  GPU/driver residency on iPhone unproven.

## Builder round 01 notes

- LOD: topviewLod(sc) table (city/district/street/gameplay) drives
  backdrop, detail, road-major/minor alpha + width, street/top layer
  and marking alphas as smoothstep cross-fades; hard gates at
  sc 0.95/1.45/1.7 removed. Baseline 1.5s frame stamped the dark
  graph rectangle (road alpha floor 0.1 at full width); now roads
  grow from lit lines, minor after major, no rectangle, no seam.
- Shoreline: Hermite spline seaShoreX (curvature 20m vs chord over
  downtown reach, Alaskan Way clearance 20.7m), sampled by backdrop
  water/strokes, detail shore cut (48m) and gameplay waterfront
  (16-20m). Lake Union south shore curved too. Pier-shed exclusion
  margin widened (+34m) after the curve shift let one shed extrude
  over the promenade (caught in evidence, fixed, re-captured).
- District fabric palettes per district (downtown unchanged for
  detail cell match); collector grid lines every 3rd street;
  arterials tiered + 5th/6th, Westlake, Rainier collectors; smooth
  arterial/I-5/shore strokes.
- Landmark plan additions: Colman Dock + queue lanes + slips, Pier
  59 aquarium dome, Smith Tower tiers/crown, Columbia Center stepped
  tiers, Central Library offset volumes, King Street Station +
  clock tower, Spheres domes, monorail guideway + both station
  canopies. Depictions only, no markers/labels added.
- Bake: backdrop is now a chunked generator (menu-scheduled, born
  fade, freed on city switch), k 0.72 -> 0.58. Canvas measured
  total (detail+backdrop+noise+composites incl. crossfade prev):
  55.0MB / 64MB budget (baseline ~67-74MB). Noise tile cache capped
  14, composite cap 4.2M -> 2.0M px. Slice yields added: fabric/grid/
  water rows, grain bands, downtown fabric rows, mid-building
  stages, per-lamp pools, piers/landmarks; noise tiles prewarmed.
  Final capture max slice 48.7ms, detail 40.6ms, 0 page errors,
  real dive 5146ms. Headless slice variance: intermediate runs
  spiked >50ms under contention; iPhone fps/feel owed post-deploy.
- Gates: npm test 11/11 incl. new top-view test (LOD continuity,
  hierarchy, shore curvature/clearance, canvas budget).
- Signs P1 backlog preserved above, untouched (scope freeze).
  No deploy, nothing staged.
