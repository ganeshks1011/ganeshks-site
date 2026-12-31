# Round 7 builder notes — build l20261230-8

Story: "They saved you a spot." Visuals: realistic clouds/fireworks/bottom
elements per Ganesh's iPhone steer. No Happy New Year on the first screen;
the greeting is revealed only after the countdown.

## What changed

Story/mechanics
- First screen: "They saved you a spot." / "Your house is too heavy to lift."
  / "Try to lift off", small "Lighter · Let go. Rise." eyebrow, tiny lit
  rooftop destination with waving figures and an empty chair with a party
  hat visible frame one (start-390.png), growing as you rise (rooftop is
  the progress bar; altitude pill fades late). Window silhouette looks up.
- First 10s teach by action: 2.2s try-lift strain/sag with taut ropes and
  tilt (liftoff-390.png), then hint "Tap what you don't need to bring."
  First drop dissolves into stars, lights a window below, house surges,
  silhouette raises hands, first golden pair arrives early.
- Golden balloons spawn in opposite-side pairs (4 pairs max); keeping is a
  choice, the unchosen one drifts away. Kept balloons attach to the house
  and add string lights; kept chips removed from HUD.
- Middle turn: cloud layer + gate at 52% (pass with <=3 weights, never a
  hard fail; gate eases over time, help balloons arrive after first drop),
  lantern wave + "They can see you.", neighbour cottages with weights
  attached + "Oh. Everyone's carrying something." (story-390.png,
  cloud-390.png shows the gate line).
- Ballast tradeoff: dropping everything makes steering wilder.
- Arrival is playable: steer into the landing spot during countdown,
  "Tap to join in" prompt (auto-continues if ignored), string lights
  connect house to rooftop in sequence, welcome glow over the figures,
  chair-pat glow + "Your spot's still there." (climax-390.png,
  arrival-390.png). Remaining weights stay hanging through the countdown;
  on the end screen the remaining bag sits beside the chair.
- Ending card: HAPPY NEW YEAR 2027 / "Some people make the year lighter
  just by being in it." / "Thank you for being one of them." / signature /
  personal line (first drop, max 3 kept, still-carrying). Variants
  verified: dropped nothing -> "I brought it all with me. They made room
  anyway."; collected nothing -> "I kept: getting here." Buttons
  [Send to someone who saved you a spot] [Play again]; share text is
  recipient-centred. "compare" renamed "comparing". All literary quotes cut.
- Share hook: title/og "They saved you a spot — Lighter", og:image
  preview.jpg (1200x630, composed from the painted assets, 95,801 bytes),
  Happy New Year 2027 kept in the description only.

Visuals
- Firework trails: age-gated (young stars are bright heads with near-zero
  trail), flicker no longer baked into the persistence layer (that was the
  bead-string root cause), origin suppression on trails only, wider
  per-star speed/curl/gravity/drag variance. burst-strip.png: t=0.15s the
  shell is only faint heads (honest weakness, reads clearly from t=0.3s),
  no hub spokes at t=0.3s, continuous drooping strokes at t=0.5/0.7s.
  Green shell hue removed. Rocket is one wider deep-gold ribbon with
  flickering spark falloff (rocket-390.png).
- Clouds: generated volumetric night cumulus sprite with alpha
  (cloud.webp), ambient drift/parallax, storm cloud occludes the house
  with internal lightning glow and a faint branching discharge, no flat
  bolt (cloud-390.png). Procedural puff fallback.
- Bottom elements: weights are painted canvas sandbags with rope/knot and
  tint/size variance, labels legible (bottom-390.png); golden balloons use
  hero specular/rim; skyline has atmospheric perspective (lighter/bluer
  far layer), antennas with beacons, window-glow variance; moon darker
  with maria, craters, limb/terminator shading.
- House alpha cleaned (erased-background smudges inside the balloon
  cluster removed, verified on magenta and sky composites during the
  build; house-390.png crop shows sky through the cluster) plus soft
  contact shadow under the foundation. Burst tint capped so balloon hues
  shift without identity change. End-card glitter deep gold with widened
  text exclusion (end-390.png, end-desktop.png).

Assets (all under games/lighter/, preloaded, procedural fallbacks)
- house.webp 98,930 B (existing asset, alpha cleaned in place)
- cloud.webp 41,000 B, sandbag.webp 17,130 B, rooftop.webp 96,148 B:
  generated originals on black, alpha extracted from max channel and
  un-premultiplied to avoid dark fringe, trimmed/resized, WebP.
- preview.jpg 95,801 B (share image only, not loaded by the game)
- index.html 142,059 B (grew with story/mechanics; over the old ~120KB
  single-file budget, reported honestly)

## Capture method

Headless Chromium shell via CDP, file:// URL, seed 20261230, 390x844
DSF2 (desktop 1280x800 DSF1), deterministic ?shot= states. Zero console
messages across all screenshot states, tests, fallback and reduced-motion
runs in the final capture.

## Play (see play-log.md / play-log.json)

Scripted personas with synthetic PointerEvents + fixed-timestep stepping:
- active: 55s, released 8, kept 5, countdown 48.75s, joined by tap,
  longest event gap 14s, 0 accidental releases.
- clumsy: 83s, released 3, still carrying 5, kept 3, gate time 49.3s,
  drag-from-weight caused 0 accidental releases, still arrived.
- passive: 91.5s, released 0, still carrying all 8, kept 4, gate eased,
  personal line "I brought it all with me. They made room anyway."
First play pass found passive-kept-8 vs active-kept-1 and a 28s active
event gap; both fixed and re-played (details in play-log.md).

## Tests / perf (honest limits)

- ?test=full: ended, released 8, altitude 2,027 m. ?test=passive: ended,
  released 0, dropped-nothing line. Personal-line variants verified.
- ?auto=1 realtime in headless only reached 397 m in the polling window:
  the VM software-raster frame rate plus dt clamp makes realtime auto
  completion unverifiable here; auto logic itself is exercised by the
  persona/step runs. Not claimed as passed realtime.
- Particle caps sparks 820 / glitter 440 / smoke 36 / rockets 14; observed
  peaks in tests: sparks 820, glitter 412, smoke 36, total 873.
- Bench (finale load, 390x844 DSF2, headless software raster): avg
  847ms/frame over 23 frames. This is the VM floor, not a phone GPU;
  earlier runs in the same session ranged 481-957ms with VM contention.
  No phone-perf claim is made.
- Fallback (all four webp assets blocked): procedural house, rooftop
  figures/chair, sandbags render, zero console errors (fallback-mid.png).
- Reduced motion: dust 60 vs 175, peak total 226 (reduced-mid.png).

## Known weaknesses for the reviewer

- Burst t=0.15s shell is very faint; it reads from t=0.3s.
- Destination on frame one is small (by design) and partly behind the
  subtitle/moon; chair and figures are discernible at DSF2.
- Lightning discharge still has a slight zigzag read in a still frame,
  though it is faint and inside the cloud.
- index.html size grew; no commit/push by builder.
