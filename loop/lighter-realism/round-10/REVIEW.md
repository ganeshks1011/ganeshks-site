# Lighter round 10 — fresh independent review

Build shown in frames: `l20261231-2`. Evidence only: all 19 images in
`round-10/evidence/`, `notes.md`, `play-log.md`, `play-log.json`. No code, no
prior reviews read. I did **not** play it: the evidence gives no runnable URL
and this review was barred from code, so interaction/perf judgements below are
from the builder's logs, not from my own hands. Mobile frames are 780x1688
(390x844 at DSF2), as claimed.

## Verdict

**Overall: 8.1/10 — ITERATE.** Not SHIP: the gate is 9+ with no P0/P1, and
there are two P0s and a stack of P1s. This is not a ceiling. The start frame,
house, rooftop, skyline, moon and end card are genuinely premium; the payoff
staging and the non-gold fireworks are what hold it under 9.

**Lever:** restage the arrival so the guest + claimed chair are never behind
the balloon cluster (shrink/move the docked house and balloons, human-scale
hat), desaturate magenta/violet/cyan bursts to deep jewel tones with real
exclusion in *every* phase, and repaint the tower to skyline tier. Those
three moves, not more tuning, are the path to 9.

## Subscores

| Area | Score | Why |
|---|---:|---|
| Story | 8.7 | Frame one reads instantly; sparse lines; passive kept 2 vs active 5; card is recipient-centred. Arrival payoff staging lets it down. |
| Visual (overall) | 8.2 | Start/end are near-9. Mid frames carry a flat tower, oversized gold balloons and neon bursts. |
| Interactions | 8.0 | Logs only: taps 8/8 and 3/3, no accidental releases, passive finishes untapped. Touch feel unproven. |
| Fireworks | 7.4 | Gold willow is painted, drooping, deep amber — excellent. Magenta/violet/cyan are neon spikes, and bursts cross text/people. |
| Glitter | 7.8 | Mostly round gold dust, but 4-point star glints are still everywhere, including card corners. |
| House | 9.4 | No regression. The best element in frame; balloons, windows, snow, ropes all read painted. |
| Clouds | 7.5 | Volumetric body, yes. "Lightning" is a yellow glow blob with no bolt; cloud swallows roof and balloons. |
| Supporting cast | 7.6 | Skyline and moon are house tier. Tower is a flat cartoon grid; gold balloons are oversized metallic eggs. |
| Lighting | 8.6 | Warm rooftop/house against deep blue is cohesive. Neon bursts and the tower break the grade. |
| Readability | 8.4 | Labels/HUD mostly clean at 390. Climax pills overlap; story pill sits on a neighbour; fallback has a broken glyph. |
| Premium | 8.0 | Premium in the hero elements, not yet one tier across the whole frame. |

## P0 — blocks ship

1. **The claimed chair/guest is occluded at the payoff moments.**
   `arrival-390.png` (countdown 5): the guest is almost entirely behind the
   balloon cluster, the chair is invisible, and the hat floats giant above
   the balloons with no visible head under it. `climax-390.png` (9): hat sits
   among balloons, chair hidden, house hanging below the deck. Only from
   countdown 2 / end does the seated guest read — and even there the guest is
   in profile, separated from the table group, wearing a hat roughly as tall
   as their torso, with the docked house crammed against the right foliage.
   "One hat, claimed chair, guest seated, one gathering" is true at the end
   card and false during arrival, which is the emotional beat. Fix staging,
   not opacity: dock the house lower/right or shrink the cluster on approach,
   keep guest+chair clear for the whole countdown, scale the hat to the head.
2. **Fireworks are neon and cross protected areas.**
   Magenta (`countdown-390.png`, burst strip), violet and cyan
   (`end-390.png`, `end-desktop.png`, strip) are saturated neon spikes, not
   deep jewel tones; only the gold willow meets the brief. In
   `mid-390.png`, `cloud-390.png` and `reduced-mid.png` the burst trails run
   behind/through the story line's backdrop, the string lights and the
   people's heads. In `end-390.png` both bursts reach the gathering's lower
   edge and the "worry" label. The criterion was *never* occlude
   text/chair/people; the evidence shows overlap in four frames.

## P1 — must fix for 9+

3. **Tower is a tier break** (`mid-390.png`, `reduced-mid.png`,
   `fallback-mid.png`): flat dark slab, uniform lit-window grid, cartoon fire
   escape, hard vertical edge. It dominates the lower-left and is plainly not
   the painted skyline's tier. Builder admits it; admission is not a fix.
4. **Gold balloons still read as metallic eggs** (`bottom-390.png`,
   `mid-390.png`, `story-390.png`): glossy, but larger than the house's own
   balloons and far more saturated/reflective than anything else. One tier
   means matching scale and finish, not just gloss.
5. **Rocket flame is a leaf, and rockets crop.** `rocket-390.png`: deep gold,
   yes, but an elongated surfboard/leaf with a bright head and no smoke
   trail — not a teardrop flame. A rocket flame is cropped by the bottom
   edge in `countdown-390.png`, `fallback-countdown.png` and `end-390.png`.
6. **Label/neighbour overlaps.** `climax-390.png`: "worry" and "hurry" pills
   overlap each other and their bags overlap. `story-390.png`: the "hope"
   pill sits on top of the left neighbour house and its balloons; the right
   neighbour's bags tangle with the "grudges" rope. `mid-390.png`:
   "let go: fear" pill overlaps the tower top.
7. **Bright bead arc to the chair/house persists.** The dotted arc top-right
   in `countdown-390.png`, `end-390.png`, `share-fallback-390.png` and
   `end-desktop.png` is exactly the bead trail the notes say is gone. The
   main swags are correctly above heads; this extra arc is not.
