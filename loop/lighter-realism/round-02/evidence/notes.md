# Lighter realism, round 02 builder notes

Build `l20261230-3`, single file `games/lighter/index.html`, 83,690 bytes
(round 1: 73,781; budget ~120KB). No external deps. Not committed
(coordinator commits code + evidence + review together). Gameplay,
quotes (exact wording), no-clock altitude meter, countdown and
HAPPY NEW YEAR 2027 ending unchanged. Physics that worked (expansion,
drag/droop, hot core, bloom flash) kept.

## P0 fixes

### P0-1 Firework stars: tapered burning trails, not dashes
- Each star draws a bright near-white head dot (1.6-2.6px across,
  alpha ~0.9-1.0, lightness = cooled colour +30) plus a tapered trail
  along -velocity in 3 stacked segments: width ~1.8 -> 1.1 -> 0.6px
  (floor 0.4px), alpha 0.78 -> 0.44 -> 0.20 of star alpha. Trail length
  is randomised per star at birth (`trailMul` 0.5-1.4x).
- Per-star jitter at birth: brightness 0.65-1.35x (+-35%), life
  0.75-1.25x (+-25%), so shell edges are ragged, not clean rings.
- No hollow centre: rim-weighted speed distribution plus ~15%
  inner-fill stars at 0.45-0.70x speed on peony/brocade/willow;
  heart stars slower still (0.42-0.68x).
- Faster colour cooling, driven by max(life fraction, age/1.15s):
  white-hot (lightness 94, low saturation) for the first ~12%, full
  hue (lightness 62, saturation 96%) by 30%, ember lightness 36% by
  80%, 30% at death, with an ember alpha fade. The age term makes a
  long-lived brocade read gold by t=0.3s and deep amber by t=1.2s
  (see burst-strip).
- Saturated cyan/green/blue hues (130-218) get 1.35x star count and
  1.18x head size. Every finale shell has a gold inner heart (24% of
  stars) or, where a heart would break the shape (ring/crossette),
  crackle 0.55. No single-hue flat finale shells.
- Crossette strengthened so the split reads: 56 stars (was 40),
  bigger heads, split children faster (80px/s), longer-lived.

### P0-2 Glitter: warm gold, small, contrast over density
- Ambient dust: 78 -> 46 motes (20 reduced-motion), warm gold
  (hue 45, lightness 64-84% at twinkle peak), 1-2.5px diameter,
  alpha 0.25-0.70. The large soft glow-sprite bokeh discs are deleted.
- ~10% of motes flare to a 4-point glint, arm 5-7px, alpha <= 0.7.
  Background-star glints capped the same (arm <= ~7px, alpha <= 0.65).
- The other two "snow" sources cut hard: background stars 150 -> 95,
  smaller (r 0.5-1.5), dimmer, warm-tinted; snowfall 90 -> 36 flakes,
  r 0.7-1.8, alpha <= ~0.2, warm white. Glitter now outshines snow.
- Burst/wake glitter particles smaller (size 2.5-7 / 2.2-5.8), glint
  sprite capped at 14px (arm 7px), alpha <= 0.7. Glints are never
  drawn on house surfaces: inside the house rect they degrade to a
  dim streak at 30% alpha. Sky and balloon speculars only.

### P0-3 Quote attribution readable
- Quote block max-width 300px centred, 19px serif italic at 390px,
  soft dark radial scrim behind (180x70px ellipse,
  rgba(8,12,36,0.55) centre fading to transparent).
- Block raised (top 84px below safe area): attribution ends at
  ~20% of viewport height and clears the balloon cluster in mid-390.
- Attribution full alpha, text-shadow 0 1px 8px rgba(0,0,0,0.55).
  Pointer-events none, one at a time, wording untouched.

## P1 fixes

- **P1-1 Burst light touches the hero.** Each burst sets a burst-light
  state (hue, strength by distance to the cluster with falloff,
  decaying over ~0.6s). Balloon rim/specular and the house roof ridge
  tint toward the shell hue; a soft coloured wash ellipse (alpha up
  to 0.17) is drawn over the cluster, offset toward the burst.
- **P1-2 Smoke/crackle register.** Smoke puffs: 9 per shell, radius
  42-66px at birth growing 15-24px/s (past 60-110px within a second),
  warm-tinted sprite, effective alpha ~0.10-0.16, fade over 5-7s;
  successive finale shells accumulate haze behind the house (smoke
  cap 60 -> 84). First tuning overshot into a glowing blob; sprite
  saturation/alpha pulled back (see burst-strip t=0.7/1.2s).
  Crackle: one bright white head pop (2.5-3.2px, alpha 1.0) plus
  3-5 tiny sparks per dying star.
