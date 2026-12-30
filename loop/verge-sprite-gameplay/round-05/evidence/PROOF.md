# VERGE Sprite round 05 builder proof

Build `vs20261229-5`, unlisted/noindex, fork only
(`games/verge-sprite/` + this loop folder; `games/verge/`,
SWELL and DAPPLE untouched, their concurrent dirty files not
staged). Trigger: Ganesh 2026-12-30 on live vs20261229-4,
"The position looks incorrect for sprite". Round 04 scored
8.7/10 CEILING-device; this is the device verdict finding a
real defect, so it becomes round 05. No self-score; fresh
reviewer to judge. Screenshots at 390x844 CSS px (dsf1) plus
desktop, autoplay both headings, and an annotated
before/after contact sheet.

## Root cause

The physics point, contact shadow and judged dot were always
on the road centreline at the 50% x / 63.906% y anchor. The
visible sprite was not:

1. Ride pose: the 3D billboard placed the plane CENTRE over
   the physics point (`rider.position = riderPos + 0.48 *
   height` in world Y) and rotated the heading tilt
   (`RIDER_TILT = 0.4` rad, renderer3d.ts:97) about that
   centre. The rear-wheel contact sits half a sprite height
   below the pivot, so the tilt swung it sideways by
   sin(0.4) * 0.5 * 1.11 = 0.216 world units, plus the
   texture's own off-centre contact. Measured contact in
   `rider-left.webp` is at x 0.524 of texture width (the
   scarf extends to the right edge, so image centre is not
   the scooter), giving a total lateral displacement of
   0.234 world units, sign flipping with heading/mirror:
   heading u wheel 0.234 left of centreline, heading v
   0.234 right. At 390px wide (~109 px per world unit at
   hero depth) that is about 26px, 15% of the 1.55-tile
   road width. Centre dashes passed beside the scooter and
   the contact shadow ellipse sat offset from the wheels,
   exactly as Ganesh saw. The anchor metric never caught it
   because it only projected the physics point.
2. Lean/skid poses: the turn-sprite pivot compensation
   assumed the tyre contact at the bottom centre of the
   texture. It is not: lean contact x 0.711, skid x 0.794
   (alpha > 128 cluster in the bottom 0.5% rows of each
   cutout). After the old compensation the lean wheel was
   still 0.174 and the skid wheel 0.229 world units off
   centre mid-arc (~19px and ~25px), and the skid contact
   floated ~0.13 world units above the anchor.
3. Sad pose: contact x 0.200, so the game-over scooter sat
   0.221 world units off its settle point, sign per heading.
   Celebrate x 0.522 was nearly centred (0.025 at 1.32x).
4. Bank step-out translated the whole sprite up to 0.12
   world units along the old heading on skid turns (6.6px
   screen x at 390px), so even a correctly anchored patch
   would drift off centre mid-turn, against the zero-drift
   anchor criterion.

Canvas fallback was not affected: it already pivots on a
measured anchor between the wheel hubs (renderer.ts
RIDER_POSES anchorX 0.598).

## Fix

Contact-anchored placement, renderer only, no gameplay,
difficulty, speed, scoring or input change:

- `src/systems/rider.ts:129` `RIDER_SPRITE_CONTACT`: measured
  tyre-patch point per pose (ride 0.524, lean 0.711, skid
  0.794, sad 0.200, celebrate 0.522; all y 0.998).
  `spriteContactScreenOffset` (rider.ts:155) is the pure
  scale/mirror/rotation offset math, unit-tested in
  `tests/v5.unit.test.ts` including the legacy displacement
  numbers above.
- `renderer3d.ts:1865` `placeOnContact`: sets scale, computes
  the contact offset through the full billboard quaternion
  (camera, yaw arc, suspension, tilt/bank, mirror, squash,
  hero scale), and places the plane centre at
  target minus offset. The centre is derived from the
  contact, never the other way round. Applied to ride, sad
  and celebrate (renderer3d.ts:2042) and to the lean/skid
  cross-fade sprite (renderer3d.ts:2074), which now shares
  the exact same tyre-patch target as the ride pose, so the
  cross-fade cannot jump sideways.
- Contact target is the physics point (road centreline) plus
  bob lift (renderer3d.ts:2027); falling keeps the fall-body
  position so the sad scooter rests where it lands. Bank
  step-out no longer translates the sprite; the bank
  rotation alone carries the step-out read. Tail glow now
  follows the contact target.
