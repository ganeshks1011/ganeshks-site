# VERGE Sprite gameplay review, round 04 (fresh reviewer)

Evidence judged: GOAL.md criteria, round-04 PROOF.md numbers,
round-03 REVIEW.md for disposition, motion sampler JSONs, and
the round-04 images viewed directly: lantern ahead/inside,
wind ahead/inside, skid v/u after, motion contact sheet,
motion-after, perfect, graze, complete, ready, playing,
gameover, level100 playing, lean-v-2, share card, challenge
landing, falling, desktop playing. No builder code read.
Build vs20261229-4.

## Score: 8.7/10 gameplay. Verdict: CEILING-device

Up from 8.3, and the round-03 prediction holds: fix the
glyphs and this is an 8.6-8.8 headless game waiting on a
thumb. The glyph P0 is dead in the frames, not just in the
geometry log. The skid is a tyre mark. The contact sheet has
one bear per frame. Perfect and Graze pay points with the
points named. There is no remaining code P0 or P1 I can
honestly name from this evidence, and I will not invent one
to keep the loop fed. What is missing for 9+ is exactly
criterion 12: nobody has played this on Ganesh's iPhone.
Tap latency, feel, audio unlock, safe areas, 3D takeover
stutter and pose behaviour at real frame pace are unproven,
and headless evidence cannot prove them however clean it
gets. The loop's next step is a device verdict, not another
builder round. The P2s below are polish to queue behind
that verdict, not blockers.

Where the missing 0.3 points go:

- -0.2 iPhone tap feel/latency/audio unproven. Still no
  latency number, no device run. Live-motion sampler is two
  rows per heading and headless-paced; it proves the
  single-silhouette opacity shape in game time, not feel
  at phone pace. This is the ceiling.
- -0.1 residual feedback clutter: coincident floaters
  overlap illegibly in the modifier frames, the speech
  bubble covers road and floater in lantern-inside, near
  gems still stack chunky, wind streaks still half-read as
  fence posts. None of it hides the judged corner. All of
  it is P2.

## Subscores

| Area | /10 | Basis |
|---|---|---|
| Tap feel | 7.5 | Unchanged, deliberately: buffer/coyote/lockout numbers and 55/55 e2e are state proof, not feel. Zero latency measurement, no iPhone. This subscore cannot move headless, and it is what caps the total. |
| Turn readability | 8.8 | Glyph discs capped at 34px, outside the outer curb, near-fading: lantern/wind frames show small edge discs, lane centre and next corner clear in every frame. Anchor x50.000/y63.906 mobile, y63.464 desktop. Deductions: speech bubble over the road in lantern-inside, floater-on-floater overlap in wind frames. |
| Pace | 8.5 | Calm opening kept, contact sheet sequence reads upright -> banked -> new heading both ways, one silhouette throughout. Wall-clock pace on a phone still unproven; sampler rows are sparse (2 per heading, earliest turnT 0.167). |
| Difficulty ramp | 8.0 | Death rates identical to round 03 in every bot cell (sigma70 L10 25.0% / L50 73.3% / L100 87.7%, sigma40 L100 22.7%): no difficulty change, as claimed. Median scores rose on streak points; vs3 bests/challenge targets are not comparable, builder names this plainly. |
| Restart speed | 8.5 | 700ms guard e2e-proven, Ride again dominant on gameover, sad pose whole above the card. Still unproven against a real thumb, including the death-tap restart case. |
| Score/share | 8.8 | Perfect x2 +1 and Graze +1 floaters name their points, single floater each, in frame. Complete 41 / 24 / 110m, share card has celebrate Cookie and "41 pts · L1 · 110m", challenge landing clean with beat-41 target. Deduction: coincident floaters (Graze over +4) render illegibly in wind-ahead/inside. |
| Hero poses | 8.7 | Lean banks 36deg both headings, skid 44deg with a thin dark arc and no smoke cloud, cross-fade ghost gone (rideOpacity 0 at turnT 0.167 and 0.5, both headings; one head in motion-after). Celebrate bigger, upright, paw readable clear of the gate post. Sad pose still reads from behind; optional, unchanged. |

## Round-03 disposition check

- P0-1 modifier glyph occlusion: FIXED. Lantern-ahead,
  lantern-inside, wind-ahead, wind-inside all show discs at
  or under the logged 34px cap, sitting outside the outer
  curb, near ones visibly faded beside the hero. Nothing
  covers lane centre, hero, or next corner in any of the
  four frames; the +1 floater in lantern-ahead is fully
  clear, where round 03 swallowed it. Road paint (lantern
  dark stretch, amber edges) plus small edge glyph reads
  as the tell. Acceptance from round 03 met.
- P1-2 skid arc overshoot: FIXED. Skid-v-after and
  skid-u-after show a thin dark arc on the asphalt behind
  the corner, hero clear, no crescent, no smoke cloud
  spanning the lane. It reads as a tyre mark now.
