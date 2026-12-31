# Lighter realism, round 01 builder notes

Build `l20261230-2`, single file `games/lighter/index.html`, 73,781 bytes
(was 43,644; budget ~120KB). No external deps. Not committed (coordinator
commits code + evidence + review together).

## What changed

### Real fireworks (was: flat dot bursts only at countdown/end)
- Rockets climb from behind the rooftops with a flickering gold spark
  trail, slight wobble, and a glowing head, then burst at target.
- Shell types as a data table (`SHELLS`): peony (some with a gold or
  neighbouring-hue inner heart), willow, brocade (willow + crackle),
  crackle (delayed white micro-pops at star death), ring (tilted
  ellipse), crossette (stars split into four).
- Star physics: gravity + exponential drag, so trails droop like willow
  shells; streaks drawn along velocity, not dots. Stars are born
  white-gold hot (HSL lightness ~93%) and cool through their hue to a
  deep ember (~36%), with late-life flicker/twinkle.
- Additive bloom via pre-rendered glow sprites (`drawImage`, no
  per-particle gradients), a white-gold burst flash, and a second
  low-alpha flash wash over roofs/clouds/house so burst light
  illuminates the scene.
- Lingering smoke haze: soft tinted puffs per burst that expand, drift
  with wind, and fade over ~4-6s.
- Ambient distant fireworks during title (every 3-5.5s) and play
  (every 4.5-7.5s): smaller, dimmer, fewer stars, biased to the sides.
  Countdown launches a rocket per number; finale opens with two shells
  plus staggered rockets, then a shell every ~0.6-1.2s.

### Glitter more
- Ambient gold dust (78 motes, 34 reduced-motion) drifting up, twinkling,
  occasionally flaring into a 4-point glint.
- Release/collect bursts are now gold streaks + 4-point sparkle glints.
- A slow glitter wake trails the house and any golden balloon.
- Brightest stars glint; skyline windows twinkle; end card has subtle
  CSS gold sparkle points. Glints were toned down twice after screenshot
  checks (first pass read as stickers).

### Light and materials
- Balloons: shaded body (highlight to deep rim), warm rim light,
  specular highlight + dot, underside shade, translucent edge glow.
- House: warm light spill halo, pool of light below, window glow halos
  with a gentle flicker.
- Skyline atmospheric depth: far layer lighter/hazier, near layer dark,
  haze band at the horizon, buildings extend to the bottom (no seam
  bands when the city recedes). Drifting soft clouds for burst light to
  catch. Layered moon halo. Vignette grade (shed first at low quality).
- Desktop end screen: house target Y is clamped so the balloon cluster
  is never clipped at the top on short/wide screens.

### No clock (Ganesh steer)
- The DEC 31 / 11:00 PM clock pill is gone. Replaced with a rise meter:
  gold sparkle icon, altitude in metres (0 to 2,027 m), thin progress
  bar. No time-of-day copy anywhere (title, share text, comments
  checked). The final 10..1 countdown and HAPPY NEW YEAR 2027 ending
  stay as the celebration moment.

### Quotes (Ganesh steer, exact wording/attribution, only these five)
- End card signature under HAPPY NEW YEAR 2027, above the personal
  line: "May you travel light and carry what matters." (serif italic).
- In-game moments, upper third below the HUD, soft gold/cream serif
  italic with smaller letterspaced attribution, fade in/out over
  ~4.5s, pointer-events none, max one at a time, each at most once
  per run, skipped if another is showing, cleared at countdown:
  - first fear/worry release: Rilke, "Just keep going. No feeling is final."
  - catching Hope: Dickinson, "Hope is the thing with feathers."
  - releasing perfect: Cohen, "Ring the bells that still can ring. Forget your perfect offering."
  - releasing regret: Anne Shirley, "Tomorrow is a new day with no mistakes in it yet."
  - catching Courage: Anaïs Nin, "Life shrinks or expands in proportion to one's courage."
- They fire in `?auto=1` and `?test=` paths (DOM only, no gameplay
  effect). Verified in a `?test=full` run: quotes shown were
  anne, rilke, cohen, dickinson (courage was not caught that seed).
- `?shot=quote` added for evidence; `quote-390.png` shows the Cohen
  moment. `mid-390.png` also caught the Anne Shirley quote firing
  contextually on the regret release in the shot setup.

### Gameplay unchanged
Drag steer, tap weights, golden balloons, countdown, end card, Send to
someone, Play again, passive finish. Hooks kept: `?auto=1`, `?seed=`,
`?shot=hint|mid|countdown|end` (extended: `burst`, `quote`), `?test=`.
New hooks: `__lighter.pause/resume/burst/launch/stats/bench`.
`?test=` output now reports `altitude=` instead of `clock=`.

## Performance
- Caps: sparks 1,150; glitter 260; smoke 60; rockets 14.
- Adaptive quality from frame-time EMA (50-frame warmup excluded):
  quality 1 -> 0.7 -> 0.45 sheds shell star counts, glitter emission,
  spark glow passes, smoke density, vignette, and finally pixel ratio
  (DPR cap 2 -> 1.25). Reduced-motion: ~55% shell stars, half glitter,
  ambient interval x1.8, less dust/snow, no shake (as before).
- Measured peaks (headless, finale/test runs): sparks hit the 1,150 cap
  in the opening volley; peak total particles ~1,250; glitter peak ~82;
  smoke peak 60 (cap). Typical play is far lower (mid-shot: 97 sparks,
  73 glitter).
- Frame timing method: `__lighter.bench(150)` runs the real frame loop
  in the ended/finale state and records rAF deltas. Headless Chromium
  here is software raster on a shared VM (load average 6-7 during the
  later runs), so these are a floor, not a phone GPU:
  - Best run (DSF 2, 390x844): avg 67.6ms, p50 66.7ms, p95 183ms,
    quality adapted to 0.45, DPR dropped to 1.25.
  - Later runs under heavier VM contention: DSF 2 avg ~395-448ms,
    DSF 1 avg 180.6ms. Variance tracks machine load, not code changes.
  - Needs a real iPhone check for true frame rate and feel; the
    adaptive path is the safety net if a device struggles.

## Tests (headless Chromium, 390x844, deviceScaleFactor 2 unless noted)
- `?test=full`: phase=ended, released=8, altitude=2,027 m, personal
  line and share note present, end screen shown. Zero console errors.
- `?test=passive`: phase=ended, released=0 (passive player finishes).
- `?auto=1&fast=20`: reached ended, kept balloons collected.
- All screenshot states rendered with zero console/page errors.
- Screenshots are real renders; start/mid shots compose one distant
  willow via the burst hook so the ambient firework is mid-burst in
  frame (ambient timing is otherwise random). Burst strip is one
  brocade shell (`?shot=burst`, frozen) stepped to t=0/0.3/0.7/1.2s,
  clipped and composited side by side with labels.

## Evidence files
start-390.png, mid-390.png, countdown-390.png, quote-390.png,
end-390.png, end-desktop.png (1280x800, DSF 1), burst-strip.png,
notes.md (this file).
