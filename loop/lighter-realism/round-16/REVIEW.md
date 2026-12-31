# Lighter realism loop — Round 16 review (independent, evidence only)

Build reviewed: `l20261231-8`, live `https://ganeshks.com/games/lighter/`
(curl: HTTP 200, tag `l20261231-8` present). Evidence: 24 PNGs +
notes/play-log in `round-16/evidence/`. I viewed start, hint, bottom,
mid, house, cloud, story, countdown 9/7/5/2, passive deck, end,
share fallback, fallback mid/end, desktop end, burst strip.
I also played headless myself (local copy of the identical build —
headless Chrome here has no external network; live tag verified by
curl): `?test=full` stepped with releases reached countdown/ended,
personal line generated ("I put regret down first… Still carrying
grudges, and perfect, for now."); `?test=passive` reached ended with
"I brought it all with me. They made room anyway." Console errors:
none in my run. Glitter peak in my run 298/300 — at the cap, as the
notes honestly admit.

## Scores

- **Story: 8.5/10** (round 15: 8.4)
- **Visual: 8.2/10** (round 15: 8.0)
- **Interactions: 7.8/10** (round 15: 7.6)
- **Overall: 8.3/10** (round 15: 8.1)

Subscores: fireworks 7.0 · glitter 8.5 · house 8.8 · clouds 6.5 ·
supporting houses 8.0 · destination grounding 7.2 · climax 7.4 ·
labels 8.8 · lighting 8.6 · premium feel 8.0.

Real progress, verified in frames, not claims: label leader
crossings and clipped pills are gone (start/hint/mid/cloud/story all
clean, golden pills glossy gold with dark text); bags no longer touch
on approach; the empty chair + party hat on its seat now read in
hint/bottom/mid (thin, but present and above the balloon cluster);
countdown is one scene instead of three bands — numeral + TO 2027 in
open sky, balloons clear of frame top and sound button; end-card copy
no longer repeats the spot line (button only) and the table/guest sit
clear above the card; share state compacts with link + Copy above
Play again; at climax the facade does exit into foreground rooftops
instead of ending in void.

## Where the missing points are

- −0.7 grounding: climax is rooted, approach is not (P0 below).
- −0.4 climax: celebration is a corner sprig, not a climax.
- −0.3 clouds: one purple blob parked on the friends.
- −0.3 scale: cottage-on-deck dwarfs the people it joins; hat is a
  thumbnail.
- −0.2 fallback tier still reads as a different, cheaper game.
- −0.1 end card still eats ~45% of the frame; moon still a photo.

## P0 — blocks 9+

1. **Approach destination still floats.** At start/hint/bottom/mid
   the rooftop building terminates mid-frame as a pointed island —
   the mirrored facade extension meets in an obvious inverted-V
   chevron under the cottage (clearest in hint-390 and bottom-390),
   with sky gaps at both lower corners, hovering above a separate
   miniature skyline whose scale makes the tower look like a model
   on a shelf. Round 15's P0 is fixed at countdown/arrival and
   merely disguised on approach. A first-time player spends most of
   the run looking at this composition. The painting's left edge is
   also still traceable as a vertical seam in start/hint.

## P1 — must fix for 9+

1. **Cloud sits on the people.** cloud-390: a dense purple-grey mass
   covers the table and the friends' laps, reading as smoke or a
   pile of laundry on the deck, not weather passing in front. It
   also fights the story beat ("The lights are on for you") by
   hiding the hosts.
2. **Climax fireworks are timid.** countdown-9/5/2: one small shell
   in the top-left corner, vast empty sky around the numeral. The
   desktop/end frames prove the bursts can be glorious; on the
   phone at the emotional peak they are garnish. No tap-to-join
   pill is visible in any countdown frame either, despite the
   notes claiming one over the facade — if it exists, evidence
   does not show it, and a player gets no instruction at the beat
   that needs one.
3. **Passive bags overlap as dumplings.** passive-deck-390: eight
   miniaturised bags in two overlapping rows on the deck edge,
   visibly smaller than the single "worry" bag in countdown-5, so
   the same objects change size between states. Contact shadow
   does not save the pasted-cluster read.
4. **Fallback tier still cheap.** fallback-mid: hard vertical slab
   edges against sky, blob figures decapitated by a table ellipse,
   pumpkin-bell bags touching each other, cartoon cottage.
   fallback-end: the worry bag is giant and covers the cottage
   door; the party hat floats above the guest's bun. If assets
   fail, this is the game a recipient sees — it is not the same
   product.
5. **Moon still photographic.** Smaller and graded, but in
   start/mid/cloud it remains a sharp grey cratered disc pasted
   into a painted sky — the only photographic object in frame.
6. **Cottage-on-deck scale.** countdown-5/end: the landed cottage
   door is roughly twice a seated guest's height and the house
   occupies half the deck; the guest's party hat is a tiny cone
   hovering at the hairline. Charming, but it reads as a dollhouse
   placed next to people, not a home joining them.
7. **Outer ropes don't reach their bags.** start/hint/house: the
   rightmost ropes (grudges/perfect) terminate in air above and
   beside the bag knots. At 390px this is visible once seen and
   cannot be unseen.
8. **End card still buries the scene.** Copy repetition is fixed,
   but four text blocks + two buttons cover the building and city
   entirely; the payoff image is reduced to its top half. One
   block (the "travel light" line or the thank-you) could go.

## P2

- Desktop end: vertical painting seam left of the scene column;
  city foreground is good, side fireworks genuinely premium.
- Mirrored facade windows stretch diagonally at climax (right
  facade, countdown-5) — noticeable on inspection.
- Glitter peak 297–298/300 in both logs: no headroom, cap will
  clip on a busier device/seed.
- Passive run 75.5s is long for a greeting card; gate stall
  6–6.5s for clumsy/passive personas.
- Golden balloon string stub dangles below each golden balloon;
  raw URL in share fallback is ugly but functional.
- Altitude HUD (840 m etc.) still implies a precision the fiction
  doesn't need, though 2,027 m as destination is a nice touch.

## Play assessment

Loop works end to end in my headless run and the builder's three
personas: active 45s, clumsy 56.5s, passive 75.5s, all complete,
beat gap ≤5.5s, zero console errors, share copy proven with real
clicks in evidence. Interactions score is capped not by function
but by feel evidence I cannot verify headless (touch steering, tap
targets on bags at sway, iPhone fps/safe area, native share sheet)
and by the missing visible countdown tap instruction. Passive
being welcomed ("They made room anyway") remains the best idea in
the game.

## Verdict: ITERATE

8.3/10, one P0 and eight P1s — not SHIP (needs 9+ with no P0/P1).
Fix list in priority order: (1) ground the approach composition —
extend the facade into the skyline at approach distances or shrink
the destination so its base is occluded by foreground rooftops the
whole run, and kill the mirrored chevron; (2) move/reshape the
cloud so it never covers the table; (3) give the phone climax real
fireworks in the empty sky and show the tap pill in evidence;
(4) passive bags at consistent scale, non-overlapping, or a single
"still carrying 8" pile drawn as one group; (5) fallback figures/
slab/bag scale; (6) paint the moon or remove it; (7) attach outer
ropes to knots; (8) cut one end-card copy block.

Ceiling note: two rounds of code-side feathering/extension have
moved grounding 6.8 → 7.2. If round 17 cannot ground the approach
with the current destination painting, the lever is a new painted
asset (destination with full facade to street level, wider than
frame) rather than more mirroring — name that ceiling instead of
grinding a third feather pass.
