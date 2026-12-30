# Round 01 proof: VERGE Sprite fork (vs20261229-1)

Forked from committed games/verge/ v20261228-35 (git archive HEAD;
parallel lane had uncommitted v36 edits in games/verge/, untouched).
Own src/build in games/verge-sprite/, no import from ../verge
(shared three-perf kit still imported, as in VERGE; it lives in
shared/, not in games/verge/). Unlisted, noindex meta.

## Hero change
- Removed src/render/hero3d.ts and all GLB assets
  (hero-trellis/teddy/scooter.glb); renderer3d no longer loads or
  hides behind a 3D hero. Bundle contains 0 .glb files; e2e
  asserts no .glb request.
- Pre-rendered multi-pose sprites are the hero: rider-left ride
  pose mirrored per heading, rider-lean/rider-skid cross-faded
  through the turn arc, rider-sad-rear on fall,
  rider-celebrate-rear on finish/star. Canvas fallback keeps
  rider-ride/sad/celebrate. Existing poses were sufficient; no
  new generation needed.
- Identifiers: build vs20261229-1, save verge-sprite:save
  (e2e asserts verge:save untouched), canonical/og/share
  https://ganeshks.com/games/verge-sprite/, title/H1
  "VERGE Sprite" (H1 shrunk to one line at 390px), debug
  window.__vergeSprite / __vergeSpriteBuild.

## Gates (final code)
- typecheck: pass (tsc --noEmit, 0 errors)
- unit: 72 pass, 0 fail, 5195 expect() across 7 files
- build: pass, VERGE Sprite build complete (vs20261229-1)
- build --check: pass, output up to date
- e2e run 1: 2 fork-caused fails (build-tag regex global name,
  ready word count 13 from two-word title) + known SwiftShader
  perf-tap timeout flake. Fixed tests; perf tap now in-page
  dispatch (tap semantics covered earlier in suite).
- e2e run 2: 48/48 checks passed, no page errors. Includes
  noindex, no-GLB-request, save-key, coyote rescue, ride-again
  pose/heading restore, autoplay turns + self-restart, desktop
  letterbox.
- screenshots: tests/screenshots.cjs captured 20 mobile shots
  then browser closed in perf section (SwiftShader); desktop
  ready/playing captured separately. Perf/fast/cinematic shots
  missing this round. Ready 390 recaptured after one-line title.

## Numbers
- Autoplay anchor (e2e): heroXPct 50.000 -> 50.000,
  heroYPct 63.906 -> 63.906 across 1.5s of turns, camYaw 0,
  camLateral 0. Desktop anchor 50.000 / 66.930.
- Perf (headless SwiftShader, fps meaningless): balanced
  40 draw calls, 3166 tris, DPR caps exact (cinematic 2,
  balanced 1.5, fast 1).
- Bot difficulty (bun tests/bot-regression.ts, Gaussian tap
  noise at apex): L1 sigma40 death 13.3% median 35.9s;
  L1 sigma70 death 62.0% median 25.7s; L10 42.0%/87.0%;
  L50 98.0%/100%; L100 99.7%/100% median 10.6s/5.4s.
  Ramp is steep past L10 for a noisy bot; inherited tuning,
  flagged for reviewer/Ganesh, not changed in fork round.
- Pace (tuning): first turn 8 tiles ~2.6s at L1, opening ramp
  2.2/1.9/1.6/1.35/1.15, steady L1 ~8.1 turns/10s,
  L100 ~18.3 turns/10s, shortest L100 gap 455ms (>370 floor).
- Input: tap lockout 45ms, buffer from 20ms, coyote 52ms,
  restart guard 250ms (src/config/tuning.ts).
- Bundle 1.6M total; renderer3d chunk 569kB (149kB gzip),
  main 85kB (28kB gzip). No GLB payload (~700kB of hero GLBs
  dropped from source).

## Screenshots in this folder
vs1-ready-390, vs1-playing-390 (heading u), vs1-playing-turned-390
(heading v, mirrored), vs1-skid-1/2/3-390 (turn cross-fade),
vs1-perfect-390, vs1-graze-390, vs1-paused-390, vs1-falling-390,
vs1-gameover-390, vs1-late-turn-gameover-390, vs1-complete-390,
vs1-level37/85/100-ready+playing-390, vs1-bg-t2-390,
vs1-ready-desktop, vs1-playing-desktop. All 390x844 dsf2 mobile
unless desktop (1280x800).

## Remainders
- iPhone tap feel, latency, audio unlock, safe areas: owed to
  Ganesh's device. Headless proves state, not feel.
- Game-over card: sad hero mostly off the right edge in
  vs1-gameover-390 (inherited fall framing); reviewer to judge.
