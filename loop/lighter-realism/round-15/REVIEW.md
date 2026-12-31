# Lighter loop round 15 — independent review (build l20261231-7)

Fresh reviewer, did not build this. Evidence only: 24 PNGs, notes.md,
play-log.md/json in `evidence/`. Live check by reviewer: `curl`
https://ganeshks.com/games/lighter/ -> 200, tag `l20261231-7`,
byte-identical (md5 `3139f830…`) to local `games/lighter/index.html`.
Reviewer play: headless Chromium against that identical build,
`?test=full` -> phase=ended, released=8, kept
curiosity/hope/laughter/family/rest, altitude 2,027 m, share note
shown; `?test=passive` -> phase=ended, released=0, kept
courage/hope, "I brought it all with me. They made room anyway."
(Headless Chrome could not tunnel to the live URL; curl + md5 cover
the live identity. No iPhone touch/fps/share-sheet evidence exists.)

## Scores /10

| Axis | Score | What earns the missing point(s) |
|---|---|---|
| Story | 8.4 | The saved spot must be *seen* empty on approach, and the end card must stop saying the same thing three times. |
| Visual | 8.0 | One grounded destination and no pasted-on elements (bags, hat, moon) at climax scale. |
| Interactions | 7.6 | Human-thumb proof that tap-a-bag and steer-to-golden do not fight; bags that do not overlap each other. |
| **Overall** | **8.1** | Destination grounding (P0) plus the P1 list; this is not 9+ and not close enough to round up. |
| Fireworks | 7.5 | Bursts in open sky at celebration scale; countdown-5's wine shell is a small pink-red blob inside the city band. |
| Glitter | 8.0 | Restraint near the cap (peak 327/330 in the log is one busy second from shedding) and less uniform dust over faces. |
| House | 8.6 | The cottage is the best asset; it loses points only when clipped by the frame top / sound button at climax. |
| Clouds | 7.0 | cloud-390's cloud is a single purple-grey lump pasted over the facade, not weather the house passes through. |
| Supporting cast | 7.8 | Friends are backs at a table in every frame; nobody turns, waves, or reacts to arrival. Mini houses in story-390 help. |
| Destination / grounding | 6.8 | The building must reach the ground or exit the frame; today it ends mid-air (see P0). |
| Climax staging | 7.8 | Numeral, scene, and fireworks in one composition instead of scene / blue void / numeral-in-city three bands. |
| Labels / readability | 7.2 | No crossing leaders, no clipped hint pills, dark text on the pale-gold kept pills. |
| Lighting | 8.4 | Painted warm windows vs photographic moon disc and flat fallback are two different light worlds. |
| Premium | 7.9 | Remove every visible seam: painting rectangle (desktop), slab bottom, detached hat, rope to nothing. |

## P0 — blocks the goal

1. **The destination still floats. The round's central lever did not
   land.** In countdown-9/5/2, arrival, passive-deck, and end-desktop
   the building is a three-storey chunk whose bottom corner points
   into a blue void, with the painted city far below and disconnected.
   Feathering the slab edge into haze is not grounding; at climax size
   it reads *more* clearly as a floating island, not less. Same at
   start/mid/cloud: facade bottom edge visible, hovering over the
   skyline. Fix direction: extend/crop the painting so the facade
   exits the bottom of the frame at climax (and merges into the
   skyline haze on approach), or repaint with the building rooted in
   the city layer. Do not ship another feather.

## P1 — materially hurts, fix next

1. **The empty chair — the story object — is unreadable on approach.**
   Start/mid/cloud/story: balloon cluster covers the deck's right half,
   the chair/hat are a few dark pixels behind blankets. "They saved
   you a spot" is asserted by copy, not shown, until countdown-9.
   Offset the approach composition (house lower-left, chair clear) or
   rim-light the empty chair.
2. **Labels still cross and clip.** Start: worry/doubt leaders cross,
   perfect hangs on a long vertical through grudges' leader. Cloud:
   worry/grudges/perfect form a crossing web. Hint-390: "Tap to let
   go" pill is clipped by the left screen edge and "Steer into hope"
   overlaps the house — the solver's no-clip claim does not hold in
   the hint state. Kept pills (hope/family/small wins) are pale text
   on pale gold — lowest contrast on screen for the reward words.
   Golden balloons themselves render dark olive, not golden.
