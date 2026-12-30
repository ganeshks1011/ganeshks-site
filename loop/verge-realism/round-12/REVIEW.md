# VERGE realism — Round 12 review (fresh reviewer, evidence only)

## Score: 7.6 / 10 — ITERATE

Not 9+. The two user P0s from the iPhone are fixed in the evidence:
one Cookie, scooter smaller than Cookie. What remains is realism
detail: the bear reads as a matte grey felt toy from behind, the
scooter's claimed detail is mostly unreadable at play size, and
Cookie's tan identity marks are not evidenced at all in this set.

## What earns points

- **Single silhouette, both headings.** `mobile-heading-a.png`,
  `mobile-heading-b.png`, both closeups and `desktop.png` show
  exactly one bear, one head, two ears, one arm per side. No second
  bear, no duplicate limbs, no ghost overlay. This was the round's
  main job and it is done.
- **Black, not brown, not glossy.** Fur is neutral charcoal-black
  in sun and shade, matte plush read, red scarf saturated and
  clearly knitted-weight against the fur. No brown cast anywhere.
- **Scooter smaller than Cookie.** Bear head + torso dominate the
  frame in both closeups; the teal scooter tucks under him. Tail
  light is a clear red dot, one chrome mirror reads in each heading,
  teal bodywork has a glossy highlight distinct from the matte fur.
- **Road.** Asphalt grain, worn centre dashes, flush unblocked
  edge with a thin edge line, no barrier, slab side and pilings
  consistent in both headings and desktop. Nothing blocks the verge.
- **Grounding.** Dynamic shadow falls consistently to one side in
  both headings and tracks the scarf; the hero sits on the road,
  not floating above it.
- **Perf/gates (PROOF.md).** Balanced tier: 42 / 44 / 39 draw
  calls (budget ≤60), DPR 1.5, hero GLB 415,816 bytes (<600KB).
  Typecheck, 72 unit tests, build and build --check pass.

## What loses the missing 2.4 points

1. **Cookie identity is half-proven (-0.8).** Every frame is a rear
   view. Tan muzzle, belly, paws and inner ears — the marks that
   make this Cookie and not a generic black bear — are visible in
   none of the six images. Ears read solid charcoal; paws merge
   into the handlebar/seat darkness. The goal criteria name those
   marks; this evidence set cannot confirm them.
2. **Fur is flat grey felt, not black plush (-0.6).** At closeup
   size the pile is uniform noise with no directional lay, no
   darker roots, no rim separation between head, arm and torso —
   arm and body merge into one charcoal mass in heading B. In sun
   it lifts to mid-grey; "black fur" only holds in shade.
3. **Scooter detail is claimed, not readable (-0.5).** Stitched
   seat, tyre tread, chrome handlebar, spokes, exhaust: at play
   size and even in closeup these collapse into dark clutter under
   the seat. The front wheel is almost entirely hidden behind the
   bear in both headings, feet/floorboard contact is unreadable,
   and the rear rack reads as a flat grey slab. It is a teal toy
   scooter silhouette with a mirror and a tail light.
4. **Contact and shadow smear (-0.3).** The shadow grounds the
   hero, but tyre contact is weak and there is a dark streak
   trailing the rear tyre in both headings that reads as a skid
   smear, not shadow. Shadow edge is uniformly soft; no tighter
   contact darkening under the wheels.
5. **Desktop and game-over evidence (-0.2).** Desktop is readable
   but the hero is small inside blurred side bars — realism detail
   cannot be judged there. `game-over.png` has no hero in frame at
   all, so the fall pose (the moment a duplicate would show) is
   unverified. PROOF.md also reports e2e failing on a tap timeout
   (claimed pre-existing on HEAD); a red e2e is not a green gate
   regardless of whose fault it is.

## P0 — blocks ship

- None. Single bear, black fur, smaller scooter, unblocked road,
  perf budget: all confirmed in evidence.

## P1 — fix before calling this realistic

1. **Prove the tan marks.** Capture one three-quarter/front or
   lean frame (or the fall frame) showing tan muzzle, belly, paws
   and inner ears on the same single silhouette. If the marks are
   not actually there, restore them in the identity grade; do not
   ship identity on rear views alone.
2. **Blacken and separate the fur.** Deepen sunlit fur toward true
   black while keeping pile shading; add directional pile/rim so
   head, arm and torso separate at 390px. Target: arm silhouette
   readable against torso in heading B without squinting.
3. **Make scooter detail read at play size.** Enlarge/brighten the
   readable cues only: chrome handlebar ends, seat stitch line,
   tyre sidewall/tread contrast, exhaust. Show feet planted on the
   floorboard with tan paws visible. Remove or reshape the flat
   rear-rack slab.
4. **Fix tyre contact.** Tight contact shadow under both tyres;
   remove the trailing dark streak behind the rear wheel.
5. **Green the gate + fall evidence.** Land one green e2e run (or
   fix the tap-stability flake) and capture a game-over/fall frame
   with the hero in shot; Ganesh's iPhone recheck of the fall and
   of "2 cookies" remains the deciding test.

## P2 — polish

- Desktop: reduce blurred side-bar dominance or scale the playfield
  up so the hero carries the same detail as mobile.
- Water/piling foam is stylised against the realistic road; soften
  the contrast (foam blobs at piling bases read pasted-on).
- Scarf tail is stiff and ribbon-flat in heading B; add weight/
  fold shading so it reads as knit, not plastic.

## Verdict: ITERATE

Round 12 fixes the user-visible P0s and is the cleanest single-
Cookie evidence so far, but 7.6 is not the 9+ realism goal. The
gap is no longer structure — it is identity marks, fur depth, and
scooter detail that survives at play size. No ceiling declared:
P1 items 1–4 are ordinary material/detail work, not an asset wall,
though if the tan marks cannot be recovered without regenerating
the hero mesh, that regeneration is the named lever.
