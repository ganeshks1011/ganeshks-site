# VERGE Sprite round 03 builder proof

Build `vs20261229-3`, unlisted/noindex, fork only
(`games/verge-sprite/` + this loop folder; `games/verge/`,
SWELL and DAPPLE untouched, their concurrent dirty files not
staged). Round 02 scored 7.9/10 ITERATE (1 P0, 5 P1, 4 P2).
This round fixes each item; no self-score, fresh reviewer to
judge. Screenshots at 390x844 CSS px (dsf1 this round:
dsf2 SwiftShader captures took >10s per shot under parallel
load) plus desktop, share card, and live-motion video/GIF.

## P0: lean actually leans, skid arc, live motion

- Root cause: the turn sprite rotated only
  `profileLean * 0.8` (about 9 degrees) and never got the
  heading tilt, so mid-arc it stood upright while the ride
  pose banked 23 degrees; the profile-lean sign also opposed
  the tilt and cancelled it. Fix in `renderer3d.ts`: the turn
  sprite banks into the new heading by a deterministic angle
  peaking mid-arc (0.66 rad lean, 0.78 rad skid, speed-scaled),
  pivoting on the contact patch (centre swings inside and
  drops, wheels planted), slight width squash for a distinct
  silhouette. Canvas fallback lean kick/clamp raised to match.
- Frozen arc evidence both headings:
  `vs3-lean-u-1/2/3-390.png`, `vs3-lean-v-1/2/3-390.png`.
  Mid-arc logs: lean-u bankDeg -36.3, lean-v +36.3,
  turnOpacity 1, rideOpacity 0.028, rider x50.42/49.58
  y64.09, contact patch x50.000 y63.906. Frame 2 now differs
  from frame 1 at a glance: bear and scooter rolled into the
  turn, scarf trailing out, both headings.
- Skid mark: the two straight black planks are replaced by
  one tapered, faded arc ribbon following the turn path
  (0.85 tiles behind the corner along the old heading,
  through the corner, 0.7 ahead on the new), widest/darkest
  at the apex, feathering to nothing at both ends
  (DoubleSide shader ribbon; the first version was
  backface-culled and invisible, caught in capture).
  Evidence `vs3-skid-v-1/2/3-390.png`,
  `vs3-skid-u-1/2/3-390.png` (mid bankDeg +44.1 / -44.1,
  turnPose skid, opacity 1) plus `vs3-skid-v-after-390.png`
  and `vs3-skid-u-after-390.png` with the hero clear of the
  corner so the tapered arc reads on the asphalt.
  Skid threshold 3.6 -> 3.45 tiles/s so edge skids still
  start around L50 after the ramp softening.
- Live-motion evidence (not frozen dev state):
  `vs3-motion-turns.webm` is a real recorded run with two
  live turns (to v, then back to u; no freezeTurnArc),
  `vs3-motion-turns.gif` is the turn section at 8fps,
  `vs3-motion-contact-sheet.jpg` shows timestamped frames
  (video t=32.1s to 39.6s, 0.5s apart: upright ride, banked
  cross-fade ghost at t=35.1/35.6s, leaned new heading,
  second cross-fade at t=38.6/39.1s). In-page rAF sampler
  logs in `vs3-motion-v-samples.json` /
  `vs3-motion-u-samples.json`: cross-fade states captured
  live (turnT 0.167 bankDeg 19.6 turnOpacity 0.86
  rideOpacity 0.47; turnT 0.667 bankDeg 28.2 turnOpacity 1
  rideOpacity 0.24). Honest limit: headless SwiftShader
  under parallel load ran at very low fps, so sampler rows
  are sparse and video time is stretched versus game time;
  the sequence and cross-fade timing shape are real, the
  wall-clock pace is not phone pace.

## P1 fixes

- Floater clamp/dedupe: 3D floaters are projected each frame
  and shifted in world x so the text stays inside the frame
  with an 8px margin on both headings (Canvas fallback clamps
  with measureText and now strokes like the 3D labels).
  One same-text floater max (existing dedupe, now logged:
  perfect/graze/paused all floaterCount 1 with a single
  text). Floaters age on real time even while paused, so a
  paused shot cannot show a frozen trail. Evidence:
  `vs3-playing-turned-390.png` (no clipped "Perfec"),
  `vs3-paused-390.png` recaptured after the fix (one
  "Graze", clamped, score 3 in the pause card).
- Gems off corners: the 4-point star moved from the segment
  apex (length - 0.06, exactly the judged notch, floating
  over water in projection) to the segment centre
  (min(0.55 * length, length - 1.0), centreline), so the
  next corner is gem-free by construction; unit test asserts
  centre placement and >= 0.99 tiles from the corner.
  Gems also smaller/lower (corner radius 0.2 -> 0.17,
  hover 0.52 -> 0.42) and modifier glyphs moved to segment
  entry so they no longer hide the centre gem. Lean/skid/
  playing shots show gems on segment centres, corners clear.
- Ramp tail softened (config only, monotonic bands kept):
  L50 3.55/1.28/2.6-3.55 -> 3.45/1.32/2.65-3.6,
  L75 3.72/1.24/2.5-3.4 -> 3.58/1.27/2.55-3.45,
  L100 3.9/1.16/2.45-3.15 -> 3.72/1.22/2.5-3.3
  (speed/width/segment tiles); edge grace 0.17 -> 0.20
  (early 0.23 -> 0.26); narrow spine 0.8 -> 0.86;
  wind push 0.18 -> 0.14. Shortest L100 turn gap
  2.5/3.72 = 672ms (floor 370ms).
