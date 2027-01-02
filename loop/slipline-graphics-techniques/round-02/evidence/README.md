# Round 02 evidence — reviewer P1 fixes only

Capture: `node capture.cjs [scene-filter...]` (390x844, DSF 2,
headless Chromium, Seattle). Probe: `node perf-probe.cjs`.
Compare chase frames against `round-01/evidence/before-*` and
`after-*` (same staging: `scenario=seen`, police 42m behind).

## P1-1 fog

Dry fog alpha 0.05 -> 0.017 (a third), wet/night terms cut 40%
(rain total 0.16 -> 0.096), banks capped 9 -> 6 and ~15%
smaller, distance-haze gradient fill skipped when dry.
`chase-dry-390.png` no longer reads foggier than round-01
before; `chase-rain-390.png` keeps a light bank/haze layer.

## P1-2 grade wash

Soft-light overlay replaced: the bright mid stop lifted every
black. Now a third-res source-over alpha tint (warm top .16,
near-clear mid .05, deep blue bottom .24 + near-black S-curve
bottom .22), grain finer/dimmer. Black point deepened, never
lifted; split-tone stays. Judge chase-dry vs round-01
before/after side by side: shadows and saturation are back.

## P1-3 evidence gaps, now framed

- `exit-locked-390.png` / `exit-open-390.png`: world EXIT
  marker in frame both states, red/green bloom halo visible
  under the diamond/ring (bloom alpha raised .20/.34 ->
  .27/.42). Counts: blooms 2 (headlight + exit).
- `motion-streaks-390.png`: live autoplay at speed 40
  (144 km/h dial), streaks 26 in counts; vertical streaks in
  the outer thirds only, player/cone centre clean.
- `roughness-bus-vs-supercar-390.png`: same paint, heading at
  max light side, same scale. Bus gloss 0.42 = broad dim
  sheen down the roof; supercar 0.98 = tight bright band +
  hot deck streak. Values read back from `gfxGlossFor`.
- `reflection-on-390.png` vs `reflection-off-390.png`: same
  frozen rain crop (zoom 3, wet pinned ~1, police moved away),
  body reflection isolated by forcing wet=0 inside
  `gfxGroundPass` only, so puddles/wet road/kerb AO match.
  On: warm silhouette smear trailing under/behind the taxi
  (alpha raised .20 -> .36, offset behind the car, length
  1.45 -> 1.65). Counts reflections 1 vs 0.

## P1-4 perf probe redo + cost cut

Fixed scene (Seattle L1 `scenario=seen`, rain on, sim frozen,
phase playing, speed pinned 32), one pass stubbed at a time
from all-on (not cumulative), counts reset before a clean draw
so labels match counts exactly (stubbed pass reads 0).
Interleaved 5-draw bursts x12 cycles, order rotated, 1px
readback flush per burst so software-raster cost lands in the
right config. `perf-probe.json`, drawMsAvg per draw:

| config | drawMsAvg | saves vs all-on |
|---|---|---|
| all-on | 156.78 | 0 |
| ground-off (AO + reflection) | 155.00 | 1.78 |
| world-off (fog + bloom) | 155.41 | 1.37 |
| carfinish-off | 156.26 | 0.52 |
| post-off (grade + grain + streaks) | 154.93 | 1.85 |
| all-off (gfx=0 equivalent) | 146.19 | 10.59 |

Absolute ms are headless software raster at DSF2 (base draw
146ms); only deltas mean anything, and per-pass deltas carry
~1-2ms noise (parts sum below the all-off total). Cost cut:
same probe with the round-01-style soft-light grade measured
post-off saving 6.36ms and module total 15.38ms; source-over
tint + fewer/smaller fog banks + no dry haze fill brought
those to 1.85ms and 10.59ms.

Live autoplay+rain (`capture.json` perf): fps 5.6, frame p50
183.2ms, p95 200.1ms, drawMsAvg(cum) 17.46 (round-01 before
15.62 / after 18.22, same harness, scene/speed vary).
Bake: wall 8.2s, totalMs 590, max slice 49.5ms, canvas
54.8MB. Round-01 bake jump (wall 6.6 -> 10.0s) is harness
variance: the graphics module is not in the bake path (sprites
bake lazily on first draw), and round-02 numbers land between
the round-01 before/after pair on every bake metric.
Real-iPhone fps A/B with `?gfx=0` still owed before deploy;
no deploy this round.
