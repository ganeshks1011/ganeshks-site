# Lighter loop round 19 — independent review

Build l20261231-11, https://ganeshks.com/games/lighter/
Reviewer did not build. Evidence: 32 PNGs (32 distinct md5,
verified) + notes + play-log in `evidence/`. Viewed mobile
start, far/mid/near approach, cloud, story, countdown 9/5/2,
passive deck, end, share fallback, fallback mid/countdown/end,
cross-substitute countdown/end, desktop start/approach/
countdown/end. Live verified by reviewer: HTTP 200, tag
`l20261231-11` present in served HTML. Harness not re-run: it
rewrites the evidence folder it captures, so play assessment
rests on the supplied play-log (console []) plus frame
inspection. iPhone touch/fps/safe-area/native share unverified.

## Scores

- Story: 8.8/10 (round 18: 8.7)
- Visual: 8.8/10 (round 18: 8.7)
- Interactions: 8.3/10 (round 18: 8.2)
- Overall: 8.7/10 (round 18: 8.6)

Subscores: fireworks 9.0, glitter 8.8, house 9.1, clouds 7.8,
supporting 8.4, grounding 8.4, approach-depth 8.8, climax 9.2,
labels 8.3, lighting 8.7, premium 8.6, desktop 8.6,
fallback 7.2.

## Round-18 P1 dispositions (verified in frames)

1. Desktop poster column: FIXED at countdown/end. The wide
   paintings fill the frame edge to edge, city and sky both
   sides, no column or top edge (countdown-desktop,
   end-desktop — the best desktop frames yet). Approach-desktop
   is wide too, though the outpainted side buildings float
   over the pale skyline haze band (P2). But desktop start
   introduces a new label failure (P1 below).
2. Fallback painted-or-hidden: HALF FIXED. Cross-substitute
   works for the painting — climax blocked, destination
   painting carries countdown/end. But the seated guest is
   still drawn as a flat vector block (dark hair slab, tan
   face rectangle, maroon trapezoid) sitting in the middle
   of the painted scene (cross-climax-blocked-countdown/end).
   That one figure undoes the tier. All-assets-fail remains
   flat vector: silhouette heads, saucer table, cartoon
   house, pastel balloons, pumpkin bags, huge window grid
   (fallback-mid/countdown/end). More intentional than
   round 18, still a cheaper game.
3. Passive pile: IMPROVED, not fixed. Grid is gone, scale and
   overlap vary, olive grade matches flight bags. But the
   pile reads as dark teal lumps clustered at the roof edge,
   front bags hanging over the facade line, labels crowded
   into the same corner, no visible contact shadow grounding
   them on the boards (passive-deck-390).
4. Cloud: VOLUME FIXED, GRADE WRONG. It is a real volumetric
   cloud crossing the house lane now, but it is lit like
   daylight snow — pale blue-white, brighter than the moon,
   washing the balloons behind it to pastel, and the same
   bright mass repeats as a band across the lower frame
   (cloud-390, story-390). It pulls the eye off the house.
5. Story line: FIXED. Soft radial feather, no straight DOM
   rectangle at mid/cloud/story. Reads as part of the scene.
6. Mid seam/lane: MOSTLY FIXED. Left edge is faint at most;
   house lane sits lower. Balloons still overlap the facade
   base at 840-912m (mid-390, approach-mid-390), briefly
   flattening depth, but the stuck-to-facade read is gone.
   Downgraded to P2.

## P0

None. Mobile journey, climax, countdown and end all hold;
no frame is broken or unreadable on the primary surface.

## P1

1. Cross-substitute / fallback guest is a flat vector block
   in a painted scene. The whole point of painted-or-hidden
   was that no cheap element survives; the guest is the
   emotional payoff figure and she is the cheapest thing in
   the frame (cross-*, fallback-countdown/end). Lever: paint
   or cut out a guest sprite matching the climax painting,
   or hide the guest overlay entirely when the destination
   painting substitutes (empty chair + hat already tells it).
   Same fix must cover the all-fail tier's guest.
2. Desktop start clips the bags and collides the labels.
   start-desktop: bag row sits at the bottom edge, labels
   overlap each other (regret/fear/comparing/doubt stacked,
   worry and hurry hidden behind the CTA), bags cut by the
   frame. First desktop impression is the messiest frame in
   the set. Lever: desktop start composition — raise house
   lane / shrink bag fan / stagger labels like mobile, keep
   every label clear of the CTA.
3. Cloud grade breaks night lighting. Brightness and
   saturation sit a full stop above everything else; it
   reads as snow or daylight fog, not moonlit storm
   (cloud-390). Lever: darken/desaturate the asset toward
   the sky palette, keep the lit rim only, dim the lower
   repeat band so it stops competing with the city.
4. Passive pile still ungrounded. Dark lumps overhanging
   the roof edge with crowded labels do not read as eight
   named burdens set down on the deck; "still carrying 8"
   does the storytelling the image should (passive-deck).
   Lever: spread along the deck boards (not the edge),
   warm rim light to separate bags from each other, contact
   shadows, labels fanned clear of the pile.

## P2

- Approach-desktop side buildings float over the pale
  skyline haze; their bases dissolve instead of grounding.
- Mid-approach balloons overlap facade base (840-912m).
- Golden balloon labels (hope/rest/family) still large
  yellow pills out-shouting the painting; labels subscore
  is capped by these plus desktop-start collisions.
- End/share cards text-heavy; share-fallback card tall.
  Copy is good; the card could breathe.
- Moon faint bright spot remains, slightly eyeball.
- Start/far destination barely grows 0-243m; altitude pill
  carries early progress.

## Play assessment (from play-log, not re-run)

Active 51.5s, released 7/8 taps (1 missed/accidental),
still carrying perfect, personal line lands. Clumsy 54.0s,
gate stall 4.6s. Passive 74.5s (<85), released 0, gate
stall down to 5.4s from 7.9s, welcomed ("I brought it all
with me. They made room anyway."). Beat gap <=6.5s, console
[], glitter peak 255/340. Share proven with real clicks
(fallback link, "Copied ✓"); native share sheet unproven
headless. Interactions 8.3: gentle, legible, passive pacing
improved; steering depth still thin and iPhone feel unknown,
which caps this score until a real-device pass.

## Verdict

ITERATE. Overall 8.7, no P0, but four P1s remain and the bar
is 9+ with no P0/P1. Round 19 genuinely fixed desktop width
and the story bar, and improved cloud, pile and passive
pacing. What caps premium now is consistency: the worst
visible element in each tier (vector guest in fallback,
clipped labels on desktop start, daylight cloud, ungrounded
pile). All four are asset/composition fixes, no new
mechanic. Biggest single lever: the guest sprite — she is
the payoff of the whole story and currently the cheapest
pixels on screen whenever a painting fails to load.