- Modifier tells: wind segments now paint pale gust streaks
  across the lane toward the push side; lantern segments
  paint a darker stretch (0.62) with glowing amber edges;
  glyphs show up to 3 segments ahead at entry, larger
  (0.62). Wedge fix: modifier overlay rectangles are inset
  by half the road width at both ends and kept inside the
  curbs, so their corners no longer flap past the mitred
  corner union as a triangular wedge (round-02 L100 shot).
  Evidence: `vs3-lantern-ahead-390.png`,
  `vs3-lantern-inside-390.png` (dark stretch, amber edges,
  moon glyph, wind streaks ahead), `vs3-wind-ahead-390.png`,
  `vs3-wind-inside-390.png` (cross-lane streaks + gust
  glyph), `vs3-level100-playing-390.png` (no wedge).
- Perfect/graze reward evidence: scoring order stated
  plainly: Perfect/Graze are quality labels and carry no
  points by design; score is 1 point per second survived
  plus star points (1, centre star 4, shown as +1/+4
  floaters). Captures now land with a nonzero score:
  perfect-score-before 2, label up at score 2 / 7m in
  `vs3-perfect-390.png`, perfect-score-after 3 (the second
  ticking over); graze at score 2+ in `vs3-graze-390.png`,
  floaterCount 1 each.

## P2 (free, done)

- Share card: Cookie celebrate hero drawn on the card
  (idle-preloaded so it does not compete with first paint),
  zero-valued stats dropped from card and share text.
  `vs3-share-card.png`: hero right side, "41 pts · L1 ·
  110m", no "0 stars". Share text: "VERGE Sprite L1
  complete: 41 pts, 110m. Same ridge, beat me:
  https://ganeshks.com/games/verge-sprite/?s=level-1&beat=41&d=24&l=1".
- Details button: pill with border, background, shadow,
  44px target (`vs3-gameover-390.png`).
- Bundle budget stated: total bundle 1,532,826 bytes raw.
  First paint: main JS 87,264 (28,730 gzip) + CSS 14,384
  (3,863 gzip) + index 10,071 + ride sprite; Canvas paints
  first. 3D takeover adds renderer3d 571,982 (148,950 gzip,
  mostly three.js) plus pose/texture webps (incompressible,
  ~700KB raw across 13 images; largest cut-island 90,602,
  rider-skid 76,938, tex-slab 71,136). Matter chunk 86,124
  (27,447 gzip) lazy-loads only for the Canvas fall tumble.
  Budget: keep first-paint gzip under ~35KB (met: ~32.6KB);
  cut list if first-load must shrink: replace matter-js
  fall with the spring fallback (-27.4KB gzip), downsize
  cut-island and slab/curb/ocean textures, drop the Canvas
  front-facing sad/celebrate poses (71,784 raw) if the
  fallback reuses rear poses. No cut taken this round:
  gameplay was the brief, and the 3D chunk is lazy.

## Bot regression (300 runs/cell, real controller)

| Level | Sigma | Death % | Median survival s | Median score | Mean score |
|---:|---:|---:|---:|---:|---:|
| 1 | 40ms | 0.0 | 36.4 | 76 | 77.2 |
| 1 | 70ms | 7.3 | 36.3 | 68 | 67.0 |
| 10 | 40ms | 0.3 | 39.8 | 95 | 94.9 |
| 10 | 70ms | 25.0 | 39.5 | 83 | 74.5 |
| 50 | 40ms | 7.3 | 61.6 | 168 | 164.1 |
| 50 | 70ms | 73.3 | 38.0 | 91 | 89.3 |
| 100 | 40ms | 22.7 | 75.8 | 239 | 214.8 |
| 100 | 70ms | 87.7 | 27.8 | 74 | 89.1 |

Targets met: sigma70 L50 73.3% (< 75, was 86.3), L100
87.7% (< 95, was 98.3), sigma40 L100 still dies 22.7%
(challenge kept for a practiced thumb).

## Anchor and capture log

- Mobile playing: hero x50.000 y63.906, zero drift.
- Desktop 1280x800: hero x50.000 y63.464, clean letterbox
  (`vs3-ready-desktop.png`, `vs3-playing-desktop.png`).
- lean-u-mid bankDeg -36.3, lean-v-mid +36.3,
  skid-v-mid +44.1, skid-u-mid -44.1, all turnOpacity 1,
  rideOpacity 0.028 at turnT 0.5.
- perfect score 2 -> 3 around the label; graze/paused
  floaterCount 1, single text; complete 110.66m celebrate;
  lantern-inside speed 3.72, wind-inside speed 3.72.
- Skid/level/modifier shots were recaptured after the
  skid-arc visibility fix (DoubleSide) on the same
  vs20261229-3 tag; all other shots from the main capture
  run of the same tag. 37 PNGs + share card + motion
  webm/gif/contact sheet/sample JSONs in this folder.

## Gates

- typecheck: pass.
- unit: 74 pass, 0 fail, 5622 expect() calls.
- build: pass, `VERGE Sprite build complete (vs20261229-3)`.
- check: pass, `build output up to date (vs20261229-3)`.
- e2e: 55/55 checks passed (incl. coyote rescue at vs3 grace, restart guard, complete distance 110.66m, share text/url without zero stars, desktop anchor y63.464, autoplay, no page errors).

## Remainders (honest)

- iPhone tap feel, latency, audio unlock, safe areas still
  owed to Ganesh's device; headless proves state, not feel.
  This caps the score below 9 until he plays it (criterion
  12), however clean the evidence gets.
- Live-motion capture is real but headless-paced: SwiftShader
  fps under parallel load stretched video time and thinned
  the rAF sampler. Cross-fade shape/timing in game time is
  proven; phone frame pace is not.
- Wind streaks read a little like a crosswalk at 390px;
  glyph plus streak direction carries the meaning. Named
  for the reviewer, not hidden.
