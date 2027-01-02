# Review — Seattle top-view map / LOD / shoreline / bake, round-01

Fresh reviewer (did not build this round). Judged from the round-01
evidence at real size: intro frames 01-04 (0 / 1.5 / 3 / 5 s) and
gameplay frames 05-06 at 390x844, plus `capture-report.json`.
Builder notes in GOAL.md were treated as claims to check, not facts.

## Score: 7.7 / 10 — no P0, deploy approved as s20270101-10 (P1s to next loop)

| Area | Score | Why |
|---|---|---|
| Shoreline | 8.2 | Elliott Bay shore is one smooth curve in 01/02 and at gameplay scale in 05; piers, promenade and Alaskan Way stay anchored, no shed over the road, no straight diagonal segment. Report: curvature 20 m vs chord, Alaskan clearance 20.7 m. Lake Union south shore still reads angular in 01 (P2). |
| Zoom LOD / dive | 7.8 | The baseline defect is gone: 02 (district, sc 0.405) shows faint lit hierarchy lines with no playable-rectangle stamp and no seam; 03 (street, sc 1.01) is opaque detail fabric with markings still out; 04 landing is a normal gameplay frame, HUD in, markings full. LOD alphas in the report move as cross-fades (district detail 0.53, street backdrop 0.23) and the new gate asserts no alpha step >= 0.08 anywhere in sc 0.15-2.82. District double-exposure scratch lines remain (P1-1). |
| Road hierarchy | 7.6 | City band (01) arterials/I-5 only; district adds major before minor (report roadMajor 0.51 vs roadMinor 0.03); street full graph; markings only near gameplay. In 03 the unmarked road ribbons are very wide and junctions blobby, so the street band reads heavier than gameplay (P2). |
| District fabric | 7.0 | Palettes differ on paper, but at 390 in 01 Belltown / Queen Anne / downtown are all muddy brown-grey speckle and the green park blobs repeat uniformly; district identity is weak at the size the player sees (P1-2). Downtown handoff has no double exposure in 03, which is the part that matters for the dive. |
| Landmark plan detail | 7.4 | Needle, Wheel, piers, Colman Dock + queue lanes, stadiums and arena read in 01; monorail guideway is a faint hairline and Columbia/Library/Smith/King Street plan detail is present but not identifiable at city scale (P1-3). Depictions only, no markers/labels added — rule kept. |
| Bake / canvas budget | 7.5 | Measured total 55.0 MB of the 64 MB budget (detail 23.5 + backdrop 20.4 + noise 3.5 + composites 7.6), down from ~67-74 MB baseline; backdrop bake is chunked (46 slices, menu-scheduled), max slice 48.7 ms, detail max 40.6 ms, 0 page errors, real dive 5146 ms. Margin is thin: builder admits intermediate runs spiked >50 ms under contention, and headless fps ~12 (DPR2 software canvas) proves nothing about iPhone dive feel (P1-4). |

Gates re-run by reviewer: `npm test` in games/slipline — 11/11 pass,
including the new top-view test (LOD band order, minor never ahead
of major, alpha continuity across the dive, shore curvature > 8 m,
Alaskan clearance > 10 m, canvas total <= 64 MB). Capture report:
0 page errors.

## P0 — none

Nothing blocks deploy: no seam rectangle or layer pop in any intro
frame, landing frame equals gameplay, shoreline agrees across
backdrop/detail/gameplay, canvas budget met with headroom, bake no
longer freezes intro start synchronously, player car / HUD / exit
are clear in 04-06, tests pass, render-only scope (07-render.js +
one test hook + gates) leaves sim/graph/fairness/cone/HUD and other
cities untouched.

## P1 — fix next loop (accepted for this deploy)

1. **District-band double exposure reads as scratches.** In 02 the
   backdrop fabric grid, gold arterial strokes and the fading graph
   overlap into thin diagonal X-lines across downtown that look like
   artifacts, not streets. Fade arterial strokes out earlier as
   roadMajor fades in, and drop backdrop grid contrast in the
   district band so one road system owns the frame at a time.
2. **District fabric identity is weak at 390.** In 01 the districts
   are one muddy speckle; only water, parks and landmarks separate
   them. Push per-district value/hue separation (not just palette
   swaps at the same luminance) and vary block grain size by
   district so Queen Anne/Belltown/Capitol Hill read differently
   from downtown in the first second of the dive.
3. **New landmark plan detail is sub-visible at city scale.**
   Monorail guideway, Columbia Center tiers, Central Library,
   Smith Tower and King Street tower cannot be picked out in 01.
   Either exaggerate plan silhouettes further at city band (fade
   the exaggeration out by district band) or accept them as
   texture; do not add labels.
4. **Bake slice margin + iPhone perf unproven.** Max slice 48.7 ms
   against a 50 ms cap, with admitted >50 ms spikes under
   contention; no steady-state or iPhone dive fps. Split the
   backdrop fabric row slice further for headroom and get Ganesh's
   iPhone dive verdict post-deploy before claiming the bake is free.

## P2

- Lake Union south shore in 01 has a hard angular corner and a row
  of mooring dots that reads as a dotted line; curve it like
  Elliott Bay.
- Street band (03) road ribbons are wider/darker than gameplay
  roads, so the dive lightens as markings fade in; narrow the
  roadWidth ramp at sc ~1.
- Signs loop-2 P1s still visible in 05/06 (blade text obscured by
  yield/one-way signs, oversized yield, parking signs over roof
  lean) — preserved backlog per GOAL scope freeze, not this loop.

## Verdict

Deploy s20270101-10. The loop's core promises hold in evidence:
curved agreed shoreline, no seam/pop across the 5 s dive, hierarchy
by band, canvas 55.0/64 MB, chunked bake, 0 page errors, 11/11
gates. Remaining work is legibility polish (P1-1..3) and real-device
perf proof (P1-4), none of it blocking.
