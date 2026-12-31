# Lighter realism, round 06 builder notes

Build `l20261230-7`. `games/lighter/index.html` 112,938 bytes (budget
~120KB) plus `games/lighter/house.webp` 95,056 bytes (budget <300KB).
Not committed or staged (coordinator commits). No clock, altitude to
2,027 m, exact quotes, signature "May you travel light and carry what
matters.", countdown, HAPPY NEW YEAR 2027 end card, share/play again,
gameplay and reduced-motion unchanged. Gemini was not called (429 hard
stop respected); no image generation was needed.

## 1. House asset: black wedges removed (P0-1)

- Reprocessed the existing `house.webp` in place (no source file was
  saved). Position/shape-aware alpha cleanup with PIL/numpy: removal
  zones are the areas outside the two roof-slope lines between the
  balloon bottoms and the eaves, the band above the roof ridge, and
  enclosed gaps inside the cluster. Inside those zones, alpha scales
  with how dark and how neutral a pixel is (background is near-black
  and near-neutral; balloons and ropes are saturated or lighter),
  with feathered ellipse protection over the balloon bodies so dark
  balloon undersides do not ghost, a 1px gaussian feather on the
  alpha factor, and RGB decontamination toward sky blue where alpha
  dropped so edges do not fringe black. ~16,400 px of alpha removed.
  Re-encoded WebP q84: 95,056 bytes (was 77,392; the complex alpha
  costs more, still well under 300KB).
- Verified by compositing on magenta and on sky blue during the work,
  and in house-390.png (crop of mid-390 over the sky gradient): both
  black triangles are gone, sky and ropes show through, no fringe,
  no holes in balloons or roof. Small dark patches directly above
  the ridge remain; they are shadowed balloon undersides, not
  background wedges, and read as depth at game size.
- Night integration: the hero is pre-rendered once with a cool blue
  ambient wrap (source-atop, stronger low on the foundation).
  Procedural fallback unchanged and re-verified by aborting the
  asset request in headless Chromium (renders, plays, no page
  errors; the only console entry is the intentional aborted load).

## 2. Fireworks: no spoke wheels, no white cores (P0-2)

- Root cause was persistence-trail length: tau 0.25s kept ~0.75s of
  travel visible, i.e. lines back to the hub. Tau is now 0.105s
  (0.08 reduced-motion), so the visible trail is the outer ~35% of
  star travel with alpha tapering to zero toward the origin. Stamp
  alpha/width raised to compensate; young stars stamp faintly
  (age ramp) and origin stacking suppression widened to 60px, so no
  bright hub forms.
- More variance: angular jitter 0.24 -> 0.4 rad plus two ragged
  gap sectors per shell, tangential bend 0.17 -> 0.27, curl
  +-0.28 -> +-0.48 rad/s, wider gravity (0.68-1.36x), drag
  (0.74-1.32x), life (0.4-1.5x) and brightness ranges. Gravity up,
  drag down on every shell (peony 178/1.04, willow 74/1.04,
  brocade 82/0.96, crackle 148/1.02) so droop starts mid-flight.
  Shell counts trimmed ~8% (152/94/98/96).
- Coloured cores: star lightness now starts at 67 (was 84) with
  saturation >=84%, heads capped at lightness 69 and smaller
  (0.31x size), glow sprite centre 86% -> 70% lightness, flash
  radius 0.21 -> 0.13 of shell speed with a shell-coloured core
  (was gold-white). Burst-strip t=0 is a small gold flash, t=0.3/0.7
  cores are gold; countdown/end shells are drooping streak shells
  with no spokes to a hub and no dotted rim (trail core widened to
  overlap the head path).

## 3. Rocket, smoke, burst light (P1-1, P1-2)

- Rocket: persistence stamps and the straight gradient stroke are
  gone. The trail is one filled tapered ribbon (~64px, 3.4px at the
  head to zero at the tail) plus a thin core along the same wobbling
  curve, deep gold throughout with a flicker, head #ffb84d. Micro
  spark emission halved (310 -> 150/s) and their trail stamps cut,
  so no segmented column remains (rocket-390, countdown-390).
- Smoke: lobes now sit on a ring around the burst (not the centre),
  radius 46-104px, alpha 0.15-0.25 over a denser sprite, with a
  shell-coloured tint wash that decays over ~1.6s. Soft irregular
  haze reads around the countdown and finale shells in stills
  without becoming a grey blob (an intermediate pass overshot into
  grey clouds and was pulled back; final frames are the evidence).
