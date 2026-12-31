# Lighter realism, round 04 builder notes

Build `l20261230-5`, single file `games/lighter/index.html`, 105,633 bytes
(round 3: 94,144; budget ~120KB). No external assets or deps. Not committed
(coordinator commits). Gameplay, quotes (exact wording, signature visible
in end-390.png), no-clock altitude meter to 2,027 m, countdown, end card,
share/play again unchanged. Ganesh's two round-4 steers are recorded in
`loop/lighter-realism/GOAL.md`.

## 1. More gold glitter

- Ambient dust 70 -> 175 motes (60 under prefers-reduced-motion) in three
  depth layers: far r 0.55-0.95 alpha 0.22-0.52, mid r 0.9-1.45 alpha
  0.36-0.76, near r 1.25-1.95 alpha 0.48-0.90 with a soft gold halo.
  Hue 36-47 (warm gold/amber, never white), per-mote twinkle speed/phase,
  rise speed and sway scale with depth, and x parallax against the house.
  Mid/near motes flare to a 12-16px 4-point gold glint at twinkle peak
  (tw > 0.99), never in the hero zone. Dust is dimmed behind the quote
  band (x0.3), kept-pills row (x0.45), title zone (x0.5) and end card
  (x0.4) so labels/quotes stay clear. Snow cut 36 -> 22 flakes and
  dimmed so glitter does not read as snow.
- Burst glitter: release 20 -> 38 particles, golden collect 26 -> 48,
  size 2.8-8.0, glint fraction 0.18 -> 0.30, life 1.0-2.4s, hue pulled
  toward gold (42). Glints up to 15px at alpha <= 0.8; non-glint
  particles get a streak, halo and bright core dot. On-house alpha x0.18.
- Wake: emit interval 0.075s -> 0.042s, 1-2 particles per emitter, three
  emitters (under house, both sides of the balloon cluster) plus each
  golden balloon, life 1.3-2.5s, glint fraction 0.20.
- Twinkle: background stars warmer gold (#ffe3a1) with glints; rare gold
  glint in warm skyline windows; gold sparkle dots baked into the roof
  snow; window/lantern glow flickers live.
- End card: 26 -> 68 sparkles (30 reduced-motion), about a third of them
  4-point glints (8-15px), the rest 2.2-4.4px amber radial dots; half
  ring the 2027 numerals, a drift sits above/below the signature line,
  the rest at the card edges, none on buttons or over the text lines.
- Glitter cap 260 -> 440. Peaks observed: 179 in mid-390 state, 253
  (test=full), 279 (test=passive), 108 in end-390 state.

## 2. Simpler fireworks

- Ring and crossette deleted entirely: shell table entries, the ring
  geometry branch, the crossette split logic in update, `splitAt` fields,
  and the `?shot=ring|crossette` states are gone (no dead branches).
  Remaining shells: peony, willow, brocade (gold), crackle;
  SHELL_TYPES = [peony, peony, willow, brocade, crackle, brocade] for
  ambient, countdown and finale alike.
- Flash spikes killed: no spike sprite is generated or drawn. The flash
  is a soft hot core (0.34x glow radius) plus bloom at radius
  0.30x shell speed (was 0.55x with spikes to ~0.7x). Burst-strip t=0
  shows a soft core well clear of the kept-pills row.
- Kept: frame-persistence drooping trails, gravity/drag, smoke lobes,
  burst light wash (alpha 0.26 -> 0.36; teal rim on balloons/house is
  visible in end-390.png). Moon-disc star dimming strengthened
  40% -> 16% alpha so trails no longer pierce the moon.
- Cheap round-3 P1s: all shells (coloured peony included) now fill the
  centre with ~38% of stars at 0.18-0.78x rim speed, per-star speed,
  size (0.78-1.25x) and life (0.55-1.35x) variance for ragged edges
  (countdown-390 pink peony, end-390). Rocket trail is one continuous
  tapered gold stream (soft 5.2px pass + bright 2.4px core along the
  same wobbling curve, gradient fade, no segment breaks), emit rate
  220 -> 310/s, bigger gold sparks, thicker persistence stamp
  (rocket-390.png). Skyline layer value steps widened (0.30/0.58/0.94
  alpha, window scale 1.25/0.95/0.65). Balloon speculars vary more
  (0.55-1.4x) and are tinted toward each balloon's hue; gradient no
  longer starts at pure white.

## 3. Realistic house

- Option (a) attempted first: Gemini image helper
  (gemini-nano-banana-2.1, chroma-key cottage prompt) returned
  HTTP 429 Too Many Requests. Per instructions that provider was stopped
  immediately with no retry; no generated asset exists.
- Option (b) shipped: the house is painted once into a 3x offscreen
  sprite (210x200 logical) and drawn with the existing sway/tilt/bob:
  horizontal siding with plank seams, grain speckle and corner boards;
  a shaded side wall plane with its own skewed glowing window; gable
  with vertical boards and round attic window; shingle rows with
  per-shingle value variance on two roof slopes; snow on ridge/eaves
  with drips and gold sparkle; brick chimney with mortar lines, snow
  cap and live soft smoke lobes; curtained warm windows (tree in one,
  glass reflection, sills with snow), arched plank door with wreath,
  lantern, stone foundation and step; warm light pool, cool night
  shade, rim light. Live on top: window/lantern flicker halos, chimney
  smoke, burst-light ridge/eave tint, house glow spill. No sticker
  outline or fringe (house-390.png crop); weights, ropes, labels and
  hit areas unchanged. Ended-state house clamp raised so balloons
  clear the top on desktop too.
- No asset file: everything is in the single HTML (105,633 bytes).

## Performance (honest)

- Caps: sparks 850, glitter 440, smoke 44, rockets 14; ambient dust 175.
- Peaks: end-390 opening 805 sparks / 936 total; test=full 838 sparks /
  253 glitter / 33 smoke / 923 total; test=passive 840 / 279 / 37 / 979.
  Sparks stay under cap; totals exceed it only by glitter+smoke+rockets.
- Bench: `__lighter.bench(60)` finale, 390x844 DSF2, headless Chromium
  software raster on a heavily contended shared VM: avg 491ms,
  p50 433ms, p95 1,067ms, quality shed to 0.45, DPR 1.25, trailRes 0.75.
  That is not a phone GPU; quality >= 0.8 through the finale on a real
  phone is still not demonstrated. Adaptive shedding (particles, glow
  stamps, trail resolution, DPR) and prefers-reduced-motion unchanged.

## Tests (headless Chromium via CDP, 390x844 DSF2 unless noted)

- `?test=full`: phase=ended, released=8, altitude=2,027 m, kept
  hope/laughter/small wins, personal line and end screen present.
- `?test=passive`: phase=ended, released=0, altitude=2,027 m.
- `?auto=1&fast=20`: reached ended, released=8, kept 4 balloons.
- Zero console errors, page exceptions or log errors across every state
  and test above.
- Screenshots are real renders, seed 20261231, existing ?shot= hooks.
  Start composes one distant willow via the burst hook. Burst strip is
  one brocade shell stepped to t=0/0.3/0.7/1.2s, composited with labels.
  End shots stepped 1.1s so the house eases above the card. Quote shot:
  the quote's real 3.6s hold timer was cleared after it showed, because
  the slow headless capture outlasted the fade; the quote state itself
  is the game's own.

## Evidence files

start-390.png, mid-390.png, countdown-390.png, quote-390.png,
end-390.png, house-390.png (crop of the mid state), burst-strip.png,
rocket-390.png, end-desktop.png (1280x800, DSF 1), notes.md.
