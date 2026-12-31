# Round 12 independent review — Lighter (evidence only)

Build in evidence: l20261231-4. Method: viewed all 20 PNGs in
`round-12/evidence/`, read `notes.md`, `play-log.md`, `play-log.json`.
No code, no prior reviews. **Did not play**: evidence contains no build/URL
to run, and this brief is evidence-only; interaction scores rest on the
play log alone and are capped accordingly. Headless log ≠ thumb feel,
fps, safe-area, or audio proof.

## Verdict: ITERATE — 8.1/10 overall. Not SHIP (needs 9+, no P0/P1).

The house, tableau painting, and story idea are genuinely premium.
What keeps it under 9 is not taste, it is visible defects in the hero
frames themselves: a stray wire, labels hanging off the deck, bright
blue alpha patches, a fallback guest who is not seated, and fireworks
whose colours do not match their names.

## Subscores

| Area | /10 | Why |
|---|---|---|
| Story | 8.6 | "They saved you a spot" lands frame one; empty chair + hat present (hat tiny at 390); no HNY before end; quotes gone. Guest arrival reads, but guest sits beside, not clearly *at*, the table. |
| Visual | 8.3 | Painterly house/tableau/skyline cohere; alpha edge, blue patches, ragged deck right edge, toy-scale docked house break the spell at the climax. |
| Interactions | 8.0 | Log only: active 50.0s/8-8 taps, clumsy 55.5s, passive 72.5s, gaps ≤7s, no accidental. Unverifiable feel; `frameEmaMs: 16` identical for all personas is a stepped sim, not fps evidence. |
| Fireworks | 7.6 | Willow droop yes in main path; gold is rose-pink with straight comet streaks, wine≈plum, teal is pale blue; fallback bursts are straight spikes. Exclusion mostly held in game frames. |
| Glitter | 8.2 | Gold, restrained on card border; sky glitter sometimes competes with rocket trail/labels. |
| House | 9.0 | Hero asset, no regression visible; balloons rich, windows lit. Docked scale/merge is a staging fault, not the house. |
| Clouds | 7.2 | One pasted dark cloud occluding balloons/roof; internal glow is a faint pink smudge, not a readable lightning-in-cloud beat. |
| Supporting tier | 8.4 | Matte gold balloons, skyline + water towers, small neighbour houses all support; moon dims to near-invisible in countdown (distinctness lost). |
| Lighting | 8.5 | Warm table/house vs deep blue night works; countdown tableau a touch flat/dim vs start. |
| Readability | 8.0 | Numerals, title, card excellent; bag labels tilt, leaders cross, hurry/perfect swap-cross, family pill overlaps balloon. |
| Premium | 8.1 | Start frame is premium; countdown/end frames — the ones people screenshot — carry the defects. |

## P0
None. Nothing blocks completion in the evidence; passive path completes.

## P1 (all must clear for 9+)

1. **Stray diagonal wire at the climax.** countdown-5/2, passive-deck,
   end-390, end-desktop, fallback-countdown: a long dark line runs from
   the string lights across the sky to the docked house balloons. Reads
   as a rendering artifact, not a festoon. Remove or re-anchor it.
2. **Deck labels hang in the sky.** "worry" pill sits below the deck
   edge in countdown-5/2 and end frames; "still carrying 8" straddles
   the edge and clips the four bags. Criteria say summary/label *on*
   deck. Move pills fully onto boards (or shrink bags row up).
3. **Alpha-edge blue patches.** Bright sky-blue shapes under the left
   chairs/table in arrival, countdown-5/2, passive, end — far more
   visible than "painterly speckles." Clean the matte; also ragged
   deck/railing right edge.
4. **Fallback guest is not seated.** fallback-countdown: red figure has
   an oversized head, pin-head hat, no chair, a blue leg rectangle, and
   an amber disc in hand at the table; the green diagonal arm behind
   reads as a bat. This fails "fallback seated correct, no glyph,
   wires clear" outright. Fallback fireworks are straight sparse
   spikes, not willow.
5. **Firework colour truth.** burst-strip: gold = rose-pink (notes admit
   rose-gold) with straight gold comet streaks at t=0.5/0.7; wine and
   plum are indistinguishable pale purple; teal is pale blue. None is
   "deep jewel." Recolour or rename; kill the straight streaks.
6. **Guest-at-table / house-docked staging.** Guest's chair back sits
   between guest and table end; guest faces away-right, not toward
   friends. Docked house is toy-scale, balloons merge into the railing.
   The claimed chair and clear dock need one clean read at 390.
