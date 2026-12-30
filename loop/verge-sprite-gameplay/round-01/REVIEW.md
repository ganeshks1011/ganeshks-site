# VERGE Sprite gameplay review, round 01 (fresh reviewer)

Evidence judged: GOAL.md criteria, PROOF.md numbers, all 22
screenshots in round-01/evidence/ viewed as images (390x844 +
desktop). No builder code read. Build vs20261229-1.

## Score: 6.5/10 gameplay. Verdict: ITERATE

Not close to 9. The fork mechanics inherited from VERGE v35 are
sound on paper (gates 48/48, anchor exact, pace numbers on
target), but the thing this lane exists for, the multi-pose
sprite hero, is invisible or wrong in 3 of its 5 poses, and the
difficulty ramp is a wall past L10 by the builder's own bot
numbers. A 9 cannot be awarded on unproven iPhone tap feel
either; headless numbers are not feel (criterion 12).

Where the missing 3.5 points go:

- -1.0 hero poses: sad, celebrate and fall are never actually
  seen; lean/skid cross-fade is not demonstrated on the road.
- -1.0 difficulty ramp: bot death 98-100% at L50/L100, 87% at
  L10 with sigma70 tap noise. That is not "sane" (criterion 5).
- -0.5 tap/restart: no latency measurement, no device proof,
  250ms restart guard is short against a death tap.
- -0.5 score/feedback: perfect/graze feedback not visible in
  its own screenshots, distance reads 0m on level complete,
  share card itself never shown.
- -0.5 turn readability at distance: far zigzag collapses into
  a pile of gold diamonds sitting on the corners.

## Subscores

| Area | /10 | Basis |
|---|---|---|
| Tap feel | 7.0 | Lockout 45ms, buffer from 20ms, coyote 52ms, coyote rescue + no-double-turn in e2e. No input-latency number, no iPhone proof, perf shots missing (SwiftShader closed the browser). Numbers only. |
| Turn readability | 7.5 | Next corner is legible and the hero does not hide the apex in vs1-playing/turned-390. Far turns at L37/85/100 compress into overlapping diamonds on the corners; the road also exits the right edge mid-frame in vs1-playing-390. |
| Pace | 8.0 | First turn ~2.6s, L1 ~8.1 turns/10s: matches criterion 4 exactly. L100 ~18.3 turns/10s is where pace stops being pace and becomes the ramp problem below. |
| Difficulty ramp | 5.0 | Shortest L100 gap 455ms clears the 370ms floor, but death rates do not: L1 sigma70 62%, L10 87%, L50 100%, L100 100% (median survival 5.4s). L37/85/100 playing shots are visually identical openings; modifiers are unreadable in play except the pale slick segment. |
| Restart speed | 7.5 | Ride again is the dominant button, e2e proves pose/heading restore with no stale-pose bug, autoplay self-restarts. Guard is only 250ms; the house pattern is ~700ms because the death tap lands on the same spot. Unproven against a real thumb. |
| Score/share | 6.5 | Score/best/distance visible in HUD and cards; share/challenge point at /games/verge-sprite/ per PROOF. But: complete card shows 41 with 0m, Best is duplicated in HUD and card, and no screenshot shows the actual share card/text a recipient gets. |
| Hero poses | 5.0 | Ride pose readable on both headings, mirrored correctly, anchor 50.000/63.906 with zero drift. Everything else fails visually, see P0s. Desktop anchor y is 66.930, not ~64. |

## P0 (blocks 9+, blocks ship)

1. Sad / fall / celebrate poses are never visible.
   vs1-falling-390: road gone, hero gone, speech bubble
   ("That corner had one job.") points at the top of the card.
   vs1-gameover-390: hero is a sliver at the right edge.
   vs1-late-turn-gameover-390 and vs1-skid-3-390: sad pose is a
   faint ghost behind the translucent card. vs1-complete-390:
   celebrate pose is two ears behind the card, finish gate
   floating over open water with no road under it.
   Fix: on fall, keep the hero in frame at the anchor (camera
   holds the edge, hero drops beside it, sad pose fully
   visible for ~600ms before the card rises); card must not
   cover the hero, or the sad/celebrate sprite must be rendered
   inside/on the card at full opacity. Recapture falling,
   gameover, complete with the pose unobscured. Criterion 1
   names these poses; right now they may as well not exist.

