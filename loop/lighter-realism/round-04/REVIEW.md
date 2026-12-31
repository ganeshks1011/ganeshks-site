# Lighter realism — Round 4 independent review

Evidence judged: `start-390.png`, `mid-390.png`, `countdown-390.png`,
`quote-390.png`, `end-390.png`, `house-390.png`, `burst-strip.png`,
`rocket-390.png`, `end-desktop.png`, `notes.md`. No code, no prior reviews.

## Score

**Overall: 7.2 / 10**

| Area | Score |
|---|---:|
| Fireworks realism | 7.1 |
| Glitter | 7.7 |
| House realism | 5.4 |
| Lighting / materials | 6.5 |
| Readability | 8.7 |
| Premium feel | 7.1 |

Reference only: round 3 was 7.4 overall (fireworks 7.5, glitter 6.0,
readability 8.8, premium 7.2). This round moved glitter up clearly and
removed the geometric shells, but it did not move the overall goal:
the house is still not realistic, and the fireworks the player actually
sees at the climax (countdown, end) are the least realistic ones in the
evidence. Net: flat to slightly down.

## Blunt summary

Glitter finally reads as gold light in a 390px still. That steer is
answered. The other two steers are not. The house is a more detailed
storybook illustration, not a realistic house: flat tan facade lit like
daytime, a thick bright-white snow line tracing the roof edge that reads
exactly as a sticker outline, cartoon windows, a dotted green wreath,
and a grey slab foundation floating over the skyline with no contact
shadow. It is pasted onto the night, not sitting in it. Fireworks are
simpler — no ring, no crossette, no flash spikes — and the brocade
willow in `burst-strip.png` droops convincingly. But the pink peony in
`countdown-390.png` is straight dotted spokes radiating from a centre,
and the finale in `end-390.png` is blown-out white cores with straight
neon-teal dotted spokes and a hard cyan rim traced around the balloons
and roof. That is a cartoon starburst with better trails, not a real
firework, and it happens at the emotional peak. Premium is capped by
those two facts, plus a flat beige moon disc, flat pastel balloons with
near-identical oval speculars, and a skyline that reads as striped
curtains in the empty lower half of the countdown shot.

Every missing point is accounted for: house realism (-), finale/countdown
burst shape and exposure (-), rocket trail reading as a beaded stick (-),
absent smoke (-), flat skyline/moon/balloons (-), glitter speckle noise
and glitter over end-card text (-), unproven phone performance (-).

## What passes

- **Glitter quantity and colour.** Gold motes are clearly visible at
  390px in start, mid, rocket and end shots; they read warm gold, not
  white snow and not confetti. End-card sparkle is present and mostly
  well placed around the 2027 numerals.
- **Simpler shells.** No ring or crossette geometry anywhere in the
  evidence; no flash spikes. `burst-strip.png` t=0 is a soft hot core,
  and t=0.7s–1.2s shows genuine drooping, fading willow trails.
- **No clock.** Altitude meter only (0 m → 877 m → 2,027 m), countdown
  "TO 2027 / 3" kept, ending kept.
- **Ending and signature.** "Happy New Year 2027" and
  "May you travel light and carry what matters." are present and legible
  on both end shots, with kept/let-go summary and both buttons clear.
- **Readability.** Weight labels, kept chips (`hope`, `courage`),
  `family`, quote and attribution (Leonard Cohen) are all legible at
  390px; nothing is clipped.
- **Performance honesty.** Caps are stated (sparks 850, glitter 440,
  smoke 44, rockets 14, dust 175), peaks are stated, and the notes
  explicitly say the headless bench (avg 491ms, quality shed to 0.45)
  is not a phone GPU. That is honest. It is also not a pass — see P1-7.

## P0 — blocks calling it realistic

### P0-1. The house is still a flat storybook cut-out (house-390, all shots)

Detail was added; realism was not. The front facade is one flat tan
plane with faint horizontal lines, lit far brighter and warmer than
anything else in the night scene, so it reads as daytime clip-art.
The snow on the left roof slope and eave is a thick, uniform,
near-white band that traces the silhouette — in the crop it is
indistinguishable from a sticker outline, directly contradicting the
notes' "no sticker outline or fringe." Roof shingles are large,
regular, repeating scallops; windows are flat glowing rectangles with
cartoon curtains and a tiny tree icon; the wreath is a ring of green
dots; the side wall is a second flat plane with one skewed window;
the foundation is a featureless grey slab with no shadow or light
falloff beneath it. Against the user's explicit steer ("make the
house realistic — use something else," flat storybook house named as
the ceiling), this is the same ceiling with more texture inside it.

