# Round 02 review — Slipline road/car scale (fresh reviewer, evidence only)

## Score: 8.6/10 — SHIP

Scope: round-01 P0/P1 verification plus regressions only. The P0 is
closed by staged evidence, all three P1s are functionally fixed, and
nothing in the recaptures regressed. What keeps this below 9 is polish,
not the goal: minor-lane car percentage is still above the original
55–65% band, Dubai wheel-to-wheel clearance is ~5px, and wider minor
roads dominate some frames.

## Round-01 P0 — crossing/contact unproven: CLOSED

- `seattle-crossing-crop.png` / `-390.png`: police perpendicular
  (heading difference 90° per `capture-report.json`, both sim centres
  on the same junction node, passShift 0) overlapping the player's
  left edge at a junction; the yellow taxi, TAXI roof word and gold
  identity ring are fully visible on top. Drawn centres are 23.6px
  apart from the two lane offsets, so this shot alone is partial
  overlap — but paired with contact it covers the crossing case.
- `seattle-contact-crop.png` / `-390.png`: the worst case, exact
  centre-overlap same-heading with passShift forced to 0 (drawn centre
  separation 0px). The player body, ring and pale outline cover the
  police car; only a rim/lightbar sliver peeks out. Player-last render
  order plus ring is demonstrated, not asserted. At full 390px the
  player is immediately identifiable.
- Natural abreast keeps its separation (drawn centres 32.6px, +9.9px
  body gap), so contact visibility did not come at the cost of the
  passing fix.

## Round-01 P1s

1. **Minor/Dubai gap <6px: FIXED.** Dubai opposing body gap is now
   +10.2px (was ~+3.7px) and abreast +10.0px; minor player–police
   opposing +10.1px. In `dubai-opposing-crop.png` and
   `dubai-abreast-crop.png` there is a clear visible gap between the
   bodies and wheels, and at full 390px (`dubai-opposing-390.png`)
   the two supercars read as passing, not touching; shadows no longer
   merge them into one blob. Honest remainder: supercar wheels
   protrude ~2.5px per side, so wheel-to-wheel clearance is ~5.2px,
   and player/supercar are still 70.5%/71.9% of the minor lane
   (improved from 77%/84%, still above the 55–65% major-road band).
   Visually the defect is gone; the numbers are a P2 note, not a
   blocker. Bodies stay on asphalt (~3.4px to kerb) and buildings are
   not newly overlapped in the Dubai/menu frames.
2. **Opposing heading not genuine: FIXED.** All three opposing crops
   now show the police flipped 180° (heading difference 180° in
   `capture-report.json`): red taillights at the top of the police
   body, headlights at the bottom, opposite the player whose
   taillights sit at the bottom — Seattle, Chennai (left-hand
   traffic, auto rickshaw) and Dubai alike. The contrast with the
   abreast crops, where both cars carry taillights at the bottom,
   proves the staging now genuinely opposes. Roof words stay
   screen-up by design; the enlarged light pills carry the direction
   readably at crop size and acceptably at 390px.
3. **Player marginal / label overlap: FIXED.** The steady gold ring
   plus pale outline makes the player findable in every shot,
   including full-390 gameplay, without re-growing the car (still
   22.2px, 59.8% of major lane). In `seattle-nearmiss-390.png` the
   NEAR MISS +100 label sits fully clear to the left of the player
   body and ring; the CHASE pill below does not touch the body.
   Staged shots no longer have FOLLOW/eye markers crowding the cars.

## Regressions checked

- Menu (`menu-390.png`) unchanged and clean; HUD, EXIT LOCKED/OPEN,
  catch meter and street pill legible in gameplay/crossing/contact
  frames; chase cone readable and not covering the player.
- Major-road numbers untouched (opposing gap +11.0px, player 59.8%
  of lane); Chennai opposing gap +12.1px with the auto fully visible.
- `npm-test.txt`: 8/8 pass. `capture-report.json`: no errors.

## P0

None.

## P1

None remaining. (Minor-lane percentage and ~5px Dubai wheel clearance
are recorded under P2; the visible-gap defect they caused is fixed.)

## P2

1. Minor-lane proportions: player 70.5% / supercar 71.9% of the minor
   lane and ~5.2px Dubai wheel-to-wheel gap. Fine as shipped; only
   revisit if Ganesh's iPhone playtest reads minor-road passing as
   contact in motion.
2. Wider minor asphalt dominates Dubai frames and beige-on-beige lane
   dashes stay low-contrast; roads-over-buildings is the accepted
   trade from round 01, no action.
3. The gold ring around the Dubai supercar reads slightly boat-like
   (elongated oval) in crops. It does its identification job; shape
   tweak only if it bothers Ganesh on device.
4. In exact contact the police car is almost entirely hidden behind
   the player. That is the correct priority for this goal (player
   never hidden); noted only so it is a chosen behaviour, not a
   surprise.

## Verdict

**SHIP** (no P0, no P1). Crossing and true-contact staging prove the
player is never hidden; Dubai/minor passing has a real visible gap;
opposing shots genuinely oppose; the ring and label offset fix player
readability. Remaining gate is Ganesh's real-iPhone verdict on feel
and minor-road passing in motion, which headless evidence cannot
settle.
