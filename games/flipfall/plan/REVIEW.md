# Flipfall UI review loop (2026-12-28, build f20261228-1)

Reviewer: independent subagent, screenshots at 390x844
(ready / playing / paused / game over) + 1280x800 desktop.
Screenshots: `~/workspace/flipfall-review/r1-*.png` (round 1),
`r3-*.png` (round 2). External Gemini/ChatGPT review: not run
(no readily available upload path without sign-in friction in
this session); the independent subagent loop below is the
record. Not claimed otherwise.

## Round 1 scores

Ready mobile 6.5, Playing mobile 4, Paused 6, Game over 6,
Ready desktop 5, Playing desktop 3.5. Overall 5/10.
Verdict: "demo with good menu polish, not yet a real game."

## Dispositions

### P0
1. Yellow lines from corner to orbs. FIXED. Root cause: Pixi
   `Graphics.arc()` connects from the current path origin;
   added `moveTo` at the arc start in `render/entitiesView.ts`.
2. Mobile footer clipped. FIXED. Shorter mobile hint
   (keyboard hints hidden under 520px), 11.5px footer,
   "more games" tap area padded to 44px. Build tag kept
   (deploy verification needs it visible; it is small and in
   the footer, meta carries it too). Partial reject on
   removing the tag, with that reason.
3. Orbs merged into a blob. FIXED. Spacing 44 to 50, glow
   radii capped (1.7x/1.3x core), pulse amplitude halved so
   cores stay a consistent size.
4. Player read as an eyeball. FIXED. Pupil removed; white-hot
   core, direction notch integrated inside the halo; ready
   bounce rests with clearance above the floor rail.

### P1
5. Playfield squeezed. FIXED. Ceiling rail raised
   (0.205 to 0.17 of height), floor rail lowered (0.09 to
   0.07), score 72 to 60px max with tabular numerals.
6. HUD crowded/redundant brand. FIXED. Brand hides during
   playing/paused/dead; pause/mute/best are 44px.
7. No streak/feedback HUD. Already built (streak pill with
   expiry bar, +1 / CLOSE! floaters) but round-1 screenshot
   had streak 0. Screenshot scene now sets streak x3 so the
   reviewer can judge it.
8. Desktop phone column in a void, rails overshooting.
   FIXED. Rails terminate flush at the column edge, frame
   lines strengthened, vertical side labels added on wide
   screens (cabinet treatment). Wider playfield rejected:
   capped column keeps mobile tuning/fairness identical.
9. Paused did not look paused. FIXED. Dim + blur overlay
   over the playfield for paused and game-over.
10. Game over repeated the score. FIXED. HUD score hides on
    death; BEST stat tile replaced with STREAK.
11. Button label inconsistency. FIXED. SHARE / RESTART
    uppercase, equal 58px heights, no wrap.
12. Tap-anywhere retry vs Share. KEPT with guard: buttons
    are excluded from tap handling and dead taps are ignored
    for 700ms; caption now says "tap outside the card".
    Removing tap-retry would regress the original game's
    one-tap loop.

### P2
13. Instruction icons small/mismatched. FIXED in part:
    28px icons, larger block slab, brighter secondary text.
    Flip icon kept (down arrow to floor line reads as flip
    target at small size).
14. Two background systems + geometric ring. FIXED in part:
    star/grid alpha lowered; flip ring particles randomized.
15. Block fill flat. FIXED in part: X stroke 3.5px at 0.5
    alpha; 2px edge and white cap were already there.
16. Keyboard hints on mobile. FIXED (hidden under 520px,
    including "Space works too"). Death lines kept.
17. Generic typography. PARTIAL: tabular numerals added;
    no webfont (zero-asset, offline-friendly identity).
18. Ready vertical rhythm. PARTIAL: panel centered at 52%,
    gaps tightened via taller playfield.

## Round 2 (recapture r3-*.png)

Ready 7.5, Playing 6.5, Paused 7, Game over 6.5,
Ready desktop 6, Playing desktop 6. Overall 6.5/10.
Round-1 P0s confirmed fixed. New P0s: dev footer visible
during gameplay; orb occluded by block on desktop.
P1s: X-blocks looked like placeholders, spinner-ring orbs,
contradictory game-over stats, keyboard copy on mobile,
unbalanced HUD, ambiguous streak bar, desktop column waste,
debris trail. All fixed: footer ready-only, orbs drawn above
blocks, solid blocks with inner border, rimmed orbs without
ring, BEST STREAK/CLOSE CALLS tiles + previous-best line +
scoring explained on ready card, keyboard hints gated,
best pill anchored left in play, streak timer track visible,
desktop panel widened, flip burst removed.

## Round 3 (recapture r4-*.png)

Ready 8, Playing 7.5, Paused 7.5, Game over 6.5,
Ready desktop 7, Playing desktop 7. Overall 7.3/10.
**No P0 remains.** Verdict: "Real game, not a demo."
Remaining P1s addressed before deploy where correctness
was involved: orb spawn exclusion zone vs block rect
(unit-tested), game-over triple redundancy cut, streak
track darkened/lifted, desktop column 560 to 640px,
trail debris removed, paused card shows score/best,
ready copy clarifies streak. Accepted remainder: playfield
density/identity and desktop presentation are the cap;
zeroed stats in screenshots are the dev scene (setScore
bypass), real counters accumulate in play.
Final screenshots: `~/workspace/flipfall-review/final-*.png`.
