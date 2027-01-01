# Slipline 2.5D — round 06 evidence

Build `s20261231-22`, local only. **Not deployed, not committed, nothing staged.**
Render-only round: sim/graph/tuning untouched. Fixes target round-05 REVIEW
P1-1..P1-5 + P2-1..P2-6 (score 8.9) and intro/composite perf.
Capture: `loop/slipline-25d/round-06/capture.cjs`, 390x844 @2x phone
frames + 1280x800 desktop, headless Chromium CPU raster.
Staged frames settle 6 draws first. `/tmp` was 100% full; capture ran
with TMPDIR under round-06 (scratch removed after).

## Root causes found and fixed

- **NYC/Tokyo voids (P1-1)**: root cause — fabric cells intersecting a
  real footprint were painted plain alley fill (42x36m ≈ 118x101px CSS),
  and in dense cities that was nearly every cell, so the claimed
  parking/park/plaza treatment never fired where it was needed. Now a
  shared `drawLot` (surface parking with stalls/car specks, pocket park
  with path + individual shadowed crowns, paved plaza with planters/
  benches/fountain, service yard with loading hatch/dumpsters/crates)
  paints every empty lot AND 2x2 sub-lots in the gaps around real
  footprints in generic cities and Seattle (one treatment kind per
  cell, features re-seeded per sub-lot, muted palette; sub-lots centred
  deep inside a footprint are skipped as hidden bake cost). Buildings
  and roads draw over lots, so only gaps show. Vacant Seattle blocks
  and courtyard notches get lots too; generic fabric roofs get a paved
  apron; ground mottling/joint contrast up. Chennai ground fills the
  same way.
- **Sightline icons clipped (P1-2)**: inset 30→42px, label clamped/
  flipped inward (≥12px from edge), compass corner (top-left) and
  speedometer corner (bottom-right) reserved — markers slide up the
  edge instead of under the dial; sightline marks de-overlap each
  other. Edge markers get the same speedo reserve. Needle frame now
  shows MARKET/WHEEL fully and NEEDLE clear above the speedometer.
- **Bottom pill yield (P1-3)**: yield zone is now the pill's full
  rendered width + sprite half-diagonal, band ± sprite height; yield
  fades to opacity 0 (was 0.32 ghost over the police car). Unseen and
  Chennai frames: pill gone while police sits in its band.
- **Turning taxi/plaza ghost (P1-4)**: slip swing capped to ±2.1m
  (was up to ~6.3m), visual lag cap 0.74→0.52 rad, inside-arc offset
  1.1→0.7m fading to 0 at the junction, lane offset 1.7→1.4m — centre
  stays on asphalt. Seattle fabric no longer draws fake roofs where a
  real footprint sits (the dotted ghost rectangles); those cells are
  ground-plane lots/plaza. Residual: the staged turning still parks
  the taxi at the corner with the rear near the kerb line — that is
  the staged position/camera sweep, not the arc offset; judge in play.
- **Flat slabs / canopy sheets (P1-5)**: any roof >~70px CSS gets a
  clutter floor (4 detail-1 / 6 detail-2) and ≥5 mottling patches, no
  material exception; seam contrast up (membrane/metal/green);
  planted roofs get shadowed canopy clusters with gaps; detail-0
  large roofs get clutter silhouettes and the seam gate dropped
  52→34px at bake scale (dive composites scale-blit up — that gate
  was why intro-5s slabs were flat); landing detail-rebake budget
  raised so detail lands with the car. Parks/canopy lots: darker
  base, spaced individual crowns with gaps and path showing, never a
  filled rectangle (park crown step 6.4→9.6m, radius down).
- **P2**: Needle legs thinner, foot pads small ellipses, cast shadow
  −30% two-step (dynamic + backdrop); police roof word shrunk and
  moved left of the light bar — reads POLICE whole; monorail beam
  toned to road-marking luminance; solar arrays vary rotation/aspect/
  cell count (vector) and pitch/panel/phase (baked), facade tone
  jitter per building; intro fabric gets 430m value-noise + large
  tonal breakup over the quilt; chase cone fill/feather/apex wash
  roughly halved (edge unchanged, fill already occluded by roofs).

## Perf (intro/composites)

- Composites bake at ≤1.6x instead of full DPR: composite memory
  10.9MB → 6.3MB (22 composites), ~36% fewer bake/blit pixels at DPR2.
- Dive: rebake budgets spread (detail 14→8/frame mid-dive, 22 at
  landing), sub-20px low blocks ride the baked layer, detail resident
  from 66px roofs, street/top layers and road micro-detail (edge
  lines, sidewalk ticks, lane dashes, crosswalks) gated until
  sc 1.7 in the dive, car light-pass gradients skipped in the dive.
- Numbers: machine load was heavy all session (load avg ~2.6-3.6 on
  1.5 CPU; other lanes + /tmp full), so absolute ms swung ~2x between
  the three capture runs and are NOT comparable to round 05. First
  run: intro-mid median 176ms (R05 195.2), bake 1.41s (R05 1.84s),
  NYC 65.6 / Tokyo 101 / Chennai 102.2 under load. Final `perf.json`
  is the last, most-loaded run (intro-mid 317, bake 2.91s; mins ~2x
  R05 across the board = saturation, not regression). Extrusion A/B
  parity held in every run. Headless CPU raster does not prove iPhone
  fps: real-device verdict still owed before any ship claim (P0-1
  unchanged).

## Gates

`npm test` in games/slipline: 4/4 pass (syntax+script order+version,
maps/themes, direction matrix, sim deterministic + save isolation).
Page errors: [] in all capture runs.

## Honest residuals for reviewer

- Lot treatments are visible everywhere now, but sub-lot tiling can
  still read regular in NYC/Tokyo stills; palette was muted twice —
  judge whether it reads as city fabric or patchwork.
- Turning-frame taxi rear still near the kerb (staged position).
- Perf absolutes are load-poisoned; only compMB/bake direction and
  A/B parity are trustworthy from this session.
- Needle geography unchanged (643m from playable road).