Exact fix: this needs a different source image, not more procedural
detail. Use a generated or painted raster cottage (the notes say the
Gemini helper returned 429 and was stopped with no retry — retry when
the provider allows, or use another route), then integrate it:
night-grade it down to the scene's exposure, kill any light edge
fringe, add a soft contact shadow / light pool under the foundation,
and let burst light tint it as a wash rather than a traced rim.
If a raster asset is ruled out, say so and re-scope the goal to
"premium storybook," because procedural canvas painting at this size
has hit its realism ceiling (see Verdict).

### P0-2. Countdown and finale bursts are cartoon starbursts (countdown-390, end-390, end-desktop)

The willow in the burst strip is fine; the hero bursts are not.
The countdown pink peony is dozens of straight, evenly distributed
spokes ending in uniform pink/white dots, with almost no droop or
raggedness — a dandelion clock, not a peony. The end shot is worse:
two teal/green bursts with huge blown-white cores, straight dotted
spokes, and a saturated cyan rim light traced around every balloon
and the roof edge. Real burst light is a soft wash that falls off;
a uniform outline is the sticker effect again, now in cyan. On
desktop the left flash is a big white blob on a vertical stick.
No smoke haze is visible in any finale shot. The acceptance criteria
explicitly ban dotted/uniform/cartoon starbursts; the climax frames
violate them while the test strip passes, which means the tuning is
optimised for the strip, not the game.

Exact fix: cap core exposure so the centre cools to colour instead
of clipping to a white disc (smaller, dimmer, shorter-lived core;
additive stacking limited where bursts overlap); give peony stars
real per-star speed/life spread so the rim is ragged and trails bend
under gravity before they die — the countdown shell should look like
the burst-strip willow's sibling, not a geometry diagram; replace
the traced cyan rim with a low-alpha coloured wash over house and
balloons with falloff by distance from the burst; add visible smoke
lobes that persist after the finale bursts. Re-shoot countdown and
end as the acceptance frames, not only the strip.

## P1 — materially hurts; exact fix

### P1-1. Rocket trail reads as a beaded white stick (rocket-390, end-390, end-desktop)

The notes claim "one continuous tapered gold stream… no segment
breaks." The image shows a thick, near-vertical, near-white pill on
a segmented, beaded line — a candle, not a rising shell with a spark
trail. There is almost no spark scatter or smoke along the ascent.

Fix: thinner, warmer, dimmer core; break the line into falling
sparks with lateral scatter and a faint smoke ribbon; taper alpha
hard toward the tail. Judge from `rocket-390.png`, not the emit rate.

### P1-2. Glitter is gold, but part of it reads as speckle noise

Ambient dust is now everywhere at near-uniform density — across the
sky, over the skyline, in front of the weights — so in mid/rocket
shots it flattens depth instead of creating it, and the smallest
motes read as sensor noise / distant snow despite the gold hue.
A few 4-point glints are white, not gold (left edge of start and
quote shots), which breaks the "gold light, not white" rule.

Fix: cut far-layer count/alpha, keep the near-layer halos; cluster
density around the house, wake and balloons rather than the whole
frame; force every glint warm gold; keep the existing dimming zones.

### P1-3. Notes claim end-card glitter avoids text; the image shows it on text

Notes: sparkles placed with "none on buttons or over the text lines."
`end-390.png` shows glints/dots on "Happy," across "I'm going in
lighter. I kept: hope," and on "regret and fear." It stays legible,
but the claim is false and the effect cheapens the signature moment.

Fix: enforce the exclusion zones the notes describe (mask sparkles
out of text bounding boxes, not just buttons), then re-shoot.

### P1-4. Skyline, moon and balloons are flat and cartoon against the realism goal

Skyline: flat rectangles with tiny dash windows; in `countdown-390`
the lower ~40% is empty vertical striping that reads as wood panelling
or curtains, and the widened layer steps in the notes do not read as
depth in the still. Moon: a flat beige disc with faint blotches, no
terminator shading, weak glow. Balloons: flat pastel ovals, each with
the same white oval specular at the same angle, no seam, knot shading
or reflected environment; they read as emoji balloons next to a house
that is trying to be textured.

