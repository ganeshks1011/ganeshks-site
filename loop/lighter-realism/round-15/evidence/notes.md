# Round 15 evidence notes — build l20261231-7

Method: headless Chromium (CDP), 390x844 @ DPR2 unless noted, seed
20261230, deterministic `?shot=` states, served over local HTTP.
Console across shots/play/share-real: **[]** (zero). Fallback run's
only console entries are the deliberate 404s from blocking every
WebP. All PNGs distinct md5 (24 files at time of writing).

## Core change: destination repainted as ONE grounded scene system

Two matched portrait paintings generated as a pair (sources in
`../asset-src/`): `games/lighter/destination.webp` (96KB, approach:
three friends at the table, ONE empty chair with gold party hat,
open deck, string lights pole-to-pole) and `games/lighter/climax.webp`
(104KB, guest in red seated in that chair wearing the hat, balloon
cottage docked beside the table, string lights chimney-to-pole).
Both are the SAME brick building: deck over three storeys of lit
facade windows descending into haze. Same rect at every distance —
the scene grows from far (start-390, chair clear of the balloon
cluster) through mid/cloud to countdown, where it fills the top
~60% of the frame (countdown-9/5/2). The climax state crossfades
in over dockT 0.35-0.65 with an opacity floor; building/table/chair
never move, guest never a ghost (arrival-390). Edges feathered +
night-graded in code; no ragged cutout, no floating slab at any
distance. Cottage door is standing-adult height beside the seated
guest (lintel above seated heads); one hat, reinforced with the
painted hat sprite on the guest's head at climax scale.
`preview.jpg` regenerated from the empty-chair destination crop
(1200x630, matches og meta).

Round-14 P1 dispositions:
1. Approach island: destination painting is grounded at far/mid/near
   (start/mid/cloud/story/hint). No torn matte.
2. Climax slab: facade is three storeys to the bottom of the
   painting, feathered into haze (countdown-5/2, passive-deck).
3. Top-heavy countdown: scene top ~60%, numeral + TO 2027 in the
   open band below-left, fireworks launched into the open band
   right of the numeral (countdown-2 teal+gold in open sky).
4. Labels: two-pass solver (second pass leaders avoid later pills),
   pill-vs-pill hard no-touch with 7px padding, leader-crossing and
   long-diagonal penalties, start-button/build-tag rects reserved,
   golden pills get a leader when offset (mid-390 hope/family).
   Start frame: no touching/clipped pills; some leaders still cross
   in the right-hand cluster (perfect) — association by leader+dot.
5. Cottage scale: door taller than seated guest, see countdown-5.
6. Passive bags: 8 bags at 25px in two staggered rows on the deck
   beside the chair, "still carrying 8" pill on the deck edge
   (passive-deck-390). Readable, accommodated.
7. Arrival bag: still-carrying bags set down on deck boards beside
   the chair from countdown 6; before that they hang from the house
   on ropes anchored to the scaled hero (countdown-9).
8. Fallback: procedural tableau redrawn in the same portrait
   geometry — brick facade with lit windows below deck, chair +
   guest + one hat, string lights pole-to-pole, moon faded out at
   countdown (fallback-countdown/end). If only climax.webp fails,
   destination painting + docked hero + procedural guest carry the
   ending. Fallback is flat/stylised vs the paintings — graceful,
   not equal tier.
9. Share: REAL mouse clicks headless (share-real mode): clicked
   Send -> fallback with full link on one line
   (share-real-fallback-390), clicked Copy link with clipboard
   permission granted -> button "Copied ✓" + copied note
   (share-real-copied-390, share-real.json). Send is primary;
   recipient card unchanged. Native share sheet itself unproven
   (no navigator.share headless).

Also: build tag hidden visually; wine shell hue 345->338 with
saturation/lightness cap (burst-strip row 2).

Play (play-log.json/md): active 50s released 7 kept 5 (1 tap
missed), clumsy 57s released 4 gate stall 6.2s, passive 69.5s
released 0 kept 2 "They made room anyway", longest beat gap 7s,
peaks below caps (sparks 310/460, glitter 327/330).
Synthetic stepped sim with taps on known positions — completion
and pacing-shape proof only, not human feel. Console [].

Known remaining imperfections (honest): right-cluster label
leaders still cross (perfect/worry diagonals on start frame);
fallback tier is flat vector-style next to paintings; guest's
painted hat is small, sprite reinforcement sits on her head but
reads as a small cone; end card still covers the facade's lower
storeys (guest/table/cottage visible above it); wine burst core
still reads pink-red at small size in countdown-5; moon is a
photographic disc against painted sky in approach frames; real
iPhone touch/fps/safe-area/share-sheet not verified.
