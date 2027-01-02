# Slipline blockers2 — builder lane 2

Repo `~/workspace/ganeshks-site`, game `games/slipline`. Lane-1 and
other-lane uncommitted changes preserved. **Nothing committed, staged,
or deployed.** Local server (127.0.0.1:8973→8974→8975) restarted after
edits before each after-capture; screenshots at 390×844 DSF2 via
`capture.cjs` in this folder. Evidence in `evidence/` (`before-*`,
`after-*`, `capture-*.json`). Honest self-scores, no 9 claimed;
independent reviewer + Ganesh iPhone verdict still owed.

## 1. Sydney tuning — 8.0/10 (sim evidence, not device)

Diagnosis: Sydney L2/L4 had `null` CITY_TUNING overrides, inheriting
full-pressure defaults while L1/L3/L5 were eased — that was the wall
and the inversions. Human-proxy sim (degraded driver, seeds
101/202/303, 12 runs/cell, `loop/slipline-human-tuning/evidence/
sim-table.mjs`), Sydney only in `src/02-tuning.js`: new L2 and L4
overrides, L3 `detectMult` 0.55→0.50.

| Level | Before escape | After escape | After median |
|---|---|---|---|
| L1 | 83.3% | 83.3% | 90.4s |
| L2 | 25.0% | 66.7% | 69.9s |
| L3 | 50.0% | 58.3% | 74.6s |
| L4 | 0.0% | 50.0% | 70.0s |
| L5 | 25.0% | 25.0% | 73.7s |

Monotonic, all inside bands (L1 55–95, L2 45–85, L3 35–75, L4 30–70,
L5 15–55), medians ≤90s except L1 90.4s (band ≤95s). Evidence:
`evidence/sydney-baseline.json`, `sydney-after.json`, sweep logs.
Caveats: 12 runs/cell = 8.3pt granularity; L3 detect is cliff-sensitive
(0.45→75%, 0.52→41.7% in sweeps); human-proxy is not Ganesh's thumb.

## 2. Fabric seam structural — 8.0/10

`fabricParcelPlan(bx,by,step)` in `src/07b-graphics.js`, applied at all
12 city backdrop call sites (`07d`–`07o`): ~16% merged double-length
blocks (next cell skipped), ~14% split half parcels with alley gap,
secondary street lattice (hashed row/column bands shrink parcels,
continuous ~18m street gaps both axes), singles vary width/height.
Plan metrics (`fabricStats`, gated): width CV 0.41, merge 0.123,
split 0.125, street 0.187, skip 0.154.

Pixel seam metric (`seam-metric.py`, `evidence/seam-metric.json`,
far band vs detail band of district screenshots): edge-energy ratio
Delhi 0.595→0.589, Bengaluru 0.220→0.208, Paris 0.532→0.525;
luminance delta roughly unchanged. **Honest read: structural variety
is real in the far band (merged lengths, street gaps visible in
after-district shots) but the pixel seam metric did not improve** —
far band is still lower-detail by LOD design. Not a 9; seam remains
traceable on close inspection, less uniform than before.

## 3. Tokyo / Chennai identity — 7.8/10

Tokyo (`07k-tokyo.js`): neon centre speckle replaced with vertical
sign fins on parcel edges in Ginza/Shibuya/Shinjuku (threshold
0.88→0.76), halo + core, existing neon palette. Chennai
(`07g-chennai.js`): stepped terracotta roof tiers (3 concentric
strokes + cream centre) on ~16% of parcels; blue direction-board
band with white tick in Anna district. District + gameplay
before/after screenshots in evidence. Identity reads stronger at
district scale; gameplay was already the stronger scale. Far band
still generic in places — capped honestly below 8.5.

## 4. Car materials — 8.2/10

