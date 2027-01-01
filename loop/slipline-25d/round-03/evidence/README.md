# Round 03 evidence — Slipline 2.5D (s20261231-19, LOCAL, not deployed/committed)

Builder round, no builder score. Fixes round-02 REVIEW P0/P1.
Render-only (`games/slipline/src/07-render.js`, HUD fade in
`styles.css`, version bump in index/package). Sim/graph/tuning untouched.

Capture: headless Chromium 390x844 dsf2 (desktop 1280x800), CPU raster,
local server, rAF stubbed/stepped, staged real-street frames, intro pins
p=0/.3/.6/.9/.999, NYC/Chennai/Tokyo, tower, landmark-wheel (gameplay
zoom parked over the Great Wheel), turning frame (mid heading-sweep).
No page errors. Script: `../capture.cjs`. Perf: `perf.json`.

## P0 dispositions

1. **Roof detail/material families, area density.** Per-building seeded
   families at bake: facade glass/brick/concrete/metal x roof
   membrane/gravel/metal/green, roof tint matched to facade family.
   Roof paint: mottling patches, material texture (membrane seam grid
   + patch value cells / gravel speckle / metal standing seams / green
   planter rows + path + shrubs), parapet inner shadow + coping,
   setback tiers on footprints >1700m2 (two tiers >4300m2), clutter
   clusters with count by area (1-9: HVAC+fan, vent, skylight capped
   2, bulkhead, pipe run, tank, rare helipad), each with side face +
   drop shadow. Detail range scales with view (desktop edge included).
2. **Facade material.** Smaller punched windows (cols len/2.3m, glass
   len/1.9m; pane 0.54/cols wide), lit ratio 8-16% warm + 3.5% cool
   (was ~48% warm), vertical mullion rhythm + light piers + floor-slab
   lines, vertical shade gradient (street dark -> roofline catch),
   compressed shade range (shadow walls blue-grey with a faint window
   grid, never black; lit walls stop short of cream), per-family
   palettes, ground-floor storefront band with seeded lit shopfronts
   + sign strip, corner edge highlight.
3. **Hierarchy in typical frames + height shadows.** Facade curve
   raised: 3lv 16px, 5lv 21px, 8lv 29px, 12lv 43px, 16lv 54px,
   max 65px (stats.facadePx); filler 0.82x. Cast shadow two-step
   penumbra with length/softness proportional to facade height.
   Setback tiers (P0-1) add podium massing on large footprints.
4. **Intro ghost/lean.** Crossfade deleted: extruded pass is opaque
   from first lean and covers the baked footprint exactly; baked roof
   layer stays opaque beneath as flat/sliver fallback. No frame has
   two roof layers at partial alpha. Lean ramp full by sc 0.82 (was
   1.17) and sub-gameplay shift exaggerated (pow 0.72), so lean is
   perceptible at intro-3s (sc 1.01). Every building leans in the
   dive (was towers-only). HUD landing from p 0.8, 0.25s fade.
5. **Tokyo/NYC.** Filler rect-aware rejection vs real footprints
   (was centre-only), filler-vs-filler spacing hash, filler footprint
   smaller than placement step, filler levels capped in dense real
   fabric, real-footprint overlap suppression (smaller footprint
   centred inside a larger draws flat: Seattle flatOnly 6 -> 7),
   generic ground fabric darker alleys + seam cross + clutter +
   coping so voids read as blocks, shadow-facade window grid proven
   on Tokyo/NYC frames. Filler 750 -> 697 (Seattle).
6. **Perf turning + iPhone proxy.** Composites survive turning:
   baked at heading phi0, blitted rotated by phi-phi0 around the
   building centre; rebake past 0.12 rad (or zoom ratio outside
   0.72-1.4), budgeted 5/frame. Turning sweep (0.028 rad/frame x40)
   median 187.6ms vs settled chase 188.8ms CPU raster — turning is
   no longer a separate path. Dive frames use the same composites:
   intro-mid median 183.8ms (R2 328.8, flat baseline 197). A/B
   interleaved chase: on 148.6-180 vs off 145.3-159 (means ~165 vs
   ~151, load-noisy). Cities: NYC 94.9 / Chennai 125.4 / Tokyo 102.1
   (R2 102.5/168.8/106.2). Desktop 206.9 (R2 269.1). Bake 2.1s.
   iPhone proxy = 4x CPU throttle, CPU-raster draw only, NOT device
   fps: settled median 497.9ms, turning 695ms (ratio 1.4). Real
   iPhone fps (GPU canvas) still owed before any ship claim.
   Composite memory 14.2MB after turning sweep (budget cap 5.2M px).

## P1 dispositions

- **Great Wheel:** seated on a plank pier deck (edge piles, shadow
  clipped to deck), thick A-frame legs with foot pads + cross brace
  + back stay, double rim, 12 spokes, 12 hanging cabins with lit
  windows and roofs, hub cap. Radius cap 38 -> 54px.
- **Police visibility:** root cause was NaN visHeading on teleported
  units (rotate(NaN) = invisible body, ring + cone V only). Heading
  guard in drawCar + fallbacks in body pass; police body 1.1x,
  outline 2px, light bar larger/outlined, locator ring 13.5sc ->
  11sc, cone apex glow shrunk. Pursuer body + POLICE roof read in
  chase-390.
- **Cone outline:** rooftop amoeba deleted; boundary drawn only
  inside the road corridor clip. Fill occlusion unchanged.
- **Labels:** pill alpha 0.5-over-0.62 -> opaque dark pill + rim,
  10px/700 near-white text (PlayStation Theater legible in NYC).
- **Trees/parks:** canopy offset up-left of a visible trunk with
  elongated SE shadow + rim (same lean as buildings); parks get
  mowing stripes + plaza disc under canopy.
- **Desktop:** detail range = max(255m, 0.94 x viewR); roof detail
  reaches frame edge in chase-desktop.

## Gates

- `npm test` in games/slipline: 4/4 pass.
- No page errors in capture. Bake 2.1s Seattle.

## Residuals / for the reviewer

- Brick/glass lit facades still grid-forward at some headings;
  judge whether mullions+gradient now read as wall, not terrace.
- Tokyo real footprints still stack where OSM itself stacks;
  suppression + spacing removed filler dominoes, not OSM density.
- Composite memory rose (5.9MB settled-only -> 14.2MB after a
  turning sweep, cap ~20.8MB): the price of turning blits.
- iPhone fps still unproven; proxy above is CPU-raster only.
- Not deployed, not committed, nothing staged.
