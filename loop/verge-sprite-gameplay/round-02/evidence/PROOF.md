# VERGE Sprite round 02 builder proof

Build `vs20261229-2`, unlisted/noindex, fork only
(`games/verge-sprite/` + this loop folder). Round 01 scored
6.5/10 ITERATE (3 P0, 7 P1). This round fixes each item; no
self-score, fresh reviewer to judge.

## P0 fixes

### End poses visible
- Root cause: renderer fall integration keyed on
  `snapshot.fallSeconds < 1.1`, but controller `fallSeconds`
  freezes at gameover, so the sad hero integrated forever and
  sailed off screen. Now the renderer owns a local fall age
  capped at settle (0.65s), lower exit velocity, floor clamp;
  Canvas fallback integrates only in `falling` phase with
  drift/drop clamps.
- Falling phase lengthened 0.45s -> 0.65s and horizontal fall
  speed decays, so the sad pose settles beside the exit
  before the card rises.
- End-state camera framing: `endBlend` eases lookahead down
  and distance up on falling/gameover/complete, lifting the
  hero whole above the card. Play anchor untouched at blend 0.
- Complete always shows celebrate (renderer phase rule +
  bootstrap mascot), not score-gated encourage/ride.
- Evidence: `vs2-falling-390.png` (natural corner fall, road
  in frame, sad pose), `vs2-gameover-390.png` and
  `vs2-late-turn-gameover-390.png` (sad hero whole above
  card), `vs2-complete-390.png` (celebrate arms-up at the
  finish gate, gate posts grounded on road).

### Lean/skid cross-fade, both headings
- Deterministic evidence: dev `freezeTurnArc(0/0.5/1)` holds
  the real cross-fade state (game paused, turn arc frozen)
  at three points of one turn, ball on road at the corner.
  Files `vs2-lean-v-1/2/3-390.png`, `vs2-lean-u-1/2/3-390.png`,
  `vs2-skid-v-1/2/3-390.png`, `vs2-skid-u-1/2/3-390.png`
  (skid = edge-tier turn at L85 speed).
- Mid-arc state logs (turnT 0.5, turnOpacity 1): lean-v rider
  x49.58 y64.09, lean-u rider x50.42 y64.09, skid-v rider
  x48.30 y64.64, skid-u rider x51.70 y64.64 (bank step-out).
  Contact patch (camera hero) stays x50.000 y63.906 through
  every arc.
- Skid bank offset reduced (0.2 -> 0.12 tiles), skid mark
  narrower/lighter, turn sprite banks harder (rotateZ factor
  0.35 -> 0.8) and ride ghost fades to 2% at mid-arc, so the
  pose reads on-road, not off-road/blob.

### Difficulty wall softened (config only)
Diagnosis: plain-segment deaths dominated; a late tap after
an early turn dies at the corner notch unless edge grace
covers the lane, so edge grace is the effective late-tap
margin. Width/speed/segment sweeps alone barely moved death
rates (even width 2.3->1.85, speed 2.65->3.55: L10 81%,
L50/L100 100%). All tuning stays in `src/config/tuning.ts`
bands + grace/width constants:
- Edge grace 0.07 -> 0.17 tiles (early 0.12 -> 0.23),
  taper to level 20 unchanged.
- Narrow-spine modifier width 0.65 -> 0.8 tiles.
- Bands (speed tiles/s, width tiles, segment min-max):
  L1 3.0/1.55/3.0-4.3, L10 3.2/1.45/2.85-4.05,
  L25 3.4/1.35/2.7-3.8, L50 3.55/1.28/2.6-3.55,
  L75 3.72/1.24/2.5-3.4, L100 3.9/1.16/2.45-3.15.
  Speed/cadence still rise, width still narrows, shortest
  L100 gap 2.45/3.9 = 628ms (floor 370ms).
- Skid speed threshold follows bands: 4.0 -> 3.6 tiles/s
  (`src/systems/rider.ts`), edge skids from ~L50.

Bot regression (`bun tests/bot-regression.ts`, 300 runs/cell):

| Level | Sigma | Death % | Median survival s | Median score | Mean score |
|---:|---:|---:|---:|---:|---:|
| 1 | 40ms | 0.0 | 36.4 | 77 | 77.2 |
| 1 | 70ms | 13.7 | 36.3 | 68 | 65.2 |
| 10 | 40ms | 1.3 | 39.8 | 94 | 94.3 |
| 10 | 70ms | 35.7 | 39.4 | 81 | 69.3 |
| 50 | 40ms | 20.0 | 59.0 | 167 | 154.5 |
| 50 | 70ms | 86.3 | 25.6 | 61 | 68.4 |
| 100 | 40ms | 40.0 | 69.4 | 227 | 186.3 |
| 100 | 70ms | 98.3 | 16.0 | 39 | 52.7 |

