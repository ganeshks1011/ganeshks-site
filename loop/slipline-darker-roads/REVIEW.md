# Slipline darker roads/buildings + police lettering fit

Build: s20270101-43 -> s20270101-44. Builder self-review (depth-2
subagent, cannot spawn the independent reviewer; parent to review).
Evidence: same staged scene (L3, forceScenario "seen", bake waited
to done, 90 settle draws) at 390x844 in Seattle, Paris, London,
before/after; police lettering contact sheet, all 15 police models
at sc 4.6. Capture: `capture.cjs` (OUT=evidence-before/after,
SHEET_ONLY=1 for the sheet alone).

## What changed

- `src/07-render.js`
  - `WORLD_DARK` + `darkHex` + cached `satPal()`: every city's
    palette drops one value step in one place. Factors: asphalt
    0.62, sidewalk 0.72, ground 0.76, roofs 0.80, veg 0.85,
    water 0.92. Hex in/out (desatHex/shadeHex parse hex).
    Seattle asphalt #2e343d -> #1d2026, sidewalk #767d86 ->
    #555a60, roofs e.g. #aaa49a -> #88837b. Paris asphalt
    #2a2723 -> #1a1816, sidewalk #a89c88 -> #797062, roofs
    #96a2ae -> #78828b. London asphalt #20242c -> #14161b.
  - `facadeColour`: shade x0.68, lit lift 34/18/4 -> 20/10/2,
    channel caps 238/238/242 -> 192/192/198. Also parses hex
    facadePalette entries (London was NaN -> invalid fill).
  - Headlights: beamAlpha base player 0.36 -> 0.44, police
    0.30 -> 0.38, ambient 0.26 -> 0.30, cap 0.58 -> 0.66.
    Pool alpha player 0.34/0.16 -> 0.46/0.24, police
    0.30/0.14 -> 0.40/0.20, radius L*0.95 -> L*1.05.
  - Police lettering: new `carWord(text,cx,cy,maxW,maxH,fill,
    halo,flip)` measures and shrinks font to fit an in-body box.
    Root cause of cut text: flank words were centred OUTSIDE the
    body edge (by0-Wd*0.045..0.07) at fixed size, half the word
    off the car (NYPD, Sydney, London, Pondicherry, Tokyo).
    All flank/hood/roof words now go through carWord inside
    their band/panel/door, maxW 0.40L flank (clears wheel
    arches), halo over checker/stripe bands. Delhi/Bengaluru/
    Chennai: white roof panel + POLICE, 112 clear on rear deck
    (was merged with plaque), glyph bars Wd-scaled on hood
    (was fixed px, wider than the car). Roof plaque clamped
    inside both bumpers.
- `src/07b-graphics.js`: `gfxWorldPass` starts with one
  rgba(4,8,18,.13) world grade fill, before cone edge/EXIT/cars
  (drawn after, untouched); catches city backdrop painters the
  palette cannot reach. One fill, no shadowBlur, no blend mode.
- `index.html`: version tag s20270101-44.
- `tests/gates.test.mjs`: gates for beam strength, per-theme
  asphalt/sidewalk/roofs darker + hex, lit facade under cream
  cap, carWord exists, no flank word centred outside body edge.

## Scores (builder, blunt)

- Seattle gameplay: 7.8 -> 8.5. Roads/buildings a step darker,
  pool/beam clearly brighter, cone/HUD/signs/player readable,
  not murky. P2: waterfront piers stay tan (backdrop painter,
  grade only dims them).
- Paris gameplay: 7.5 -> 8.2. Cream facades now warm mid-tone,
  roofs/roads darker, pool pops. P2: big tan backdrop slab at
  right still bright (Paris backdrop bake fill, untouched file
  in another lane); grade dims it only slightly.
- London gameplay: 7.6 -> 8.3. Facades now parse (hex palette)
  and sit darker; Battenburg flank word inside the band.
- Police lettering sheet: 5.5 -> 8.4. Before: flank words half
  off the car on 5 models, 112 merged with plaque, glyph bars
  wider than the car. After: every word whole and inside the
  body on all 15 models. P2: right-flank words still touch
  wheel-arch paint at the ends; glyph bars small at gameplay
  size (decorative).

## Perf

No per-frame shadowBlur added; one full-screen fill in the world
pass, palette transform cached per theme, carWord measureText
only for police words (few per frame). Headless draw medians
(rebake noise dominates, not a clean A/B): Seattle 7.3 -> 9.0ms,
Paris 74.5 -> 22.2ms, London 11.0 -> 6.2ms.

## Tests

`npm test` in games/slipline: 34/34 pass.

## Remaining

- Real iPhone check: darkness/pool feel, lettering at gameplay
  size (sheet is closeup sc 4.6; gameplay flank words ~4px).
- Paris tan backdrop slab: darken in the Paris backdrop bake
  when that file is free.
- Independent reviewer pass still owed (builder self-review
  only, depth-2).
