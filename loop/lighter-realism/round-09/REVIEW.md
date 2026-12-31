# Lighter round 9 — fresh independent review

Reviewer did not build this. Evidence only: `round-09/evidence/` images,
`notes.md`, `play-log.md/.json`. No code, no prior reviews read.

**Played vs read:** I ran the game headless myself (Chromium headless shell,
390x844 DSF1, `?test=full` auto-run and plain title load, virtual time).
The auto-run reached the end card; the title matched `start-390.png`.
I did **not** do a manual tap/drag playthrough, so touch feel, steering,
audio and the real share sheet are unproven by me. My own end frame also
showed a neighbour cottage cropped at the top-left corner overlapping the
altitude pill, and the share-fallback note already visible — neither is in
the builder's end frame.

## Verdict: ITERATE — 7.4/10 overall. Not 9+, P0/P1 remain. Do not ship as premium-final.

The house and rooftop carry this. Everything procedural around them —
fireworks, rocket, gold balloons, skyline, tower, ropes — still reads a
tier below, and the arrival payoff (chair claimed, hat transferred) is
visually contradicted by the frames themselves: there are two hats and
the chair is still empty.

## Subscores

| Area | /10 | Why |
|---|---|---|
| Story | 8.5 | Sparse lines, quotes cut, "They saved you a spot" lands; passive ending line is the best writing in it. |
| Visual (overall) | 7.5 | Painted house/rooftop vs flat procedural surround; seam is visible in every frame. |
| Interactions | 7.5 | Log: active 50.25s, clumsy 61.75s, passive 80s, no accidental releases, drag-from-weight safe. Unproven by hand. |
| Fireworks | 5.5 | Thin neon spikes, not drooping ribbons; occlude the countdown numeral. |
| Glitter | 6.5 | Round gold, yes; also dense 4-point star confetti that fights text and card corners. |
| House | 9.0 | Praised, no regression visible; balloons, windows, snow roof all premium. |
| Clouds | 7.0 | Painted volume in background layers; storm cloud is a dark lump with a white-blue headlight blob, not lightning. |
| Supporting tier | 6.0 | Gold balloons are striped eggs; skyline is flat grey slabs; tower is a flat yellow window grid; moon is a flat cratered disc. One tier below, visibly. |
| Lighting | 7.5 | Warm windows/string lights good; bead-arc string lights and chair "fire" glow break it. |
| Readability | 7.0 | Title/story/card clear; bag labels overlap, story text overlaps HUD pill at climax, numeral occluded. |
| Premium | 7.0 | Two premium assets in a procedural frame. At 390 it reads "lovely illustration, cheap effects." |

## P0 — blocks ship

1. **Chair is never claimed and the hat is duplicated, not transferred.**
   In `countdown-390.png`, `end-390.png`, `share-fallback-390.png`,
   `end-desktop.png` and my own run: a glowing cone still sits on the
   chair (reads as a campfire on a table, not an occupied seat) **and**
   a second striped party hat sits in the balloon cluster/chimney.
   The chair stays empty in the final tableau — the emotional payoff
   the whole game points at does not visually happen.
   Fix: remove the hat from the chair when it appears on the house
   (one hat total, crossfade/move it), kill the seat glow or replace it
   with a claimed cue that reads at 390 (hat gone + cushion/blanket
   disturbed + a figure turned toward the house). Recapture countdown
   and end at 390 and prove one hat.

## P1 — must fix for 9+

2. **Fireworks are neon spikes, not jewel ribbons.** `burst-strip.png`:
   magenta/violet/cyan are electric neon; gold is pale yellow, not deep
   amber. All four are thin radial spikes at t=0.15–0.3 and thin
   drooping strands at t=0.5–0.7 — no broad ribbon body, bead/spike
   character throughout. `countdown-390.png` magenta burst is cropped
   at the left edge and covers the "2" and part of "TO 2027";
   `climax-390.png` burst covers the left of the "9". Desktop finale
   is two huge spiky willows plus detached orange carrot shapes.
   Fix: widen trail ribbons (tapered filled strokes, not 1px lines),
   drop saturation/lightness until magenta reads wine and cyan reads
   teal at 390, deepen gold to amber, and exclude burst centres *and
   radii* from the numeral box, not just the gathering band.
3. **Climax occludes the destination.** `climax-390.png` (9): balloon
   cluster completely hides the chair; moon is behind the tree;
   "Your spot's still there." overlaps the altitude pill. The frame
   that should sell arrival hides the spot.
   Fix: approach path/scale keeps chair + hat visible from countdown 9
   to dock; move story line below the pill or fade pill out before 9.
4. **Rocket reads as a feather/carrot, cropped.** `rocket-390.png` left
   edge: solid orange leaf shape, no head, no dense sparks. Same shape
   cropped at frame edges in countdown/end/desktop.
   Fix: smaller, brighter head with a tapered, broken, spark-shedding
   deep-gold trail; keep launch lane fully in-frame or don't show it.
5. **Supporting tier is not one tier with the house.**
   Gold balloons (`story/mid/bottom-390.png`) are oversized striped
   eggs with a flat highlight — bigger than house balloons, wrong
   material. Skyline is flat grey slabs with dot windows. Obstacle
   tower (`mid/reduced-390.png`) is a flat navy block with a regular
   yellow window grid and a white chimney cap — the most cartoon
   object in the game. Moon is a flat grey disc with crater speckle,
   no terminator modelling at 390.
   Fix: shrink gold balloons to house-balloon scale with soft latex
   shading and one small specular; haze/desaturate skyline further and
   break the slab silhouettes; repaint or remove the tower (a painted
   rooftop/chimney silhouette would clash less); warm the moon and
   give it a real terminator gradient.