Sigma70 targets approx met: L10 35.7% (<60), L50 86.3%
(<90), L100 98.3% (approx <98, honestly slightly above a
strict 98). Median L100 sigma70 survival 5.4s -> 16.0s.
Challenge kept: sigma40 L100 still dies 40%.

## P1 fixes
- Perfect/graze feedback: floating "Perfect" / "Graze"
  labels at the rider (graze throttled 1400ms, same-text labels deduped and follow the rider), wider canvas,
  white stroke, 0.95s life. `vs2-perfect-390.png`,
  `vs2-graze-390.png`.
- Complete distance: `devForceFinish` credits ridge distance/
  turns/time; complete card shows 110m, e2e asserts >50m.
- Restart guard 250ms -> 700ms house pattern, clock starts
  when the result card rises, covers Ride again/Share/Next;
  pause-menu restart stays fast. E2E: death tap on Ride again
  blocked, restart after guard succeeds.
- Pause/play consistency: HUD cache keyed by slot (toggling
  back re-applies), pause button only in playing/paused,
  icon + aria label follow state. End screens show no pause
  button, no score pill.
- Gems: only segments <=4 ahead spawn, scale 1/0.8/0.6/0.45
  by distance, inner gem tracked, lift lowered. Level
  37/85/100 ready+playing shots show no distant corner piles.
- Ready card: modifier chips label-only, tighter card CSS;
  hero whole above the card at L37/85/100. One build title
  "VERGE Sprite" everywhere in evidence.
- Share/challenge evidence: `vs2-share-card.png` (1200x630),
  `vs2-challenge-landing-390.png`. Share text:
  "VERGE Sprite L1 complete: 41 pts, 110m, 0 stars. Same
  ridge, beat me: https://ganeshks.com/games/verge-sprite/?s=level-1&beat=41&d=24&l=1"
- Desktop anchor + letterbox: wide-aspect lookahead shortened
  0.42, island cutouts hidden above aspect 0.6 so no clipped
  cliff fragments. Desktop numbers in capture log below.

## Anchor
- Mobile playing: hero x50.000 y63.906, zero drift (round 01
  value preserved).
- Desktop 1280x800 playing: hero x50.000 y63.464 (was
  66.930), letterbox clean, no cliff fragments
  (`vs2-ready-desktop.png`, `vs2-playing-desktop.png`).

## Gates
- typecheck: pass.
- unit: 74 pass, 0 fail, 5247 expect() calls.
- build: pass, `VERGE Sprite build complete (vs20261229-2)`.
- check: pass, `build output up to date (vs20261229-2)`.
- e2e: 55/55 checks passed (incl. restart guard blocks death tap then restarts, complete distance 110.662m, celebrate/sad poses, share text/url/card, desktop anchor y63.464, autoplay, no page errors).

## Capture log (390x844 dsf2, balanced tier pinned)
- playing-u: cam hero x50.000 y63.906, pose ride.
- lean-v-mid: turnT 0.5, turnPose lean, turnOpacity 1,
  rider x49.578 y64.089.
- lean-u-mid: turnT 0.5, lean, opacity 1, rider x50.422
  y64.089.
- skid-v-mid: turnT 0.5, skid, opacity 1, rider x48.302
  y64.644.
- skid-u-mid: turnT 0.5, skid, opacity 1, rider x51.698
  y64.644.
- falling: pose sad, rider x52.063 y52.804, road in frame.
- gameover: pose sad, rider x58.627 y56.718, hero whole
  above card.
- complete: pose celebrate, distance 110.662m, rider x50.000
  y52.582.
- share: text/url as above, card 1200x630, challenge landing
  shows "Challenge - Level 1 - Beat 41".
- desktop-cam: hero x50.000 y63.464.
- 32 PNGs in this folder. Perfect/graze/desktop recaptured
  after floater dedupe/follow fix, same build tag; all other
  shots from the same vs20261229-2 capture run.

## Remainders (honest)
- iPhone tap feel, latency, audio unlock, safe areas still
  owed to Ganesh's device; headless proves state, not feel.
- L100 sigma70 death 98.3% is approx, not strictly <98%.
- Turn-arc frames are the real cross-fade frozen via dev
  surface, not live-motion captures.