8. **Deck bag label hangs in the sky.** The resting "worry" bag sits on the
   deck, but its pill hangs below the deck edge over empty sky in every
   arrival/end frame, and the bag covers the chair legs. Only one resting
   bag is evidenced; the passive 8-bag deck is never shown.
9. **Cloud lightning is not lightning** (`cloud-390.png`): a diffuse yellow
   glow inside a grey cloud that occludes balloons and roof. No bolt, no
   flash structure.
10. **Fallback is readable text over a broken scene.** `fallback-mid.png`:
    no visible chair or hat (balloons cover the spot), faceless blob people,
    swag dots across faces, pumpkin-grey bags, grey moon, and a broken
    square glyph in the fading "regret" label. `fallback-countdown.png`:
    guest is a tiny red blob, chair barely legible, no resting bag. Labels
    and story line are readable; the destination is not.
11. **Glitter is not round-only.** 4-point star glints remain frequent in
    `start-390.png`, `mid-390.png`, `arrival-390.png` and the end-card
    corners. "Roughly halved" is not the criterion.
12. **Perf is unproven and smoke still saturates.** Persona peaks hit the
    glitter cap (420/420, all three) and smoke cap (28/28); final passive
    rerun still peaks smoke at 28/28. The 602.92 ms/frame DSF2 software-raster
    bench proves nothing about a phone GPU. Caps were cut, honestly reported,
    but no frame-rate evidence exists. +274 KB of assets also needs a
    first-load check on a real phone.

## P2 — polish

13. Ropes are thin but mostly straight taut gold lines; sag is visible only
    in `start-390.png`. They read drawn, not weighted.
14. End card is text-dense: three message blocks plus the personal line.
    Recipient copy, exact "Send to someone who saved you a spot" primary
    button, and chair+hat in `preview.jpg` all pass; density is the only
    complaint. Preview balloons crop at the bottom edge (acceptable, but the
    house is absent, so the preview promises less than frame one).
15. Build tag `l20261231-2` visible bottom-right in gameplay frames; mute
    icon fades to near-invisible on the end card.
16. Burst strip shows faint palm-like ghost bursts behind the main burst —
    leftover silhouettes that read as artefacts at full size.
17. Active completion at 50.25s with a 6s longest gap is fine; passive at
    82.5s with a 12.25s gap is long but never stalls past 15s. No change
    demanded; noted so the pacing claim is checked, not assumed.

## What passes cleanly

- Frame one (`start-390.png`): destination, people, empty chair, one hat,
  heavy house, eight labelled bags — legible in one glance, no Happy New
  Year, no clock HUD, altitude only.
- Exactly one hat in every main-mode frame; no chimney hat, no campfire cone.
- House, rooftop gathering, skyline (three haze depths), cratered moon:
  one painted tier, no regression.
- Share note hidden in `end-390.png`, present only after the attempt in
  `share-fallback-390.png`. Send is primary; no name prompt anywhere.
- Logs support: gate stalls then passes (passive 9.75s, clumsy 9.25s),
  passive finishes keeping fewer (2 vs 5) and slower (82.5s vs 50.25s),
  altitude caps at 2,027 m, no accidental releases, zero console messages.
- Sandbags are painted and weighted-looking; main swags route above heads.
- Story lines shown are sparse, no quotes on screen.

## False / overstated claims in builder notes

- "Countdown/arrival/climax/end frames show bursts clear of numeral, text,
  chair and people" — false for end (bursts reach gathering/"worry") and the
  exclusion plainly does not cover mid/story/reduced frames, where bursts
  cross the story line, lights and heads.
- "Colours are jewel, not neon" — true for gold only. Magenta/violet/cyan
  in the strip and end frames are neon.
- "No bright bead arc to chair" — the dotted arc is visible top-right in
  four frames.
- "No two pills overlap in any captured frame" — "worry"/"hurry" overlap in
  `climax-390.png`.
- "Launch lane inset so it is not cropped" — rocket flames crop at the
  bottom edge in three frames.
- "People + guest-in-chair + docked house read as one gathering" — at end,
  arguably; at arrival 5 and climax 9 the guest/chair are hidden and the
  house is not yet part of the group.
- "Finale is no longer at spark/glitter cap" — true as written, but smoke
  remains at cap (28/28) in the final passive peaks; the notes' framing
  invites a stronger reading than the numbers support.
- Fallback "chair/hat/guest are readable" — countdown guest/chair are barely
  legible; mid-frame chair/hat are not visible at all.

## Cannot prove from this evidence

- I did not play it (see header): touch feel, steering, tap-target comfort,
  audio, and real-device fps are all unproven. Synthetic PointerEvents and a
  software-raster bench do not prove them.
- Lonely-guard behaviour: no frame or log line demonstrates it; only the
  passive personal line ("They made room anyway") hints at it.
- That all story copy is quote-free and sparse across the whole run — only
  "They can see you." and "Your spot's still there." are shown.
- Passive deck with all 8 bags resting, reduced-motion *motion* (one still),
  actual share-sheet behaviour, asset byte sizes, and exclusion-zone logic.
- Welcome moment wording beyond "Your spot's still there." / "Tap to join
  in · steer to your spot"; the log's "welcomed" is an assertion, not a frame.

## Bottom line

8.1/10, ITERATE. The hero art and story spine are at or near 9; arrival
staging, non-gold fireworks, and the tower/supporting tier are not. Fix the
two P0s and P1s 3–8 and this is a credible 9+ candidate; ship now and the
first thing a recipient sees at the payoff is a floating hat and neon.
