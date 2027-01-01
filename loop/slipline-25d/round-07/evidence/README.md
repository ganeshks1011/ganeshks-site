# Slipline 2.5D — round 07 evidence

Build `s20261231-23`, local only. **Not deployed, not committed, nothing staged.**
Render-only round: sim/graph/tuning untouched. Fixes target round-06 REVIEW
P1-1..P1-4 + P2-1..P2-6 (score 9.0).
Capture: `loop/slipline-25d/round-07/capture.cjs`, 390x844 @2x phone
frames + 1280x800 desktop, headless Chromium CPU raster.
Intro pins now step through the dive drawing every ~0.1s (as real
frames would), at 0/1.5/3/4.0/4.5/5.0s. Turning sequence is in
motion: left swipe queued, real frame loop stepped 33ms at a time,
shots at visual-heading delta 0.88/1.11/1.28 rad, slip 0.52→0.29→0.12.
Waterfront/landmark-needle/turning-seq were recaptured with
`recapture.cjs` after the clock-alignment fix (same build tag).
`/tmp` was 100% full; capture ran with TMPDIR under round-07
(scratch removed after).

## Root causes found and fixed

- **Generic ground tiling (P1-1)**: root cause — every near-real cell
  was four identical 20x17m sub-lots of one kind with a stroked border,
  so the grid was literally drawn. Now `drawParcels` splits a cell
  into 1 merged parcel (34%), 2 jittered-split parcels (30%), 3
  parcels (22%) or rarely 4 off-centre quadrants (14%); kind seeds
  per parcel, per-parcel borders dropped, adjacent same-kind parcels
  merge. Same treatment for Seattle near-real blocks. Greens
  desaturated/darkened (park base, crowns, planters), plaza joints
  wider+fainter with hash phase, parking stall lines fainter, service
  yard crates/dumpsters halved (4→2, 3→2) and muted, hatch fainter.
  Cell tone range narrowed (no checker), ground joint grid halved.
  Tokyo: ground base 0.68→0.50 value, cell fill darker, apron
  #2e3238/#2a2e34 with two-step contact shadow so footprints sit.
  NYC/Tokyo frames: no countable grid; ground reads as park/plaza/
  parking parcels behind buildings.
- **Intro landing slabs (P1-2)**: root cause — detail-0 composites
  baked mid-dive carried fixed-px light-grey clutter silhouettes
  (9-22px) that scale-blitted up to slab polygons at 4.5s, and the
  detail upgrade budget (8/frame) could not clear them before the
  pin. Fixes: detail resident earlier in the dive (sc≥0.66, roofs
  >40px, was sc≥0.78/>66px), landing rebake budget 40/frame at
  sc>1.55 (18 at sc>1.1), detail-0 paint itself de-slabbed (5
  mottling patches, denser seams, 5 clutter boxes capped at
  18% of roof size and darkened). Clutter floor on >70px roofs
  raised (detail-1 4→6, detail-2 6→8), planted-roof crowns denser
  for the flat green/brown roofs. Intro 4.0/4.5/5.0s: every large
  roof carries seams/clutter; no flat grey slab frame.
- **Marker contrast (P1-3)**: root cause — sightline markers faded
  by distance (`max(0.35, 1-d/1100)`), so NEEDLE at 643m rendered at
  0.42 alpha over roofs. Fade removed (0.96), label pill darkened
  (rgba(4,7,12,.9)), white 9px label (was 7.5px), icon disc alpha up.
  MARKET icon redrawn: red sign band with letter ticks, striped
  awning, clock. MARKET/WHEEL/NEEDLE all legible in needle frame.
- **Turning proof (P1-4)**: `gameplay-turning-seq1..3-390.png`, in
  motion through a left turn at 4th Ave→Spring St, slip decaying
  0.52→0.12 rad, taxi centre on asphalt in all three, rear inside
  the kerb line. No swing change needed.
- **P2**: deck motif rarer (0.84→0.815 gate) and varied (rotation,
  size, tone, plank count, 1-3 planters at hash positions, pergola
  slats on some); canopy-lot crowns clipped to the lot polygon;
  Needle shadow softened again (dynamic 0.17→0.10, backdrop
  0.30→0.15) plus warm SE rim + cool NW rim on the saucer; Pike
  clock inset 8m east in baked AND dynamic sign redraw (they were
  two clocks 8m apart once only one moved — aligned, backdrop copy
  clockless); garage label moved below the dashed ring on a dark
  pill (Chennai frame reads clean; downtown frame the pill sits
  under the taxi by coincidence of staging); bottom-pill yield fade
  0.25s→0.12s; unseen/being-seen cone fill cut ~30%
  (0.32/0.20/0.09 → 0.22/0.14/0.06), edge unchanged, fill already
  occluded by roofs.

## Perf

Machine load was heavy again (load avg up to ~8.6 on 1.5 CPU), so
absolute ms in `perf.json` are not comparable to round 06 (medians
110-375ms, proxy4x settled 599ms, bake 3.0s). Trustworthy signals:
extrusion A/B parity (on 144-193 vs off 148-181, interleaved),
zero page errors. Composite memory at stats point 11.3MB/39
composites — earlier detail residency bakes more; eviction
threshold tightened 2.6M→1.8M px after that measurement (recapture
frames ran with it, no visual change). Headless CPU raster does
not prove iPhone fps: P0-1 unchanged, real-device verdict still
owed before any ship claim.

## Gates

`npm test` in games/slipline: 4/4 pass (syntax+script order+version,
maps/themes, direction matrix, sim deterministic + save isolation),
run twice (before and after the clock fix). Page errors: [] in all
capture runs.

## Honest residuals for reviewer

- Tokyo right edge still shows a parking field with regular stalls
  (that is a parking lot, but judge whether it tiles).
- Intro-5s brown roof right of the taxi is still the flattest large
  roof, though it now carries seams + clutter.
- Garage label below the ring can land under the taxi when the taxi
  is at the ring's south edge (downtown frame).
- Needle top-down still reads saucer-like; geography note stands.
- Perf absolutes are load-poisoned; only A/B parity and zero errors
  are trustworthy from this session.
