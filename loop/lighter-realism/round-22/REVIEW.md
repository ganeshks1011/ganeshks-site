# Lighter loop round 22 — independent review

Build l20261231-14, https://ganeshks.com/games/lighter/
Reviewer did not build. Evidence: 40 PNGs (40 distinct md5,
verified) + notes + play-log + label-check in `evidence/`.
Viewed start-390 + label crop, hint, mid, cloud, story,
approach-near, arrival, countdown-5, passive deck + pile crop,
single-bag crops (countdown and end), end, share-copied;
desktop start/countdown/end; cross-climax-blocked passive;
fallback passive. Live verified by reviewer: HTTP 200, tag
`l20261231-14` in served HTML, title "They saved you a spot".
Independent headless play of the identical local build (headless
Chromium cannot reach the live origin from this VM): seed 42,
active taps 8/8 landed, released 8/8, countdown at 41.5s,
ended 48s, personal line coherent, console errors [].
Independent label check beyond the builder seed: seeds
20261230, 1, 42, 777, 20270101 all zero pill overlaps at 390.
iPhone touch/fps/safe-area/native share unverified.

## Scores

- Story: 8.9/10 (round 21: 8.9)
- Visual: 8.9/10 (round 21: 9.0)
- Interactions: 8.8/10 (round 21: 8.6)
- Overall: 8.9/10 (round 21: 8.9)

Subscores: fireworks 9.0, glitter 8.8, house 9.1, clouds 8.6,
supporting 8.6, grounding 8.3, approach-depth 8.9, climax 9.1,
labels 8.9, lighting 8.8, premium 8.8, desktop 8.9,
fallback 7.9, deck-bags 8.0.

## Round-21 P1 dispositions (verified in frames)

1. Passive pile pale/ungrounded: IMPROVED, NOT CLOSED (P1
   remains, narrowed). Occlusion is real now and the count
   reads: back bags peek behind front bags, `still carrying 8`
   is adjacent and honest (passive-deck-390, crop). But it is
   not a "loose heap": the eight bags sit in regular,
   near-symmetrical rows like dumplings on a tray, each a
   smooth pale-olive dome with the flight bags' seam/texture
   washed out at deck scale, against a warm, detailed,
   painterly deck. Grounding was bought with a shadow pool
   that reads as a hard black ellipse/saucer: in the pile crop
   it spills past the deck edge and greenery, and front bases
   sit on the black pool, not "fully on boards". The single
   bag is worse: crop-single-bag-390 and
   crop-end-single-bag-390 show a flat khaki dome on a black
   saucer roughly 1.8x the bag's width with a hard edge,
   floating over the boards it is meant to rest on. At full
   390 in countdown-5/end it passes as a dark patch; in crop
   and on the passive climax frame it is the one element that
   breaks the painting. Cross-climax-blocked passive shows the
   identical pile, so this is the shipped climax, not an edge
   state.
2. Start perfect/hurry label overlap: FIXED, verified hard.
   start-390 and crop-start-labels-390 show all eight pills
   fully separated, hurry and perfect clear of each other and
   of the CTA; label-check.json records zero overlaps on
   start/hint/desktop, and my own check found zero overlaps
   on five seeds at 390. Leader lines still land on the right
   bags. This claim verifies completely.

P2 claim: cloud core one step down verifies (cloud-390 calmer,
below moon value; still a bright pale mass on the left).

## P0

None. No overlap, no dead end, no console errors; active,
clumsy and passive personas all reach the end (builder log:
47.5s/45.5s/71.5s, passive under the 85s bound), share copy
path works with real clicks (share-real-copied-390, link
correct, "Copied" feedback legible).

## P1

1. Deck-bag rendering (pile + single): flat pale domes in
   regular rows on a hard black saucer shadow, style-breaking
   against the painted deck at the climax. Exact fix: shrink
   the pool to per-bag contact cores only (feathered, warm
   dark brown-black, clipped to the deck boards, never past
   the deck edge, single-bag core no wider than the bag);
   break the rows with irregular offsets/rotations/squash and
   real overlap so it reads as a heap, not a tray; restore
   seam/texture and a warm rim from the string lights at deck
   scale, darker olive value. If sprite grading cannot get
   there, the lever is an asset: one painted heap sprite for
   the 8-bag state (plus fewer-bag variants) in the deck
   painting's own hand. Verify with the same two crops plus
   passive full frame; the saucer edge must be unfindable.

## P2

- Destination painting rectangle edge still findable:
  start-390/start-desktop (faint plate around the rooftop),
  cloud-390 and story-390 (vertical plate edges). Desktop
  start shows it most.
- Gold hope/family/rest orbs still smooth vector balls beside
  the painted balloon cluster (mid-390, story-390,
  approach-near-390).
- Fallback (all-fail) heads are silhouette blobs and its bags
  are flat melons (fallback-passive), though ironically its
  pile overlaps more heap-like than the painted one.
- Hint ring around regret is clipped by the left screen edge
  (hint-390).
- Desktop start labels are small (readable, separated, but the
  weakest text on any frame).
- Passive run is long by design (71.5s, gate stall 6.7s, beat
  gap 7s): acceptable for the story, but it caps interactions
  below 9 until a real thumb confirms the wait feels like
  anticipation, not stall. iPhone touch/fps/share-sheet remain
  unverified by anyone.

## Play assessment

The loop works and the story lands: lift off, let go of named
weights, steer into hope, arrive at a table where a spot was
saved, countdown, Happy New Year 2027, a personal line that
names what you put down and what you still carry, and a share
card addressed to "someone who saved you a spot". The passive
line ("I brought it all with me. They made room anyway.") is
the best writing in the piece and the pile is its visual
proof, which is exactly why the pile's flatness costs: the
emotional payoff frame carries the weakest rendering. Labels,
the other round-21 defect, are now boring in the best way.

## Verdict

ITERATE. Overall 8.9, one P1 (deck bags), no P0. Not SHIP:
the goal is 9+ with no P0/P1, and the climax pile is not
there yet. One focused round on the P1 fix above (shadow
cores + heap irregularity + texture/rim, or the painted-heap
asset lever) with the same crops should close it; everything
else is P2 polish. Do not re-litigate labels; they are done.
