# Lighter realism, round 05 builder notes

Build `l20261230-6`. `games/lighter/index.html` 110,616 bytes (budget
~120KB) plus `games/lighter/house.webp` 77,392 bytes (budget <300KB).
Not committed or staged (coordinator commits). Gameplay, exact quotes,
signature "May you travel light and carry what matters.", no-clock
altitude to 2,027 m, countdown, HAPPY NEW YEAR 2027 end card,
share/play again, caps/adaptive quality and reduced-motion unchanged.
Gemini was not called (round-4 HTTP 429 hard stop respected).

## 1. House: generated raster shipped (P0-1)

- Generated with the media image tool (1536x1536): original cozy
  cottage lifted by glossy balloons, ropes, warm lit windows, wood
  siding, snow-dusted shingled roof, brick chimney, night lighting,
  three-quarter view, isolated on solid pure black, no text/people.
- Alpha extraction: near-black pixels connected to the image border
  are background (flood-fill connected components, so dark interior
  detail survives), 1px erosion to kill fringe, gaussian-feathered
  alpha, trimmed to 1215x1443, night-graded in the asset (cool blue
  ambient multiply, slight exposure down), resized 560x665, WebP
  q84 = 77,392 bytes. No white fringe or sticker outline in
  house-390.png / mid-390.png.
- Integration: preloaded (`<link rel=preload>` + Image), drawn
  218x259 logical px bottom-anchored at houseY()+54 under the
  existing sway/tilt/bob. Soft radial contact shadow under the
  foundation, warm flickering window/lantern glow overlays at the
  painted glass positions, chimney smoke as soft diffuse lobes from
  the chimney top drifting up-right behind the balloon cluster
  (occluded = depth), glitter wake emitters moved to the foundation
  and cluster sides. Weight ropes now meet the foundation; weight
  positions, labels and hit areas unchanged.
- Fallback: if house.webp fails to load, the round-4 procedural
  painted house + balloon cluster renders instead, with a feathered
  blue night-grade overlay. Verified by aborting the asset request
  in headless Chromium: game plays, procedural hero renders, zero
  errors.

## 2. Finale/countdown bursts (P0-2)

- Peony rebuilt to willow's standard: 168 stars, speed 216, gravity
  152, drag 1.18, life 2.0-3.1s, so trails droop and bend before
  they die. Crackle likewise (104 stars, gravity 128, drag 1.12).
  Shell types unchanged: peony, willow, brocade, crackle.
- No ruler spokes: strong angular jitter, a tangential velocity
  component per star, per-star curl (velocity rotates +-0.28 rad/s),
  and wide per-star speed (0.24-1.04x rim, outliers to 1.18x),
  life (0.45-1.45x), size (0.62-1.40x), brightness, gravity, drag
  and trail-length variance. Heart stars cut to 14% and hue-shifted
  (+16-30) instead of gold, so a pink peony is pink throughout.
- Continuous trails: persistence layer stamps a soft wide pass plus
  a saturated core pass along each star's real prev->now segment
  every sim step (tau 0.25s); countdown-390.png (t~0.7s) and
  end-390.png show filled, drooping, continuous trails, iterated
  over three captures until the acceptance frames themselves passed.
- No blown cores: star colour starts hot gold/coloured (lightness
  cap 84, saturation from 52%), heads are smaller and coloured
  (lightness cap 82), flash radius/alpha roughly halved, glow and
  glint sprites have no white centre, and additive stacking is
  capped near the burst origin (alpha scales with distance from
  origin inside 42px). Cores stay gold/pink/blue in the captures.
- No traced rim: balloon rim stroke and house ridge/eave stroke
  deleted. Burst light is only a diffuse gradient wash (alpha
  0.19 peak, larger radius) over the hero.
- Smoke visible: 5-8 lobes per shell, alpha 0.15-0.24, radius
  52-134px, life 3.4-4.8s, drawn over the trails so the haze reads
  in finale frames (end-390, burst-strip t=1.2s).

