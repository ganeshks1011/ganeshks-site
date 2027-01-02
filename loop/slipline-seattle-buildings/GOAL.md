# Slipline Seattle buildings: retail / parking / archetypes (builder loop 4)

Goal: original procedural building archetypes for Seattle Slipline
from ASSETS-SEATTLE.md section 1: low-rise retail blocks with
storefronts, awnings and blade signs; mid-rise podium; parking
garage form (open deck bands, ramp, entry throat, P blade, roof
deck); historic Pioneer Square brick (arched windows, cornice,
fire escape); condo balconies; hotel canopy / porte-cochere;
generic theatre marquee (no copied names/logos); construction
site with tower crane; alleys / service yards (loading doors,
dumpsters, alley ground strips). Registry/data-driven assignment,
2.5D facades stable through turns, no road overlap, readability
at 390px. Render only: no sim, graph, fairness, cone or HUD
change. Seattle only; other cities keep the generic facade.
Local only, no deploy, nothing staged. Touch games/slipline +
this loop folder only.

## Acceptance criteria

1. BUILDING_ARCHETYPES registry: each archetype is data (family,
   level/area gates, district + POI-kind weights, feature flags,
   accent/sign colours, sample size). Assignment is a pure seeded
   function of levels/area/district/nearest-POI-kind/hash, done
   once at bake for real footprints and filler; facade/roof
   painters dispatch on feature flags, not per-building hacks.
   Semantic where data exists: culture POI -> theatre, food/shop
   cluster -> retail, south downtown -> Pioneer brick; form gates
   for parking (large, mid levels), hotel, condo, construction.
2. Facade paint per archetype on the existing world-locked 2.5D
   extrusion: retail storefront + striped awnings + blade sign;
   podium band + cornice; parking deck voids/slabs/columns/ramp/
   entry/P blade; Pioneer arches/cornice/fire escape; condo
   balcony slabs + rails; hotel canopy + lit lobby + blade;
   theatre marquee bulbs + poster cases + blade; construction
   hoarding + unfinished plates + roof crane; service loading
   doors/dumpsters/wall lights. Primary-facade rationing: one
   blade/marquee/canopy/P per building, awnings/balconies capped.
3. Roof paint agrees: parking roof deck stalls/arrows, construction
   floor plate + core + crane (jib inside roof bbox), others keep
   material/clutter paint. Alley ground strips baked on the base
   layer along a rear edge (drain line, dumpsters, loading ticks).
4. No road overlap: protrusions (awning/blade/canopy/marquee/
   balcony/dumpster) stay inside the existing road-corridor clip
   at blit and inside composite pad; alley strips are on the
   road-punched base layer. Composite cache pad + screen cull
   margin cover the max protrusion so nothing clips/pops.
5. Stability/readability: all paint seeded by building hash +
   edge index (no per-frame randomness, no heading rebake);
   detail-0 dive paint unchanged in silhouette; sign glow rationed
   below cones/cars; text only generic P / H glyphs, no brands.
6. Evidence round-01: contact sheet large + 390 via the game's
   own archetype painter (every archetype labelled), 390x844
   gameplay frames (downtown retail/podium, Pioneer south,
   Belltown condo/hotel, waterfront), capture report with
   archetype counts, 0 page errors.
7. Gates: npm test in games/slipline passes incl. new archetype
   assertions (registry complete, Seattle counts every archetype
   > 0, assignment deterministic + gates honoured, protrusion
   within pad, other cities generic). Headless proves state, not
   feel; iPhone verdict owed post-deploy.

## Checkpoints

- [x] Baseline 390 capture + footprint stats.
- [x] Registry + assignment + validation + hooks.
- [x] Facade/roof/alley painters + composite pad/cull.
- [x] Contact + 390 evidence, npm test.

## Score history

| Round | Score | P0 | P1 | Summary | Commit |
|---|---|---|---|---|---|
| 01 | 7.4 | 0 | 4 | Fresh reviewer: 10-archetype registry, seeded semantic assignment, parking/retail/construction legible, no road overlap, other cities generic, 12/12 gates, 0 page errors; P1s archetype identity collapses at gameplay scale, filler hollow-box/awning confetti, pioneer/condo detail noise + sub-visible blades, crane jib past roof bbox + iPhone perf owed. Deploy s20270101-11. | (this commit) |

## Honest remainders (builder, pre-review)

- Assignment is semantic-by-proxy (POI kind, district, form), not
  surveyed building use; a "hotel" may sit on a real office.
  Generic forms only, no copied names, logos or facades.
- Facades are the two lean-exposed walls; rear/alley faces only
  show when heading exposes them. Crane is static (no slew anim).

## Builder round 01 notes

- Registry: BUILDING_ARCHETYPES (10) in src/07-render.js;
  assignBuildingArchetype pure/seeded; stampArchetype at bake for
  real footprints + filler; validateBuildingArchetypes +
  __SLIPLINE__.buildings hooks (keys/label/validate/assign/
  drawSample). Baked Seattle counts: retail 56, podium 17,
  parking 8, pioneer 16, condo 11, hotel 8, theatre 6,
  construction 4, service 4, generic 41 (171 extruded; pier sheds
  excluded as before). Filler: retail 302 / pioneer 160 /
  service 90 / generic 137, paint rationed (no signs, awning
  prob 0.3) after first capture showed striped confetti.
- Painters dispatch on feature flags in facade pane coordinates
  + outward-normal protrusion offset (world-locked, composite
  cache unchanged in kind; pad += protrudePx + crane 26, cull
  margin 8->30). Road-corridor clip still wins; alley strips on
  the road-punched base layer (rear edge, rd>=17, cap 70).
- Self-review fixes from captures: awning depth/stripe tone,
  blade size/position/glyph, marquee face drop + title bars,
  balcony density/slab tone/planter ration, fire-escape light
  steel, parking/construction roof in building-grid frame
  (green corners), crane jib shortened inside roof, 390 sheet
  label overlap.
- npm test 12/12. Capture 0 page errors. Local only.
