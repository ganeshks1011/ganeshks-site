# YOINK round-04 review (build y20261230-4)

Fresh independent reviewer. Judged from the 390x844 screenshots in
`round-04/evidence/` (01-16, plus 00 before/after), not builder claims.
Verify log read only for the functional facts: 20/20 assertions pass,
0 console errors, auto mode eats all 6 sweets in order and wins.

Context judged against: Ganesh on y20261230-3 reached goal 2, saw no goal
banner, asked "What shout i do here" (P0 teaching failure), then asked for
fine-tuned high-quality animation/graphics and "keep it simple - yoink
should get the sweets. starts with donuts".

## Scores /10

| Area | Score | Why |
|---|---|---|
| Readability / teaching | 7.0 | Banner + ring + dotted ghost path now answer "what do I do" at every sweet, including lamp and post. Docked because the ghost hand sits ON the sweet and hides it (donut, lollipop, jar, cake), and neither the launch pull-back direction nor the post-wrap pull is taught. |
| Visual quality | 7.8 | Cohesive pastel harbour, cute Miso, clean banner/HUD. Below the 8.5 target: background clutter (windows, laundry, bunting, awning, pink sign dots) competes at the same saturation as the play layer, sweets are small, bottom ~25% of the screen is dead water/bushes. |
| Animation (inferred from frames) | 8.0 | Strain face + stretched tentacle with suckers (08, 14b), airborne rotation with trail (12b), idle blink (04c), ghost hand travelling the dotted arc (04 vs 04b), "wrapped!" state label (13b), happy closed-eye win pose (15). Headless fps 38-45 in the log is the worry, not the poses. |
| Simplicity | 8.5 | One goal, six sweets in order, bell/key gone. Docked for leftover systems noise: "chaos +50" popup (13c), yanks counter, star score, and a 6-icon sweet tracker too small to read. |
| Mobile fit (390x844) | 8.0 | HUD, banner and 44px-class buttons fit with no overlaps; play band is readable. Docked for the dead lower quarter and ~14px tracker icons. |
| **Overall** | **7.7** | The round-03 P0 is fixed. This is one quick polish pass from a thumb test, not a rebuild. |

## What is fixed vs round-03

- Goal banner is persistent (01, 04, 04c idle, 05) and sits below the HUD
  with no overlap; it only crosses decorative sun/cloud, text stays clear.
  Note it shrinks a step when idle (04c vs 04) but remains legible.
- One goal throughout: donut -> cupcake -> lollipop -> ice cream -> cake ->
  candy jar, named in the banner each time. No bell, no key, no second verb.
- Target ring is unmistakable: thick gold double ring + glow on donut
  station (01), lamp (04), wrap post wheel (05), jar (06).
- Ice cream scene reads: gap in the pier, lamp ringed, ice cream visible
  beyond it on its stand, banner "Grab the lamp. Launch over!".
- Win sign is clear: "Full and happy!", 3 stars, "6 sweets · 8 yanks ·
  ★ 1501", big Play again button (15). No ambiguity about being done.
- Miso pops: big, outlined, expressive faces per state. Sweets read as
  sweets when visible (donut 08, ice cream 04, jar 14b are all instant).

## P0 (blocks deploy)

None. The game is playable, teachable at first glance, and auto-verified
end to end. Nothing here repeats the round-03 "what should I do" failure.

## P1 (fix before deploy)

1. **The ghost hand hides the sweet it is teaching.** In 01 the donut is
   completely behind the pink hand + ring; same for lollipop (03) and jar
   (06), cupcake half-hidden (02), cake reduced to a pink sliver behind
   the crate (05, 16). Ganesh said "yoink should get the sweets, starts
   with donuts" and the first screen shows no donut. Fix: offset the ghost
   hand 20-24px up-right of the sweet centre, scale it to ~80%, render at
   ~75% opacity, and scale direct-grab sweets up ~1.25x (donut to ~52px).
   The ring already marks the target; the sweet must be the hero inside it.
2. **Launch teaches the grab, not the launch.** 04/04b show the dotted arc
   to the lamp and "Grab the lamp. Launch over!", but nothing shows
   pull-back-and-release: which way to drag, or that letting go fires
   Miso. A first-timer grabs the lamp and then guesses. Fix: once the lamp
   is grabbed, swap banner to "Pull back. Let go!" and show a short dotted
   pull line/arrow down-left from the lamp; revert on release/failure.
   Same pattern for wrap: 13b still says "Wrap the post. Move the crate!"
   after wrapping, with only a small "wrapped!" label; swap banner to
   "Wrapped! Now pull!" once the wrap registers.
3. **Cake scene has two competing targets.** Ring on the post wheel AND a
   solid hand on the crate (05); the dotted path looping over the post to
   the crate is doing all the teaching, and the cake itself is invisible,
   so the reward for the puzzle is never seen. Fix with P1.1 (smaller,
   offset, translucent hand) plus shift the cake ~14px right and 8px up so
   at least half of it peeks past the crate with its cherry visible.

## P2 (polish, exact fixes)

- Background clutter vs play layer: drop building/window saturation and
  contrast ~10-15%, remove or mute the pink-dot signs on every building
  (they read as collectibles), and thin the window grid. Miso and the
  sweets should be the only fully saturated objects.
- Dead space: water + bushes take the bottom ~210px of 844 and sky another
  ~120px, compressing play into the middle band. Scale the scene ~1.1x or
  raise the pier ~40px and crop water; spend the space on bigger sweets.
- Sweet tracker (top centre) icons are ~14px and unreadable; the banner
  already names the current sweet. Enlarge to ~20px with the current one
  ringed, or delete the tracker and keep the HUD to score + buttons.
- "chaos +50" (13c) is unexplained systems jargon in a game whose brief is
  simplicity; delete it or rename to what happened ("Crate moved! +50").
  The "the cake!" popup beside YOINK! is redundant with the banner; drop it.
- YOINK! popup overlaps the lamp/Miso's hand in 12b and the tentacle/crate
  in 13c. Nudge it up-left ~30px into open sky so it never covers the
  action it is celebrating.
- Win card (15): Miso is half behind the Play again button and the card
  covers the harbour. Move Miso ~30px down-right, fully visible, and add
  the confetti/sparkle density the moment deserves; currently ~6 specks.
- Banner crosses the sun in every shot; move the sun ~24px right/down or
  the banner 8px left so the pill edge stops slicing the sun disc.
- Headless fps 38 idle / 45 final (verify log) is low for a game sold on
  animation quality; check on-device frame rate during the thumb test,
  especially the airborne and wrap moments.

## Deploy verdict

**No, not yet - one quick pass, then yes.** No P0: the teaching failure
that killed round-03 is fixed and the build is functionally verified.
But P1.1 alone (first screen, no visible donut) contradicts Ganesh's
explicit "starts with donuts" and "make them high quality" in the first
second of his thumb test, and P1.2 risks a second "what do I do here" at
the lamp. All three P1s are small, local changes. Fix them, recapture
01/04/05, and deploy for the thumb test; P2s can ride along or wait for
his verdict on feel.