## 3. Rocket, glitter, supporting cast (P1)

- Rocket: one continuous tapered gold ribbon (6px soft pass + 2.6px
  core, gradient cooling head->tail, deep gold, never white), gold
  head, scattered falling sparks with lateral spread, persistence
  stamp underneath (rocket-390.png).
- Glitter: ambient dust clustered around six density centres with
  real voids, per-mote alpha falloff, far layer dimmed further;
  every glint/glow/end-sparkle colour is warm gold (white centres
  removed from sprites and CSS). End-card sparkles have hard
  exclusion zones: top corners, side columns flanking the title,
  bottom edge strip only; nothing on eyebrow, title, signature,
  personal line or buttons (end-390.png). Canvas dust/glitter also
  dimmed to 12-15% behind the end card.
- Skyline: city now recedes downward and shrinks with altitude
  (was a striped wall filling the countdown lower frame); stepped
  rooflines, wider building tone steps, windows varied in width,
  height, alpha (power curve) and warmth, fewer but some larger
  lights, stronger horizon haze.
- Moon: cooler, dimmer, stronger limb/terminator shading, weaker
  halo. Balloons (golden + fallback cluster): deeper night gradient,
  feathered underside + bottom shade, larger hue-tinted speculars
  varied per balloon. Chimney smoke soft and diffuse (above).
- Quote zone: burst centres pushed wider while a quote is up, and
  spark alpha cut to 30% inside the quote band so trails cannot
  cross the text; quote block narrowed/moved for kept-pill and moon
  clearance (quote-390.png, burst clear of the text).

## Performance (honest)

- Caps unchanged: sparks 850, glitter 440, smoke 44, rockets 14;
  ambient dust 175 (60 reduced-motion).
- Peaks: test=full 843 sparks / 270 glitter / 44 smoke / 912 total;
  test=passive 850 / 260 / 44 / 906; end-390 state 322 sparks;
  bench finale 772 sparks / 946 total. Sparks and smoke reach their
  caps in the finale; totals exceed the spark cap only by
  glitter+smoke+rockets, as before.
- Bench: `__lighter.bench(30)` finale, 390x844 DSF2, headless
  Chromium software raster on a contended shared VM: avg 1,031ms,
  p50 1,050ms, p95 1,683ms. That is far worse than round 4's 491ms
  on the same kind of VM and is not a phone GPU; it does not prove
  phone performance either way. Adaptive shedding is unchanged and
  did engage in the auto run (quality shed to 0.45, DPR/trailRes
  reduced). Real-device finale frame rate at quality >=0.8 remains
  undemonstrated; the extra smoke lobes and peony stars are the
  main added cost and are the first thing quality shedding trims.

## Tests (headless Chromium, 390x844 DSF2 unless noted)

- `?test=full`: phase=ended, released=8, altitude=2,027 m, kept
  hope/small wins/curiosity, personal line and end screen present.
- `?test=passive`: phase=ended, released=0, altitude=2,027 m.
- `?auto=1&fast=20`: reached ended, released=8, kept 5 balloons.
- Asset-blocked fallback and prefers-reduced-motion (dust 60) runs
  pass. Zero console errors, page exceptions or log errors across
  every capture, test and verification run above.
- Screenshots are real renders, seed 20261231, existing ?shot=
  hooks. Countdown/end hooks step further into the burst (t~0.7s)
  so the acceptance frames show drooping trails; the countdown
  number lands on 3. Burst strip is one brocade shell at
  t=0/0.3/0.7/1.2s. Quote shot clears the quote's real hold timer
  after it shows, as in round 4.

## Evidence files

start-390.png, mid-390.png, countdown-390.png (fixed pink peony,
mid-burst), quote-390.png, end-390.png (finale bursts, smoke haze,
glitter exclusion), house-390.png (close crop from mid state),
burst-strip.png, rocket-390.png, end-desktop.png (1280x800, DSF 1),
notes.md.