6. **Ropes are thick beige rods; bag labels overlap.** Every frame:
   straight glowing sticks from house to bags, not thin ropes.
   "grudges"/"perfect" labels overlap in start, liftoff, story, mid,
   bottom, cloud, rocket, reduced and fallback frames.
   Fix: 1px darker rope with slight sag; stagger or shrink the two
   right labels until no overlap at 390 in any frame.
7. **Arrival frame has a detached bag.** `arrival-390.png` (5): house
   docked but "worry" hangs below the deck on a rope ending in
   mid-air. Bag-beside-chair only becomes true at countdown 2, and
   then unlabelled grey.
   Fix: set bags down on the deck as docking completes (by 5), keep a
   small label or the bag's tint so "still carrying worry" is legible
   in the tableau.
8. **String-light connection cuts through people.** The house-to-pole
   swag is a straight dotted line across the three figures' heads;
   the house-to-chair swag is a bright bead arc, brighter than the
   rooftop's own lights.
   Fix: route both swags with sag below head height / behind figures,
   match rooftop bulb size and warmth.
9. **Asset-fallback is cartoon-flat and the chair/hat are unreadable.**
   `fallback-mid.png`: snowman figures, giant yellow triangle in a
   frame for chair+hat. `fallback-countdown.png`: chair/hat hidden
   behind balloons; house docked against a brown post.
   Fix: if fallback matters, draw a real chair silhouette with hat and
   keep it clear of the dock; if it doesn't, say so and drop the claim.
10. **Perf is unproven where it counts.** Bench avg 871ms/frame headless
    DSF2 is honestly disclosed, but persona runs hit spark cap 820/820
    and glitter ~555/560 at quality 1 — the finale is saturated by
    design. No phone frame-rate evidence exists.
    Fix: capture a real-phone finale (or a throttled GPU profile) and
    show frame times; cut particle caps until headroom exists.

## P2

- Glitter: 4-point stars in card corners and dense gold dust over the
  skyline (`story-390.png` left) read as confetti; halve star glints,
  keep round dust.
- Cloud gate: stall still 8.5s for clumsy/passive, longest passive
  event gap 10.75s. Never hard-fails (good), but the beat is long.
- HUD declutter incomplete: altitude pill and mute still visible on
  end/share frames; build tag bottom-right in every frame.
- `preview.jpg`: chair+hat clear (pass), but three sandbags cropped at
  the bottom edge.
- Neighbour cottages: in `story-390.png` the left neighbour is mostly
  hidden behind the "hope" balloon; in my run one cropped over the HUD.
- End card is text-heavy (7 text blocks + 2 buttons + fallback note)
  though each line earns its place; signature "— with love" with no
  name is coherent for a forwarded card.
- Dock log: houseY 193/190 vs dockY 199/196 — "foundation on deck"
  is 3–6px off in two personas; visually fine, claim overstated.

## Passes (verified in evidence)

Frame one: destination + chair + hat legible, moon clear of title, no
"Happy New Year" on first screen. House docked beside chair, inside
the gathering, uncropped at countdown/end (people left, chair centre,
house right). First-10s teach: "Tap to let go" with circled regret.
Story sparse, no quotes. Cloud gate never hard-fails; passive finishes
(80s) keeping fewer (2) than active (5); active faster (50.25s).
Personal line lists kept labels, still-carrying handled, passive line
exact. End card recipient lines exact as shown, Send is primary,
fallback note clean. Share preview shows chair. No name prompt, no
clock HUD, altitude caps 2,027m. Lonely guard: passive still welcomed.

## False / overstated claims in notes.md

- "Party hat transferred onto chimney, chair seat warm occupied glow" —
  hat duplicated, chair empty, glow reads as fire. (P0)
- "Finale bursts never occlude" — numeral and "TO 2027" occluded;
  climax balloons occlude chair. Only the gathering band is protected.
- "Gold droops into ribbons… magenta/violet/cyan rich, not neon-acid" —
  thin spikes; electric neon; gold pale, not deep amber.
- "Opaque deep-gold ribbon rocket, denser flicker sparks" — solid
  orange feather, cropped, sparse sparks.
- "Gold balloons painted sprite, mottled latex, irregular specular" —
  at 390 they read as striped eggs with a flat highlight.
- "Skyline painterly… curtained lit windows"; "tower painted sprite,
  brick speckle, shingled snow roof" — flat slabs and a flat window
  grid at 390; whatever detail exists does not survive at size.
- "Bag labels staggered, no longer overlap" — grudges/perfect overlap
  in nearly every frame.
- "Lightning glow warm-centred, not blue" — cloud frame shows a
  white-blue blob.
- "Fallback chair/hat readable" — yellow triangle, hidden at countdown.
- "Altitude pill fades… mute fades on end card" — both still plainly
  visible in end/share frames.

## Cannot prove from this evidence

Touch feel and tap-window fairness (synthetic near-zero taps), steering
during countdown, audio, real share sheet / messenger preview, phone
frame rate, reduced-motion behaviour in motion (still only), lonely
guard beyond the passive persona, and whether the hat/chair payoff
reads in motion — the stills say it does not.

## Ceiling lever

Not a ceiling yet — ITERATE. The gap to 9+ is one art pass, not more
tuning: painted/procedural effects (fireworks ribbons, rocket, gold
balloons, skyline, tower) must reach the house/rooftop tier, and the
arrival tableau must show one hat and a claimed chair. If procedural
effects cannot get there, pre-rendered sprite sheets for bursts/rocket
are the lever; more gravity/curl numbers will not fix thin neon spikes.
