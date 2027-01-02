# Slipline graphics techniques — capped loop

Goal: apply/adapt 12 renderer techniques to the 2D-canvas game
(games/slipline, live s20270101-12 at round start) without hurting
readability (HUD, sight cones, EXIT, player) or the perf budget
(no per-frame shadowBlur, cached sprites/patterns, cheap post).

Builder round 01 (2027-01-01): audit first, then one small module
`src/07b-graphics.js` loaded after `07a-rain.js`, hooked minimally
into `draw()` / `drawCar()`. Local verify only; coordinator deploys
once after the independent reviewer. `?gfx=0` disables the module
for A/B evidence. Reduced motion: fog holds still, motion streaks
and grain jitter off, siren bloom steady.

## Audit (what already existed)

- Soft shadows: car silhouette shadow sprite with baked penumbra
  (`carShadowSprite`, contact AO + world-SE cast), building cast
  shadows in the baked detail layer. One pre-existing `shadowBlur`
  (garage hide ring, 07-render) left untouched.
- Procedural noise: tileable multi-octave value-noise tiles
  (`noiseTile`/`noiseOverlay`) on ground, roofs, water, backdrop.
- Normal-map fake: facade bevel/diagonal gradients, roof gradients,
  extruded 2.5D walls with lit/shade faces.
- Planar reflection: wet roads, puddles with light-coloured
  reflections, headlight/taillight/siren streaks (07a-rain).
- High-poly stand-in: MODEL_REGISTRY procedural car models,
  OSM building footprints, extruded facades.
- Missing/weak: ambient occlusion at street level, car paint
  material (roughness/clear coat), volumetric fog, emissive bloom,
  motion blur beyond faint speed streaks, filmic tone grade/grain.

## Round 01 evidence

`round-01/evidence/`: before/after 390px Seattle chase (dry + rain),
zoomed car/building crop, `perf-before.json` / `perf-after.json`,
`perf-probe.json` (per-pass cost isolation), `capture.cjs`,
`perf-probe.cjs`. Headless Chromium is software raster
(swiftshader-class): absolute fps (~5-6) is not device fps; only
before/after deltas in the same harness mean anything, and rAF
deltas quantize to 16.7ms steps.

- Before: fps 6.0, frame p50 166.6ms, p95 183.4ms,
  drawMsAvg(cum) 15.62, canvas 54.8MB.
- After: fps 5.3, frame p50 183.3ms, p95 200.1ms,
  drawMsAvg(cum) 18.22, canvas 54.9MB (+0.775MB gfx sprites).
- Per-pass probe (same session): all-on p50 166.7ms vs all-off
  133.3ms; the cost is the full-screen soft-light grade overlay
  plus fog-bank blends in software raster. An earlier version with
  three full-screen composite fills measured p50 199.9ms and was
  cut to one cached half-res overlay. On a GPU phone these blends
  are compositor-cheap, but that is unverified: real-iPhone fps
  check owed before/after deploy.
- `npm test`: 13/13 gates pass.

Dispositions per technique: `TECHNIQUES.md` (mirrored in
`games/slipline/ASSETS-SEATTLE.md` section 18).

Open for reviewer/coordinator: score the after frames vs before;
decide fog/grade strength; bump version tag on deploy (new file
currently rides the s20270101-12 query string); iPhone fps/feel.

## Round 02 (builder, reviewer P1s only)

Reviewer round 01: 6.5/10 ITERATE, no P0, four P1s. Fixes in
`src/07b-graphics.js` only; evidence `round-02/evidence/`:

1. Fog: dry alpha 0.05 -> 0.017 (a third), wet/night terms
   -40% (rain total 0.16 -> 0.096), banks 9 -> 6 and smaller,
   dry haze fill skipped.
2. Grade: soft-light overlay (bright mid stop lifted blacks)
   replaced by third-res source-over alpha tint, warm top /
   near-clear mid / deep blue + near-black bottom, finer
   grain. Black point and saturation restored in chase-dry.
3. Evidence: EXIT locked + open in frame with bloom;
   at-speed frame (speed 40, streaks 26, centre clean);
   bus-vs-supercar roughness sheet (same paint/light/scale,
   gloss .42 vs .98); wet body reflection isolated on/off
   (alpha .20 -> .36, trailed behind the car).
4. Perf: fixed-scene/speed probe, one pass off at a time,
   counts reset so labels match, interleaved bursts with
   raster flush. Module total 15.38 -> 10.59ms/draw software
   raster (post pass 6.36 -> 1.85 after dropping soft-light);
   live drawMsAvg(cum) 17.46 vs round-01 after 18.22. Bake
   wall/total/slice land between round-01 before/after:
   harness variance, module is not in the bake path.

Still owed: reviewer rescore, real-iPhone fps/feel A/B
(`?gfx=0`), version bump + deploy by coordinator.
