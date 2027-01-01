# Slipline 2.5D — Round 01 independent review

Evidence judged only: `round-01/evidence/` (14 frames at 390px + desktop,
README, perf.json). Baseline named in evidence: flat s20261231-16 at the
8.3 ceiling. Goal: extruded buildings break that ceiling toward 9+.

## Score: 8.0 / 10 — ITERATE

Not a ceiling: the levers are obvious and unpulled. But this round does
not break 8.3; on the evidence it sits slightly below it. Seattle gains a
thin window-dotted strip under some roofs. It pays for that with ghost
roofs, shard geometry, slab filler in other cities, and roughly double
the draw cost. A player shown downtown-390 vs the flat version would
struggle to name what changed. That is the whole problem: the headline
feature is not visible at the size the game is played.

| Criterion | Score | One-line reason |
|---|---|---|
| Realism / extrusion | 7.4 | Facades read as shadow strips, not walls; height hierarchy is flat |
| Seattle identity | 8.2 | Intro-0s map, labels, Pike sign carry it; landmarks absent in gameplay frames |
| Readability (cones / EXIT / car / HUD, 390px) | 8.7 | Best part of the build; cone fill over rooftops is the one lie |
| Intro 5s zoom | 8.0 | Dive composition is strong; the tilt the round exists for is imperceptible |

## What genuinely works

- Car, ring, EXIT distance, SEEN/CLEAR state, CATCH bar, HIDES/FAST
  pills, street pill: all legible at 390px in every frame, no overlap.
  Desktop EXIT diamond and police car read instantly.
- Road-corridor clip works: no roof or facade covers a drivable road or
  the car in any frame. Readability was not traded for depth.
- Intro-0s is a real Seattle: Elliott Bay, piers, stadiums, Lake Union,
  SEATTLE title. Intro-3s street grid density is handsome.
- Chennai's rotated filler boxes (top-right) are the one place volume
  actually reads, because two facade sides show. Proof the approach can
  work when the geometry presents a side to the viewer.
- Menu title/CTA/map pills are clean and confident.

## P0 — blocks shipping this as the 2.5D upgrade

1. **Extrusion does not read at 390px (goal failure).** In downtown,
   waterfront, chase, and intro-5s, facades are ~10–15 CSS px dark
   strips under roofs that still dominate the frame. They read as drop
   shadow / kerb, not building walls. There is no street canyon, no
   verticality, no parallax cue in a still. Median 5 levels may be
   honest OSM data; honesty is not the goal, breaking 8.3 is. Fix:
   exaggerate — tall towers need 36–60 CSS px of facade at gameplay
   zoom, low blocks 8–14, so height hierarchy is visible at a glance.
   The road clip already protects drivability; use the headroom.
2. **Ghost roofs.** Many roofs are translucent, washed, double-edged
   trays showing ghost outlines beneath (intro-4.5s left block,
   waterfront SAM roof, downtown right block, Chennai centre). Roofs
   look like glass lids, blurrier than a baked layer should. The 0.75x
   pre-masked sprite trade is visible. Fix: opaque roof paint, kill the
   underlay ghost, sharpen or accept a smaller sprite budget elsewhere.
3. **Shard geometry.** A black triangular sail stands west of 1st Ave in
   waterfront-390, slicing through the PIKE PLACE sign ("PI…ACE"); a
   smaller black triangle sits south-west of the taxi in intro-4.5s/5s;
   another on desktop left. Sliver footprints must not extrude. Fix:
   minimum footprint area / aspect gate, fall back to flat.
4. **Cross-city regression: slabs and stilts.** NYC right side is flat
   grey dominoes with a dark inset square — UI cards, not buildings —
   beside a huge empty asphalt void. Tokyo is worse: roofs float as
   billboards/trays on thin navy spike legs over empty grey ground; it
   looks broken, not stylised. Shipping Seattle-only quality to 13
   cities lowers the whole game. Fix: filler needs roof material +
   real facade, ground fabric needs filling, small footprints need
   grounding (contact shadow + facade to ground, no spikes).
5. **Perf gate unproven, cost roughly doubled.** perf.json medians:
   downtown 213ms, chase 225ms, intro-mid 331ms (CPU raster, dsf2,
   load-noisy) vs named baseline 105/111/197ms. The interleaved A/B is
   the honest number: extrusion on 238–280ms vs off 130–167ms per draw,
   ~+75%, plus 8.1MB decoded roof sprites. CPU raster is not iPhone
   fps, but nobody ships a render pass that doubles draw cost on a
   hope. Fix: device fps measurement is a ship gate; before that,
   profile the rotated alpha roof sprites and clipped facade fills,
   which the README itself names as the cost.

## P1 — fix in the same loop

- **Cone light lies over rooftops.** Chase/unseen cone fill and edge
  wash across building roofs, so light visibly passes through towers.
  Readability is high, realism pays. Clip or fade cone fill over
  extruded footprints; keep the edge on roads.
- **Windows are confetti.** Dots sprinkled on a thin strip, no floor
  rhythm, no columns. With taller facades (P0-1) this must become
  floor bands + window grid or it will look worse, not better.
- **Height hierarchy flat.** Tall and low buildings present near-equal
  strips; beacons in intro-3s float as red dots with no tower under
  them. Soft-cap is flattening the skyline the round was built to show.
- **Trees on roofs / flat green blobs.** Green circles sit on the SAM
  roof and intro roofs; parks are flat green slabs (downtown, desktop).
  In a 2.5D world flat decals on roofs read as errors.
- **Landmarks not evidenced in gameplay.** No Space Needle or Great
  Wheel frame at gameplay zoom; Pike Market stays flat and its sign is
  occluded by the shard. Identity score is carried by intro-0s and
  labels, not by the new height work.
- **Intro tilt imperceptible.** 0s→1.5s→3s is a pure top-down dive;
  lean only hints at 4.5–5s. The 5s zoom should sell the tilt arriving,
  not hide it. Ramp lean earlier / stronger in the last 40%.
- **Floating traffic bars.** NYC and Tokyo show orange/yellow vehicle
  rectangles rotated off-road on sidewalks/voids. In 2.5D they read as
  debris.
- **Label collisions.** "PlayStation Theater" struck through by the
  route arrow (NYC); Tokyo "GARAGE" clipped under the HUD; AUTO OFF
  grey-on-dark is the weakest HUD element at 390px.

## P2

- Menu background still shows flat trays; the menu does not sell 2.5D.
- HUD fades in washed/translucent at intro-5s; snap or faster fade.
- SEATTLE title at intro-1.5s fades over busy fabric, half-legible.
- Desktop frame is mostly empty of height interest away from centre;
  extrusion strips vanish at that scale.

## Verdict: ITERATE

Round 02 in priority order: (1) exaggerate facade height + hierarchy
until a still frame screams 2.5D at 390px; (2) opaque sharp roofs, no
ghosts; (3) shard gate; (4) filler/ground fix proven on Tokyo + NYC
frames, not just Seattle; (5) cone-over-roof clip; (6) iPhone fps
number before any ship claim. If (1) cannot be made visible without
breaking road readability, that is the ceiling conversation — round 01
has not tested it, because round 01 barely leaned.
