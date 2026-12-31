# Lighter realism — Round 02 independent review

Evidence judged: start-390, mid-390, countdown-390, quote-390, end-390,
end-desktop, burst-strip (t=0/0.3/0.7/1.2s), ring-strip
(t=0.3/0.7/1.1s), crossette-strip (t=0.5/1.0/1.4s), notes.md.
Build l20261230-3 per notes. I did not build this and did not read
round-01 or builder reasoning beyond the evidence notes.

## Score

**Overall: 7.4 / 10** — a cozy, readable, polished cartoon night scene
with better firework trails than a flat dotted circle, but not yet
"real fireworks and glitter, premium" at phone width. The hero,
quotes, and ending carry it; the fireworks themselves are still the
weakest element on screen, which is exactly what the user asked to fix.

| Subscore | /10 |
|---|---|
| Fireworks realism | 6.5 |
| Glitter | 6.8 |
| Lighting / materials | 7.5 |
| Readability | 8.7 |
| Premium feel | 7.6 |

### One line per missing point

- −0.5: Ring shell is a perfect dotted LED ellipse / neon hula-hoop
  (ring-strip, end-390, end-desktop), the single fakest object shown.
- −0.5: Peony/brocade bursts still have a hollow dark donut centre
  (burst t=0.3, mid-390, countdown-390, end-390 green shell).
- −0.4: Stars still read as short uniform radial dashes with no
  clearly brighter head at 390px; brocade is pale white-yellow at
  t=0.3, not gold, and trails are too short to droop like brocade.
- −0.3: Burst t=0.0 is a cartoon sun/starburst icon: uniform white
  spikes around a blown core.
- −0.3: Smoke renders as a visible warm brown/yellow oval blob with
  a readable ellipse edge (burst t=0.7/1.2, crossette all frames),
  not haze.
- −0.2: Crossette never reads as crosses; by t=1.4 it is sparse white
  confetti/crackle noise scattered over the top half.
- −0.2: Glitter is still mostly small white 4-point sticker sparkles
  and pale dots; ambient GOLD dust is not evident, and "glitter more"
  is not visibly delivered. End-card glitter is faint white dots.
- −0.2: No burst light visibly tints balloons/house in countdown or
  end frames despite adjacent pink/green shells; hero lighting is
  static across every screenshot.

What passes cleanly: no clock anywhere (altitude pill 0 m → 2,027 m
with progress bar), countdown "TO 2027 / 3" kept, HAPPY NEW YEAR 2027
ending kept, signature quote "May you travel light and carry what
matters." on the end card, in-game quotes and attributions legible at
390px and clear of the balloon cluster, weight/kept labels readable,
glossy balloons, warm house glow, single file 83,690 bytes (under
~120KB), tests in notes reach the ending with zero console errors.

## P0 — blocks "real / premium"

### P0-1 Ring shell is a geometric dotted ellipse
Ring-strip t=0.3 and both end frames: evenly spaced blue dots on a
smooth tall ellipse (aspect roughly 0.55), uniform brightness, uniform
short trails. Real ring shells are ragged: stars vary, some die early,
the ring thickens and breaks. This reads as a UI loading ring.
Fix, exactly:
- Per-star radius/speed jitter ±12–18% (not ±5%), plus angular jitter
  so spacing is visibly irregular.
- Randomly drop 20–30% of ring stars at birth to open gaps; vary head
  size 1.4–3.0px and brightness 0.5–1.3x per star.
- Cap ellipse aspect at ≥0.7 (less tall/narrow); the current tall oval
  in end-390 looks like a dotted balloon outline beside the hero.
- Add 15–20% faint inner-fill stars at 0.55–0.8x ring speed so the
  interior is not a clean void, and lengthen trails 1.5x with droop
  so t=0.7 reads as falling stars, not a dotted outline dissolving.
- Alternatively remove ring from the finale/end composition until it
  passes; a brocade in that slot would score higher today.

### P0-2 Hollow donut centre + uniform dash stars (peony/brocade)
Burst t=0.3, mid-390, countdown-390 (both shells), end-390 green
shell: dark empty centre, stars arranged in a clean annulus of short,
similar-length radial dashes. Notes claim ~15% inner fill; visually
it is not registering. Brocade at t=0.3 is pale cream, not gold.
Fix, exactly:
- Inner fill 30–35% of stars at 0.25–0.75x rim speed (continuous
  distribution, not a second ring), so centre density at t=0.3 is at
  least ~40% of rim density.
