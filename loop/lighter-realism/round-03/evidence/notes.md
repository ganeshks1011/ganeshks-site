# Lighter realism, round 03 builder notes

Build `l20261230-4`, single file `games/lighter/index.html`, 94,144 bytes
(round 2: 83,690; budget ~120KB). No external deps. Not committed
(coordinator commits). Gameplay, quotes (exact wording), no-clock
altitude meter, countdown and HAPPY NEW YEAR 2027 ending unchanged.

## Structural change: frame-persistence trail layer

- Separate offscreen canvas (`trailCanvas`). Every sim step it fades
  toward transparent with `destination-out` at alpha
  `1 - exp(-dt/tau)`, tau = 0.22s (0.12s under prefers-reduced-motion),
  then every live spark head is stamped onto it additively (`lighter`):
  a glow sprite (alpha 0.20 x star alpha) plus a core stroke from the
  star's previous to current position (width 0.55x head diameter,
  alpha 0.42 x star alpha), so trails are continuous even at 30fps
  steps. A stamp is at ~8% after 0.55s and ~3% after 0.8s: brocade
  trails droop along the real gravity arc and linger 0.5-1s with a
  continuous taper. The old 3-segment drawn dashes are deleted; the
  main canvas now draws only crisp near-white heads over the layer.
- Composite order: sky, city, smoke, persistence layer + heads/flash,
  flash light, snow, obstacles, golden, house, burst-light wash,
  weights, glitter, vignette, floaters, countdown. Hero and UI are
  never on the trail layer, so they cannot smear.
- No ghost accumulation: when no sparks/rockets are alive for 1s the
  layer is cleared outright (8-bit destination-out would otherwise
  stall at 1/255).
- Resize/DPR: layer sized in `resize()` at `trailRes` = min(DPR, 1.5),
  dropping to 0.75 when adaptive quality < 0.6 (quality hint tracked
  from the frame loop; a quality-driven DPR resize rebuilds the layer).
  At 390x844 DSF2 the layer is 585x1266; in the bench, after shedding,
  293x633 at trailRes 0.75. Glow stamps are skipped at quality <= 0.55.

## P0 fixes

### P0-1 Ring ragged, and out of the finale
- Radius/speed jitter 0.85-1.15x (+-15%), angular jitter +-0.85 of the
  mean spacing, 25% of stars dropped at birth, heads 1.4-3.0px,
  brightness 0.5-1.3x, ellipse aspect (squash) 0.72-0.92, 18% faint
  inner fill at 0.55-0.8x speed and 0.55x alpha, trail stamp 1.1-1.8x
  with gravity 60 (droop). Ring is ambient/title only now:
  `pickShell(false)` for countdown/finale/finish shells, so no ring
  can appear in the end composition (see ring-strip, end-390).

### P0-2 Peony/brocade centre, heads, gold, droop
- Inner fill 33-35% of stars (heart included) at a continuous
  0.25-0.75x rim speed; rim 0.72-1.0x with 6% long outliers.
  Centre is filled at t=0.3 (burst-strip), no donut.
- Heads: shell star size 2.7-3.0px base (peony/brocade 3.0), drawn
  near-white (lightness = cooled +38, sat x0.35), trail core width
  0.55x head diameter, so head >= 1.6x trail width.
- Brocade hue forced to 42; cooling driven by max(life fraction,
  age/0.85s): full saturation 95% by cool 0.22, lightness 55% at
  cool 0.35, so the trail is gold (hue 42, sat ~95%, light ~55%)
  by t=0.3. Brightness 0.45-1.4x, life 0.6-1.3x per star.
- Gravity up (peony 54->74, brocade 36->54, willow 33->48), drag down
  (brocade 1.25->1.02): lower-half stars visibly arc by t=0.7 and the
  persistence trail bends with them (burst t=0.7/1.2).

### P0-3 Smoke haze, flash not a cartoon sun
- Smoke: 3-5 offset lobes per shell, radius 40-120px, alpha
  0.045-0.07, cool blue-grey sprite (hue 220, sat 13%, 3 irregular
  variants, per-lobe squash 0.68-0.98), life 2.1-2.6s, faint warm
  core on one lobe for the first 0.5s only. Cap 84 -> 44.
- Flash: radius 0.55x shell speed (was 0.92x), core 0.2x radius
  (~40% smaller), 7-11 spikes with random angle and length 0.4-1.6x,
  alpha <= 0.5, dead after 80ms (burst t=0).

## P1 fixes

- **P1-1 Glitter gold.** Ambient motes 46 -> 70, 1-2px, hue 42-48,
  alpha 0.3-0.75, twinkle by alpha only. 4-point glints only above
  twinkle 0.993 (~<5% of motes), arm 5px, alpha 0.55, excluded from
  the whole hero zone (house/weights/labels) and from the quote band
  while a quote is up; background-star and burst/wake glints capped
  the same (arm <=5px, alpha <=0.55). End card: 26 points, 2-3.5px,
  hsl(45,96%,68%), opacity 0.5-0.9, 18 clustered in a halo around the
  2027 numerals, the rest above 66% card height, none on buttons.