- **P1-3 Skyline.** Per-building window scale (0.72-1.15x) and
  per-window size/alpha jitter, ~18% dark floors break the grid,
  buildings overlap slightly so there are no vertical seam stripes,
  building tone jitter kept subtle, bases fade into horizon haze over
  the bottom quarter. Foreground rooftop windows ~40% smaller
  (5x6.5px, varied alpha), rooftops narrower and spawned toward the
  sides, out of the centre label zone.
- **P1-4 Moon.** Pre-rendered sprite: radial limb shading brighter
  upper-left, 6 soft maria blotches (alpha ~0.05-0.10 effective),
  shaded limb edge, disc ~8% dimmer, halo toned down. Fireworks now
  outshine it.
- **P1-5 End card.** 26 gold sparkle points inside the card
  (1.5-3px, alpha 0.35-0.85, twinkling, 15 of them denser around the
  2027 numerals), subtle top-edge gold gradient border, soft radial
  glow behind "2027". Reduced-motion disables the twinkle.
- **P1-6 Finale composition.** On narrow screens (<560px) finale and
  countdown burst centres bias to x < 28% or x > 72%, y 8-28% of
  height, keeping a clear halo around the balloon cluster (end-390).
- **P1-7 House.** Wall vertical gradient warm cream -> amber ->
  deeper amber base; roof gradient with a lit ridge line (tints with
  burst light); window inner radial glow with a brighter core; the
  dark ellipse under the house is reduced to a faint contact shade
  and the warm pool of light below is larger/brighter, so it reads
  as light.

## P2 (done, they were cheap)
- Balloon underside shade feathered (radial gradient clipped to the
  balloon, no hard oval edge).
- Weight orbs: top-left highlight + bottom shade over the existing
  radial, read as heavy stone against the glossy balloons.
- Released labels fade within ~0.8s, rotation capped at 12 degrees.
- Toast pills: darker scrim (alpha 0.92) + soft shadow, spawned
  higher above the weight.

## Performance
- Caps: sparks 1,150; glitter 260; smoke 84; rockets 14.
- Tapered trails are bounded: 3 segments only at quality > 0.62 and
  fewer than 650 live sparks, else 2; micro sparks (rocket trail,
  crackle) draw 1 segment + head. Smoke blits halve when quality is
  low or haze is dense (>48 puffs).
- Adaptive quality now actually engages on very slow frames: the
  frame-time EMA clamps samples at 120ms instead of discarding
  frames over 250ms, so a struggling device sheds to quality 0.45
  and DPR 1.25 instead of staying at full quality.
- Measured peaks (headless, test=full finale): sparks hit the 1,150
  cap in the opening volley, peak total ~1,242, glitter peak 72,
  smoke peak 84 (cap). Typical play is far lower.
- Frame timing: `__lighter.bench(90)` in the ended/finale state,
  390x844 DSF 2, headless Chromium software raster on a heavily
  contended shared VM (single screenshots took seconds): avg 809ms,
  p50 717ms, p95 1,600ms, quality adapted to 0.45, DPR dropped to
  1.25. An earlier run before the EMA fix averaged 1,068ms at quality
  1 (no shedding). These numbers track VM load, not a phone GPU;
  round 1 measured 68-448ms on the same setup. A real-iPhone frame
  rate check is still owed; adaptive shedding is the safety net.

## Tests (headless Chromium, 390x844, deviceScaleFactor 2 unless noted)
- `?test=full`: phase=ended, released=8, altitude=2,027 m, personal
  line and end screen present. Zero console/page errors.
- `?test=passive`: phase=ended, released=0 (passive player finishes).
- `?auto=1&fast=20`: reached ended, kept balloons collected.
- All screenshot states rendered with zero console/page errors.
- Screenshots are real renders. Start composes one distant willow via
  the burst hook (ambient timing is random). Burst strip is one
  brocade shell (`?shot=burst`, frozen) stepped to t=0/0.3/0.7/1.2s.
  Ring strip: one blue ring at t=0.3/0.7/1.1s. Crossette strip: one
  ember crossette at t=0.5/1.0/1.4s (split crosses visible at 1.4s).
  Strips composited side by side with labels.

## Evidence files
start-390.png, mid-390.png, countdown-390.png, quote-390.png,
end-390.png, end-desktop.png (1280x800, DSF 1), burst-strip.png,
ring-strip.png, crossette-strip.png, notes.md (this file).
