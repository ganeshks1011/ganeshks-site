# Lighter — Fresh Independent Review, Round 8 (build l20261230-9)

Reviewer did not build this. Judged evidence only: all 18 images in
`round-08/evidence/` viewed at full size, `notes.md`, `play-log.md/json`.
Game code and previous reviews were not read.

**Played vs read:** I served the repo locally and loaded the game headless
myself (390x844 screenshot of frame one; it matches `start-390.png`, and at
DSF1 the rooftop/chair read even smaller). Interactive CDP play and
`?test=` dump-dom both timed out in this VM, so gameplay is scored from
the builder's persona logs + frames, not from my own taps. Perf honesty:
the 1,562 ms/frame finale bench is VM software raster, not a phone GPU;
no phone frame-rate, touch-feel, audio, share-sheet, or messenger-preview
claim can be made from this evidence, and none is credited below.

## Scores

| Area | /10 |
|---|---|
| **Overall** | **7.8** |
| Story / emotional arc | 8.5 |
| Visual (overall) | 8.0 |
| Interactions / gameplay | 7.5 |
| Fireworks | 7.0 |
| Glitter | 7.0 |
| House + top balloon cluster | 9.2 |
| Clouds | 7.8 |
| Supporting elements (gold balloons, sandbags, skyline, moon, neighbours) | 6.8 |
| Lighting | 8.2 |
| Readability | 7.8 |
| Premium feel | 7.6 |

## What genuinely works

- House and painted balloon cluster: no regression, still the best thing
  on screen. Warm windows, snow roof, dense multicolour cluster.
- No "Happy New Year" on frame one; it lands only on the end card.
  Altitude caps at 2,027 m in every frame and log; no clock HUD.
- First 10s teach through action: "Try to lift off" -> ringed bag +
  "Tap to let go". No instruction clutter. This is right.
- Countdown numeral (9/5/2) sits in the sky gap and does **not** occlude
  people, chair, or party hat. "Your spot's still there." at 9 is the
  emotional peak and it is well placed.
- Burst strip t=0.15s: coloured ignition flash is visible in all three
  colours. No beads or dashed spokes anywhere in the strip. Magenta and
  violet droop into real ribbons by t=0.7s.
- Storm cloud has no cartoon bolt; the painted cloud body is volumetric.
- Gate no longer hard-fails: passive finishes (79.75s), active is 28s
  faster and releases all 8, no event gap over 15s, kept labels unique
  in all three personas. Quotes stay cut; story lines are sparse.
- End card: exact recipient lines, Send is primary, share fallback is
  clean ("Copy the link from your address bar to send it.", no raw URL),
  card glitter stays clear of text, house is uncropped on phone and
  desktop. Preview.jpg shows the empty chair + party hat clearly and
  matches the landing rooftop. No name prompt. Passive personal line
  ("I brought it all with me. They made room anyway.") is the right
  lonely/bereaved guard.

## Missing-point lines (why this is not 9)

- **Arrival never visually happens.** In countdown, arrival, climax, end,
  and share-fallback frames the house floats below-left of the rooftop,
  disconnected; the chair stays empty with a bag parked beside it. The
  story promises "they saved you a spot" and the payoff frame shows you
  still not in it. Steering-to-landing, chair pat/wider welcome, and
  quiet-last-10s string-light connection are not recognisable in any
  frame (the dotted string arc appears only in the burst strip, where it
  reads as a bead chain, not connected lights).
- **Frame-one destination is not legible.** People and string lights
  read; the empty chair/party hat/landing ring do not at 390px — the
  balloon cluster overlaps the rooftop's lower half and the ring is a
  faint dashed smudge. My own DSF1 capture is worse. The moon also
  touches the title's "They", despite the no-collision claim.
- **Supporting tier is visibly below the painted tier.** Gold balloons
  are large smooth gradient orbs/eggs with a pale oval specular blob,
  dwarfing the painted cluster (story/mid/bottom). Skyline is flat
  cartoon rectangles with pin windows; the mid-frame tower is a dark
  slab. Moon is a flat grey sticker disc with a few crater dots and a
  specular dot. One frame cannot be premium with three tiers in it.
- **Fireworks are improved, not realistic.** Gold bursts (mid, cloud,
  burst strip t=0.3/0.5) are straight-spoked starbursts, pale yellow,
  not deep-gold drooping ribbons. Magenta/violet are neon-acid
  saturated. End/share frames rain thin cyan/orange streaks and the
  share-fallback gold burst blasts across the rooftop, occluding the
  people and chair it should be celebrating.
- **Rocket ribbon is a pale beige wedge**, near-vertical, reading as a
  paper plane or spotlight beam parked on the "regret" bag — not a wide
  deep-gold ribbon. Same wedge bottom-right in countdown.
- **Glitter reads as confetti.** Release/collect clusters (story, mid,
  bottom, fallback) are visible square particles; ambient glitter is
  sparse dots. Only the end-card edge sparkles read as glitter.
- **Personal line is not coherent with kept labels.** Active kept
  hope/family/laughter/rest/curiosity but the line says "I'm carrying
  hope, family, and laughter. And I set the others down." — rest and
  curiosity vanish, and "the others" implies rest was set down when it
  was kept. Clumsy truncates the still-carrying list mid-thought.
  Passive keeps the same 5 balloons as active, so active play is faster
  but not more personal.
