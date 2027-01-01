# Slipline 2.5D — round 05 evidence

Build `s20261231-21`, local only. **Not deployed, not committed, nothing staged.**
Render-only round: sim/graph/tuning untouched. Fixes target round-04 REVIEW
P0/P1/P2 (score 8.8). Capture: `loop/slipline-25d/round-05/capture.cjs`,
390x844 @2x phone frames + 1280x800 desktop, headless Chromium CPU raster.
Staged frames settle 6 draws first.

## Root causes found and fixed

- **Intro LOD pop (P0-1)**: detail was gated at sc>=1.3, so intro-3s
  (sc 1.01) roofs >60px were flat detail-0 slabs and upgrades flipped
  during landing. Now detail is resident by roof screen size (detail-1
  from sc 0.78 for roofs >58px, full detail at sc>=1.3), large
  detail-0 roofs carry seams/mottling/parapet, composites are cacheable
  from lean 0.5 (mid-dive) and scale-blit to landing (wide stale band
  in the dive, bake once), and detail-0 -> detail-1 upgrades crossfade
  over 220ms with the previous composite held under. Fabric near-play
  margin widened 190->360m; backdrop fabric gained seam grids.
- **Tokyo/NYC density (P0-2)**: facade cap was a sparse-city constant
  (min-dim x0.68). A bake-time density pass now caps by neighbour gap
  (x0.42 dense / x0.5 / x0.58 / x0.68 sparse) and damps lean
  (x0.55 dense); footprints a road corridor cuts flatten further
  (edge-bucketed check). Generic fabric no longer draws a roof where a
  real footprint intersects the cell (dotted ghost rectangles); empty
  NYC/Tokyo lots become surface parking, pocket park or plaza with
  paving/planters. Dense filler (nearBoxes>14) suppressed.
- **Space Needle (P0-3)**: dynamic mark enlarged 2.5x at intro scale
  tapering to 1.35x gameplay, foot pads, warm window band, long cast
  shadow; backdrop saucer 26->44m with 94m legs and SE shadow;
  fountain discs shrunk so the park stops upstaging it; sightline
  icons labelled (NEEDLE/WHEEL/MARKET/STADIUM).
- **Shadow facades (P1)**: facade shade floor lifted ~15% luminance,
  swept silhouette and fabric/filler wall strips lifted, floor lines
  and window grid now read on the shadow side.
- **Wheel HUD/pier (P1)**: camera bias along heading when the Wheel is
  ahead, rim+lean shift clears the HUD safe area (verified by probe:
  rim top settles at ~96px CSS). Pier deck gets cross seams, mottling,
  crates, coping; oval shadow softened.
- **Parks/trees/plaza (P1)**: canopy lots (detail + backdrop) gain
  paths, shadowed clusters, lit tops; green fabric roofs gain canopy
  clusters + diagonal path; park plaza gains paving rings/spokes/
  planters/fountain; street trees gain satellite lobes, softer outline.
- **Bottom pill (P1)**: queue bar fades/shrinks/shifts (`yield` class)
  when police or exit is within the bottom-centre pill zone.
- **Desktop police (P1)**: root cause was stale `visHeading` after
  teleport/spawn (body sideways, cone north). Render snaps visual
  heading when lag exceeds any real drift (>0.85 rad). Red X exit
  marker capped to HUD scale.
- **Chennai cone (P1)**: cone fill scaled x0.64 on bright left-traffic
  palettes; unseen apex capped ~0.22.
- **Turning cluster/plaza (P1)**: edge markers stagger below the toast
  banner, wider clash box; taxi inside-arc offset halved so it stays
  on road mid-turn; plaza textured (above).
- **Stray arc/beacon (P1)**: monorail beams and unseen cone edge toned;
  beacon gated to levels>=58/facade>=60/sc>=1.6 and shrunk.
- **P2**: clutter vocabulary widened (solar, deck, cooling tower, duct
  run, louvres; fan rings rationed, skylights capped at 1, scale
  variance up); the white "L" pipe replaced by a straight duct with
  joint bands; BEING SEEN pill gets dark backing segment + darker fill
  gradient for contrast; parked traffic one size step up with cabin/
  glass/lights; boat hulls/wakes and water marks muted.

## Perf (CPU raster median ms, same method as round 04; load-sensitive)

| frame | R04 | R05 |
|---|---|---|
| intro-mid | 128.4 | 195.2 (detail resident; min 24.2) |
| downtown-clear | — | 76.8 |
| chase-seen | 91.0 | 86.1 |
| turning | 98.5 | 91.8 (p90 110) |
| desktop | 108.7 | 101.8 |
| NYC | 97.3 | 64.5 |
| Chennai | 115.8 | 73.2 |
| Tokyo | 103.0 | 67.1 |
| 4x proxy settled | 290.4 | 294.4 |
| 4x proxy turning | 390.7 | 366.5 |
| Seattle bake | 1.6s | 1.84s |
| composite memory | 8.6MB | 10.9MB (51 composites) |

A/B extrusion on [87,91,89.6,85.8] vs off [84.4,81.6,75.2,93.5]: parity.
Absolute numbers swung ~2x with machine load across runs today (an
earlier same-build capture read chase 183ms); treat deltas as
directional. Intro-mid is the honest cost of resident detail: 82
visible buildings vector/composite-baking through the dive in CPU
raster. Headless CPU raster does not prove iPhone fps: real-device
verdict still owed before any ship claim (P0-4 unchanged).

## Gates

`npm test` in games/slipline: 4/4 pass (syntax+script order+version, maps/
themes, direction matrix, sim deterministic + save isolation). Page errors: [].

## Honest residuals for reviewer

- Needle geography unchanged (643m from playable road); identity is
  intro + labelled sightline + landmark frame.
- Tokyo/NYC dense blocks still lean, capped harder; some alley-ground
  cells remain plain where real fabric is dense.
- Intro-mid CPU cost up (resident detail); iPhone fps unproven.
- Bake ~1.84s headless under load; composite memory up to 10.9MB.
