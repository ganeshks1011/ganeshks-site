# Lighter round 7 — fresh independent review (build l20261230-8)

Evidence judged: all 15 images in `evidence/` at face value, `notes.md`,
`play-log.md/json`. No game code, no previous reviews read.

**What I actually played:** one headless run of my own —
`games/lighter/index.html?test=full`, Chromium headless shell, 390x844,
virtual-time budget. It reached the end card (2,027 m, "I put regret down
first. I'm carrying friendship, hope, and courage. And I set the rest
down.", Send primary). That is a scripted test hook, not manual pointer
play. Everything about steering/tap feel below comes from the builder's
persona logs and stills, not from my hands. One thing my run showed that
the evidence does not: a "Copy this: https://ganeshks.com/games/lighter/"
line under Play again (presumably the share fallback the test triggers).
If a real player sees that raw URL after tapping Send, it is functional
but not premium; the evidence never shows the share path at all.

## Scores

**Overall: 7.6/10. Verdict: ITERATE** (not 9+, P0s remain; not a ceiling —
the defects are fixable asset/particle/composition work, see lever below).

| Area | /10 | What earns the missing points |
|---|---|---|
| Story | 8.5 | Arc is right and sparse, but the payoff (welcome, chair, bag beside it) is not readable in the arrival/end frames, and the neighbours beat line never appears in evidence. |
| Visual | 7.5 | Painted house/rooftop/sandbags vs flat skyline, flat moon, gradient-orb gold balloons, sticker cloud: mixed-media collage, not one world. |
| Interactions | 7.5 | Persona logs complete, but clumsy/passive gate stall is ~48-49s of an 83-91s run; active's last beat gap is 14s; kept balloons repeat (laughter x2, rest x2, small wins x2) so "choice" inflates. |
| Fireworks | 6.5 | Burst strip improves, but countdown/end bursts still show beaded/dashed spokes (magenta, purple); t=0.15s shell is near-invisible; t=0.5/0.7 trails are thick acid-yellow paint strokes, not deep gold. |
| Glitter | 6.5 | Sparse dots and a square-ish confetti cluster (story/mid left); end-card glitter is a thin edge sprinkle. "More gold glitter" is not delivered. |
| House | 9.0 | The praised asset holds up, alpha clean, string lights subtle. Missing point: it is cropped by the end card and occluded by UI pills in play frames. |
| Clouds | 7.0 | Ambient clouds are dark smudges; storm cloud is a pasted sticker with a hard edge slicing the balloon cluster, and the lightning still reads as a zigzag bolt in the still. |
| Supporting cast | 7.5 | Rooftop people/chair are lovely at arrival size but tiny/illegible frame one, and the giant countdown numeral covers the people at the exact welcome moment. Neighbour cottages are scaled clones, one cropped behind a balloon. |
| Lighting | 8.0 | Warm windows vs blue night works; missing points for the flat grey moon, burst tint on balloons, and no visible welcome/chair-pat glow in frames. |
| Readability | 8.0 | Labels/story/end card legible. "let go: fear" pill overlaps the house in low-contrast grey; altitude pill + eyebrow + sound + build tag clutter the top/bottom. |
| Premium | 7.0 | Every flat element (skyline rectangles, moon disc, gold orbs, white stick ropes, UI pills, build tag) taxes the painted assets. |

## P0 (block ship)

1. **Fireworks still bead and spoke where it matters most.**
   `countdown-390.png` magenta burst and `end-desktop.png` purple burst are
   dashed/beaded radial spokes — the exact defect Ganesh banned. The burst
   strip (gold, mid-game) is better; the finale palette apparently is not
   using the same trail treatment. Fix: apply the age-gated continuous
   trail + flicker-out-of-persistence treatment to every shell colour,
   verify with a finale burst strip (magenta/purple/gold at t=0.3/0.5/0.7),
   and deepen the gold (current t=0.5/0.7 reads yellow-green paint).
   Also raise t=0.15s shell brightness: a shell that is invisible for its
   first 150ms reads as a pop-in, not a burst.
2. **Arrival payoff is occluded, end composition hides the chair.**
   In `climax/arrival/countdown-390.png` the countdown numeral (9/5/3)
   covers the rooftop people; no landing-spot marker, welcome glow,
   chair-pat, or house-to-rooftop string connection is visible in any
   frame. In `end-390.png` the card crops the house and the still-carrying
   bag floats top-right beside the tree — not beside the chair, which is
   hidden behind balloons/card. The emotional sentence of the game
   ("your spot, and what you still carry, beside it") cannot be read from
   the images. Fix: shrink/offset the numeral (or fade it as the house
   docks), show a visible landing target during steer-to-spot, and
   recompose the end screen so rooftop + chair + remaining bag are in
   frame above the card (smaller house, card lower/shorter).

## P1

3. **Frame-one destination is technically present, emotionally absent.**
   `start-390.png`: rooftop is a small terrace vignette top-right, partly
   behind the subtitle line; the empty chair/party hat is discernible only
   because I was told to look. The moon collides with the "a" in the
   title. Fix: enlarge rooftop ~1.5x and/or move it clear of the subtitle,
   move the moon, and let the chair catch a warm highlight so frame one
   reads "people, and a chair for me" at arm's length.
4. **Gold balloons are flat gradient orbs** (`mid/bottom/house-390.png`):
   specular blob + halo, emoji-like next to the painted cluster. Fix:
   painted/glossy sprite with rim light matching the house balloons, or
   at minimum a tighter highlight, darker terminator, and no halo disc.
5. **Bottom half is a rigid fan of clones.** Eight identical sandbags on
   thick straight white stick-ropes, labels detached in two rows. Sandbag
   painting itself is good; repetition + rope rendering is not premium.
   Fix: thinner, slightly sagging/curved ropes with warm tint; 3-4 bag
   silhouette variants; labels closer to bags.
6. **Skyline and moon are flat clip-art** against painted assets; the
   mid-frame obstacle tower (dark block + chimney) is the worst offender.
   Moon is a grey disc with faint dots, not cratered. Fix: painted/
   textured skyline layer or heavy atmospheric haze to hide flatness;
   real maria/terminator contrast on the moon; restyle or remove the
   obstacle tower.
7. **Storm cloud sticker + bolt.** `cloud-390.png`: hard cloud edge cuts
   the balloon cluster; lightning is a visible zigzag. Fix: feathered
   alpha, cloud behind/in-front layering that wraps the house, lightning
   as internal diffuse glow only (no drawn channel) in stills.
8. **Gate stall dominates non-active runs.** Clumsy gate time 49.3s,
   passive 47.7s — over half the run stalled at the clouds, padded with
   gate story beats. "Never hard-fail" is met; "soft consequence" is not
   if a passive player watches ~48s of stall. Fix: ease the gate much
   faster (target passive stall <=20s) and/or let help balloons visibly
   tow the house through; re-log personas.
9. **Glitter is sparse.** Add dense deep-gold glitter in finale/end card
   with size/depth variance, keeping text exclusion; replace the square
   confetti cluster on release with round sparkle falloff.
10. **Rocket is a candle, not a ribbon.** `rocket-390.png` shows a thin
    flame left of the bags; under-bag rocket trails in countdown read as
    spikes. Fix: wider deep-gold ribbon with spark falloff, launch clear
    of the bag fan.
11. **First-10s teaching is pre-taught by text.** Start screen already
    says "Drag to steer · Tap a weight to let it go" before the try-lift
    strain teaches it. Cut the instruction pill (keep Try to lift off +
    the post-strain hint) so the first lesson is action, per steer.
12. **Kept-balloon duplicates.** Active kept laughter twice, passive rest
    twice, clumsy small wins twice; personal line then says "I set the
    rest down" while a kept balloon is literally named rest. Fix: no
    repeat offers of an already-kept word; rename "rest" or special-case
    the line.

## P2

- Altitude pill is redundant with rooftop-as-progress; fade it earlier
  (notes say it fades late; it is fully present in every frame incl. end).
- Build tag `l20261230-8` visible bottom-right in all frames; hide in
  player builds or shrink to near-invisible.
- "let go: fear" toast overlaps the house; move to side, raise contrast.
- Neighbour cottages are exact house clones; vary roof/balloon colours.
- Fallback mode (`fallback-mid.png`) renders but collapses to cartoon
  (peg people, triangle party hat, grey kettle weights) — acceptable as
  a fallback, but it is not the same game emotionally; keep assets
  preloaded reliably. Reduced-motion frame is visually near-identical to
  mid; fine, but evidence doesn't show the reduction.
- No name prompt anywhere — correct, it was not approved. No Happy New
  Year on first screen — correct. Quotes cut, sparse lines — correct.
  Altitude caps at 2,027 m, no clock — correct. End card copy, signature,
  personal line, Send primary — all present and good.

## Claims in notes the images/logs do not show

- "Empty chair with party hat visible frame one" — present but not
  legible at 390px without prior knowledge (P1-3).
- "Window silhouette looks up / raises hands", "first drop dissolves into
  stars, lights a window below" — not discernible in any frame.
- "Lantern wave + 'They can see you.'" — line shown; no lanterns visible
  (left glitter cluster is not a lantern wave). Neighbours line "Oh.
  Everyone's carrying something." — not in any image.
- "String lights connect house to rooftop in sequence, welcome glow,
  chair-pat glow" — none visible in climax/arrival/countdown frames.
- "Remaining bag sits beside the chair" on end screen — image shows it
  floating by the tree, chair hidden (P0-2).
- "Glossy golden balloons", "cratered moon", "detailed skyline",
  "more gold glitter", "deep-gold rocket ribbon" — images show flat orbs,
  grey disc, flat rectangles, sparse glitter, thin flame (P1-4/6/9/10).
- Share preview (og:image empty chair), share text, personal-line
  variants for dropped-nothing/collected-nothing — no preview image or
  variant end-card in evidence; only log text. My own run surfaced a
  raw-URL copy fallback the evidence never shows.
- "Chair wider" — cannot verify from frames; chair is small in all.
- Perf honesty is good: builder explicitly makes no phone claim, reports
  847ms/frame headless software raster and index.html over budget. That
  candour is credited; it also means phone performance is wholly unproven.

## What evidence cannot prove

Motion quality (strain/sag, surge, drift, burst evolution beyond 4 stills),
phone GPU fps and tap/drag feel (persona taps are synthetic, near-zero
duration, perfect aim; only one drag-from-weight test), audio, share
sheet behaviour and preview rendering in real messengers, safe-area/
notch behaviour, and whether a lonely/bereaved player reads the ending
as kind — the copy is gentle ("made room anyway"), but no frame shows
the welcome that would land it.

## Ceiling / lever

Not a ceiling. The story and house are at/near target; the gap is
finale fireworks treatment, arrival/end composition, and the flat
supporting elements (gold orbs, skyline, moon, ropes, cloud edge).
One focused round on those, plus gate-stall retiming and a finale burst
strip + recomposed end frame as evidence, is the lever to 9+.
