# Lighter loop round 20 — independent review

Build l20261231-12, https://ganeshks.com/games/lighter/
Reviewer did not build. Evidence: 37 PNGs (37 distinct md5,
verified) + notes + play-log in `evidence/`. Viewed mobile
start, mid, cloud, story, near approach, countdown, passive
deck, end; desktop start/countdown/end; cross-climax-blocked
countdown/passive, cross-guest-blocked countdown; fallback
countdown/passive. Live verified by reviewer: HTTP 200, tag
`l20261231-12` present in served HTML. No headless browser on
PATH for an independent re-play and the harness rewrites its
evidence folder, so play assessment rests on the supplied
play-log (console []) plus frame inspection. iPhone
touch/fps/safe-area/native share unverified.

## Scores

- Story: 8.9/10 (round 19: 8.8)
- Visual: 8.9/10 (round 19: 8.8)
- Interactions: 8.5/10 (round 19: 8.3)
- Overall: 8.8/10 (round 19: 8.7)

Subscores: fireworks 9.0, glitter 8.8, house 9.1, clouds 8.3,
supporting 8.5, grounding 8.3, approach-depth 8.8, climax 9.2,
labels 8.4, lighting 8.8, premium 8.7, desktop 8.7,
fallback 7.8, deck-bags 7.4.

## Round-19 P1 dispositions (verified in frames)

1. Fallback guest vector: FIXED. Cross-climax-blocked
   countdown/passive show the seated guest as a painted
   figure in the painting's own light and palette — no vector
   slab. Cross-guest-blocked hides the overlay entirely:
   empty chair + hat, which reads correctly. All-fail tier is
   now a deliberate silhouette language (indigo friends, gold
   hat, muted balloons, olive sacks, denser windows); still
   blobby heads and a saucer table, but coherent, not broken
   (fallback-countdown/passive). Downgraded to P2.
2. Desktop start clip/collide: FIXED at start. All 8 bags and
   both label rows sit clear of frame and CTA, fan spread
   reads intentional (start-desktop). But the same collide
   survives one screen later (P1 below).
3. Cloud daylight: MOSTLY FIXED. Moon is now the brightest
   disc, balloons stay saturated through the cloud, lower
   band no longer repeats as a bright stripe (cloud-390).
   The cloud's left core still glows pale blue-white brighter
   than anything else in the lower frame and pulls the eye
   off the house. P2, not P1.
4. Passive pile lumps: HALF FIXED, new failure. Bags now sit
   in two rows with bases on the deck, none hanging over the
   facade. But they have lost all canvas texture: flat olive
   silhouettes with a tied nub, nothing like the painted,
   shaded flight bags in start/mid/cloud. At the climax —
   the frame the whole game points at — they read as pasted
   icons, and no contact shadow is visible at 390px. Worse,
   the name pills are detached from the bags: all 8 bags
   cluster right of the guest while `regret`/`worry` pills
   sit far left over the facade, so name-to-bag mapping is
   unreadable (passive-deck-390, cross-climax-blocked-passive).
   The single `worry` bag in normal countdown/end has the
   same flat-silhouette problem.

## P0

None.

## P1

1. Deck bags are flat silhouettes, labels detached. Restore
   the flight-bag painted texture/shading on deck bags (same
   sprite, warm rim is fine), add a visible contact shadow
   under each base, and place each name pill adjacent to its
   bag (or drop per-bag pills in passive and keep only
   `still carrying 8` — the summary already tells it).
   Applies to passive pile and the single-bag countdown/end.
2. Desktop countdown CTA collide. `Tap to join the
   countdown` pill covers the balloon cluster and house roof
   (countdown-desktop); balloons are clipped behind the CTA.
   Extend the start safe-area composition to countdown:
   shift painting/house lane down or CTA up so neither
   overlaps at desktop aspect. End-desktop is clean.

## P2

- Cloud left core still too luminous vs the night grade;
  drop core alpha/value another step (cloud-390).
- Gold help balloons are flat gradient orbs against painted
  balloons (mid-390, story-390); paint or texture one gold
  balloon sprite.
- Approach-near horizontal seam: destination building cuts
  to a pale city band across the lower third
  (approach-near-390).
- Destination painting rectangle edge still faintly visible
  at mid distance (mid-390, start-390).
- All-fail fallback heads/table remain blobby; acceptable
  tier, polish only if cheap.

## Play assessment

Play-log: active 46.0s released 8/8, taps 8/8 landed, gate
stall 0s; clumsy 54.5s released 3, stall 5.2s; passive
68.5s (<85) released 0, stall 6.8s, beat gap <=7s, console
[] all personas, glitter peak 246/340. Share real click:
fallback link + `Copied ✓`. Pacing and passive completion
are sound; nothing in the log blocks. Feel on a real iPhone
remains the unproven part.

## Verdict

ITERATE. 8.8/10, no P0, two P1s. The guest, desktop start,
and cloud claims verify; the passive-pile claim does not —
grounded in position, regressed in rendering. Fix deck-bag
texture/labels and desktop countdown safe area, recapture
passive-deck, countdown-5, countdown-desktop, and this is
within reach of 9+. Lever if texture restore stalls: reuse
the flight-bag sprite verbatim on deck — consistency beats
a bespoke deck treatment.