- Burst light: lazily cached hero variants (hue x side) with a
  directional tint clipped to the hero via source-atop crossfade in
  over ~1s, plus a stronger offset wash. Balloons/roof facing the
  burst visibly take the shell colour in end-390 (pink, right side)
  and end-desktop (teal), with no traced rim.

## 4. Glitter, artefact, supporting cast (P1-3, P1-4, P1-5)

- All glints are deep gold now: glint sprite centre
  rgba(255,198,92), end-card sparkle CSS #ffcf7a/#ffc65e and smaller
  (6-11px), dust/glitter lightness capped ~61-63%, sky stars
  #ffd98a, snow cooled. Glint frequency/size reduced (burst 0.18,
  wake 0.12, max 9px). Ambient dust: 84% clustered with tighter
  spread (0.105) and a steeper alpha curve, so clusters and voids
  read in stills. End-card exclusion zones unchanged and passing.
- Mid-frame artefact: the rooftop obstacle's traced pale roof stroke
  is deleted; the roof is a shaded gradient polygon and the chimney
  cap is muted. No traced white outline remains in any capture
  (weight-orb white stroke also removed, balloon speculars capped
  at 74-78% lightness).
- Moon cooler blue-grey with stronger maria, limb and terminator
  shading and a cool halo. Weight orbs vary per label (size, value,
  sheen position). Golden balloon deepened to #e79a1d with the same
  specular treatment as the hero balloons. Skyline tone steps
  widened (0.17 -> 0.32) and layer colours separated.

## Performance (honest)

- Caps: sparks 820, glitter 440, smoke 36, rockets 14; ambient dust
  175 (60 reduced-motion). Trims this round: per-spark glow stamps
  removed, head glow only for the brightest stars, trail canvas
  resolution capped at 1.25 (was 1.5), smoke cap 44 -> 36, shell
  counts down, rocket sparks halved, vignette shed below quality
  0.8. Adaptive shedding unchanged.
- Peaks: test=full 820 sparks / 263 glitter / 36 smoke / 864 total;
  test=passive 817 / 260 / 36 / 920; bench finale 788 / 145 / 36 /
  961 total. Sparks and smoke reach their caps in the finale.
- Bench: `__lighter.bench(30)` finale, 390x844 DSF2, headless
  Chromium software raster on a contended shared VM: avg 910ms,
  p50 883ms, p95 1,483ms (29 frames). Better than round 5's
  1,031 / 1,050 / 1,683ms on the same kind of VM, still nowhere
  near a phone GPU and not proof of phone performance either way.
  Real-device finale frame rate at quality >=0.8 remains
  undemonstrated; adaptive shedding would trim trails/glitter first.

## Tests (headless Chromium, 390x844 DSF2 unless noted)

- `?test=full`: phase=ended, released=8, altitude 2,027 m, kept
  hope/courage/friendship/curiosity, signature and end screen in DOM.
- `?test=passive`: phase=ended, released=0, altitude 2,027 m.
- Asset-blocked fallback renders the procedural hero; reduced-motion
  run has dust 60 and no errors. Zero console errors, page
  exceptions or log errors across captures and tests, except the
  intentional aborted house.webp load in the fallback check.
- Screenshots are real renders, seed 20261231, existing ?shot=
  hooks. Quote shot clears the quote's hold timer after it shows
  (the slow headless VM otherwise outlives the 3.6s hold). Rocket
  shot hook now launches at x=0.15W and steps 15 frames so the
  ribbon is in open sky, not behind the weight orbs. Burst strip is
  one brocade shell at t=0/0.3/0.7/1.2s. House-390 is a crop of the
  mid state over the sky gradient.

## Evidence files

start-390.png, mid-390.png, countdown-390.png (pink peony drooping
streaks, smoke haze, gold rockets), quote-390.png, end-390.png
(finale shells, haze, hero tint, glitter exclusion), house-390.png
(wedges gone, ropes/sky through the cluster), burst-strip.png
(t=0 small gold flash, no white core at any t), rocket-390.png
(continuous tapered gold ribbon), end-desktop.png (1280x800, DSF 1),
notes.md.