3. **Bags overlap each other** in start/mid/hint (fear/comparing,
   grudges/perfect touch), so adjacent tap targets are ambiguous at
   exactly the moment the hint says "Tap to let go."
4. **Passive/arrival bags are pasted on, not placed.** passive-deck:
   8 bags in two icon rows straddling the deck's front edge, half over
   the facade, "still carrying 8" pill below the edge. Arrival-390:
   worry hangs in front of the facade on a rope anchored to nothing.
   Set them *on* the deck boards with contact shadow, or keep them
   roped to the cottage until set down.
5. **Guest's hat detaches.** In passive-deck the reinforced hat sprite
   floats left of/above the guest's head; in countdown-5/2 it is a
   small cone that reads as a candle. One hat, on the head, at a size
   that survives 390px.
6. **Climax composition is three bands.** Scene top ~55%, empty blue
   void, then numeral + TO 2027 sitting inside the city rooftops with
   fireworks bursting among chimneys. Balloons clip at the frame top
   and under the sound button. The countdown should feel like midnight
   arriving at the table, not a caption under a diorama.
7. **Fallback is not broken, but it is a different, cheaper game.**
   Faceless figures, dollhouse cottage a third of a person's height,
   giant worry bag, hard rectangular slab edge floating over a flat
   city. Acceptable as graceful degradation only if asset failure is
   near-impossible; as shipped evidence it caps "premium."
8. **End card buries the payoff.** It covers the facade and lower
   deck, crops the guest's head in share-real-fallback, and stacks
   kicker + headline + "FOR SOMEONE WHO SAVED YOU A SPOT" + two
   message lines + italic line + personal line + sign-off. Cut one
   layer; let the table stay visible.
9. **Moon is a photographic disc** against painted sky in every
   approach frame; it is the first thing that breaks the painting.

## P2 — polish

- Wine burst core still pink-red at small size (countdown-5,
  burst-strip row 2) despite the hue move.
- Glitter peak 327/330 leaves no headroom; quality shedding on a real
  phone is unproven.
- Desktop end frame: painting's left rectangle seam visible, large
  empty side fields; intentional column, unfinished edges.
- Share fallback order (Play again above the link being sent) buries
  the primary action's result; native share sheet still unproven.
- Altitude HUD (840 m / 1,054 m) is precise about a number nobody
  feels; progress bar already says it.

## Play assessment (log + reviewer run)

- Pacing shape is fine: active 50s, clumsy 57s, passive 69.5s;
  longest beat gap 7s. But clumsy/passive both eat a ~6.5s gate stall
  — dead air with no decision in it, worst for the player already
  struggling.
- Passive consequence is time (+19.5s) and the personal line only.
  Thematically "they made room anyway" is the point, but mechanically
  the core verb is optional: a no-input run still arrives, keeps 2,
  and gets the full card. Interaction score is capped until letting
  go changes something visible beyond the clock (deck space, guest
  reaction, kept count already does some of this — show it).
- Control conflicts are unproven, not absent: personas tap known bag
  positions in a stepped sim; active still logged 1 accidental tap.
  Nothing here tests a thumb steering into a golden balloon while
  tapping a moving bag, which is the actual game.
- Countdown/arrival: dock crossfade and set-down bags from countdown
  6 are the right beats; staging (P1.6) and the floating slab (P0)
  are what the player actually looks at during them.

## Verdict: ITERATE

Overall 8.1, one P0, nine P1s. Not SHIP (needs 9+, no P0/P1). Not
CEILING: the cap is composition, not the medium — a facade that exits
the frame / roots into the skyline, an approach frame where the empty
chair reads, and bags/hat placed in the scene instead of on it are
all reachable with the current assets plus one repaint/crop pass.
Fix order: P0 grounding -> P1.1 chair -> P1.2/3 labels+bags ->
P1.4/5 placed bags/hat -> P1.6 climax bands -> rest. Then real-iPhone
touch/fps/share-sheet evidence, without which interactions cannot
score above ~8 regardless of frames.
