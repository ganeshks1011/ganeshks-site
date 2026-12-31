# Lighter realism — Round 6 independent review

Evidence only: start-390, mid-390, countdown-390, quote-390, end-390,
house-390, burst-strip, rocket-390, end-desktop, notes.md.
No game code or previous reviews read.

## Scores

- **Overall: 8.1 / 10**
- Fireworks: **7.6** (round 5: 7.3, +0.3)
- Glitter: **8.0** (round 5: 7.8, +0.2)
- House realism: **8.4** (round 5: 8.3, +0.1)
- Lighting / materials: **7.7**
- Readability: **8.8** (round 5: 8.8, flat)
- Premium: **8.1** (round 5: 7.8, +0.3)

Movement vs round 5 (7.9): +0.2. Real gains — black house wedges gone,
coloured (not white) burst cores, drooping finale/countdown shells, gold
glitter, readable smoke. Held back by one surviving P0 the notes claim is
fixed: the early burst is still a spoke wheel, and trails are beaded
everywhere. Not 9, not close to ship while that stands.

## Blunt summary

The stills a player lingers on (countdown, end card) now look genuinely
cozy and premium: drooping pink/purple shells, gold dust, warm house.
But the burst strip exposes the trick. At t=0.3s the shell is a textbook
spoke wheel — straight gold spokes radiating from one hub, each spoke a
dotted bead-string. Countdown/end trails are the same bead-strings bent
downward: magenta rain, not continuous burning trails. Rockets are thin
matchsticks with a white-hot head and a detached tail segment below a
gap. The house lost its black triangles but kept pale blue-grey smudge
patches inside the balloon cluster, so it still reads as a cutout pasted
on sky. Supporting cast (flat gold pickup balloon, grey egg weights,
purple cartoon rooftop in mid-390, flat skyline, washed-out moon disc)
sits a full fidelity tier below the hero.

## Claims in notes.md the images do not show

- "No spokes to a hub" / spoke wheels fixed — **false at t=0.3s** in
  burst-strip (clear hub + straight spokes); t=0.7s spokes still converge
  on the centre behind the balloons.
- "No dotted rim (trail core widened to overlap the head path)" —
  **false**: beaded/dotted segmentation is visible on gold (mid, strip),
  pink (countdown, end-390), purple (end-390) and teal (end-desktop)
  trails.
- "Burst-strip t=0 is a small gold flash" — t=0 shows a faint grey smudge,
  no gold flash.
- "Rocket … continuous tapered gold ribbon … no segmented column" —
  rocket-390/countdown-390/end-desktop show a thin near-straight line, a
  bright white-yellow head, and a faint detached segment below a gap.
- Smoke "without becoming a grey blob" — grey cloud blobs are readable
  in countdown-390, end-390 (top corners), end-desktop and quote-390
  (top-left). Haze yes; blob also yes.
- "Balloons/roof facing the burst visibly take the shell colour in
  end-390 (pink, right side)" — at best a whisper on the right balloons;
  the house itself shows no convincing pink wash. Conversely end-desktop
  overdoes it: balloons and roof go green, which reads as algae tint,
  not burst light.
- House "no fringe" — black fringe gone, but pale blue-grey erased-
  background smudges remain between balloons and roofline (house-390,
  visible in every frame). "Small dark patches … read as depth" is
  generous; they read as residue.
- "End-card exclusion zones … passing" — mostly, but sparkles touch the
  text block: a dot hard against "Year", sparkles against "I'm" and the
  left text edge in end-390/end-desktop. End sparkles also read
  yellow-chartreuse, not deep gold.
- Golden balloon "same specular treatment as the hero balloons" — it is
  a flat gradient egg beside glossy, varied hero balloons (start/mid/
  house-390). Weight orbs "vary per label" — they read as near-identical
  grey eggs. Skyline "depth" — flat silhouette layers. Moon "terminator
  shading" — in end-390 it is a washed pale disc pasted over pink trails.

## Passes

- No clock anywhere; altitude present (9 m → 2,027 m); countdown "3 /
  TO 2027" huge and legible; end card "Happy New Year 2027" with exact
  signature "May you travel light and carry what matters."
- Quote legible, generous contrast, no burst crossing the text.
- Burst cores are coloured (gold/pink/purple/teal), no white blown cores
  or flash spikes in countdown/end/strip; no ring/crossette shells
  (one small spiky green burst in end-desktop is the nearest miss).
- Black house wedges are gone; sky and ropes show through the cluster.
- Hero house/balloons: detailed, warm windows, glossy varied balloons,
  cozy and emotional. No traced rim on the hero.
- Glitter is predominantly gold with visible clustering/voids (mid-390
  wake, countdown dust), not uniform white speckle.
- Readability at 390px is strong: labels, pills, altitude, buttons.
- Performance notes are honest: caps, peaks at cap in finale, headless
  bench ~910ms avg explicitly not claimed as phone proof, real-device
  rate admitted undemonstrated. Honesty passes; performance itself is
  unproven (see below).

