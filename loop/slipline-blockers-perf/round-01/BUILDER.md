# Slipline blockers-perf round 01 - builder report

Local server only (127.0.0.1:8991, restarted after edits), no
commit/deploy/push, nothing staged. Baseline v45
(s20270101-45). Protocol: round-02 measure.cjs adapted
(TAG=before|after, district shot added, structuralFails rename),
3 fresh-page runs x Seattle/Tokyo/Paris, 390x844 DSF2, level 3,
median reported. Plus opcount.cjs (canvas op census, timing
independent) and draw-profile.cjs before.

## Diagnosis (new, code-fixable)

Frame ops were 29.9k-39.9k canvas ops/frame. Root cause: the
1.6Mpx building-composite cap filled with ~11-20 buildings, so
every other visible building redrew full vector paint every
frame (Paris/Tokyo 19.7 vector fallbacks/frame, Seattle 5.5).
Eviction radius max(330m, view+140) retained offscreen
composites while gameplay half-diagonal is ~165m. Seattle
backdrop plate was 20.44MB at k=0.58 while backdrop alpha is 0
at gameplay scale and intro fit is ~0.22px/m. Noise grain bands
(108 fixed) were thinner than one noise tile, redrawing the
same tile row clipped ~5x. Per car per frame: 5-6 fresh
gradients; player underglow was a fully transparent gradient
fill; ghost car used the frame's only shadowBlur.

## Changes (games/slipline/src/07-render.js, tests/gates.test.mjs)

- Seattle plate k 0.58 -> 0.46: 20.44MB -> 12.86MB, still >2x
  supersampled at intro fit. District screenshot diff meanAbs
  1.19, channels >16: 0.81% (animated-grain range).
- Composite cap 1.6M -> 3.4M px, evict threshold 1.15M ->
  2.55M, composite res 1.6x -> 1.4x, evict radius view+90m.
  Funded by plate shrink; census stays <=58.1MB Seattle,
  <=48.3MB Tokyo/Paris (budget 64MB).
- Noise bands: one tile row per band (12-72 bands by tile size)
  instead of 108 slivers. Seattle bake drawImage 31,697 ->
  19,069 (-40%). Same pixels (shared phase, bands tile rect).
- noiseTile split into generator, 32-row yields at bake call
  sites; sync drain kept for noiseOverlay. Bit-identical pixels.
- Gradient cache (cachedGrad, geometry 1px / alpha 0.01
  quantization) for car light pass (reflection, pool, beam,
  cores, tail, police underglow), full-screen bg, vignette.
- Player transparent underglow fill skipped (pixel-identical).
- Ghost shadowBlur replaced with layered translucent strokes;
  no ctx.shadowBlur remains in 07-render.js (gate-asserted).

## Metrics, median of 3 (before -> after)

| city | draw p50 ms | draw p95 ms | fallbacks/150f | census MB | bakeWait ms |
|---|---|---|---|---|---|
| seattle | 16.7 -> 12.6 | 81.7 -> 74.1 | 819 -> 46 | 58.65 -> 58.06 | 9808 -> 11335* |
| tokyo | 15.2 -> 8.4 | 83.8 -> 68.9 | 2957 -> 255 | 40.80 -> 47.71 | 6610 -> 5890 |
| paris | 10.0 -> 7.1 | 69.4 -> 67.7 | 2958 -> 852 | 41.34 -> 48.26 | 4614 -> 4880 |

*Seattle bakeWait run spread 7.5-13.8s across both sets; VM load
from concurrent lanes, read as noise. Slice maxima still hit
the ~60ms software-raster stall floor in every city (detail
median max 69-73ms, backdrop 60-85ms): slice gate still FAILS
in this VM, exactly as rounds 01-02 established. Step p95
remains sub-ms work; the stall is raster sync, not step size.

Canvas ops (opcount, 1 run/city):
- frame ops/frame: Seattle 39,933 -> 30,799 (-23%), Tokyo
  28,992 -> 13,773 (-52%), Paris 29,879 -> 14,575 (-51%).
- bake ops: Seattle 659,864 -> 643,318, Tokyo 423,087 ->
  417,059, Paris 427,582 -> 417,733 (drawImage -40% Seattle;
  remaining bake ops are fabric/building paint, not slivers).
- district frame ops unchanged (~12.8k-32.7k).

## Visual

before/after gameplay + district screenshots 390x844 (780x1688)
for Seattle/Tokyo/Paris in evidence/. Pixel diff meanAbs
0.99-2.64, channels >16: 0.29-2.88%, consistent with animated
grain/signal/traffic phase plus composite res 1.6->1.4 and
plate k change. Builder eyeballed Seattle gameplay + district:
full scene, HUD, EXIT, labels intact, no missing layer.
Independent reviewer still owed (builder cannot self-review).

## Gates / honest remainder

- npm test: 38 pass / 0 fail (after perf edits; rerun at end of
  all lanes).
- Canvas <=64MB: PASS all measured cities.
- Bake slice <50ms: FAIL/unproven in VM (stall floor).
- Frame budget / iPhone fps: still owed on real device. Local
  draw p50 improved in all 3 cities and frame op count halved
  in Tokyo/Paris, but software-raster p95 (~68-74ms) proves
  nothing about a phone. Do not claim perf-complete.
- Paris still 5.7 vector fallbacks/frame (huge composites);
  next lever if device shows it: lower composite res for very
  large buildings or raise cap further within budget.
