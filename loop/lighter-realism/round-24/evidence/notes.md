# Round 24 builder evidence (l20261231-16)
All four round-23 P2 levers, no regressions intended:
1. Destination plate melted: per-pixel meltPlate at load (irregular
   sine-wobbled smoothstep feather, wider top/sides, portrait+wide)
   + sky-match grade (dark-blue painting sky blends to game sky) +
   indigo radial halo wider than the plate + softer atmosphere wash.
   Edge unfindable in crop-plate-start-390 / crop-plate-start-desktop,
   start/liftoff/bottom/cloud/mid/story, start-desktop (worst case).
2. Gold help balloons painted: NEW goldballoon.webp (generated in the
   house cluster's hand, magenta-keyed, despilled, night-graded),
   per-seed flip/tilt, leader no longer crosses the balloon
   (crop-gold-balloon-390, mid/story/hint). Procedural sprite remains
   load-failure tier.
3. Pacing: PASSIVE_SECONDS 80->74, gate tow/cap ramps faster, help at
   gateTime 1.8, obstacle slow 2.6s/0.45 -> 2.0s/0.62, golden every
   7.4s, obstacle every 5.6s. Multi-seed play (play-log.md/json,
   5 seeds x active/clumsy/passive): passive 62.5-67s (<70 every
   seed, welcomed line every seed), active 41-43s released 8/8,
   clumsy 42.5-51s, gate stall <=4.4s, beat gap <=7s, console [].
   Also fixed a latent crash: drawWeightShape("") NaN seedW threw in
   the procedural sack when sandbag.webp was slow/blocked.
4. Fallback raised: friends/guest get neck+collar, distinct hair
   silhouettes (cropped+ears / wavy long / bun+curl) with faint
   strands; procedural sack slumped asymmetric with knot+rope loop,
   fold creases, wrinkle, stitched patch, warm rim (not melons)
   (fallback-passive, crop-fallback-heads-bags-390). Single deck bag:
   squash-flattened underside, dark contact core, feathered shade
   over lower curve (crop-single-bag-390, crop-end-single-bag-390).
   Heap a touch smaller + left so docked cottage reads behind it
   (passive-deck-390, crop-passive-pile-390).
Labels zero overlaps start/hint/desktop (label-check.json). Share
real clicks: fallback link + Copied (share-real.json). Cross-blocked
climax/destination/guest + all-webp fallback captured.
44 PNGs, all distinct md5. iPhone touch/fps/share-sheet unverified.
No self-score.