Shared painters, all 48 registry models (`after-cars-sheet.png`):
cylindrical paint falloff (lit crown .17, lower flank −.38), clearcoat
band .09→.15, glass sky gradient (`#42607f`→cabin→`#070d16`) +
diagonal sky-reflection bands clipped to glasshouse, chrome window
frame .08→.42 alpha, alloy rim face `#c2cedd`→`#93a5ba` + sidewall
ring, contact shadow layers deepened (.38→.45 core). Chrome
beltline was raised then **reverted to the gated
`rgba(150,170,196,.16)`** after the vehicle-registry gate rejected
it (prior reviewer P1: not a white outline) — gate kept, not edited.
Headlight pools unchanged in shape, read attached on sheet and in
traffic shots. Roof TAXI/POLICE plaques still readable; no white
slash across glass.

## Reviewer P0 fixes

- **Stale toast**: root cause — `startLevel` made a new `G` with
  `toastUntil:0` but the toast element stayed `.on` (expiry only ran
  when `toastUntil` was set). `clearToast()` added
  (`06-sim-levels.js`), called in `startLevel`, on expiry, and in
  `toMenu()` (`08-input-ui-save.js`). Fresh recapture: clean-pass and
  yield both `toastOn:false`, empty text. Gated in tests.
- **Body separation**: radial caps (10.5/11.5m < 16.2m car length)
  replaced with oriented joint relaxation (`07-render.js`):
  all police/ambient offsets solved together per position signature
  (cached for lights/body/cone passes), player fixed, aligned
  nose-to-tail pairs separate longitudinally, others on smaller
  penetration axis, cap 44m. Per-car relaxation was tried first and
  cancelled in chains (middle car pushed both ways) — joint solve is
  the fix. Caterpillar: oriented clearance +0.39m worst pair
  (before: centre spacing 9.21m, bodies merged); 4 police + taxi now
  distinct readable bodies. Traffic: clean pass contact false
  gap 1.95 lat 8.74; yield contact false gap 2.79 lat −9.58, bodies
  side by side, no half-width interpenetration. Render-only; sim
  contact/tuning untouched.
- **Cone blob**: fill alpha scaled by `max(0.45, 1/sqrt(stack))`
  when multiple police cones overlap; cone apex offset by separation
  so cones stay attached to separated bodies. Still a strong red wash
  in the 4-police stack — reduced, not subtle. Honest P2 remains.
- **Homepage**: `#carPreview` moved out of `#heroCard` into its own
  row (Paris taxi no longer overlaid on Seattle hero); hero aspect
  16/8.2→16/9.4, object-position 30%; `#mapRow` margin-top auto→10px.
  Dead gap hero→map 181px→76px including the 52px preview row
  (~14px true empty). Locked level numbers: opacity .34→.62, explicit
  `#aebdd2` colour — numbers + locks readable in grid shot.
- **Poster EXIT**: ring 88px→118px diameter at (919,415) on the
  police→taxi diagonal, glow widened, EXIT pill scaled; static
  1200×630 + animated GIF/WebP + square thumb regenerated
  (`build-poster.py`, base = round-04 real capture, key-art marker
  overlay) and installed to `games/slipline/share/`.

## Tests

`npm test` in `games/slipline`: **44/44 pass** (`evidence/npm-test.log`).
New gate `blockers2: fabric plan, oriented separation, toast, Sydney`
covers plan metrics, Sydney L2/L4 overrides present/eased, nose-to-tail
oriented clearance, toast cleared on startLevel, cone stack scale,
preview outside hero, locked opacity. First full run failed 1
(chrome beltline gate) — fixed by reverting chrome, rerun green.

## Perf note (device unprovable)

Headless bake/frame behaviour says nothing about iPhone perf.
Separation joint solve is ≤~17 entities, 48 relaxation iterations max
with early exit, cached per position signature — trivial arithmetic,
but **device fps/feel is unprovable here and owed from Ganesh's
iPhone**, as are Sydney difficulty feel and fabric seam judgement at
real size.

## Files changed (this lane, uncommitted)

`src/02-tuning.js` (Sydney), `06-sim-levels.js` (clearToast),
`07-render.js` (separation, cone, materials), `07b-graphics.js`
(fabric plan/stats), `07d`–`07o` (fabric call sites; `07k`/`07g` also
identity), `08-input-ui-save.js` (toMenu toast), `index.html`,
`styles.css`, `tests/gates.test.mjs`, `share/` poster outputs.
Other dirty files in the tree are lane-1/other lanes, untouched.