- **Cloud gate still stalls 11–12.75s** for clumsy/passive (16% of the
  passive run) and the cloud frame's story text ("Too heavy for the
  clouds…") is low-contrast over fireworks/string lights. The storm
  cloud's internal blue glow reads as blue lights, and the cloud covers
  the chair/rooftop it is gating you from.
- **HUD/label clutter persists:** altitude pill + sound button on every
  frame including the end card; eight label pills overlap each other
  (grudges/perfect, comparing/fear) on frame one.
- **No signature** on the recipient card beyond the LIGHTER eyebrow.

## P0

- **P0-1 Arrival payoff not recognisable.** End state must show the house
  arrived at the rooftop: house docked/adjacent to the deck, string
  lights visibly connecting house to rooftop, chair occupied or clearly
  claimed (pat/wider welcome), still-carrying bag beside the chair
  (present, keep), people welcoming. Currently the hero composition is
  "house apart, chair empty" — for a lonely recipient that reads as
  still outside. Fix the end/countdown composition, not just the ring.

## P1

- **P1-1 Frame-one chair legibility:** raise/enlarge rooftop or shift
  balloon cluster down so chair + party hat + ring read at 390px DSF1;
  move moon clear of the title.
- **P1-2 Gold balloons:** painted-tier treatment (texture, irregular
  highlight, smaller relative to cluster) or shrink them; current orbs
  break the premium illusion every time they appear.
- **P1-3 Skyline + moon + tower:** painterly haze/detail pass or push
  them far enough back (darker, softer, lower contrast) that flatness
  stops competing with the house.
- **P1-4 Fireworks colour/shape:** gold must droop like the magenta
  does and read deep gold, not pale starburst; desaturate magenta/
  violet/cyan out of neon; keep finale bursts off the rooftop/people
  in all end states, including share-fallback.
- **P1-5 Rocket:** deep-gold, wider, curved ribbon with a glowing head,
  launched clear of the bag fan so it never reads as attached to a bag.
- **P1-6 Personal line:** name all kept labels or reword so nothing kept
  is implied dropped (rest especially); don't truncate still-carrying.
- **P1-7 Glitter:** round soft particles, denser ambient field; kill
  visible squares in release/collect bursts.

## P2

- P2-1 Cloud story text contrast (scrim or reposition); tone the blue
  internal glow toward warm/white lightning; don't cover the chair.
- P2-2 Gate stall: trim passive/clumsy stall toward ~6–8s; a 12.75s
  stall with an 11s event gap is a sag, not a beat.
- P2-3 Declutter: fade altitude/sound on end card; de-overlap bag
  labels on frame one.
- P2-4 Add a signature line to the recipient card.
- P2-5 Fallback (assets blocked) is functional but cartoon-flat with
  circle people; acceptable as fallback, not premium — at minimum keep
  chair/hat readable there. Reduced-motion frame looks near-identical
  to mid; evidence doesn't show what it reduces.
- P2-6 Neighbour cottages are the same house shrunk, one cropped at the
  left edge (story frame); vary/flip more and keep them in frame.
- P2-7 Single file is 148,948 bytes, over the old ~120 KB budget
  (builder-disclosed).

## Builder claims the evidence does not support

- "Continuous tapered drooping ribbons… no beads or dashed spokes" —
  true for magenta/violet by t=0.5–0.7; **gold is a straight-spoked
  starburst at t=0.3/0.5** and pale, not deep gold.
- "Rocket… deep-gold gradient… clearly a tapered ribbon" — frame shows
  a pale beige wedge. Width is there; colour and read are not.
- "Rooftop/chair/party hat/ring legible at 390px; moon… no title
  collision" — chair/ring are not legible frame one; moon touches title.
- "Welcome glow and lantern wave… string-light connection thicker/
  brighter" — stills show a static painted wave and (burst strip only)
  a dotted bead arc; no frame shows lights connecting house to rooftop.
- "Finale opening bursts moved to the sides" — share-fallback frame has
  a gold burst centred on the rooftop covering people/chair.
- "Active… more personal" (implied) — passive kept the same 5 unique
  balloons; active's line omits two of its own kept labels.
- Builder was honest where it counts: gold orbs "not painted-tier",
  skyline "still flatter", cloud glow "could read like blue lights",
  glitter "somewhat confetti-like", perf not a phone claim. Those
  caveats are accurate — and they are exactly the P1 list above.

## Cannot prove from this evidence

- Real touch feel, 600ms quick-tap window, drag steering to the landing
  spot, chair-pat interaction, tap-to-join timing (logs use synthetic
  near-zero-duration taps; countdown join is asserted, not shown).
- Quiet last 10s, audio, vibration, lantern-wave animation, cloud-gate
  feel in motion, fireworks in motion (stills + strip only).
- Phone GPU frame rate / thermal behaviour (headless VM bench only).
- Real share sheet, clipboard success path, messenger preview rendering.
- Whether a first-time player understands steering/keeping without the
  persona scripts; whether the empty-chair end reads as welcome or
  exclusion to a bereaved recipient (my read: currently exclusion-risk).

## Verdict

**ITERATE — 7.8/10, one P0, seven P1s. Not SHIP (needs 9+ with no
P0/P1).** Not a ceiling: the house/cluster/story spine are already at
tier, and every defect above is composition, palette, or a supporting-
asset pass, not a concept problem. The lever that matters most is P0-1:
make arrival *seen* — house docked, lights connected, chair claimed.
Second lever: bring gold balloons, skyline, and moon to one tier with
the house (paint or push back). Third: gold fireworks droop + deep
colour. Fix those three and this is credibly in 9 territory; polish
without P0-1 is not.