- Trail length 2–2.5x current at t≈0.3 with a continuous alpha taper
  (no visible gap between head and trail); heads 2.6–3.4px, near-white,
  at least 1.6x trail width, so "bright head + fading tail" survives
  at 390px instead of merging into one dash.
- Colour: brocade fully gold by t=0.3 — hue ~40–45, saturation ≥85%,
  lightness ~52–58% in the trail, heads lighter. Current t=0.3 reads
  desaturated white-yellow.
- Brightness/life jitter wider: brightness 0.45–1.4x, life 0.6–1.3x,
  so the rim edge is ragged with a few long outliers and early deaths.
- More droop by t=0.7: lower-half stars should visibly arc downward
  (gravity bend in trail direction), not just shrink in place.

### P0-3 Smoke is a brown oval blob, and t=0 flash is a cartoon sun
Burst t=0.7/1.2 and crossette frames show a warm tan ellipse hanging
where the shell was — it reads as a smudge on the lens. Burst t=0.0
is a symmetric spiky starburst, the exact cartoon shape the criteria
ban.
Fix, exactly:
- Smoke: cut effective alpha to ~0.04–0.07, shift tint to cool
  blue-grey (hue ~220, saturation ≤15%) with only a faint warm core
  for the first 0.5s; break the ellipse with 3–5 offset lobes of
  differing radius (40–120px) so no single oval edge is traceable;
  fade by t≈2.5s at this scale. If it still reads as a blob in a
  still, halve alpha again — haze should be felt, not outlined.
- Flash: shrink core radius ~40%, kill the symmetric spike ring
  (or randomise spike length 0.4–1.6x and count, alpha ≤0.5, life
  ≤80ms), so t=0 reads as an overexposed ignition point, not an icon.

## P1 — needed for 9+

- **P1-1 Glitter is white stickers, not gold dust, and there is not
  more of it.** Mid/countdown frames: scattered white 4-point glints
  (including on a weight and at the house window) over sparse pale
  dots. Fix: ambient motes 46 → ~70 but 1–2px, hue 42–48, alpha
  0.3–0.75, twinkle by alpha not size; cut 4-point glints to ≤5% of
  motes, arm ≤5px, alpha ≤0.55, never on house/weights/labels.
  End card: make the ~26 points visibly gold (hue 45, alpha
  0.5–0.9, 2–3.5px) clustered around 2027; currently they read as
  faint white dust and one sits on the "Play again" button edge.
- **P1-2 Burst light does not touch the hero; bursts collide with the
  moon.** Countdown pink shell and end green shell sit beside/over
  the moon and balloons with zero visible tint on balloons, roof, or
  house; sparks drawn across the moon disc flatten depth. Fix: wash
  alpha up to ~0.22–0.28 on the cluster side facing the burst, balloon
  rim/specular tinted to shell hue for ~0.6s; keep burst centres at
  least moon-radius + 40px from the moon centre, or dim stars that
  cross the disc to 40% alpha.
- **P1-3 Crossette does not read.** At t=0.5 it is already sparse;
  splits at t=1.0–1.4 are indistinguishable from crackle. Fix: fewer,
  larger parents (28–36, heads 3px), split at a consistent ~0.55s
  into 4 arms of 3–4 stars each with arm length ≥26px by t=1.0 and
  amber colour held (not white), crackle suppressed on this shell so
  the crosses are the only white-free pattern. Re-capture at
  t=0.4/0.7/1.0.
- **P1-4 Skyline is a barcode; foreground building intrudes.**
  Bottom third of every 390 frame: flat slabs with regular vertical
  dash-windows, little depth separation. Mid-390: a huge foreground
  building with big square windows and a chimney/roof shape rises
  into the play area and clips behind the "let go: fear" toast,
  hurting its readability. Fix: 3 depth layers with alpha/haze steps
  (far 0.35, mid 0.6, near 0.85), window alpha jitter wider and ~30%
  dark, window size down on near layer; cap foreground rooftops below
  the weight-label zone or fade them to ≤0.5 alpha when behind a toast.