- P1-3 cross-fade ghost twin: FIXED as far as headless can
  prove. Contact sheet shows one bear per frame through
  both turns, motion-after has one head, sampler rows have
  rideOpacity 0 from turnT 0.167 with turnOpacity 1.
  Honest limit: two sampler rows per heading and no
  early-arc (turnT < 0.167) live sample, so the 9% fade
  point rests on the unit-tested curve, and behaviour at
  real phone frame pace is part of the device ceiling.
- P1-4 iPhone evidence owed: STILL OWED. This is now the
  only P1 and the whole verdict. See below.
- P2-5 perfect/graze carry no points: FIXED. Perfect pays
  +1 rising to +2 from the 4th consecutive, Graze +1 per
  full second in the edge band, floaters name the points,
  resets unit-tested. Score economy change and its effect
  on old bests/challenge targets named in PROOF.
- P2-6 near gems chunky/stack: PARTIAL. Far and mid gems
  are compact diamonds on segment centres, corners clear.
  Near gems still stack (triple pile right of the hero in
  lantern-ahead, large overlapping diamonds in
  wind-inside). Smaller helped; perspective still wins at
  close range. Residual P2.
- P2-7 complete screen polish: PARTIAL. Celebrate is
  bigger, upright, paw up and readable; gate posts have
  gold caps. The 100-dot progress grid is still grey noise
  with one circled dot. Residual P2, cosmetic.
- P2-8 ready arrows clipped: FIXED. Both stepper circles
  render whole at 390px. Left arrow is low-contrast over
  the road/water boundary and both sit close to the bottom
  edge, which is a safe-area question for the device run.
- P2-9 wind streaks crosswalk: PARTIAL. Streaks are angled
  now and no longer transverse bars across the lane, but
  in wind-inside the near streaks still read as thick
  white fence posts more than gusts. Residual P2.

## P0

None. Stated plainly so the loop does not manufacture one.

## P1

1. iPhone evidence owed (ceiling, not a code defect): tap
   latency and feel, audio unlock, safe areas (ready
   steppers near the bottom edge), 3D takeover stutter,
   cross-fade/skid at real frame pace, death-tap restart
   guard against a real thumb, on Ganesh's device. No 9+
   until then, however clean headless gets. This is the
   single biggest missing chunk of score and the only
   thing standing between 8.7 and an argument for 9.

## P2 (queue behind the device verdict)

2. Coincident floaters overlap illegibly: "Graze" renders
   over "+4" in wind-ahead and wind-inside, and the speech
   bubble covers the +4 floater and part of the road in
   lantern-inside ("Curse you, polite gravity."). The
   judged corner stays visible, so this is feedback
   clutter, not a readability block. Fix direction: stagger
   or merge coincident floaters vertically, and keep the
   bubble off the road ahead or shorten it. Worth doing
   only after the device run says how often it actually
   collides at real pace.
3. Near gems still stack chunky (lantern-ahead triple
   pile, wind-inside overlapping diamonds). One visually
   separated gem per segment near the hero, or shrink
   further at close range.
4. Wind streaks near the hero read as white fence posts
   (wind-inside, bottom segment). Thinner, longer, lower
   opacity, or chevrons with the push.
5. Complete screen 100-dot grid is grey noise. Show
   progress as a bar or "Level 1 of 100" and drop the grid.
6. Perfect floater is very large (spans ~60% of frame
   width in perfect and lean-v-2). Readable and in frame,
   but it shouts over the next corner's approach. Optional.

## What is genuinely good (no inflation, just facts)

Every round-03 code defect is visibly closed in the frames,
not just claimed in prose: glyph geometry logged per capture
(max 34.0px, lane -0.87, near opacity 0.38-0.52) and the
images match the log. Skid arc, ghost twin, streak points,
ready arrows all fixed as specified. Bot death rates are
byte-identical to round 03, so the score-economy change did
not smuggle in a difficulty change, and the builder named
the best-score incomparability instead of hiding it. Gates
green: typecheck, 80 unit, build, check, 55/55 e2e.
First-paint gzip ~33.3KB under the ~35KB budget. Builder
remainders (headless pace, score economy, iPhone cap)
stated plainly, including the graze recapture on the same
tag. This is what a finished headless round looks like.

## Verdict

CEILING-device. 8.7/10, no P0, one P1 and it is the device
run only Ganesh can do, five P2 polish items queued behind
it. Do not start another builder round on the P2s alone:
at this point the loop is polishing evidence, not the game
anyone has felt. Put vs20261229-4 in Ganesh's thumb
(tap latency/feel, audio, safe areas, restart guard,
takeover stutter); if the thumb says it feels like the
numbers say, this argues for 9+, and the P2 queue becomes
the next round. If the thumb finds a feel defect, that
defect, not these P2s, is round 05.
