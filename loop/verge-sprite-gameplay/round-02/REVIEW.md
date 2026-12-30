# VERGE Sprite gameplay review, round 02 (fresh reviewer)

Evidence judged: GOAL.md criteria, round-02 PROOF.md numbers,
all 32 screenshots in round-02/evidence/ viewed as images
(390x844 + desktop + share card), round-01 REVIEW.md for
disposition. No builder code read. Build vs20261229-2.

## Score: 7.9/10 gameplay. Verdict: ITERATE

Real jump from 6.5. The end poses now exist on screen, the
ramp is no longer a wall at L10, restart guard and share
evidence are proper. Not 9: the lean pose still does not
read as a lean at 390px, feedback floaters clip and spam in
the builder's own evidence, gems still sit on judged
corners, and iPhone tap feel is unproven, which caps any
score below 9 until Ganesh plays it on his device
(criterion 12). Headless state is not feel.

Where the missing 1.1 points go:

- -0.5 iPhone tap feel/latency/audio unproven. No latency
  number, no device run. This alone caps below 9.
- -0.3 hero turn poses: lean mid-arc is visually the ride
  pose mirrored; skid reads only via a crude black bar.
- -0.2 feedback/clutter: Perfect clips off the right edge,
  Graze spams a trail in the paused shot, gems still float
  on/over corner notches.
- -0.1 ramp/modifiers: L50 sigma70 86.3% still above the
  round-01 ~85% line; L100 modifiers (lantern dark, wind
  gust) are invisible in the L100 playing shot.

## Subscores

| Area | /10 | Basis |
|---|---|---|
| Tap feel | 7.5 | Inherited lockout/buffer/coyote numbers plus e2e no-double-turn and resume behaviour, 55/55 e2e. Still zero input-latency measurement and no iPhone proof. Numbers, not feel. |
| Turn readability | 8.0 | Next corner legible in every playing shot, hero never hides the apex, anchor x50.000/y63.906 mobile and y63.464 desktop with zero drift claimed and consistent with frames. Far zigzag still compresses, and gems sit on corner notches (lean-u, skid-u). |
| Pace | 8.5 | L1 calm opening preserved; shortest L100 gap now 628ms, well above the 370ms floor. Cadence rise is gentler than round 01, which is the point. |
| Difficulty ramp | 7.0 | Sigma70: L1 13.7%, L10 35.7%, L50 86.3%, L100 98.3%, L100 median survival 5.4s -> 16.0s. L10 fixed, L50 marginally over the round-01 target, L100 still near-certain death for a noisy thumb. Sigma40 (L100 40%) shows a practiced player has a game. Sane-ish, not yet kind. |
| Restart speed | 8.5 | 700ms guard from card rise, e2e proves death tap blocked then restart succeeds, Ride again dominant, no stale pose in evidence. Unproven against a real thumb, hence not higher. |
| Score/share | 8.0 | Complete shows 41 / 24 / 110m, share text and URL point at /games/verge-sprite/, challenge landing reads "Challenge - Level 1 - Beat 41" with how-to rows. Share card itself is flat vector road, no hero, and leads with "0 stars". |
| Hero poses | 7.5 | Ride both headings clean. Sad whole above card in falling/gameover/late-turn, celebrate arms-up grounded at the gate. Lean does not read; skid pose on-road both headings but mark is a black rectangle. See P0. |

## Round-01 disposition check

- P0-1 end poses invisible: FIXED. vs2-falling (sad beside
  the edge, road in frame, bubble points at hero),
  vs2-gameover and vs2-late-turn-gameover (sad whole above
  card), vs2-complete (celebrate arms-up, gate posts on
  road, 110m). This is the round's biggest win.
- P0-2 lean/skid not demonstrated: PARTIAL. Turn-arc frames
  both headings are on-road at the corner with contact patch
  at anchor, skid included. But lean itself is not visible
  as a pose change (new P0-1 below), and frames are frozen
  dev state, not live motion (builder states this honestly).
- P0-3 difficulty wall: MOSTLY FIXED. L10 87% -> 35.7%,
  L100 median survival tripled. L50 86.3% and L100 98.3%
  at sigma70 remain hard; downgraded to P1.
- P1-4 perfect/graze invisible: FIXED in dedicated shots,
  both labels big and readable; but new clipping/spam
  defects in playing-turned and paused shots (P1 below).
- P1-5 complete distance 0m: FIXED, 110m, e2e asserts >50m.
- P1-6 restart guard + pause icon: FIXED, 700ms, end
  screens show no pause button or score pill.