- **P1-5 House and moon are flat icons against "real" fireworks.**
  House: flat cream walls, blown white-yellow window rectangles, flat
  red roof triangle, sticker tree/wreath. Moon: flat beige disc,
  faint spots, uniform halo — still the brightest calm object and it
  out-competes distant shells. Fix: window core not pure white
  (warm #ffd98a centre, amber edge, visible frame/mullion), wall
  gradient stronger at base, roof shading darker at eaves with the
  lit ridge kept; moon disc ~10% dimmer again, limb shading stronger
  on the lower-right, halo radius down ~25%.
- **P1-6 End card clips the house.** End-390 and end-desktop: card top
  edge cuts the house at the door, so the hero looks swallowed by the
  card. Fix: raise hero ~28px on the end state (or drop card top
  ~20px) so the full house sits above the card with ≥12px clearance,
  keeping buttons ≥44px and signature quote position.
- **P1-7 Quote zone still grazed by fireworks/moon.** Quote-390: burst
  sits directly behind the opening quote mark and first words;
  "ring." nearly touches the moon. Text stays legible thanks to
  contrast, but premium means clear. Fix: exclude burst centres from
  the quote band (top ~80–200px, centre 300px wide) while a quote is
  up, and cap quote max-width ~285px so line ends clear the moon.
- **P1-8 No rocket trails in any evidence.** Criterion 1 asks for
  rocket trails; no frame shows a rising rocket. Either they are too
  faint/short or uncaptured. Fix: capture a rocket mid-rise; trail
  should be a tapering gold spark stream ~60–100px long, alpha
  0.8 → 0, with slight wobble, head 2.5px near-white.
- **P1-9 Performance proof is weak.** Notes: finale hits the 1,150
  spark cap, headless bench avg 809ms/frame on a contended VM with
  quality shed to 0.45 and DPR 1.25. That neither proves nor refutes
  phone smoothness, but a finale that immediately sheds quality will
  look worse on a real phone than these stills. Fix: report a real
  iPhone frame-time (or at minimum a throttled-CPU headless run) and
  consider lowering finale spark cap to ~850 with bigger heads so
  quality stays ≥0.8 through the ending.

## P2 — polish

- Balloon speculars are identical white ovals on all seven balloons;
  vary size/angle/alpha ±30% and tint each highlight toward its
  balloon hue.
- Weight orbs read as grey bowls/helmets: the dark underside oval is
  too crisp and too large (~55% of orb width). Shrink to ~35%, feather
  more, add a faint rim light at the base.
- Start-390 skyline windows behind the instruction pill and Start
  button add noise at the exact focal point; dim skyline alpha ~20%
  in the bottom 220px on the start state.
- Kept-pills ("hope / courage") sit tight above the quote; add ~6px
  gap so quote block reads as one unit.
- Build tag bottom-right is fine but sits over skyline dashes;
  keep, or fade to 0.35 alpha.

## Verdict

**ITERATE.** Not a ceiling: the gaps are tuning and distribution
problems (ring geometry, centre fill, trail length/colour, smoke
alpha/tint, glitter colour), all fixable in the current canvas
approach. The one structural lever if trails still read as dashes
next round is frame-persistence trail rendering (fade the previous
frame toward transparent instead of clearing, on a separate
fireworks layer) plus additive glow sprites for heads — that is what
separates real-looking brocade from drawn dashes. Fix P0-1..P0-3 and
P1-1/P1-2, re-capture the same evidence set plus a rocket frame, and
this can plausibly reach 8.5+; 9+ also needs P1-4/P1-5 depth so the
scene stops looking like flat icons under improved fireworks.

## What this evidence cannot prove

- Motion: twinkle timing, droop in movement, crackle pops, quote
  fade in/out, balloon sway, toast behaviour — stills only.
- Rocket launch/rise (no frame), sound, haptics, touch steering and
  tap-to-release feel, safe-area behaviour on a real iPhone.
- Real-device frame rate: headless bench on a contended VM (avg
  809ms) says nothing reliable about a phone GPU; adaptive shedding
  to quality 0.45/DPR 1.25 in that run is a warning, not a verdict.
- All quotes (only two shown), reduced-motion rendering, share flow
  ("Send to someone"), replay, and whether finale composition stays
  clear of the hero across random seeds — one seed per state shown.
- Whether glitter reads as "more" in motion; in stills it reads as
  sparse and mostly white.