- **P1-2 Burst light + moon.** Wash alpha 0.17 -> 0.26 x strength,
  offset 0.3x toward the burst (clamped 72px) so the facing side of
  the cluster lights; balloon rim arc flips to the burst-facing side
  and specular tints to shell hue for the ~0.6s decay. Burst centres
  are pushed to at least moon-radius + 40px from the moon centre
  (`clearBurstCentre`, all launch paths and finish shells); stars
  crossing the disc (heads and trail stamps) dim to 40% alpha.
- **P1-3 Crossette.** 32 parents, heads 3.0px, parent life pinned so
  every split lands at ~0.55s; each splits into 4 arms of 3-4 stars
  at graded speeds 52/82/112/142 px/s, so arm length is ~40px+ by
  t=1.0; hue held amber 40-46, crackle forced 0 on this shell.
  Captured t=0.4/0.7/1.0 (crossette-strip): crosses read at 0.7/1.0.
- **P1-4 Skyline.** Three depth layers at alpha 0.35 / 0.6 / 0.85
  (far/mid/near, window scale 1.1 / 0.9 / 0.7 so near windows are
  smaller), 30% dark floors, window alpha jitter 0.15-1.0.
  Foreground rooftop obstacle drawn at 0.52 alpha; the "let go: fear"
  toast is fully readable in mid-390.
- **P1-5 House/moon.** Window core #ffd98a, amber edge #e07f2e,
  brown frame + cross mullion on both windows; wall gradient base
  deepened to #cf843f; roof eaves #7e2f40 with lit ridge kept. Moon
  disc ~10% dimmer, stronger lower-right limb shading, halo radii
  cut 25% (3.4->2.55 and 1.7->1.28 moon radii) and alpha lowered.
- **P1-6 End card.** Hero raised 28px in the ended state (minimum
  house Y also lowered so the raise survives the clamp): full house
  sits above the card with clear sky between (end-390, end-desktop).
  Buttons min-height 44px.
- **P1-7 Quote zone.** `clearBurstCentre` also excludes burst centres
  from the quote band (top 80-200px, centre 300px) while a quote is
  up; quote max-width 300 -> 285px (quote-390: burst clear left,
  line ends clear of the moon).
- **P1-8 Rocket.** New `?shot=rocket` state and rocket-390.png:
  rocket mid-rise with a tapering gold stream 85px behind the head
  (segment alphas 0.8/0.45/0.18, wobble offset), head 2.5px
  near-white, plus short-lived gold spark stream (life 0.12-0.25s)
  and a faint persistence stamp.
- **P1-9 Perf.** Spark cap 1,150 -> 850 with bigger heads; shell
  counts cut (peony 150->128, brocade 120->105, willow 115->100,
  crackle 100->88, ring 92->84, crossette 56->32 parents); saturated
  multiplier 1.35 -> 1.2. Finale opening volley peaks at 567 sparks
  (end-390 shot), under the cap. Bench below: quality still sheds on
  this VM, reported honestly.

## P2 (done)
- Balloon speculars vary +-30% size/angle/alpha per balloon, tinted
  toward balloon/burst hue.
- Weight orb underside shrunk to ~35% of orb width, radial-feathered,
  faint base rim light.
- Start state: skyline dimmed ~20% over the bottom 220px.
- Kept-pills moved down 6px (top 74 -> 80px).
- Build tag alpha 0.22 -> 0.35.

## Performance (honest)
- Caps: sparks 850, glitter 260, smoke 44, rockets 14.
- Peaks: end-390 opening volley 567 sparks / 591 total; test=full and
  test=passive finales hit the 850 spark cap (peak total 889 / 877),
  glitter peak 71, smoke peak 37.
- Bench: `__lighter.bench(90)` finale, 390x844 DSF2, headless
  Chromium software raster on a heavily contended shared VM:
  avg 805ms, p50 717ms, p95 2,083ms, quality shed to 0.45, DPR 1.25,
  trailRes 0.75. That is the same avg as round 2 (809ms) despite the
  persistence layer, because the cap/counts came down and segment
  strokes were deleted; but quality >= 0.8 through the ending is NOT
  demonstrated on this VM and a real-iPhone frame rate is still owed.
  Adaptive shedding (particles, glow stamps, trail resolution, DPR)
  remains the safety net.

## Tests (headless Chromium, 390x844, deviceScaleFactor 2 unless noted)
- `?test=full`: phase=ended, released=8, altitude=2,027 m, personal
  line and end screen present. Zero console/page errors.
- `?test=passive`: phase=ended, released=0. Zero errors.
- `?auto=1&fast=20`: reached ended, kept balloons collected.
- All screenshot states rendered with zero console/page errors.
- Screenshots are real renders, seed 20261231. Start composes one
  distant willow via the burst hook (ambient timing is random).
  Burst strip is one brocade shell (`?shot=burst`, frozen) stepped
  to t=0/0.3/0.7/1.2s; ring strip one blue ring t=0.3/0.7/1.1s;
  crossette strip one amber crossette t=0.4/0.7/1.0s; rocket-390 is
  `?shot=rocket` stepped 20 x 1/30s to mid-rise. Strips composited
  side by side with labels. GOAL.md score table fixed: round-2 row
  moved into the table with commit a513c4f.

## Evidence files
start-390.png, mid-390.png, countdown-390.png, quote-390.png,
end-390.png, end-desktop.png (1280x800, DSF 1), burst-strip.png,
ring-strip.png, crossette-strip.png, rocket-390.png, notes.md.