- Proof logging: `turn().contact` (debug surface) projects
  the visible tyre patch and the road centreline (physics
  point) every frame and reports dx/dy in screen px for
  both sprites, plus contact and centreline screen %.
  E2E now asserts the patch on the centreline in straight
  autoplay on both headings (p90 |dx| < 2px).

Sprite orientation, size, tilt/bank angles, opacity curve,
turn timing and all motion springs are unchanged; the fix is
a pure translation of each pose (ride about 26px toward the
centreline, direction per heading).

## Measurements (390x844, dx = tyre patch minus centreline)

Before (vs4, from code constants + measured texture
contacts, unit-tested; round-04 frames in contact sheet):

| Pose / heading | dx world | dx px approx |
|---|---:|---:|
| ride u | -0.234 | -26 |
| ride v | +0.234 | +26 |
| lean mid-arc | +/-0.174 | +/-19 |
| skid mid-arc | +/-0.229 | +/-25 |
| sad u / v | -0.221 / +0.221 | -24 / +24 |

After (vs5, logged `turn().contact` at capture):

| Capture | Heading | dx px | dy px | Contact % |
|---|---|---:|---:|---|
| playing-u | u | 0.0 | -0.06 | 50.000 / 63.900 |
| playing-v | v | -0.0 | -0.76 | 50.000 / 63.816 |
| lean-u-mid (bank -36.3deg) | u | 0 | 0 | 50.000 / 63.906 |
| lean-v-mid (bank +36.3deg) | v | 0 | 0 | 50.000 / 63.906 |
| skid-v-mid (bank +44.1deg) | v | 0 | 0 | 50.000 / 63.906 |
| skid-u-mid (bank -44.1deg) | u | -0.0 | 0 | 50.000 / 63.906 |
| autoplay-u | u | 0.0 | -0.52 | 50.000 / 63.844 |
| autoplay-v | v | -0.0 | -0.30 | 50.000 / 63.870 |
| lantern-ahead | v | 0 | 0.77 | 50.000 / 63.997 |
| wind-inside | u | 0.0 | 0.56 | 50.000 / 63.972 |
| complete (celebrate bounce) | u | 0 | -6.21 | 50.000 / 51.847 |
| gameover (sad, settled off road) | u | 12.83 | 51.67 | 58.627 / 56.718 |

dy in play is the bob lift only (under 1px); lean/skid
frozen mid-arc read exactly 0/0 for both sprites
(turnDx = dx). Game-over dx/dy is the fall displacement of
the settle point from the centreline, not an anchor error:
the sad contact sits on the fall body, whole above the
card (`vs5-gameover-390.png`). Anchor unchanged: hero
x50.000 y63.906 mobile, x50.000 y63.464 desktop
(`vs5-playing-desktop.png`, desktop-cam log).

`vs5-before-after-contact-sheet.png`: round-04 vs round-05
crops both headings, yellow dashed centreline through the
anchor and red cross at (195, 539). Before, the line passes
beside the scooter and through the shadow; after, it passes
through the rear wheel and along the dashes both ways.
`vs5-playing-390.png` / `vs5-playing-v-390.png`,
`vs5-autoplay-u-390.png` / `vs5-autoplay-v-390.png`,
lean/skid arcs both headings, gameover, complete, ready,
paused, perfect, graze, lantern/wind, levels 37/85/100,
share card, challenge landing and desktop in this folder
(44 PNGs + contact sheet).

## Gates

- typecheck: pass.
- unit: 87 pass, 0 fail, 5785 expect() calls
  (80 round-04 + 7 new v5 contact tests).
- build: pass, `VERGE Sprite build complete (vs20261229-5)`.
- check: pass, `build output up to date (vs20261229-5)`.
- e2e: 56/56 checks passed (55 round-04 + new tyre-patch
  centreline check: autoplay straight play u count 25
  p90 |dx| ~0px max ~0px, v count 20 p90/max ~0px,
  contact x 50.000% both headings; no page errors).
- Difficulty/gameplay untouched by construction: diff is
  render placement, debug logging, tests and build tag
  only; no controller, tuning (except tag), track, scoring
  or input change, so bot death rates cannot move.

## Remainders (honest)

- Ganesh's iPhone still owed: tap feel/latency/audio, and
  now specifically whether the corrected position reads
  right in his thumb at real frame pace. Headless dx = 0
  proves geometry, not feel.
- The bear's head now sits further toward the inside of the
  road direction than vs4 (the whole sprite translated so
  the wheel, not the image centre, is on the centreline).
  That is the correct scooter-on-road read in the captures,
  but it is the visible change Ganesh should confirm.
