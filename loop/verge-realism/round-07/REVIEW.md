# VERGE realism — Round 07 fresh review

**Score: 6.8/10**
**Verdict: ITERATE** (not SHIP, not CEILING)

Evidence reviewed only: `evidence/desktop.png`, `evidence/hero-closeup.png`,
`evidence/mobile-heading-a.png`, `evidence/mobile-heading-b.png`.
Goal judged: bear / scooter / road realistic, textured road unblocked,
true 3D lighting.

## What passes

- **True 3D, both headings.** Bear, scooter and zigzag road hold volume and
  perspective in heading A and heading B; this is not a sprite pasted on a
  backdrop. The scarf, ears, wheels and slab sides turn correctly.
- **Road is unblocked.** No obstacle, prop or pickup sits in the riding line;
  corners are readable well ahead on mobile, and the next turn is never
  hidden by the hero.
- **Road top texture is the strongest surface.** Asphalt grain, cracks and
  worn centre dashes read at hero distance and at distance without turning
  to mush.
- **A real cast shadow exists.** The bear/scooter shadow falls on the asphalt
  and grounds the hero better than a blob decal would.
- HUD is quiet: pause disc and score/distance pill do not fight the scene.

## P0 — blocks the realistic goal

1. **The bear is a plush toy, not a realistic bear.** In `hero-closeup.png`
   the fur is uniform brown noise with no strand direction, clumping, guard
   hairs or lighter muzzle/belly variation; the head is a sphere, the ears
   are flat discs, arms/legs are stiff tubes, and the cream paws read as
   socks/shoes. Visible stitching down the back sells "stuffed animal"
   outright. Charming, but it caps realism no matter what the road does.
   Fix: directional fur texture/normal (or shell layers) with darker roots
   and lighter tips, sculpted muzzle/cheek volume even from behind, tapered
   limbs with elbow/knee bends, paws in fur tones with pads/claws, remove
   the seam stitching.
2. **The bear does not sit on the scooter.** The black seat is fully visible
   *behind* the bear with a gap under the torso; weight never transfers.
   The near paw is an oversized cream blob overlapping the mirror/handlebar
   rather than gripping it. Fix: lower/tilt the pelvis onto the seat,
   compress the seat slightly, add contact AO where body meets seat and
   feet meet floorboard, align both paws onto the grips with fingers/pads
   wrapping the bar.
3. **The scooter is flat turquoise plastic.** No metallic-flake paint,
   clearcoat reflection, chrome, rubber sidewall/tread definition, panel
   seams, fasteners or brake detail. Front fork, wheel and mirror stalk are
   thin and confused at closeup; the exhaust is a plain cyan cylinder and
   the tail light a flat red oval. Fix: PBR paint (low roughness, env-map
   reflection), chrome/metal parts with real speculars, tyre tread + sidewall
   lettering normal, panel gaps, a legible front assembly.
4. **Lighting stops at the hero.** The road slab and the two floating
   islands cast no shadow and no reflection on the water, so the whole
   track floats pasted over the sea. Ambient light is flat: almost no
   specular on scooter, mirror or water, no sun glint, horizon is a pale
   gradient wash. Fix: one directional sun with shadow camera covering
   road + islands onto water (or a convincing fake contact/reflection
   layer), environment reflections on paint/chrome/water, and a sky/horizon
   that matches the sun direction.
5. **The road is a wooden plank, not a road structure.** Asphalt sits on
   stretched wood-grain sides with razor-sharp 90° corners and no edge
   line, curb, shoulder or support. At every corner the slab reads as
   cut plywood. Fix: concrete/rock side material with correct UV scale,
   small corner bevel, painted edge lines, and either supports or a
   deliberate floating-rock underside so the structure is believable.

## P1 — clearly visible, fixable

- **Scarf is a flat maroon ribbon**: no knit texture, folds, thickness or
  wind taper; it bends like cardboard in both headings. Add cloth folds,
  fringe, and a thinner trailing taper.
- **Water is a tiled texture, not a surface**: repeating mottling, no wave
  geometry, foam, or reflection of road/hero; tiling is obvious on desktop.
- **Desktop pillarbox seams**: blurred side panels meet the play column at
  hard vertical lines (left/right thirds). Go full-bleed or blend the edge.
- **Twin islands**: the two desktop islands are near-identical copies at
  matched height/scale — copy-paste is obvious. Vary scale, rotation,
  tree placement, waterfall; give them water shadows.
- **Pickups are flat yellow diamonds** with dark blob shadows; they belong
  to a lower-fidelity game than the asphalt. Facet them, add emissive/
  specular response and a consistent shadow.
- **Centre dashes are faint and inconsistent** in length/opacity along a
  segment; edge definition relies entirely on the slab silhouette.
- **Scale**: bear is oversized against the scooter (wheels look toy-small,
  road barely wider than the hero), reinforcing the miniature-diorama read.

## P2 — polish

- Sparse yellow particles near the rear wheel read as dirt specks on the
  asphalt rather than exhaust/sparkle; clarify or remove.
- Distance fog washes the far zigzag to near-white while the near water
  stays saturated; match fog colour to horizon/water.
- Tail light needs lens depth/emissive falloff; mirror needs a reflective
  face, not pale blue plastic.
- Score pill "0 1m" spacing is cramped; minor against the scene work.

## Why not CEILING

The gaps are material/lighting/contact problems with known fixes (PBR
materials, fur treatment, seat contact, shadow/reflection pass, road side
material), not a proven renderer limit. One focused round on hero materials
+ contact + water shadows would move this more than any road-top tweak —
the asphalt is already carrying the scene. Until the bear/scooter stop
reading as plush-on-plastic and the track casts into the water, this is a
good stylised 3D diorama, not realistic, and well short of 9+.
