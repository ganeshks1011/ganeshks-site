# Slipline Tokyo assets (city 9/13) + London P1 fix

Goal: Tokyo recognisable in top view and intro hold — Tokyo Bay +
Rainbow Bridge + Odaiba SE, Sumida east, generic Skytree-form
lattice (634) east of the river, orange/white Tokyo Tower-form
lattice (333) SW, Shibuya scramble west, Imperial Palace green +
moat, Hibiya, Shinjuku cluster, Asakusa roof, Ginza clock/dept
store/Kabukiza/Forum/station domes in-graph. Solid indigo koiai
taxi with generic roof lantern + red vacant sign + green plate.
Tokyo police accurate black-and-white two-tone, red bar only,
prefecture flank text, roof number, no crest. Japanese signs
(inverted 止まれ/STOP triangle, blue one-way, no-entry, 40 roundel,
bus/taxi/subway/koban/vending/guide), yellow centre lines, zebra +
diamond markings, horizontal signal heads, left-hand traffic, km/h.
Buildings: Ginza flagship, dept store, narrow signage, Marunouchi
tower. Trains (green/blue band), green/cream bus, ambient indigo
taxi, kei car. Seam: 128m feather, ground tone matched, signs
culled on bay/river/palace/Hibiya/scramble, filler culled on
green/water. No operator logos/crests/brand marks; generic forms.

London P1 (crop/deadband/STOP) fixed first: portrait 2400x4700
intro frame (was near-square 2700x3200 with top/bottom dead bands),
twin towers/Shard/St Paul's/Buckingham/Hyde pulled inside with
validator crop margins, backdrop extended N/S with parks/arterials,
US STOP octagon replaced by give-way in London (and Tokyo) shared
furniture; validator requires yield, forbids stop.

## Score history
- Round 01 builder self-check: 8.0/10, no P0 found in 390px
  evidence (intro hold/mid/landing, bay, Skytree, Shibuya, Tower,
  Ginza signs, train, taxi+police; London intro recaptured).
  Fixes during round: hero crop margins (scene-true radii),
  neon speckle toned, filler culled off palace green, Shibuya
  panels + Ginza slabs shrunk, zelkova canopy halved.
  Independent reviewer + real-iPhone verdict owed (depth-2
  builder cannot spawn reviewer). Gates 28/28.
- Round 01 independent reviewer: 6.2/10 (builder 8.0 rejected).
  P0s: Skytree compass-rose/clipped/absent in named evidence;
  Tower target glyph; Shibuya dartboard disc; Ginza blank slabs +
  garage marker on crossing; muddy/clipped intro; 7fps perf.
- Round 02 builder self-check: 7.0/10, no P0 found in 390px
  evidence. Fixes: geography compressed (frame 2050x4450),
  Skytree east of Sumida + tapered lattice/two decks (backdrop +
  scene, scene crossfades in at street scale to avoid doubling),
  Tower orange lattice pyramid in street fabric, Shibuya five
  road arms + zebras + diagonal scramble + building walls,
  Ginza clock/dept glass frontage + signage fins, garage P sign
  offset to junction corner (all cities), palace moat widened,
  speckle/arterials toned, chip never shows OSM class names
  (Ginza lane/alley/back street per class). Perf: headless
  10.8fps/92.8ms avg but draw 14.3ms avg with bake done; Paris
  same harness 6.4fps/156ms, so capture throttling, not a Tokyo
  regression. Real-iPhone fps still owed. Independent reviewer
  re-review + real-iPhone verdict owed. Gates 30/30.
- Round 02 independent reviewer: 6.1/10. P0s carried: Skytree
  fallen ghost, Tokyo Tower fallen cone, Ginza blank slabs,
  perf evidence.
- Round 03 builder self-check: 7.1/10, no P0 found in 390px
  evidence. Root cause: backdrop plan silhouettes leaning
  north read fallen at any other heading, scene towers gated
  behind lodSmooth(sc,0.85,1.6) crossfade. Fix (Paris Eiffel
  lesson): backdrop carries true top-view footprints only
  (Skytree tripod triangle + deck disc, Tower four legs +
  lattice square, SE shadows), scene towers upright opaque
  screen-space at EVERY scale. Ginza: stone facade window
  grids, flagship glass frontage band, roof garden paths
  (not tennis court), string lights on street edge not
  diagonal. Forum moved out of Shibuya frame. Filler gate
  0.85->1.15 shared with Sydney (intro-mid domino). Perf:
  headless fps 10.6-11 (83ms cap), draw 18.3ms avg.
  Independent reviewer rescore + real-iPhone verdict owed.
  Gates 32/32.
