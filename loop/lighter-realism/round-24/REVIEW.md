# Lighter loop round 24 — independent review

Build l20261231-16, https://ganeshks.com/games/lighter/
Reviewer did not build. Evidence: 44 PNGs + notes + play-log +
label-check + share-real in `evidence/`. Viewed plate crops
mobile/desktop, gold crop, fallback heads/bags crop, passive
pile/single-bag crops, start/hint/mid/story/approach-near,
passive deck, countdown 5, end, fallback mid/end, cross-climax-
blocked end, share-real-copied, start-desktop.
Live verified by reviewer: HTTP 200, tag `l20261231-16` in
served HTML (local build identical tag).
Independent headless play, fresh seeds 1/2027/555 (not builder
seeds), 3 personas each, console [] all 9 runs:
active 40/45/40.5s released 8/8, taps 8/8 landed;
clumsy 43.5/44.5/45s released 4; passive 65/66/64s released 0,
welcomed line "I brought it all with me. They made room
anyway." every seed. Gate stall <=4.5s, beat gap <=6.5s.
iPhone touch/fps/safe-area/native share-sheet unverified.

## Scores

- Story: 9.0/10 (round 23: 9.0)
- Visual: 9.1/10 (round 23: 9.0)
- Interactions: 9.0/10 (round 23: 8.8)
- Overall: 9.0/10 (round 23: 8.9)

Subscores: plate-melt mobile 9.1 / desktop 8.8, gold balloon
9.0, house/balloons 9.1, climax/countdown 9.1, deck bags 9.0
(heap 9.1, single 8.9), labels 9.0, lighting/premium 9.0,
desktop 8.9, fallback 8.1, pacing active 9.1 / passive 8.8,
share 9.0.

## Round-23 P2 disposition (verified)

1. Plate edge: CLOSED on mobile, near-closed desktop.
   crop-plate-start-390 and start/hint/mid/story at 390: no
   findable rectangle; the rooftop dissolves into sky and
   fog, empty chair and party hat still read. Desktop crop
   still shows a faint wide ghost-rectangle top/side falloff
   if hunted for, but at full start-desktop it reads as
   atmosphere/haze, not a pasted plate. P2 residue only.
2. Gold orbs: CLOSED. crop-gold-balloon-390, mid, story,
   hint, approach-near: painted gold balloons in the cluster's
   hand, knot and highlight, leader stops at the label and
   does not cross the balloon. Slightly smoother/more orange
   than cluster balloons at crop scale; at play size they
   belong. P2 residue only.
3. Passive pacing: CLOSED. Builder 5 seeds passive
   62.5-67s; reviewer fresh seeds 64-66s, all <70, welcomed
   line every seed, beat gap <=6.5s, gate stall <=4.5s.
   Consequence preserved: active ~20-25s faster and keeps
   2-5 goods vs passive 2; clumsy lands between. Passive is
   still a long minute for a share link, but no dead stretch
   >6.5s; that is now a taste call, not a defect.
4. Fallback heads/bags: RAISED, not equal. Fallback mid/end
   and crop: distinct hair silhouettes, necks/collars, party
   hat, slumped patched sacks; the story, countdown, end card
   and share all survive with every webp blocked, and the
   latent procedural-sack crash fix is in the claimed build.
   Honestly still flat: pinstripe hair strands, pumpkin-rib
   sacks, sticker house. It is a failure tier, legible and
   coherent, not a second art direction. P2 only; it does
   not gate the shipped painted path.
5. Single deck bag / heap: single bag now squash-flattened
   with dark contact core, sits on the boards in countdown-5/
   end/cross-blocked end; heap smaller/left, docked cottage
   reads behind it in passive-deck. Closed.

No regressions seen: labels zero overlaps (label-check +
start/hint/desktop visually), share real click reaches
"Copied" with correct link, cross-blocked climax still
painted, countdown/end card unchanged and clean.

## P0 / P1 / P2

P0: none.
P1: none.

P2 (non-gating, in order):
- Desktop plate ghost falloff findable in crop; widen feather
  or darken halo only if another round happens anyway.
- Fallback tier flatness (pinstripe hair, ribbed sacks);
  only matters if asset failure is ever observed in the wild.
- Gold balloon a touch smooth/orange vs cluster at crop scale.
- Passive run 64-67s is long for cold share traffic; beats
  carry it, shortening further would erode active consequence.
- iPhone thumb feel, fps, safe areas, native share sheet
  remain unverified by any headless evidence. Ganesh's phone
  is the remaining test, as with every round.

## Play assessment

Active play is a tight ~40-45s: tap-to-release lands 8/8,
steering into gold is taught in one hint frame, story lines
("The lights are on for you." / "They can see you.") land
while the destination grows. Doing nothing is no longer
punished with a stall: you arrive late, carrying everything,
and are welcomed anyway — the mechanic and the message now
agree. End card personal line + "Send to someone who saved
you a spot" is the shareable artifact; copied-link path works.

## Verdict

SHIP — 9.0/10 overall, no P0, no P1. All four round-23 P2
levers verified closed or raised to non-gating residue.
Remaining risk is real-device feel only.