2. Lean/skid cross-fade is not demonstrated, and the one skid
   frame is wrong. vs1-skid-1-390 is the plain ride pose after
   the turn, no lean. vs1-skid-2-390 shows a side-profile
   scooter floating over water off the road, bear a black blob,
   scarf hanging straight down, hero at roughly 35% x instead
   of the 50% anchor: perspective, position and heading all
   disagree with the road. vs1-skid-3-390 is a game-over card,
   not a skid. Fix: capture a 3-frame sequence through one
   successful turn arc on the road (lean in, skid at apex,
   ride out, both headings), hero contact patch on the road
   surface in every frame. If skid-2 is a real gameplay state
   (late turn leaving the road), the pose still must read as
   falling, not parked sideways over the sea.

3. Difficulty wall. Retune or re-prove: bot death at sigma70
   must come down to sane levels (target: L10 under ~50%,
   L50 under ~85%, L100 median survival well above 5.4s), or
   publish bot numbers at a noise level argued to match a
   practiced human thumb, with that argument stated. Inherited
   tuning is not a defence in a gameplay loop; criterion 5
   says death rates sane and they are not.

## P1

4. Perfect/graze feedback invisible: vs1-perfect-390 and
   vs1-graze-390 show no label, no score change (0, 2-3m).
   Either the feedback is too brief/faint to catch or it is
   absent. Make it readable at 390px for at least ~500ms and
   recapture mid-feedback.
5. Distance bug: vs1-complete-390 shows score 41, Best 41, 0m
   in both HUD and card. Fix distance on level complete;
   add an e2e assert (distance > 0 on complete).
6. Restart guard 250ms is short. Raise toward ~600-700ms or
   prove with a device test that the death tap cannot hit
   Ride again. Also the pause button becomes a play triangle
   on falling/gameover but stays pause on late-turn gameover:
   pick one state icon for game-over screens.
7. Far-corner clutter: gold diamonds sit on/above distant
   corners (worst L37/L100 playing) and read as obstacles on
   the judged point. Fade/shrink diamonds beyond the next two
   corners, keep the next corner diamond-free.
8. Level-ready screens bury the hero: modifier card covers the
   scooter and road in L37/85/100 ready shots, and those three
   captures still show the old two-line title while
   vs1-ready-390 was recaptured one-line. Evidence must be one
   build: recapture all ready shots after the title fix, and
   shrink the modifier card so the hero is whole.
9. Share proof missing: capture the share card/text and a
   challenge URL landing state. A Share button is not
   score/share evidence (criterion 7).
10. Desktop anchor y 66.930 vs ~64 target, and clipped cliff
    fragments at the top corners of the letterbox column.
    Fix anchor to match mobile or state the desktop exception
    in GOAL.md; remove or complete the cliff fragments.

## P2

11. Modifier copy is redundant text ("Narrow spine, the ridge
    pinches narrow", "Wind gust, gusts push you sideways").
    One short phrase per modifier; icons already carry it.
12. Bundle 1.6M total, renderer3d 149kB gzip, for a sprite
    hero game shared by link. State a first-load budget and
    what would cut it; the GLB saving (~700kB) is real but
    the remaining weight is unexamined.
13. Duplicate Best in HUD pill and card on every game-over;
    drop one. "Details" affordance is grey text with no button
    affordance at 390px.

## What is genuinely good (no inflation, just facts)

Anchor zero drift measured, not asserted (50.000/63.906 across
turns). No GLB in bundle and e2e asserts no .glb request.
Save-key isolation asserted. Pace numbers hit criterion 4
exactly. Ride pose on both headings is clean and readable.
Gates green 48/48 e2e, 72 unit.

## Verdict

ITERATE. Fix P0-1 and P0-2 (pose visibility + turn-arc
evidence), P0-3 (ramp), and P1-4/5/8/9, recapture, re-review.
No ceiling named: every defect above is fixable framing,
tuning or evidence, none is inherent to pre-rendered sprites.
iPhone tap feel remains owed to Ganesh's device and caps any
future score below 9 until he plays it.
