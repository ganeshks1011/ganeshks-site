# Lighter round 10 — builder notes

Build `l20261231-2` (tag visible bottom-right in frames). Approach change per
the round-9 reviewer lever: pre-rendered art pass to house tier, not tuning.
No builder self-score; the reviewer scores.

## What changed

### P0 — one hat, claimed chair
- Root cause found: the glowing cone was baked into `rooftop.webp`, and
  round 9 drew a second hat on the house chimney. The cone is now painted
  out of the rooftop asset (chair-back slats + cushion reconstructed), the
  chimney hat is deleted, and exactly one party hat exists: a painted
  striped sprite that waits on the chair cushion (start/liftoff/story/mid
  frames) and lifts onto the seated guest's head as the house docks.
- The guest (rust coat, scarf, mug, from behind) is a new generated asset,
  `guest.webp`, seated in the saved chair at countdown/end/share/desktop.
  People + guest-in-chair + docked house read as one gathering; the
  campfire cone and chair glow are gone (only a faint lantern pool on the
  cushion before arrival).
- Fallback (all webp blocked): slat chair + plaid cushion + same hat +
  coat-silhouette guest wearing it at countdown; readable, deliberately
  flat — see fallback-countdown.png. It is a degraded mode, not house tier.

### Fireworks
- New generated burst sheet `bursts.webp` (deep amber gold willow, wine
  magenta, violet, teal-cyan quadrants), drawn additive with grow/droop/
  stretch/fade; particle sparks remain as the living edge. Trails have
  body and soft glow; colours are jewel, not neon. See burst-strip.png
  (all four colours at t=.15/.3/.5/.7, gathering clear above every burst).
- Placement exclusion zones now cover burst centre AND radius against the
  countdown numeral, "TO 2027", the gathering, story line, title, altitude
  pill and mute button. Countdown/arrival/climax/end frames show bursts
  clear of numeral, text, chair and people; end-card text is DOM above the
  canvas and cannot be occluded.
- Rocket: painted deep-gold teardrop flame sprite baked at load, bright
  visible head, denser spark trail, launch lane inset so it is not cropped
  (rocket-390.png).

### Supporting cast
- Gold balloon: glossy painted sprite `balloon.webp`, shrunk to house
  balloon scale (mid/story/bottom frames) — no longer a striped egg.
- Skyline: painted panorama `skyline.webp` in three haze depths with
  different crops (all frames).
- Moon: warm cratered `moon.webp` (start/mid/story frames).
- Tower: repainted procedural sprite — darker brick courses, cornice,
  dormers, fire escape, fewer/varied windows, dimmer snow cap, stronger
  base haze (mid/reduced-mid). It is still the flattest element in frame;
  honest residual, see below.
- All new assets preloaded; every one has the previous procedural fallback.
  Asset sizes: bursts.webp 111,002 B; skyline.webp 69,806 B; guest.webp
  57,554 B; moon.webp 21,122 B; balloon.webp 13,940 B; rooftop.webp
  102,152 B (repainted, was 98,930 B); preview.jpg 99,870 B regenerated
  (empty chair + hat + people + rising balloons, no cropped bags).
  Total added ≈ 274 KB before compression.

### Ropes, labels, text, neighbours
- Ropes thinner, darker, real sag; labels re-staggered against the bag arc
  so no two pills overlap in any captured frame (grudges/perfect included).
- Altitude pill fades fully out in countdown/ended; "Your spot's still
  there." sits top-centre clear of HUD (climax-390.png).
- Neighbour cottages clamp inside the frame and fade out before the HUD
  band (story-390.png).

### Arrival details
- Still-carrying bags rest on the deck beside the chair from countdown 6,
  first bag labelled (arrival/countdown/end frames: "worry" on deck).
- String-light swags route pole-to-pole above heads with shallow sag and
  rooftop-sized bulbs; no swag through heads, no bright bead arc to chair.

### Share, glitter, perf
- Share fallback note is `display:none` until share is attempted: absent in
  end-390.png, present in share-fallback-390.png after the click.
- Glitter is round gold dust; star-glint probability roughly halved in
  bursts, wake and end-card sparkles; wake emission rate trimmed.
- Caps cut (sparks 820→520, glitter 560→420, smoke 36→28, rockets 14→10),
  shell spark counts cut ~40%, finale cadence slowed. Final peaks and the
  headless bench are in play-log.md; finale is no longer at spark/glitter
  cap at quality 1. Headless bench is a software-raster floor only —
  phone fps remains unverified.

## Preserved from earlier rounds
Frame-one destination/chair/hat, no Happy New Year on the start screen, no
clock HUD (altitude only, caps 2,027 m), first-10s teach (liftoff frame),
cloud gate never hard-fails (passive/clumsy stall then pass), passive
finishes keeping fewer than active, personal end-card line variants,
recipient-centred card and share copy, no name prompt, reduced motion
(reduced-mid.png), zero console errors in every capture/play/bench run.

## Honest residuals
- Tower sprite still reads flatter than the painted skyline around it.
- Fallback mode (assets blocked) is flat-shaded by design; chair/hat/guest
  are readable but not house tier.
- Guest is partially behind the balloon cluster mid-arrival (countdown 5);
  fully visible from countdown 2 and at the end.
- House bobs within ~6px of the exact dock point rather than sitting flush.
- Real iPhone touch feel and fps are still unverified; headless synthetic
  play and DSF2 software-raster bench do not prove them.
