# Round 14 independent review — Lighter (evidence only)

**Verdict: ITERATE — 7.8/10 overall. Not SHIP (needs 9+ and no P0/P1).**
**Played/read: READ ONLY, not played.** I viewed all 22 PNGs plus
`notes.md`, `play-log.md`, `play-log.json` in `round-14/evidence/`
(verified: 22 PNGs, 22 distinct md5s, 390 frames are 780x1688 @2x).
No code and no prior reviews were read. Headless play was not feasible
from the evidence alone: the notes name no runnable URL/port, and
opening the live site would not prove this build. Everything below
about motion, touch, clipboard, share sheet and fps is therefore
unproven, however good the stills look.

The one painted climax scene is a real step up: guest in red seated at
the table in the circle, one small gold hat, cottage and balloons
beside the group, string lights, warm windows. But at 390 the scene
occupies only the top ~28% of countdown/end frames, the deck still
reads as a painted floating slab, the approach (frame one through
countdown-9) is still a ragged cutout island, and labels still clip
and cross. Premium 9+ is not there.

## Scores

| Area | /10 | Why |
|---|---|---|
| Overall | 7.8 | Story lands; composition and approach art cap it |
| Story | 8.7 | "They saved you a spot" frame one, empty chair, guest seated at climax, passive line "They made room anyway" |
| Visual | 7.6 | Climax painting strong; approach cutout + empty countdown middle drag it down |
| Interactions | 7.8 | Persona log completes all paths; hint pill clips, golden labels detach (stills only) |
| Fireworks | 8.0 | Plum is violet, teal is deep teal, trails droop, no comets; plum/teal bursts hide behind balloons/house, wine core is magenta-pink |
| Glitter | 7.5 | Warm dust reads well; some specks sit on pills/text (cloud-390 "hurry" partly obscured) |
| House | 8.2 | Lovely cottage, balloons clear people/railing; door is seated-person height, not standing-person height |
| Clouds | 7.0 | Background clouds fine; cloud-390 foreground cloud is a dense purple lump slicing the balloon cluster |
| Supporting | 7.4 | Supporting houses/balloons add depth; golden pills float detached with no leader |
| Lighting | 8.3 | Warm table/house against blue night is the best thing here; moon is a flat disc in approach frames |
| Readability | 7.6 | Card and headline excellent; bag-label leaders cross, hint clips, passive bags are egg-sized |
| Premium | 7.7 | Card feels premium; ragged approach matte, build tag, empty sky band and slab deck do not |

## P0

None. Nothing in the evidence blocks completion, story comprehension
or the recipient card. (That is not a ship pass: P1s remain and the
score is well under 9.)

## P1

1. **Approach rooftop is still a ragged floating island**
   (start/story/mid/house/bottom/cloud/rocket/hint/liftoff/countdown-9).
   Frame one — the recipient's first impression — shows a torn-matte
   deck slab hovering over the city with a hard horizontal bottom edge
   and speckled right railing. The climax fix does not cover the
   majority of play time. Fix: apply the same painted/feathered
   treatment (or a grounded facade) to the approach destination, not
   only the climax.
2. **Climax deck is still a floating slab, facade does not ground it**
   (arrival/countdown-5/2/passive-deck/end). Below the deck there is
   exactly one storey of lit windows, then feathering into sky; the
   right deck corner and underside are sharp. It reads as a diorama
   base, not a rooftop on a building. Fix: extend facade 2-3 storeys
   down-frame or crop/compose so the building continues past the
   feather, and soften the right underside corner.
3. **Countdown composition is top-heavy with a dead middle**
   (countdown-9/5/2, passive-deck, arrival). Scene top ~28%, numeral
   alone at left ~40%, ~35% near-empty sky, city strip at bottom,
   fireworks small and behind rooftops. The emotional climax is the
   emptiest frame in the game. Fix: scale/position the painted scene
   larger during countdown (it is the payoff), centre or integrate
   the numeral with the scene, put fireworks in the open sky band.
4. **Labels still clip, touch and cross** (hint-390: the "hope" pill
   is clipped at the left edge and half-hidden behind "Tap to let
   go"; start-390: worry/doubt/hurry pills touch with crossing
   leaders; mid/house: doubt and hurry leaders run long diagonals
   across neighbours; hope/family/rest pills float detached above
   golden balloons with no leader at all). Fix: clamp hint/golden
   pills in the same solver, forbid leader crossings, add leaders or
   attach golden pills to their balloons.
5. **Cottage is miniature scale** (end/countdown-5 crop). The cottage
   door, steps to lintel, is about the height of the seated guest;
   a standing person would not fit through it. Balloons clearing the
   railing is true, human scale is not. Fix: regenerate/rescale the
   cottage ~1.4x against the seated figures or accept and stop
   claiming human scale.
6. **Passive 8 bags are unreadable at 390** (passive-deck-390). Eight
   bags exist (4+4, confirmed on crop) but each is ~18px, identical,
   front row straddling the deck edge, "still carrying 8" pill
   hanging below the deck in the facade/sky. At full frame they read
   as eggs. Fix: larger bags in one arc on the boards, pill on the
   deck, or fewer/bigger silhouettes with the count.
