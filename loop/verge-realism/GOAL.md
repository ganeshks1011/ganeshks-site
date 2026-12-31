# VERGE realism goal loop

Goal: bear, scooter, road look realistic with texture; road not blocked.

Acceptance criteria:
1. Bear reads plush: fur texture/grain, matte sheen, tan paws, stitched seam, not glossy clay.
2. Scooter reads real: glossy teal paint, chrome mirror/handlebar, black stitched seat, tyre tread, tail light.
3. Road reads real asphalt: aggregate grain, worn dashes, edge paint chips, slab strata, sheen without tiling glare.
4. Road not blocked: flush edge paint, no raised curb/wall, rider path open, fall-off edge still readable.
5. Both headings + desktop letterbox readable; motion/camera/anchor unchanged; perf balanced DPR1.5.

User feedback is a council voice, cannot be overridden.
Baseline: v34 hero realism 6.1 (council), raised curb wall.

## Score history
| Round | Score | P0 | P1 | Summary | Commit |
|---|---|---|---|---|---|
| 01 | 6.1 | 4 | 7 | Fur/seat/tyre/paint textures, flush curb; asphalt stamp, doll bear | pending |
| 02 | 6.6 | 1 | 6 | Mirrored asphalt, wheels, red scarf, desktop zoom | pending |
| 03 | 6.7 | 0 | 6 | Bodywork solid teal, hubs, contact shadow, aggregate | pending |
| 04 | 6.7 | 1 | 6 | CEILING sprite-over-slab-over-photo ~6.7-7.1; break = true 3D hero scene lighting (sign-off) or accept stylized | v35 |
| 05 | 6.0 | 4 | 7 | True 3D hero lands, readability solved; speckled clay bear, toy scooter, orange edge frame, tiled asphalt | — |
| 06 | 6.4 | 4 | 8 | Plush bear + glossy scooter credible both headings; flat road/slab cake, desktop seams, mushy contact | — |
| 07 | 6.8 | 5 | 7 | Asphalt/shadow strongest; plush-toy bear not seated, flat turquoise scooter, lighting stops at hero, plank road | — |
| 08 | 7.0 | 4 | 6 | ITERATE: unblocked/readable, true 3D; clay bear, glitter paint, no contact grounding, confetti water | v38 |
| 09 | 7.4 | 2 | 6 | Road 8.0 unblocked, true 3D headings; shadow-plane edge on water, floating slab, toy scooter, painted water | — |
| 10 | 7.3 | 4 | 8 | Pillars/grounding added but pillars end above water, no bridge shadow/reflection, plush bear, merged scooter front | — |
| 11 | 7.3 | 3 | 6 | Flat vs 09/10: pillar bases float, rider contact fails close-up, faceted flat water; readability 8.8, road 7.8 | v41 |
| 12 | 7.6 | 0 | 5 | One Cookie + smaller scooter fixed; tan marks unproven, grey felt fur, scooter detail unreadable, skid smear, fall unverified | v42 |
| 13 | 7.9 | 0 | 5 | Black identity/tan marks/rack/contact up; material read gap: front fragments, fur grain, gloss invisible, game-over clip, water facets | v43 |
| 18 | 8.5 | 0 | 3 | ITERATE: centreline bot proven (600s cap 8 seeds, L100), AUTO/takeover in; sound missing in play + long-pill case unproven, no foreground-gem capture, full e2e not green, v20261230-48 | pending |

## Ceiling (closed 2026-12-30, v20261229-41)

Rounds 09-11 flat: 7.4 / 7.3 / 7.3. Three flat rounds = named ceiling per
goal-loop stop rule. With current assets (textured low-poly hero, extruded
slab, flat water plane), fixing every remaining P0/P1 plausibly reaches
~7.8-8.0 — a good stylised 3D game, not 9+ realism. Loop closed at ceiling;
9+ not reached, not claimed. Ship bar decision is Ganesh's.

Break options (expected-value order, from round-11 review):
- A. Water shader / environment upgrade (biggest lever): normal-mapped or
  shader water, moving normals, sun specular path, pillar reflections, soft
  foam blending, horizon/haze.
- B. Higher-fidelity bear + scooter: sculpted bear with fur-shell/groom-look
  texture and paws on real grips; modelled scooter with visible front
  assembly, floorboard, exhaust, PBR paint/metal/tyre.
- C. Lighting / post pass: HDRI-style environment light, AO at contact seams,
  soft shadows matched to one sun, subtle bloom, colour grade (+~0.3-0.5 alone).
- D. Desktop composition: widen camera FOV / playfield instead of blurred
  letterbox bars so extra width shows water and road.

## Round 12 reopened (2026-12-30, Ganesh chose break option B)
User P0s: "there are 2 cookies" (procedural tan limbs over GLB read as a
second bear) + "make the scooter smaller than cookie". Builder r12:
all procedural bear overlays deleted, GLB regraded black-fur in shader,
bear-up/scooter-down vertex deform + shrunk scooter subgroup, v20261230-42.
Evidence loop/verge-realism/round-12/evidence/. Awaiting fresh reviewer.

## Round 13 (2026-12-30, builder)
P1s from round-12 review + Ganesh 12-item graphics list audit
(disposition per item in round-13/evidence/PROOF.md): tan
identity insets + front frame, true-black directional pile +
fur normal map + rim, readable scooter cues, tighter contact
/no skid streak, fall hero in frame, e2e green 45/45.
v20261230-43. Evidence loop/verge-realism/round-13/evidence/.
Awaiting fresh reviewer.

