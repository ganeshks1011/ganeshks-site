# Slipline 2.5D — Round 02 independent review

Evidence judged only: `round-02/evidence/` (16 frames at 390px + desktop,
README, perf.json). Baseline: flat s20261231-16 at the 8.3 ceiling.
Round 01: 8.0. Goal: 9+ realism / identity / readability / intro.

## Score: 8.4 / 10 — ITERATE

Round 02 fixed what round 01 named and it shows: facades are finally
visible, ghost roofs and the Pike Place shard are gone, Chennai and NYC
are grounded, cone edges no longer paint full-strength over rooftops,
the menu extrudes, and the A/B draw cost went from ~+75% to roughly
parity. That buys back the flat baseline and a little more. It does not
buy 9. The dominant surface in every gameplay frame is still the roof,
and the roofs are now large, opaque, and empty: flat brown/grey slabs
with the same inset rectangle and the same one-or-two plant boxes,
repeated building after building. The round traded ghost texture for
cardboard. Where facades are tall, the bright checkerboard window grid
reads as a horizontal tiled terrace lying flat, not a vertical wall;
where facades are in shadow, they are featureless black slab-thickness.
A still frame now says "extruded" — it does not yet say "city".

| Criterion | Score | One-line reason |
|---|---|---|
| Realism / extrusion | 8.2 | Height reads in tower/chase/Chennai; roofs are empty slabs, shadow facades are black voids, lit facades read as floor tiles |
| Seattle identity | 8.4 | Intro-0s, Pike sign, SAM label carry it; gameplay roofs are any-city, Wheel is a pictogram, Needle absent from gameplay |
| Readability (cones / EXIT / car / HUD, 390px) | 8.9 | Best part of the build; corridor clip holds, cone fill respects buildings, HUD glanceable |
| Intro 5s zoom | 8.1 | Dive composition strong; lean still arrives late and intro-3s shows crossfade double-exposure |

## What genuinely works

- Tower-390 and chase-390 lower-right: real facade height with window
  rows; the street canyon finally exists in a still. Height hierarchy
  is visible where towers are present.
- No ghost roofs, no shard through the PIKE PLACE sign (waterfront-390
  sign reads), no spike legs. Opaque vector roofs are crisp.
- Chennai-390 is the best frame in the set: rotated footprints present
  two facade sides, warm roof variety, grounded contact shadows. Proof
  the renderer can look like a city when geometry and colour cooperate.
- Cone discipline: fill stops at buildings, edge fades over rooftops
  (chase/unseen). SEEN/BEING SEEN, CATCH bar, EXIT distance, HIDES/FAST,
  street pill all legible at 390px; AUTO contrast fixed.
- Perf direction is right: A/B means ~193ms vs ~193ms (medians 196 vs
  170, load-noisy), NYC/Tokyo/Chennai medians all down from R1, sprite
  memory 8.1MB -> 0. Not proven on device (below), but no longer
  obviously doubling cost.

## P0 — blocks 9+, blocks shipping this as the 2.5D upgrade

1. **Roofs are empty slabs, and roofs are most of the frame.** Downtown,
   waterfront, tower right side, intro-5s, desktop: huge flat
   brown/grey polygons with one inset panel and identical tiny plant
   boxes. No membrane seams at readable scale, no parapet shadow, no
   setbacks, no skylights/vents/HVAC variety, no per-building colour or
   material difference beyond base tint. The flat baseline's baked
   aerial texture had more surface information than this. Fix: roof
   detail density proportional to roof area — varied clutter clusters,
   seam grids, parapet inner shadow, setback tiers on large footprints,
   seeded material families (membrane / gravel / metal / green) with
   visible value variation inside one roof. This is the single biggest
   lever to 9; nothing else matters if 60% of the pixels stay blank.
2. **Facades read as slab thickness or floor tiles, not walls.** Lit
   facades (tower bottom-left, chase lower-right, waterfront bottom)
   are bright cream/navy checkerboards that lie visually flat — they
   read as tiled terraces or awnings, not vertical glass. Shadow
   facades (NYC top, Tokyo centre, menu, most downtown south edges)
   are pure black voids with no windows at all, so buildings read as
   thick cards. Fix: smaller windows with vertical mullion rhythm and
   floor-slab lines, lower lit ratio and contrast, darker glass,
   faint window grid on shadow sides (never pure black), per-building
   facade families (glass / brick / concrete) with matching roof
   tint, a lit ground-floor/storefront band where facades meet roads,
   and a corner edge highlight so the two sides separate.