7. **Arrival worry bag floats in empty sky** (arrival-390). Mid-
   dissolve the single remaining bag hangs disconnected at right,
   far from deck and house, with no string. It only lands on the
   deck by countdown-5. Fix: keep it attached to the house/deck
   through the dissolve.
8. **Fallback breaks scale and grounding** (fallback-countdown/end).
   Procedural guest is fine and hat is single, but the docked house
   is a dollhouse (door at the guest's knee), the deck is a floating
   plank slab, and the grey moon disc is back behind the mute
   button. If the climax asset fails, the payoff collapses. Fix:
   scale fallback house to the figures, ground the deck, fade the
   moon in fallback too.
9. **Share/copy feedback is staged, not proven** (notes admit the
   "Copied ✓" state was set directly in the shot state). The stills
   show the right UI — full link on one line
   `https://ganeshks.com/games/lighter/`, Send hidden in fallback,
   copied note — but no evidence the real clipboard handler, share
   sheet, or failure path works. Fix: capture from a real click in a
   real browser profile, including clipboard-denied.

## P2

- Wine firework core is saturated magenta-pink (burst-strip,
  countdown-5); plum/teal cores sit behind balloons/roof and read
  faint next to gold. Move burst origins into open sky.
- Build tag `l20261231-6` visible bottom-right in play frames;
  remove or hide for recipients.
- Card hierarchy in share fallback: "Play again" sits above the
  link/Copy, so the primary action reads secondary. Swap order.
- End card (390) covers most of the scene; only the top strip of
  the payoff painting survives. Desktop end is better balanced.
- Moon in approach frames is a flat photographic disc against a
  painted sky; style mismatch.
- Guest's hand does not clearly reach toward the table; she reads
  three-quarter back, holding something. Acceptable, not the
  claimed "hand toward the table."
- Altitude pill (0 m / 840 m / 1,054 m) is unexplained UI for a
  recipient; progress bar alone would do.

## Criteria check

- Climax single painted scene: **yes**, one coherent painting.
- Grounded facade: **no** (P1-2). Guest at table facing group:
  **yes**, seated in circle, three-quarter view. One small hat:
  **yes**. Cottage human scale: **no** (P1-5). Balloons clear
  railing: **yes**. No floating island: **no** at approach, slab
  remains at climax. No ghost: **yes in stills** (arrival guest is
  solid); transition itself unproven.
- Labels clamp + leaders: **no** (P1-4).
- Fireworks plum/teal true, no comet: **yes** in burst-strip and
  countdown-2; wine magenta is the exception.
- Share full link + copy feedback: **UI yes, behaviour unproven**
  (P1-9).
- Passive 8 bags: **present, unreadable** (P1-6).
- Supporting/clouds/glitter/house: present; cloud lump and detached
  golden pills noted.
- Frame-one destination, no HNY: **yes** — start shows rooftop,
  empty chair, house, bags, no Happy New Year text. Story gate:
  none visible; passive completes per log.
- Passive/active pacing: log says active 46.5s, clumsy 56.5s,
  passive 73.5s, longest beat gap 6.5s — plausible, but synthetic
  stepped sim with taps on known positions; not human pacing proof.
- Card: Send button present ("Send to someone who saved you a
  spot"), recipient name absent, no clock, fallback link correct
  and complete on one line. **Yes.**

## False / overstated claims in notes.md

- "Brick building facade descending below the deck into haze / no
  floating island at climax scale" — one storey of windows over a
  sharp slab underside. Overstated.
- "Door ~ standing-person height / person-scale" — door ≈ seated
  guest height. False.
- "Stack solver clamps every pill inside the frame… unambiguous
  leaders, no touching pills" — hint-390 hope pill is clipped and
  occluded; start-390 pills touch with crossing leaders. False.
- "All 8 bags shown in two small staggered rows on the deck
  boards" — front row straddles the edge, pill off-deck, bags
  illegible at 390. Overstated.
- "Matched rooftop states + docked hero remain the fallback" —
  fallback house is dollhouse-scale on a floating plank. False.
- "Share-copy-feedback shows Copied" as handler evidence — notes
  themselves admit the state was set directly. UI proof only.
- Play log as pacing/feel evidence — synthetic PointerEvents,
  0.5s stepped sim, `frameEmaMs` is a constant (notes admit this).
  Completion proof only; no touch, fps, safe-area or share-sheet
  evidence. Console `[]` is asserted, not evidenced.

## Cannot prove from this evidence

Crossfade ghosting in motion, real tap/steer feel and target sizes,
iPhone fps/safe areas, audio, lazy-load timing of the climax asset,
real clipboard/share-sheet success or failure, recipient opening
the shared link, and whether a first-time recipient understands
steer/tap without the hint frames. A real-device playthrough and a
real-click share capture are still owed.

## Lever to 9+

One lever, applied everywhere the climax lever was applied once:
**make the destination a grounded painted place at every distance**
— approach rooftop repainted/feathered with a real facade, climax
scene composed larger through countdown so the payoff fills the
frame, cottage at true human scale. That single art/composition
pass fixes P1-1/2/3/5 together. Then the label solver (P1-4),
passive bags (P1-6) and a real share capture (P1-9). Without the
approach repaint, this caps around 8 no matter how good the card is.