## P0 (1) — blocks ship

1. **Spoke-wheel early burst + beaded trails in every frame.**
   burst-strip t=0.3s: straight spokes to a hub. t=0.7s, mid-390,
   countdown-390, end-390, end-desktop: trails are dotted bead-strings,
   and countdown pink trails droop in near-parallel lines like rain.
   This is the exact "fireworks look real" steer failing.
   Fix: suppress/shorten trails much harder in the first ~0.4s so no
   spoke reaches the hub (young stars should be heads with near-zero
   trail, trail length growing with age); render each trail as one
   continuous tapered ribbon/stroke along the star path instead of
   discrete stamps, or overlap stamps until no bead gaps remain at
   390px; add per-star speed/length variance so drooping trails are not
   parallel. Re-capture burst strip at t=0.15/0.3/0.5s — pass only if no
   hub convergence and no beading at phone width.

## P1 (6)

1. **Rocket is a matchstick, not a ribbon.** Thin straight line, white-
   hot head, detached faint segment below a gap (rocket-390, both
   countdown rockets, end-desktop). Fix: widen the taper (visible at
   390px, several px at head), cap head below white (deep gold), remove
   the detached tail segment so the ribbon is one unbroken shape, add
   slight curve/wobble so it is not a ruler line.
2. **House cluster smudge / pasted-on read.** Pale blue-grey patches
   between balloons and roofline and a hard flat foundation bottom with
   no ambient occlusion or contact shading (house-390, all frames).
   Fix: clean the remaining background residue inside the cluster to
   true sky transparency (verify on magenta and on the sky gradient),
   and add a soft cool ambient occlusion/shadow under the foundation so
   the hero sits in the sky instead of floating as a sticker.
3. **Smoke reads as grey cloud blobs; moon washes out.** Grey lobes sit
   on top of bursts (countdown/end/desktop) and the end-390 moon is a
   flat pale disc over pink trails. Fix: lower smoke opacity/contrast,
   tint it with shell colour and sky blue so it reads as lit haze not
   cloud, keep it behind trail heads; restore moon limb/terminator
   shading and darken it so it stops competing with bursts.
4. **Burst light on hero is inconsistent.** Nearly invisible pink in
   end-390; over-strong green in end-desktop turning balloons/roof
   green. Fix: one calibrated strength — diffuse shell-colour wash on
   the burst-facing side, clearly visible in the 390 end frame, capped
   so balloon hues shift toward the shell colour without changing
   identity. Capture a 390 frame where the tint is unmistakable.
5. **Supporting cast is a fidelity tier below the hero.** Flat gold
   pickup balloon, identical grey egg weights, flat purple rooftop +
   lavender chimney obstacle in mid-390, flat skyline silhouettes.
   Fix: give the pickup balloon the hero balloons' specular/rim
   treatment; vary weight orbs in value/sheen/size visibly; shade the
   rooftop obstacle into the night palette (no flat purple/lavender);
   add atmospheric perspective (lighter, bluer far layer; window glow
   variance) to the skyline.
6. **End-card glitter is chartreuse and touches text.** Yellow-green
   sparkles against "Year"/"I'm" in end-390/end-desktop contradict the
   deep-gold steer and exclusion claim. Fix: shift end sparkles to the
   same deep gold as in-game glints and widen the text exclusion margin
   so no sparkle touches a glyph.

## P2

- "grudges"/"perfect" labels overlap in start/mid/quote frames.
- t=0 flash is an invisible grey smudge; either show a small coloured
  flash or drop the claim/frame.
- Ambient dust still approaches uniform speckle in start-390/rocket-390
  right side; push clustering further.
- Small spiky green burst beside the balloons in end-desktop flirts with
  the banned spiky/crossette read; keep finale shells simple peony/
  willow shapes.
- Build tag "l20261230-7" visible bottom-right in player frames.

## Verdict: ITERATE

Not SHIP (8.1, one P0, six P1s). Not CEILING: every defect above is a
rendering/asset fix within the current approach — continuous trail
ribbons with age-gated length, rocket taper, alpha cleanup, smoke/tint
calibration. The ceiling question only arises if continuous trails
cannot be made to read at 390px within the particle caps; evidence does
not show that yet.

## What the evidence cannot prove

- Motion: trail continuity, droop timing, glitter twinkle, rocket
  wobble, countdown pacing and emotional payoff in play. Stills only.
- Real-device performance: notes admit finale sparks/smoke hit caps and
  the only bench is headless software raster (~910ms avg). Phone GPU
  frame rate at quality ≥0.8, adaptive shedding behaviour, and whether
  shedding destroys the glitter/trails being judged are undemonstrated.
- Interaction: steering, tap-to-release feel, share/play-again flow,
  reduced-motion rendering, procedural fallback hero quality (claimed,
  not pictured), audio.
- Other shells/seeds: one brocade strip and a few finale frames do not
  prove every shell type avoids spokes/beading; t=0.3s suggests the
  opposite for young shells generally.