3. **Height hierarchy only exists in staged frames.** Tower-390 works;
   downtown/waterfront/intro-5s — the typical frame — are uniform
   one-to-two-window-row strips under dominant roofs, tall and low
   near-indistinguishable. No height-proportional cast shadow on
   ground or neighbouring roofs sells the difference. Fix: push mid
   heights up further or add podium/setback tiers so hierarchy reads
   without a hero tower in frame, and make cast shadow length/softness
   scale visibly with facade height.
4. **Intro crossfade ghosts and late lean.** Intro-3s is full of
   translucent double-exposed slabs offset from their footprints,
   washing over roads — the baked-layer crossfade is visible as an
   artifact, exactly the ghost problem R1 was failed for, moved to the
   intro. Lean is still imperceptible at 0s/1.5s/3s and only arrives
   at 4.5s, with the HUD washed/translucent. The 5s dive is the
   identity moment; it currently spends 60% as a flat map and ~1s as a
   double exposure. Fix: no frame where two roof layers are both
   visible at partial alpha over roads; lean ramp perceptible by 3s.
5. **Tokyo and NYC still look broken, just differently.** Tokyo-390:
   slabs overlap and stack over each other, huge black walls, roofs
   clipped by the diagonal road, no street fabric between buildings —
   dominoes, not a city. NYC-390: right side is stacked grey cards,
   left side is flat void fabric, shadow facades black. Generic
   extrusion ships to 13 cities; two of three evidenced non-Seattle
   cities are below the flat baseline. Fix: overlap suppression /
   footprint spacing in filler, ground fabric with block structure in
   voids, shadow-facade windows (P0-2) proven on Tokyo + NYC frames.
   Chennai proves it can work; make the others match Chennai.
6. **Perf still unproven where it matters.** A/B medians are 196 vs
   170ms (+15%, noisy), intro-mid median 329ms vs flat baseline 197ms,
   desktop 269ms, bake 2.3s, composite cache 5.9MB cleared on every
   heading change — and there is no turning-frame evidence, though
   heading changes at every junction are the normal gameplay state,
   and no iPhone fps number at all. CPU-raster parity on a settled
   heading is not a ship gate. Fix: device fps (settled + turning +
   intro) before any ship claim; if turning falls back to vector
   draw, measure that path specifically.

## P1 — fix in the same loop

- **Great Wheel is a pictogram.** Landmark-wheel-390: thin ring, dot
  cabins, A-frame legs standing in the water over a boat, ellipse
  shadow floating on the bay. It reads as a map icon, not a landmark
  with height. Seat it on the pier, thicken structure, ground the
  shadow. Space Needle remains intro-icon-only (honestly disclosed);
  identity in gameplay still rests on labels, not landmarks.
- **Police car invisible at 390px in chase.** The pursuer is a red
  dashed circle and a V inside cone glow; the car itself cannot be
  seen (desktop reads fine). The most important actor after the taxi
  should not be an abstraction at phone size.
- **Cone outline amoeba.** The faded edge still wanders over rooftops
  in a blobby outline (chase top, unseen top-left) that matches no
  building or road geometry. Faded is better than full-strength; it
  still looks like a rendering artifact rather than sight blocked by
  buildings.
- **Label contrast on roofs.** "Seattle Art Museum" and "PlayStation
  Theater" are grey-on-brown, half-legible. Pills or a dark halo;
  the route-arrow collision is fixed, contrast is not.
- **Trees are still green blobs** on sidewalks and roof edges
  (downtown, chase); in a 2.5D world they need canopy shadow / trunk
  grounding or they read as decals. Parks (desktop) are flat green
  slabs with noise.
- **Desktop frame is mostly empty slabs** away from centre; extrusion
  and roof detail vanish at that scale, so desktop looks flatter than
  phone. Roof detail (P0-1) should be scale-aware.

## P2

- Pike Place sign truncates at frame right and sits behind trees;
  readable, not celebrated.
- HUD fade at intro-4.5s still washed; snap or faster ramp.
- Menu background extrudes but is very dark slab field; title/CTA
  carry it.
- Identical plant-box pairs on neighbouring roofs (downtown,
  intro-5s) are noticeable once seen; seed variety is cheap.

## Verdict: ITERATE

Not a ceiling: the two big levers — roof surface detail and facade
material — are obvious and essentially unpulled, and Chennai shows the
renderer rewarding better inputs. Round 03 in priority order:
(1) roof detail/material families at area-proportional density;
(2) facade material pass (window scale, shadow-side grid, ground-floor
band, per-building families); (3) hierarchy in typical frames +
height shadows; (4) intro ghost/lean; (5) Tokyo/NYC to Chennai's
standard; (6) iPhone fps including turning frames as the ship gate.
If (1) and (2) land and the score stays under ~8.7, that is the
ceiling conversation for screen-space oblique extrusion; round 02 has
not earned it yet, because its biggest surface is still blank.
