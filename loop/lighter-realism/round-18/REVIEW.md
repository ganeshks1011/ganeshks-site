# Lighter loop round 18 — independent review

Build l20261231-10, https://ganeshks.com/games/lighter/
Reviewer did not build. Evidence: 27 PNGs + notes + play-log in
`evidence/`. Live verified by reviewer: HTTP 200, tag
`l20261231-10` present in served HTML. Harness not re-run: it
rewrites the evidence folder it captures, so play assessment rests
on the supplied play-log (console []) plus frame inspection.
iPhone touch/fps/safe-area/native share still unverified.

## Scores

- Story: 8.7/10 (round 17: 8.6)
- Visual: 8.7/10 (round 17: 8.6)
- Interactions: 8.2/10 (round 17: 8.0)
- Overall: 8.6/10 (round 17: 8.5)

Subscores: fireworks 9.0, glitter 8.8, house 9.1, clouds 7.4,
supporting 8.3, grounding 8.4, approach-depth 8.8, climax 9.2,
labels 8.6, lighting 8.8, premium 8.5.

## What round 18 actually fixed (verified in frames)

- Approach-depth P0 is largely dead on mobile. Start (0m) and
  approach-far (243m): destination is a small, right-offset,
  haze-dissolved cropped slice (deck + upper facade, no street),
  grounded behind a pale skyline strip, house clearly in a nearer
  sky lane. Approach-mid (912m) it has grown and centred;
  approach-near (1,662m) it fills the frame and only then does
  the street appear (countdown-9). That is a journey now, not a
  facade the house is stuck to from frame one.
- Climax preserved: countdown-5/2 and end keep the painted deck,
  guest seated at the saved spot, cottage beside her, one worry
  bag on the boards. No regression visible.
- Tap pill: copy now matches state ("Steer to your spot" at 9,
  "Tap to join the countdown" at 5/passive) and sits in open sky
  clear of numeral and street. Fixed.
- Hat: the party-hat cone on the empty chair is legible at
  start/far/mid. Fixed enough.
- Moon: warm cream, eyeball dot much reduced (a faint bright
  spot remains, P2).

## P0

None on mobile. The round-17 P0 (no depth, destination full
frame at 0m, house stuck to facade) is fixed in the mobile
frames. It survives in two other tiers, listed as P1 below
because they are not the primary surface — but either would be
P0 if that tier were the shipped default.

## P1

1. Desktop is still a poster column, and the feather claim does
   not hold at desktop scale. end-desktop shows hard vertical
   painting edges left and right and a visible top edge; the
   climax painting reads as a pasted rectangle over a city
   backdrop, fireworks in the side sky notwithstanding. Lever:
   a genuinely wide desktop crop/painting, or feather wide
   enough (10-15% of width) that no straight edge survives.
2. Fallback tier is still cheap flat vector, and the journey
   geometry does not save it. fallback-mid: destination is a
   hard-edged flat slab at ~0.95W with blob heads and a saucer
   table; fallback-end: circle heads, UFO table, cartoon house,
   flat window grid. Next to the paintings this is a different,
   much cheaper game. If fallback can ever be seen by a real
   player (slow load, decode failure), it breaks premium.
   Lever: painted fallback stills, or hold a painted loading
   state until assets decode instead of showing vector people.
3. Passive bag pile is still a catalogue grid: two neat rows of
   four identical pale bags on the deck edge (passive-deck).
   Jitter claimed is not visible; they read as eggs/garlic
   arranged for display, and their pale blue-grey does not match
   the olive bags carried during flight. Lever: real overlap,
   varied scale/rotation/tint, some bags slumped against the
   cottage wall and chair legs, contact shadow under each.
4. Cloud is still a thin smoke band. cloud-390: a flat wispy
   strip parked left of the house at facade height, no volume,
   no moonlit top reading at 390px. It reads as smoke from the
   building, not weather the house must pass. Lever: a painted
   volumetric cloud asset with lit top and dark belly, larger,
   crossing the house's lane.
5. Story-line DOM bar: "The lights are on for you." sits on a
   dark rectangle with visible straight edges (mid-390,
   cloud-390). Readable, yes; premium, no — it is the one
   obviously-DOM element in a painted scene. Lever: feathered
   radial backdrop, no straight edge anywhere.
6. Mid-approach seam: at 840-1,054m the destination's left edge
   is still a faint vertical line against sky and the balloons
   overlap the facade base, briefly re-creating the stuck-to-
   facade read the restage was meant to kill (mid-390,
   cloud-390). Lever: wider side feather at mid scale, keep
   house lane lower until near.

## P2

- Moon retains a faint bright spot left of centre; still
  slightly eyeball at a glance.
- Start/far destination barely grows between 0m and 243m; the
  first quarter of the climb has little visible approach
  progress (the altitude pill does the work).
- Countdown-9 docking: house and worry/hurry bags hang flat
  against the facade windows; acceptable as docking, but the
  bags have no shadow on the brick, so they float.
- End card is text-heavy versus the scene; share-fallback card
  taller still. Copy is good; the card could breathe more.
- Golden balloon labels (hope/rest/family) are large yellow
  pills that out-shout the painted scene; smaller/softer would
  raise premium without losing legibility.

## Play assessment (from play-log, not re-run)

Active 45.0s, 8 released, 8/0 taps; clumsy 53.5s, 6.0s gate
stall; passive 69.5s, 0 released, 7.9s gate stall, completes
under 85s and is welcomed ("I brought it all with me. They made
room anyway."). Personal lines land. Share proven with real
clicks (fallback link, "Copied ✓"); native share sheet unproven
headless. Passive stall near 8s is the one pacing wart: a
do-nothing player waits at a gate with nothing changing.
Interactions 8.2: loop is gentle and legible, but steering
depth is thin and passive pacing drags; iPhone feel unknown.

## Verdict

ITERATE. Overall 8.6, no mobile P0, but six P1s remain and the
bar is 9+ with no P0/P1. The approach restage worked; what is
left is tier parity (desktop, fallback) and three painted-scene
details (cloud volume, story bar, passive pile). None needs a
new mechanic. Biggest single lever: kill the two cheap tiers —
wide desktop painting/crop and painted-or-hidden fallback —
since premium is capped by the worst surface a player can see.
