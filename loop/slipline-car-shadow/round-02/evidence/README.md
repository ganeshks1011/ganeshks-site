# Slipline car shadow — round 02 builder notes

Local only, no deploy/commit. Code: `games/slipline/src/07-render.js` only.

## Slab diagnosis (P0-2)

The tan slab is **body side-face, not shadow**. Pixel proof from round-01
`after-seattle-gameplay-390.png`: slab pixels (106,89,39) = taxi yellow
~(250,210,90) x 0.42, exactly the flat `rgba(4,8,15,.58)` shade over the
ground footprint; police grey slab is the same shade over white. The
round-01 shadow was also nearly invisible on asphalt: sprite fill alpha
.34 multiplied by layer alphas put the cast at ~.04 effective.

In-scope reduction applied (shadow presentation, same file): side shade
is now a gradient along -lean, .60 at the body top to .86 at the ground
edge (narrow auto/supercar .42 to .66), so the band reads as a shadowed
side merging into the contact pool instead of a flat tan/grey board.
Body extrusion height (10.5px cap) unchanged — that is the 2.5D steer,
not shadow scope. If the reviewer still sees a slab, the remaining lever
is body height/lean, which needs Ganesh's call.

## Shadow changes (P0-1, P0-2, P1-1..3)

- Sprite fill alpha .34 -> .92 neutral `rgba(5,8,14)`; layer alpha is now
  the effective alpha. Penumbra blur 0.11L (max 15) -> 0.17L (max 20),
  10 stroke steps, stronger profile.
- Two layers (was six): cast alpha .26, offset 12% of car width x height
  factor (~3.6px gameplay sedan, was ~11.5px), scale 1.08 so the far
  edge dissolves; contact AO alpha .42 at near-true scale.
- Contact pool centred 70% of the way toward the leaned body top
  (shared `carBodyHeightPx` helper, also used by the side face):
  centred on the footprint it hid under the top/side band and the drawn
  west/north wheels sat on lit asphalt. Now a dark fringe pools under
  every wheel; cast + side band cover the south-east.
- Heading 090 re-captured: short offset collapses the rear trailer read.
- Before/after sheet composited on asphalt-grey (P2-1); heading sweep
  strip added (P2-2, stills only — motion/perf still unjudged).
- Menu preview uses the same rule; only scale differs (P2-3).

## Evidence

Same set as round 01 (`after-*.png`, 390x844 headless, fresh local
server) + `before-after-sheet.png` (round01 vs round02) +
`heading-sweep-strip.png` + `capture-report-after.json` (0 errors) +
`npm-test.txt` (8/8 pass). Capture: `node capture.cjs after`.
