# Round 01 review — Slipline road/car scale (fresh reviewer, evidence only)

## Score: 7.5/10 — ITERATE

What caps it: the parallel passing defect is demonstrably fixed, but the
crossing/contact half of the goal is unproven by this evidence, minor-road
cars miss the size target, and the player is small enough at real 390px
that labels crowd it. No score credit for anything not shown.

## What the evidence proves (credit where due)

- Before/after is stark and honest: `before-seattle-abreast-crop.png`
  reproduces Ganesh's screenshot (player invisible under police);
  `after-seattle-abreast-crop.png` / `after-seattle-opposing-crop.png`
  show both bodies fully visible side-by-side with a clear gap.
- Numbers hit target on major roads: player 22.2px = 60% of the 37.1px
  major lane, police 23.3px = 63%; opposing body gap +11.0px (was
  -23.7px overlap). Lane offset 6.0m major / 5.0m minor, same-direction
  abreast shift gives ~7px body gap. Tail shot: police behind, offset,
  player fully visible.
- Chennai auto (54% of major lane) and Dubai supercar both fully visible
  beside police; shared constants inherit across cities as claimed.
- Buildings/HUD/cones not degraded in Seattle gameplay: cone readable,
  HUD/EXIT LOCKED legible, buildings clear of the wider asphalt, menu
  unchanged and clean. npm test 8/8.

## P0 (blocks ship)

1. **Crossing/contact never staged — criterion 3 unproven.** Every staged
   shot is parallel (opposing/abreast/tail), with player and police at the
   same centre and separated only by draw offset. There is no
   perpendicular junction-crossing shot and no true-contact shot, and
   nothing in the evidence shows render order (player drawn last) or an
   outline/ring. Ganesh's defect was "crossing/passing"; a police car
   crossing at a junction can still land centre-on the player, and this
   evidence cannot say who ends up on top. It may already work — but
   judged on evidence only, "player never hidden / identifiable in
   contact" is not demonstrated. Fix is cheap if the code is right: stage
   (a) police crossing perpendicular over the player's exact position at a
   junction, (b) exact centre-overlap same-heading with the pass-shift
   defeated/zero, at 390 + crop. Add player-last render order and/or a
   persistent player ring/outline if either shot hides the player.

## P1

1. **Minor roads miss the 55-65% target.** Player is 77% of the minor
   lane; Dubai supercar is 84% of the minor lane with only ~3.7px
   opposing body gap. In `after-dubai-opposing-crop.png` the bodies/wheels
   are near-touching and shadows merge — at real 390px in motion that
   reads as contact, not passing with a gap. Shrink the supercar variant
   and/or widen minor asphalt / raise minor lane offset until the Dubai
   opposing gap is at least ~6-8px and player/minor-lane is near target.
2. **"Opposing" shots do not visually oppose.** In the Seattle, Chennai
   and Dubai opposing crops the police heading reads the same as in the
   abreast/tail shots (taillights at the same end, POLICE text upright);
   Seattle opposing vs abreast crops are near-identical. The lateral gap
   is proven, the opposing-heading claim is not. Either the staging did
   not flip heading or the sprite does not show it — fix the staging (or
   explain the facing convention) and recapture, so round 2 evidence
   actually shows oncoming passing.
3. **Player readability at full 390px is marginal.** 22px wide is fine in
   crops, but in `after-seattle-gameplay-390.png` the NEAR MISS label
   overlaps the player and TAXI is only legible zoomed; in staged shots
   the FOLLOW pill and eye marker crowd the cars. A thin high-contrast
   player outline/ring (also the P0 contact fix) and keeping floating
   labels off the player body would close this without re-growing cars.

## P2

1. Roads now dominate some frames: Chennai interchange casings overlap
   with messy dash fields and buildings squeezed to the edges; Dubai's
   beige wash makes white lane dashes low-contrast; Seattle buildings
   abut the sidewalk. Acceptable trade for the fix, HUD/cone/EXIT stay
   readable — no action unless Ganesh's iPhone verdict says otherwise.
2. Car shadows overlap even where bodies have a gap (Seattle abreast),
   muddying the separation the fix worked to create. Tighten shadow
   offset/alpha.
3. Traffic-car consistency is asserted, not shown: no traffic vehicle
   appears abreast of the player in any shot (only tiny specks in
   gameplay). One staged traffic-passing shot in round 2 would close
   criterion 2's "player+police+traffic consistent" wording.

## Verdict

**ITERATE** (1 P0, evidence-gap type). Round 2 needs: perpendicular
crossing + true-contact staged shots proving player-on-top/identifiable,
Dubai/minor gap brought to a real visible gap, genuinely opposing-heading
recaptures. Everything else about the scale change itself looks right and
should not be re-tuned. Real-iPhone feel remains Ganesh's gate after ship.