7. **Moon distinctness.** Countdown/end moon is dimmed to a grey ghost
   (fallback: spotted disc). If dimming is intentional, it still fails
   "tree/moon distinct" as evidenced — there is also no readable tree
   in any frame (potted plant left only).
8. **Label collisions/leaders.** house-390 hurry leader crosses bags;
   rocket-390 hurry/perfect leaders cross each other; cloud-390
   hurry/perfect pills touch; mid/reduced family pill overlaps its
   balloon; several pills tilt at inconsistent angles.
9. **Recipient card has no recipient.** End card: no name, no preview
   of what the recipient sees, share-fallback only says copy the link
   from the address bar (no link shown). "Send to someone who saved
   you a spot" is a good line; the send flow as evidenced is a dead
   instruction. No clock — that part passes.

## P2

- Rocket trail is a faint dotted line with a pinprick head (rocket-390);
  easy to miss entirely. Slightly stronger head/trail, still clear of
  gathering (it is clear).
- Cloud occludes balloon cluster and roofline; shift/reshape so the
  glow reads inside cloud without eating the hero.
- Arrival crossfade: guest appears mostly opaque/dark with blue patches
  blooming; a softer, shorter dissolve would hide the matte change.
- End-390 faint bursts are clipped by the card's top edge; end-desktop
  left burst has long straight rays unlike the willow family.
- Neighbour mini-houses (story-390) carry their own tiny bags — cute,
  but they dilute "your" bags at first read.
- Build tag visible bottom-right in play frames; fine for loop, hide
  for recipient-facing screenshots.
- Play log beats counter accumulated across personas (admitted in log);
  rerun clean so the numbers are citable.

## False / overstated claims in the evidence notes

- "worry bag + label on deck boards" (countdown-5/2) — bag yes, label
  hangs below the deck in open sky. Same for end frames.
- "single 'still carrying 8' pill on boards" — pill straddles the deck
  edge and clips the bags.
- "fallback … same geometry — guest seated at table with small hat,
  amber mug (no white glyph), wires above heads" — geometry differs,
  guest not seated in any chair, head oversized, hat pin-sized, amber
  disc reads as a glyph/coin, diagonal wire crosses the sky to the
  house. Flat silhouettes are fine; incorrect staging is not.
- "all drooping willow … deep tints, no straight neon spikes in any
  colour" — main-path droop holds, but gold has straight comet
  streaks, tints are pastel not deep jewel, wine/plum duplicate, and
  fallback bursts are straight spikes.
- "lightning is a soft glow inside the cloud only" — technically inside,
  practically invisible; the cloud's main visible act is occluding the
  balloons.
- "rising gold spark trail with small head" — present but near-invisible
  at 390; "never touches the gathering" is the only strong part.
- "labels clear, strings do not cross pills" (mid/bottom) — contradicted
  in house/rocket/cloud frames (crossing leaders, touching pills,
  family pill on balloon). Notes concede leader lines "occasionally
  cross a bag" — they also cross each other.
- "no tree/moon merge (moon dimmed)" — no merge because the moon is
  nearly erased; that trades one criterion for another.
- "bursts clear of card/gathering" (end) — end-390 bursts are clipped
  by the card edge; desktop left burst rays cross half the sky.
- "guest … facing the friends" — guest is back-to-camera beside the
  table end; facing is not readable.
- Play-log fps implication: identical 16ms EMA across personas from a
  0.5s-stepped sim proves nothing about device frame rate.

## What passes cleanly

Frame-one destination (tableau + empty chair visible immediately),
no HNY/story quotes before the end, countdown 9/arrival-7/5/passive-3/2
are six distinct readable frames, passive kept and completes in 72.5s
with the right personal line, active is fewer/faster (50s), gate stall
small for active, house asset itself, gold glitter on the card, no
clock anywhere, HNY 2027 only on the end card, fireworks exclusion
from bags/labels/text/heads/gathering in main-path game frames.

## Cannot prove from this evidence

Real iPhone touch/fps/safe-area, audio, crossfade smoothness, rocket/
cloud timing in motion, share-sheet behaviour, recipient view of a
sent link, reduced-motion behaviour beyond one still, and whether the
empty-chair hat reads without zoom for a first-time viewer.

## Ceiling / lever

Not a ceiling — an iterate. Lever is staging hygiene at the climax,
not new assets: kill the stray wire, put deck pills on the deck, clean
the alpha matte, fix fallback seating, and make firework colours match
their names. Those five are small, and the start frame already proves
the 9+ look exists in this build; the countdown/end frames just have
to stop contradicting it.
