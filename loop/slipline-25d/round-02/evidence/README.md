# Round 02 evidence — Slipline 2.5D (s20261231-18, LOCAL, not deployed/committed)

Builder round, no builder score. Fixes round-01 REVIEW P0/P1.
Render-only (`games/slipline/src/07-render.js`, AUTO contrast in
`styles.css`, version bump in index/package). Sim/graph/tuning untouched.

Capture: headless Chromium 390x844 dsf2 (desktop 1280x800), CPU raster,
local server, rAF stubbed/stepped, staged real-street frames, intro pins
p=0/.3/.6/.9/.999, NYC/Chennai/Tokyo frames, landmark-wheel camera frame
(gameplay zoom parked over the Great Wheel; car off-frame). No page errors.
Scripts: `../capture.cjs`, `../landmarks.cjs`. Perf: `perf.json`.

## P0 dispositions

1. **Facade height exaggerated.** Facade height is now specified in CSS px
   at gameplay scale (sc 2.81): sigmoid over levels — 3 levels 13px,
   5 levels 17px, 8 levels 24px, 12 levels 37px, 16 levels 48px,
   25+ levels 57-62px (stats.facadePx). Filler at 0.74x. Facade capped
   by footprint width (0.72 x min-dimension px) so small footprints
   ground instead of billboarding. Lean direction up + 0.34 right, so
   two facade sides present.
2. **Ghost roofs killed.** Roof sprites deleted entirely (8.1MB -> 0).
   Roofs are opaque vector paint: gradient, inset panel, parapet,
   seeded plant; membrane seams + grain baked into the composite.
   Baked roof layer crossfades out as lean arrives (no double-exposure
   at gameplay, no pop mid-dive).
3. **Shard gate.** Footprint width (2*area/longest edge), area and
   bbox-fill computed at bake: width <7.5m or area <150m2 draws
   nothing; fill <0.14 large footprints draw flat opaque roofs.
   Seattle: 6 flatOnly of 175. The Pike Place sail is gone; the sign
   reads in gameplay-waterfront-390.
4. **Cross-city.** Swept silhouette + contact shadow grounds every
   building (no spike legs); generic ground fabric is now rotated
   block fabric with wall strips/shadows (NYC void filled); filler
   pad tightened 14m -> 5m, core filler taller in tower cities,
   roof colours darker/richer, fallback heights spread wider.
   Tokyo/NYC/Chennai frames included.
5. **Perf.** Facade+roof composite pre-baked per building per settled
   heading (device-px canvas, axis-aligned blit, 5.9MB for the 22
   visible chase buildings, budget-capped 5.2M px, cleared on heading
   change; turning frames draw vector so nothing snaps). Spatial grid
   (140m cells) + swept-bbox cull: per-frame work scales with screen,
   not city (Tokyo filler alone is 3.5k entries). Edge colours
   precomputed at bake; windows batched into 3 fills.
   Interleaved A/B, chase frame, same session, 15 draws x4:
   extrusion on 178-202ms/draw vs off 159-272ms (means ~193 vs ~193,
   medians 196 vs 170; shared-CPU load-noisy). Round-01 A/B was
   on 238-280 vs off 130-167 (~+75%). City medians: NYC 103ms
   (R1 174), Tokyo 106ms (R1 193), Chennai 169ms (R1 197).
   CPU raster is not iPhone fps; device measurement still owed.

## P1 dispositions

- Cone edge/apex: full strength only inside the road corridor clip,
  0.16 alpha over rooftops; fill stays under buildings.
- Windows: parallelogram grid aligned to facade plane, floor bands,
  column rhythm, batched; lit ratio lowered.
- Beacons only on levels >=26 with facade >=46px, mast from roof.
- Trees/parked/signals draw under extruded roofs; tree bake pad
  2m -> 6m from footprints; parks darker, denser canopy.
- Landmarks: Great Wheel frame at gameplay zoom (hub at height,
  A-frame legs, height shadow). Space Needle sits outside the
  playable detail bounds, so it remains intro-visible only — no
  honest gameplay frame exists; not staged.
- Intro tilt earlier: lean full by sc 1.17 (was 1.6), towers lean
  from sc ~0.5; HUD landing fade from p 0.86, caption gone sooner.
- Traffic bars: POI neon shrunk to a 6.8m sign aligned to the grid,
  gated to within 26m of a road; parked cars major-roads only, on
  the asphalt.
- Labels: POI pills shift off the route centre line (PlayStation
  Theater clear in NYC frame); garage sign suppressed under HUD;
  AUTO button contrast raised.
- Menu background now extrudes (menu-390).

## Gates

- `npm test` in games/slipline: 4/4 pass (see builder report).
- No page errors in capture. Bake 2.3s Seattle.

## Residuals / for the reviewer

- Roofs are vector material, not the baked aerial texture of R1:
  crisper and opaque, but flatter. Judge the trade.
- Intro-mid draw median 329ms CPU raster (R1 331, flat baseline 197):
  the dive pays for lean + crossfade for 5s. Gameplay A/B above is
  the ship-relevant number; iPhone fps still owed.
- Downtown Seattle frame is mostly low/mid buildings, so facades
  there are 17-30px; tower facades (37-62px) show in chase/tower/NYC.
- Not deployed, not committed, nothing staged.