Fix: skyline — fewer, larger window lights with varied warmth, real
value separation between layers, haze gradient so lower frame is
atmosphere not stripes. Moon — radial shading with a darker limb and
a soft halo. Balloons — vary specular size/position per balloon
(the notes claim this; the stills do not show it), add bottom bounce
light and slight translucency at the rim.

### P1-5. Chimney smoke reads as grey bubbles; burst smoke is absent

In `mid-390.png` / `house-390.png` the smoke is two flat grey discs
left of the house, plus a grey platform shape — it reads as a UI
artifact. No shot shows smoke haze from fireworks.

Fix: soft, low-alpha, overlapping lobes that drift and expand;
if it cannot read as smoke in a still, reduce it until it is
invisible rather than bubbly.

### P1-6. Quote legibility is compromised by the burst behind it (quote-390)

The quote and attribution are readable, but the gold burst sits
directly behind the left of the text and its trails cross "ring."
The notes' quote-band dimming does not cover fireworks.

Fix: suppress or dim bursts behind the quote band while a quote is
up, or move the quote band; do not rely on dust dimming alone.

### P1-7. Phone performance is still undemonstrated

Honest notes, bad numbers: headless finale avg 491ms/frame with
quality shed to 0.45 and DPR 1.25 on a contended VM. Peaks of
~805–840 sparks and ~936–979 total particles are stated. Nothing in
the evidence shows quality ≥0.8 through the finale on a real phone,
which is where the glitter/fireworks gains either survive or get shed.

Fix: one real-device (or at least uncontended GPU) finale run with
frame times and final quality level recorded in the evidence.

## P2 — polish

- `hope`/`courage` chips sit almost touching the quote's first line in
  `quote-390.png`; add a few px of clearance.
- Weight labels tilt and crowd on the right (`grudges`/`perfect`);
  legible, but the cluster looks accidental rather than arranged.
- The `let go: fear` pill overlaps a skyline roof shape in mid/house
  shots; legible, slightly messy.
- Build tag `l20261230-5` is visible bottom-right in every shot;
  fine for review, confirm it is intended for players.
- Desktop end shot has large empty sky left/right of the card;
  acceptable, but the finale bursts there expose P0-2 most clearly.

## Notes vs images — flagged mismatches

1. "No sticker outline or fringe" — the white snow eave traces the
   silhouette and reads as an outline (P0-1).
2. "None… over the text lines" (end-card glitter) — glitter is on the
   text in `end-390.png` (P1-3).
3. "Continuous tapered gold stream… no segment breaks" (rocket) —
   beaded, segmented, near-white stick in `rocket-390.png` (P1-1).
4. "Teal rim… is visible in end-390.png" — true, and it hurts: a
   traced cyan outline, not illumination (P0-2).
5. "Balloon speculars vary more… tinted toward each balloon's hue" —
   not visible in stills; speculars look uniform white ovals (P1-4).
6. "Skyline layer value steps widened" — depth still does not read;
   countdown lower frame is flat striping (P1-4).
7. Smoke lobes / chimney smoke claimed as kept/live — barely visible,
   and what is visible reads as grey discs (P1-5).

## Verdict

**ITERATE** — with a named ceiling inside it.

Fireworks shape/exposure (P0-2), rocket trail, glitter distribution
and the P1 list are all fixable in code and should be fixed and
re-shot at countdown/end, not only in the burst strip. The house
(P0-1) is at a **procedural-painting ceiling**: more siding, shingles
and speckle will not make it realistic. What breaks that ceiling is
a raster source — a generated/painted cottage asset, night-graded
and integrated with contact shadow and wash lighting — or an explicit
decision to re-scope the goal from "realistic house" to "premium
storybook house." Until one of those happens, overall cannot reach 9
no matter how good the glitter gets, because the hero object fails
the user's named steer.

## What the evidence cannot prove

- Motion: twinkle, wake behaviour, release/collect sparkle (no shot
  shows a release or collect moment), trail persistence in motion,
  house sway/bob, countdown sequencing, quote fade timing.
- Crackle shell variety — no still clearly shows crackle; variety is
  asserted in notes, not demonstrated.
- Sound, touch/drag feel, tap targets, safe-area behaviour on a real
  phone, share flow.
- Real-phone frame rate and whether adaptive shedding preserves the
  glitter/fireworks look (P1-7); reduced-motion behaviour.
- That ring/crossette code is deleted — taken from notes only; the
  stills merely show no ring/cross shapes.
