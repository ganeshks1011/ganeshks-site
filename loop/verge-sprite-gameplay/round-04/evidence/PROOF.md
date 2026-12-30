# VERGE Sprite round 04 builder proof

Build `vs20261229-4`, unlisted/noindex, fork only
(`games/verge-sprite/` + this loop folder; `games/verge/`,
SWELL and DAPPLE untouched, their concurrent dirty files not
staged). Round 03 scored 8.3/10 ITERATE (1 P0, 4 P1 incl.
iPhone cap, 5 P2). This round fixes the P0, both code P1s and
all five P2s; no self-score, fresh reviewer to judge.
Screenshots at 390x844 CSS px (dsf1, same as round 03) plus
desktop, share card, and live-motion video/GIF/contact sheet.

## P0: modifier glyphs no longer occlude the judged space

Root cause: 0.62-world-unit sprites on the lane centreline at
segment entry, so perspective grew them into ~70px black
discs over lane/hero/floaters as they approached. Fix, both
renderers:

- Edge placement: glyphs sit outside the outer curb
  (lane = -(width/2 + 0.26); lane- is the convex side on
  every segment, away from the next segment, centre gem and
  judged corner), lower (height 0.52, was 0.78).
- Screen-size cap: per frame the world scale is derived from
  camera distance so the disc holds a capped screen diameter
  (34px current/next segment, 30px two ahead, 26px three
  ahead) however close it gets; world diameter also clamped
  0.14-0.42. Canvas fallback disc is a fixed 22px.
- Near fade: opacity fades 0.92 -> 0 as the glyph closes
  from 1.35 to 0.55 tiles from the hero, so it is gone
  before it can reach the hero/floater anchor.
- Evidence geometry is logged per capture (debug `glyphs`:
  modifier, lane, screen x/y %, diameterPx, opacity).
  Lantern-ahead: slick 34.0px opacity 0.38 fading at the
  edge, lantern 34.0px at x44.7/y49.6, wind 26.0px far.
  Lantern-inside: lantern 34.0px opacity 0.52 fading,
  wind 30px, sparks 26px. Wind-ahead: wind 34px x38.7,
  sparks 30px. Wind-inside: wind 34px opacity 0.39 fading
  beside the hero, sparks 34px. Every glyph lane -0.87
  (outside the 1.22-wide L100 road, half-width 0.61), every
  diameter <= 34px, well under hero height. Recaptured:
  `vs4-lantern-ahead-390.png`, `vs4-lantern-inside-390.png`,
  `vs4-wind-ahead-390.png`, `vs4-wind-inside-390.png`.
  The road paint (lantern dark stretch + amber edges, wind
  diagonal gusts below) plus the small edge glyph is the
  tell; nothing covers lane centre in any frame.

## P1 fixes

- Skid arc is a tyre mark now: ribbon half-width
  0.10 -> 0.045, alpha 0.85 -> 0.50, arc shortened
  (0.85/0.70 -> 0.60/0.50 tiles), smoke 20 puffs at
  0.85 scale/0.55 opacity -> 8 puffs at 0.38/0.28 growing
  to 0.61 max and gone in 0.6s, tyre-trail skid width
  0.07 -> 0.05 and alpha 0.55 -> 0.40.
  `vs4-skid-v-after-390.png` / `vs4-skid-u-after-390.png`
  show a thin dark arc on the asphalt, hero clear of the
  corner; mid-arc bankDeg +44.1 / -44.1 unchanged.
- Cross-fade ghost twin: opacity curve is now a pure
  single-silhouette function (`turnPoseOpacities`,
  systems/rider, unit-tested). Ride opacity reaches 0 by
  9% of the arc (was 0.47 at turnT 0.167), turn pose owns
  the middle at 1.0, ride returns only after 90% as the
  turn pose leaves; at no sampled t are both poses above
  0.4. Live-motion sampler: turnT 0.167 bankDeg 19.6
  turnOpacity 1 rideOpacity 0 (both headings), turnT 0.5
  bankDeg 36.3 rideOpacity 0. Contact sheet
  (`vs4-motion-contact-sheet.jpg`, video t=42.0-49.5s,
  0.5s apart) shows one bear per frame through both turns;
  `vs4-motion-after-390.png` has one head. Video/GIF:
  `vs4-motion-turns.webm` / `.gif`, sampler JSONs alongside.
  Honest limit unchanged: headless SwiftShader stretches
  wall-clock pace; game-time opacity shape is proven, phone
  frame pace is not.

## P2 (all five, done)

- Perfect/Graze streak points, visible: Perfect pays +1,
  rising to +2 from the 4th consecutive Perfect (milestone,
  not a per-turn ramp; a +3 cap inflated bot median score
  ~60% in regression, so it was softened before capture).
  Clean/edge turn resets the streak. Graze pays +1 per
  full continuous second in the edge band, streak counted
  per graze run, leaving the band resets; brief brushes
  pay nothing. Floaters name the points: `vs4-perfect-390.png`
  "Perfect x2 +1" (score 4, bonusPoints 2, streak 2, one
  floater; family dedupe stops "Perfect +1" stacking under
  it, and long labels shrink-to-fit instead of clipping),
  `vs4-graze-390.png` "Graze +1" (score 2, bonusPoints 1;
  graze label throttle moved to the game clock after a
  capture showed an unpaid label replacing the paid one
  under slow headless frames, then recaptured). Score =
  seconds + star points + bonus points; game-over Details
  line lists streak points. Unit-tested in
  `tests/v4.unit.test.ts` (milestone, reset, graze pay/reset,
  opacity curve).