- P1-7 far-corner gem piles: PARTIAL. Distant piles gone at
  L37/85/100, but near gems still sit on corner notches and
  over water at the judged point (lean-u-2, skid-u-2).
- P1-8 ready screens bury hero / mixed builds: FIXED. Hero
  whole, label-only modifier chips, one title everywhere.
- P1-9 share proof: FIXED. Card, text, challenge landing.
- P1-10 desktop anchor/letterbox: FIXED. y63.464, clean
  letterbox, no clipped cliff fragments.
- P2-11 redundant modifier copy: FIXED, label-only chips.
- P2-12 bundle budget: NOT ADDRESSED in PROOF. Still open.
- P2-13 duplicate Best / Details affordance: PARTIAL. HUD
  pill gone on end screens; "Details" is still grey text
  with no button affordance in gameover shots.

## P0 (blocks 9+)

1. Lean pose does not read as a lean. In vs2-lean-v-2 and
   vs2-lean-u-2 (turnT 0.5, turnOpacity 1 per log) the bear
   and scooter are upright; frame 2 is frame 1 mirrored,
   frame 3 adds a slight tilt. At 390px a player cannot see
   a lean cross-fade, only a heading flip. Criterion 1
   names lean explicitly. Fix: bank the sprite visibly at
   mid-arc (body/scooter roll into the turn, scarf trailing
   out), enough that lean-v-2 vs lean-v-1 differ at a glance
   without the log. Recapture both headings; a short live
   motion capture (not only frozen dev state) would settle
   cross-fade timing. Skid is closer: pose plus smoke reads,
   but the mark is a straight black bar laid across the road
   edge (skid-v-1/2/3, skid-u-1/2/3); taper/fade it along
   the arc so it reads as a tyre mark, not a plank.

## P1

2. Floater clipping and spam. vs2-playing-turned shows
   "Perfec" cut off at the right edge in normal play.
   vs2-paused shows six stacked "Graze" labels trailing off
   the left edge, contradicting the dedupe claim; PROOF
   says perfect/graze/desktop were recaptured after the
   dedupe fix but paused was not, so either the paused
   evidence is stale (recapture it) or dedupe fails when
   floaters accumulate (fix it). Clamp floaters inside the
   390px frame on both headings; one same-text floater max.
3. Gems on judged corners. Large gold diamonds sit on the
   corner notch / over water in lean-u-1/2/3 and skid-u
   frames, exactly where the tap is judged. Keep the next
   corner gem-free; offset gems to segment centres.
4. Ramp tail and modifier readability. L50 sigma70 86.3%
   and L100 98.3% are still a wall for an average thumb;
   either soften the L50+ bands a step or publish the
   sigma argument for what a practiced human actually
   produces. Separately, vs2-level100-playing shows plain
   daylight road: "Lantern dark" and "Wind gust" from the
   ready chips have no visible in-play tell, and the wide
   wedge segment ahead reads as a geometry error. Modifiers
   must be readable before they bite.
5. Perfect/Graze shots show score 0 at 2m with the label
   already up. If the label precedes scoring, fine, but the
   evidence reads as feedback without reward. Capture
   mid-feedback with the score increment visible, or state
   the scoring order in PROOF.
6. iPhone evidence owed (cap, not a code defect): tap
   latency, feel, audio unlock, safe areas on Ganesh's
   device. No 9 until then, however clean headless gets.

## P2

7. Share card: no hero, flat road, "0 stars" as a headline
   stat. Put Cookie on it; drop zero-valued stats.
8. "Details" grey text on gameover/complete cards still has
   no button affordance at 390px.
9. Bundle/first-load budget still unstated (round-01 P2-12
   carried). State total gzip and the cut list.
10. Sad pose is static-level over water; a slight nose-down
    tilt would sell the fall. Optional polish, pose is
    visible and whole, which was the actual defect.

## What is genuinely good (no inflation, just facts)

End-state framing works: sad and celebrate whole, above the
card, road in frame. Anchor zero drift on mobile, desktop
fixed to y63.464 with clean letterbox. Ramp retune moved
real numbers, not adjectives (L10 death 87% -> 35.7%).
700ms restart guard e2e-proven both ways. Gates green:
typecheck, 74 unit, build, check, 55/55 e2e. Builder
remainders are stated honestly, including frozen turn-arc
frames and the 98.3% miss.

## Verdict

ITERATE. One P0 (lean readability, skid mark polish), P1
floater clamp/dedupe evidence, corner gems, ramp tail or
sigma argument, modifier tells. Then Ganesh's iPhone is the
gate to 9; headless cannot award it. No ceiling named:
every defect is pose art, clamping, or tuning.
