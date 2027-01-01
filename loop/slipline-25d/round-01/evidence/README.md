# Round 01 evidence — Slipline 2.5D extrusion (s20261231-17, LOCAL, not deployed/committed)

Builder round, no builder score. Baseline live s20261231-16 (8.3 ceiling,
flat top-down). Render-only: sim/graph/tuning untouched
(`games/slipline/src/07-render.js` + version bump in index/package).

Capture: headless Chromium 390x844 dsf2 (desktop 1280x800), CPU raster
(--disable-gpu; swiftshader screenshot readback hangs on the baked
canvases in this VM), local server, rAF stubbed and stepped manually,
staged real-street frames (sim paused, camera heading-forward, zoom 1),
intro pins at p=0/.3/.6/.9/.999 of the real 5s dive. No page errors.
Script: `../capture.cjs`. Perf: `perf.json` (draw ms, 50 draws/frame
state) — shared-CPU load from concurrent lanes makes absolute numbers
noisy; the interleaved A/B below is the honest delta.

## What was built

- Screen-space oblique extrusion: roof plane shifts one consistent
  screen direction (up + slightly right, toward the horizon) by
  building height; lean ramps in with scale (sc 0.45->1.6) so the
  intro starts true top-down and tilts as it dives, no skip change.
- Height: OSM `levels` where present (Seattle 175 buildings, median
  5, max visual height 114m after tanh soft-cap at 118m); 32 Seattle
  buildings with no levels get a deterministic fallback (footprint
  area + distance to map centre + hash, capped by city median).
  Generic for all 13 cities (NYC/Chennai/Tokyo frames included;
  Chennai/Mumbai-style zero-level maps rely on the fallback).
- Facades: quads base->roof on viewer-facing edges, colour by world
  normal (south/east lit warm, north/west shadow with ambient sky
  bounce), floor bands, base contact shadow, lit top edge, window
  rows (lit warm/cool, dark panes on glass towers), tower beacons.
- Roofs: pre-baked roof sprites cropped from the buildings layer at
  bake time (pre-masked to footprint, 0.75x, Seattle 8.1MB decoded),
  flat underlay, parapet stroke + inset tray line. At full lean the
  extruded pass replaces the hi-res baked roof layer (one roof
  paint per frame); a new lo-res base layer carries drop shadows,
  filler and Pike Market. Height-scaled SE drop shadows in the base
  layer occlude cone/lamp light exactly as before.
- Filler blocks near roads (709 stored Seattle) extrude as boxes
  with core-scaled heights; distant filler and backdrop fabric get
  height-scaled SE wall strips in the bake.
- Depth/readability: buildings depth-sorted by screen Y; pass runs
  after cone/lamp light, before cone edge/EXIT/cars; road-corridor
  clip (same 17.6/11.2m widths as the bake punch + junction discs)
  so no roof/facade covers a drivable road or the car.
- Landmarks at height, same lean: Space Needle saucer at 184m with
  legs to ground feet, Great Wheel hub at 53m with A-frame legs to
  the pier + height shadow; other cities' marks shift by their
  heights (Burj/Eiffel/Big Ben/etc.), shadow/plaza stay grounded.

## Perf (headless CPU raster dsf2 — not device fps)

- Baseline s20261231-16 same harness: downtown draw median 105ms,
  chase 111ms, intro-mid 197ms, bake 2.58s.
- Round-01 capture medians (load-noisy): see perf.json; bake 2.6s.
- Interleaved A/B in one session (chase frame, 28 visible extruded
  buildings, extrusion on vs lean forced 0, 15 draws/batch x4):
  on 238-280ms vs off 130-167ms per draw in CPU raster. The pass is
  the frame's biggest new cost in this harness (rotated alpha roof
  sprites + clipped facade fills); iPhone GPU fps is owed and is
  the real gate. Optimisations already in: screen-bbox culling,
  pre-masked/downscaled sprites, roof-layer replacement at full
  lean, batched windows, no windows below sc 1.35, filler gated
  below sc 1.2.

## Gates

- `npm test` in games/slipline: 4/4 pass (syntax+version, maps,
  direction/alternation matrix, sim determinism/save isolation).

## Residuals / for the reviewer

- Shadow-side facades (driving south, viewer sees north/west walls)
  are dark by design; ambient bounce added, judge if they read as
  walls or shadow gaps.
- Filler roofs are flat colour + inset volume (no baked material);
  NYC frame shows this most.
- Pike Place Market itself stays baked/flat (low building, in base
  layer); buildings behind it extrude over its roofline. A sliver
  OSM footprint west of 1st Ave extrudes as a triangular shard in
  the waterfront frame.
- Chase staging artifact (empty pursuer ring, police body at frame
  edge) is identical in the s20261231-16 baseline capture — staging,
  not an extrusion regression.
- Not deployed, not committed, nothing staged. iPhone feel/fps owed.
