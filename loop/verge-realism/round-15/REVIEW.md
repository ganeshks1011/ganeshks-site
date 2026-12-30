# VERGE realism round 15 — independent review

Evidence only: `round-15/evidence/` (PROOF.md + 9 PNGs).
Build named in PROOF: v20261230-45. No code inspected, no
builder claims taken as visual proof where the frames differ.

## Score: 8.4 / 10 — ITERATE (not 9+)

No P0. The riding frames are now a coherent, polished
stylised diorama: one black Cookie, tan ears/muzzle/paws,
smaller red scarf, smaller teal scooter, flush zigzag road,
soft hero shadow, readable at 390px in both headings.
It is not 9+ realism yet. Four things still read as toy /
shader rather than material: the seat renders as a silver-
bronze metal disc, the front scarf/belly collapses into red
blobs, chrome is blue plastic and the engine is lace-pattern
busywork, and the water is banded painted streaks over
visible facets. Directional plush pile is improved (no grey
speckle, head stays black) but at play size it reads smooth
velvet, not strands.

Per-frame: mobile A 8.5, mobile B 8.5, hero closeups 8.2,
front identity 8.0, fall 7.8, game-over 8.6 (card), desktop
8.2 (letterbox seams, hero small).

## What passes

- Single Cookie, black: head/torso near-black in A, B and
  both closeups; no brown/grey wash, no duplicate hero.
  Tan inner ears, muzzle, paws and belly present (front).
- Red scarf, smaller: rear band + one flowing tail reads
  instantly in both headings and flips side correctly.
- Scooter smaller than rider; bear is the hero. Rear tread
  blocks are legible in both closeups.
- Road flush: junctions meet with no step or gap, edge line
  and dashes continue through corners, wheels sit on the
  surface with a soft contact shadow grounding the hero.
- Shadow: soft, directional, consistent A vs B; piling foam
  is now a faint waterline ring, no white blobs.
- Perf/budget as stated in PROOF: 45-50 draw calls (<=60),
  DPR 1.5 balanced, hero GLB 415,816 bytes (<600KB), gates
  green. Accepted as reported; not re-measured here.
- 12-point checklist in PROOF: every item is applied,
  already present, or rejected with a budget/readability
  reason and a named substitute (PMREM for planar, emissive
  + glow for bloom). No silent omissions. Visual caveats
  below: clearcoat (7) and procedural/normal pile (2/3) are
  claimed stronger than the frames show.

## P0

None. Nothing blocks play, identity, or readability.

## P1 (fix before 9 can be claimed)

1. **Seat is a metal plate, not black gloss leather.**
   PROOF says near-black gloss; both hero closeups show a
   light silver-bronze oval disc with stitch dots, brighter
   than the paint. It separates from the torso by being the
   wrong material. Kill the sky-floor/env lift on the seat
   specifically, keep one narrow edge highlight, darken the
   stitch ring; seat must read darker than torso fur with a
   gloss rim, not a hubcap the bear sits on.
2. **Front belly / scarf knot still illegible.** Front
   closeup: two red lumps flank the muzzle and belly like a
   bow, the knot is not one offset lump, and the tan belly
   is a truncated patch cut by handlebars/headlight, not a
   continuous oval. Move the knot low and to one side over
   the belly edge, tuck tails behind the shoulders in front
   view, and clear a single uninterrupted tan oval between
   muzzle and bars. Front identity is the weakest frame.
3. **Chrome and engine do not read as materials.** Mirrors
   and stalks are saturated blue lollipops, handlebar area
   is clutter at play size, and the engine side is black/
   teal filigree lace, not a dark recess. Neutralise chrome
   to grey specular with a bright edge, simplify/thicken
   stalks, and flatten the engine pattern to near-solid dark
   with one or two panel breaks. Paint gloss is flat toy
   teal; the claimed fender-to-tail clearcoat streak is not
   visible in either closeup — one continuous highlight
   line, or stop claiming it.
4. **Water banding and facets.** Fall and game-over frames
   (large water area) show regular horizontal pale bands and
   large diamond facets, worst bottom-right of fall.png.
   Domain warp helped near the bridge; distance water still
   tiles in rows and there is no bridge/hero reflection
   smear to sell the surface. Break band pitch/direction
   with distance, remove facet shading, add a cheap dark
   reflection smear under the deck within the call budget.
5. **Directional plush is velvet, not pile.** Black is
   fixed and speckle is gone, but strand direction is only
   faintly visible in closeup and invisible at 390px; the
   silhouette is a smooth felt ball with a rim light. Add
   silhouette fuzz / longer crest streaks on the back of
   head and shoulders without lifting albedo back to grey.
   This is a named goal item, so it gates 9.

## P2

- Fall frame: slab edge visually cuts through hero/scooter;
  reads as clipping rather than falling clear. Offset the
  fall path or capture later in the fall.
- Desktop: blurred side bars seam hard against the play
  column; hero small. Soften seam or widen column.
- Game-over: pause button and 0/0m HUD stay live above the
  card, duplicating the card score. Dim/hide HUD under card.
- Front tyre is thin/smooth vs chunky rear tread; match.
- Piling shadow smears still visible as diagonal streaks in
  A/B, softer but present.
- Gold pickups read flat; small emissive/glint would help.
- Scarf tail tip forks like a ribbon end in B; minor.

## Verdict

ITERATE. 8.4/10, no P0, five P1s. Round 15 fixed the black
fur and waterline foam it aimed at; it did not fix seat
material, front scarf/belly, chrome/engine, or distance
water, and plush pile is not yet legible at play size.
Next round should be judged on hero-closeup seat darkness,
front-closeup belly/knot, and a large-water frame — those
three frames decide 9. Real-iPhone fps/feel remains
Ganesh's check, as PROOF states.