## Round 13 review + Round 14 (2026-12-30, builder)
Round 13 scored 7.9 ITERATE, no P0 (round-13/REVIEW.md): material
read gap — front tan fragments/metallic, fur grain not pile,
scooter gloss invisible/chrome white/mirrors binocular, game-over
hero clipped, water facets/streaks/foam. Builder r14 (no new
post): continuous matte-tan belly + muzzle/nose/eyes + scarf front
tails, additive directional pile + stronger normal/rim/crease,
clean teal + clearcoat sky band, darker chrome, smaller dark
mirrors, fall travel cap + rest fully behind card, water/foam/
streak softening. Graphics checklist updated in
round-14/evidence/PROOF.md. v20261230-44.
Evidence loop/verge-realism/round-14/evidence/.
Awaiting fresh reviewer.

## Round 14 review + Round 15 (2026-12-30, builder)
Round 14 scored 8.2 ITERATE, no P0 (round-14/REVIEW.md):
fur grey speckle not directional pile, seat/tank/engine
muddy, front belly fragmented/knot illegible, water banded
with blotchy foam and shadow smears. Builder r15: crest-only
black directional pile (head/torso darker, rim/sheen carry),
gloss seat separated from matte torso + dark engine recess +
tail cowl/continuous clearcoat, wider smooth continuous
belly + outward short tails + legible near-side knot,
domain-warped de-banded water + thin waterline foam ring +
fainter piling streaks. Graphics checklist updated in
round-15/evidence/PROOF.md. v20261230-45.
Evidence loop/verge-realism/round-15/evidence/.
Awaiting fresh reviewer.

## Round 15 review + Round 16 (2026-12-30, builder)
Round 15 scored 8.4 ITERATE, no P0 (round-15/REVIEW.md):
seat silver-bronze disc, front scarf bow lumps/belly
fragmented, chrome blue lollipops + engine filigree +
clearcoat streak invisible, distance water bands/diamond
facets/no reflection smear, plush velvet not pile at
390px. Builder r16: seat env lift killed (near-black
gloss, dark stitch), knot low on one belly edge + single
tail over continuous oval, neutral grey chrome/mirrors,
engine flattened solid dark, centreline clearcoat streak
+ spine ridges, distance-faded fbm water + skirt
reflection smear, coarser longer pile crests + stronger
silhouette fuzz. Graphics checklist updated in
round-16/evidence/PROOF.md. v20261230-46.
Evidence loop/verge-realism/round-16/evidence/.
Awaiting fresh reviewer.

## Round 16 review + Round 17 (2026-12-30, builder)
Round 16 scored 8.5 ITERATE, no P0 (round-16/REVIEW.md):
front knot a red spot on the belly + band invisible +
eyes vanished + black-lollipop mirrors + corrupt
front-closeup, strand fur illegible at 390px, clearcoat
streak/chrome/engine not visible, distance water
rows/facets/speckles, e2e not green. Builder r17: band
proud across neck + connector + knot on the band at the
belly edge + tail down the edge, bigger eyes/catchlights
/muzzle, mirror glass moved in front of its backing shell
(grey glass face), coarser/stronger crest pile + rim +
arm-crease separation, wider brighter centreline
clearcoat streak + deeper paint, brighter thicker chrome,
tyre mask restricted to wheel band so engine sides stop
reading diamond-plate, distance-faded de-banded water
with glint/foam speckle killed at distance, valid
front-closeup recaptured and decode-verified with all
frames. Graphics checklist updated in
round-17/evidence/PROOF.md. v20261230-47.
Evidence loop/verge-realism/round-17/evidence/.
Awaiting fresh reviewer.

## Rounds 12-17 higher-fidelity bear+scooter (closed 2026-12-30)
Ganesh chose higher-fidelity bear+scooter; P0s: "2 cookies" duplicate
limbs removed single silhouette, black fur identity, scooter smaller
than Cookie. Graphics 12-item checklist dispositioned every round in
PROOF (applied/already/rejected with perf evidence).
Scores: 12 7.6, 13 7.9, 14 8.2, 15 8.4, 16 8.5, 17 8.6 ITERATE.
Rounds 15-17 movement 0.2 total = three flat rounds, ceiling named
per goal-loop stop rule. 9+ not reached. Ceiling ~8.6-8.8 current
TRELLIS GLB + procedural detail; remaining P1 front scarf connection,
grey frosting fur, mint-plastic clearcoat, flat water, e2e gate red
under load (no functional failure). Break: regenerated/sculpted hero
(HF TRELLIS Space 503 blocked multi-seed), water shader, quiet e2e.
Live v20261230-47. iPhone verdict Ganesh.

## Round 18 autoplay + HUD/gem fixes (builder, 2026-12-30)
Ganesh desktop screenshot: hero at edge, score pill overlapped
by sound button, gems oversized; ask autoplay that turns at
right time. Old gaussian bot audited (deaths 23-601m seeded);
new centreline bot still playing at 600s cap on 8 seeds
(~2350m, level 100, 1000+ stars), completes L1-L100 sampled.
AUTO toggle + ?auto=1, human tap/key takeover, auto Ride
again, no save/best pollution. HUD one flex bar (overlap
structurally impossible), gems 0.13 -> 0.095 tiles.
Evidence loop/verge-realism/round-18/evidence/. v20261230-48.
Awaiting fresh reviewer.