- Gems smaller: corner radius 0.17 -> 0.13, regular
  0.13 -> 0.10, ring 0.17 -> 0.13, hover 0.42 -> 0.36,
  Canvas radii matched. Near gems in lantern/wind shots are
  compact diamonds on segment centres, corners still clear.
- Celebrate distinct: on complete the hero renders 1.32x,
  upright (no heading tilt) with a bounce, raised paw
  readable; finish posts are dark with gold ball caps
  (was plain yellow sticks); 100-dot grid shrunk
  (8px -> 6px, max-width 330 -> 290, opacity 0.75).
  `vs4-complete-390.png`: 41 / 24 / 110m, arm up clear of
  the gate post.
- Ready arrows unclipped: play button max-width
  280 -> 240px, row gap 12 -> 10px, so
  44+10+240+10+44 = 348px inside the 358px controls width
  at 390px; steppers opaque, disabled opacity 0.45 -> 0.65
  so both circles read whole (`vs4-ready-390.png`).
- Wind streaks are diagonal gusts, not a crosswalk: five
  staggered thin streaks angled 0.62 rad forward toward
  the push side plus shorter companions, in 3D and Canvas
  (Canvas also gained lantern dark stretch + amber edges
  for parity). Visible in wind-ahead/inside shots running
  diagonally with the push, never transverse bars.

## Bot regression (300 runs/cell, real controller)

Death % and median survival are identical to round 03 in
every cell (no difficulty change); median/mean score rose
because Perfect streak points now pay, most for the
apex-tapping bot. Old best scores are therefore not
directly comparable with vs4 scores; named plainly.

| Level | Sigma | Death % | Median survival s | Median score | Mean score |
|---:|---:|---:|---:|---:|---:|
| 1 | 40ms | 0.0 | 36.4 | 106 | 106.4 |
| 1 | 70ms | 7.3 | 36.3 | 89 | 86.7 |
| 10 | 40ms | 0.3 | 39.8 | 131 | 131.0 |
| 10 | 70ms | 25.0 | 39.5 | 108 | 96.5 |
| 50 | 40ms | 7.3 | 61.6 | 236 | 230.5 |
| 50 | 70ms | 73.3 | 38.0 | 122 | 117.5 |
| 100 | 40ms | 22.7 | 75.8 | 327 | 293.6 |
| 100 | 70ms | 87.7 | 27.8 | 96 | 115.9 |

## Anchor and capture log

- Mobile playing: hero x50.000 y63.906, zero drift.
- Desktop 1280x800: hero x50.000 y63.464
  (`vs4-ready-desktop.png`, `vs4-playing-desktop.png`).
- Lean mid bankDeg -36.3 / +36.3, skid mid +44.1 / -44.1,
  turnOpacity 1, rideOpacity 0 at turnT 0.5 both headings.
- Perfect x2 +1 at score 4 (bonus 2), Graze +1 at score 2
  (bonus 1), complete 110.66m celebrate, share text
  unchanged ("41 pts, 110m", verge-sprite URL).
- Glyph geometry per lantern/wind frame logged above;
  max diameter 34.0px, all lanes -0.87, near glyphs fading
  (opacity 0.38-0.52 beside the hero).
- 41 PNGs + share card + motion webm/gif/contact
  sheet/sample JSONs in this folder. Graze shot recaptured
  alone after the game-clock label fix on the same
  vs20261229-4 tag; all other shots from the main run.

## Gates

- typecheck: pass.
- unit: 80 pass, 0 fail, 5745 expect() calls
  (74 round-03 + 6 new v4).
- build: pass, `VERGE Sprite build complete (vs20261229-4)`.
- check: pass, `build output up to date (vs20261229-4)`.
- e2e: 55/55 checks passed (incl. coyote rescue, restart guard, complete 110.66m, share text/url, desktop anchor y63.464, autoplay, no page errors).
- Bundle: 1,536,947 bytes raw + index 10,071; first-paint
  gzip ~33.3KB (main 29.5 + CSS 3.9), under the ~35KB
  budget stated in round 03.

## Remainders (honest)

- iPhone tap feel, latency, audio unlock, safe areas still
  owed to Ganesh's device; headless proves state, not feel.
  This caps the score below 9 until he plays it (criterion
  12), however clean the evidence gets.
- Live-motion capture is real but headless-paced:
  SwiftShader fps stretched video time (turns at video
  t~42-50s) and thinned the rAF sampler to a few rows.
  Single-silhouette opacity in game time is proven by the
  sampler rows + unit curve; phone frame pace is not.
- Score economy changed: streak points raise scores versus
  vs3 bests/challenge targets set under the old economy.
  Challenge URLs still work; the target is just easier.
