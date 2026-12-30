# VERGE realism — round 08 review (fresh reviewer)

Evidence judged only: `evidence/desktop.png`, `evidence/hero-closeup.png`,
`evidence/mobile-heading-a.png`, `evidence/mobile-heading-b.png`.
Goal: bear / scooter / road realistic, textured road, road unblocked,
true 3D with scene lighting.

## Score: 7.0 / 10

## Verdict: ITERATE

Not SHIP against a 9+ realism goal, and not yet a named CEILING: the
largest defects (contact grounding, scooter material, water tiling,
desktop side panels) are material/lighting fixes, not proof the asset
approach is exhausted. What is already working and must not regress:
the road is genuinely unblocked and readable several turns ahead in
both mobile headings and on desktop; the hero is a true 3D form that
turns correctly between heading A and heading B (scarf, mirror, tail
light and shadow all move with the heading); asphalt has grain, worn
centre dashes and a distinct concrete side face; the HUD is clean and
never fights the road.

The gap to the goal is realism, not legibility. At gameplay distance
this reads as a polished toy diorama: a clay bear on a glitter scooter,
on a floating slab, over confetti water. Every surface that should
sell "real" — fur, painted metal, water, contact shadow — is the
surface that currently breaks it.

## P0 — blocks the realism goal

1. **Bear is clay, not fur (all frames, worst in hero-closeup).**
   Only the top of the head carries a fur-like texture. Torso, arms
   and legs are smooth, flat, uniform dark brown with no fur grain,
   no rim light and no shading separation where arm meets torso or
   leg meets scooter — limbs merge into one brown mass. Ears are flat
   discs. Fix: apply the head's fur texture/normal treatment to the
   whole body at consistent scale, add a subtle warm rim/key
   separation so limbs read against the torso, and give ears inner-ear
   tone and thickness. Acceptance: in a closeup, arm, torso and leg
   are three distinguishable forms without relying on silhouette.
2. **Scooter material is glitter, not painted metal (hero-closeup).**
   The teal bodywork is covered in white speckle that reads as
   glitter/flake or sensor noise, not clearcoat paint; the exhaust is
   an oversized flat cyan cylinder with no metal gradient, and the
   tail light is a flat red disc. Fix: smooth paint material with a
   single broad specular highlight and no speckle, brushed/darker
   metal exhaust at roughly half its current visual diameter, tail
   light with a lens gradient and slight emissive falloff.
3. **Hero does not sit on the road — no contact grounding
   (hero-closeup, both mobile frames).** The cast shadow is a soft
   amorphous blob offset to the hero's right; there is no dark contact
   patch under either tyre, so the scooter floats above the asphalt,
   most visibly at the rear wheel. Fix: tight ambient-occlusion/contact
   shadow directly under both tyres plus a directional cast shadow
   whose direction agrees with the highlights on the scooter and the
   diamond drop shadows. Acceptance: rear tyre visibly touches road
   in closeup; shadow direction is consistent across hero, diamonds
   and road side faces.
4. **Water reads as white confetti and tiles visibly (all frames).**
   Dense, hard-edged white speckles/patches at uniform scale cover
   the surface — foam without waves — and the pattern repeats
   obviously. On desktop the letterbox side panels are a different,
   larger-scale water texture with visible horizontal/vertical tile
   seams, so the frame has three water scales at once (side panels,
   near water, fogged far water). Fix: remove or drastically soften
   the white speckle layer, drive water from one seamless shader at
   one world scale across playfield and desktop side panels (or make
   side panels a deliberate dark vignette, not fake water), and add
   at least a soft dark reflection/shadow of the road slab on the
   water so the slab belongs in the scene.

## P1 — major realism/readability defects

5. **Road is a floating slab.** Razor-sharp top edges, no curb, no
   edge line, no supports, hovering over water with a clean-cut
   concrete side. Textured top is good; the object itself is not a
   road. Fix: bevel or curb the top edge, add a worn edge line, and
   either lower the slab toward the water with a contact shadow or
   add sparse supports/causeway mass below. Break up the repeating
   asphalt grain so the same dark blotch does not recur per segment.
6. **Scarf is a rigid ribbon.** Flat magenta strip with a hard kink,
   no cloth folds, thickness or wind variation between headings; it
   is the most saturated object in frame and pulls the eye off the
   road. Fix: segmented cloth with fold shading, slightly desaturated
   tone, tail shape that changes with heading/speed.
7. **Rider–scooter anatomy is unclear at closeup.** Handlebar/mirror
   connection is not readable (mirror floats on a thin stalk, front
   wheel and fork are hidden behind bodywork), the near foot is a tan
   blob not clearly on a peg/floorboard, and the seat is invisible
   under the bear. Fix: visible fork/front wheel arc, grips the paws
   actually wrap, foot planted on a floorboard with shadow under it.
8. **Pickups drift off the road and are flat icons.** In both mobile
   frames the nearest-left diamonds hang over the road edge/water,
   and all diamonds are flat gold shapes with a drop shadow that
   disagrees with scene lighting. Fix: clamp pickup lateral position
   inside the road width with margin, give them faceted 3D form and
   the same shadow direction as the hero.
9. **Desktop islands break scale and physics.** Two floating
   cliff islands with tiny trees hover beside the road, cut off at
   the cliff base, present on desktop but absent in the mobile
   frames. They read as pasted diorama props. Fix: seat them in the
   water with a shoreline/contact shadow and consistent scale, or
   remove them; keep world content consistent across viewports.
10. **Lighting is flat overcast with fog wash.** Distance segments
    fade to pale grey-blue and lose asphalt texture well before the
    horizon; there is no warm key light, sky gradient interest, or
    specular response on road/water to sell "scene lighting." Fix:
    one directional key with matching shadows, gentler fog so texture
    survives 3–4 turns ahead, and a subtle sky/horizon gradient.

## P2 — polish

11. Centre dashes kink/offset at zigzag corners instead of following
    the turn cleanly; check dash placement on corner segments.
12. Exhaust end cap and rear-wheel tread blocks are oversized and
    toy-like; scale both down.
13. HUD pause/score pills are clean but pure flat white — a slight
    translucency/shadow would seat them in the lit scene. Distance
    and score remain perfectly legible; do not regress that.
14. Hero occupies a good share of the mobile frame and the road ahead
    is visible in both headings; keep this camera. In heading B the
    hero rides close to the right edge — verify edge margin at speed,
    not just in stills.

## What would move the score

- Fix P0-3 + P0-4 alone (grounding + water/desktop panels): ~7.6.
- Plus fur-consistent bear and paint-material scooter (P0-1, P0-2): ~8.3.
- 9+ additionally needs the road to be an object in the world
  (P1-5), cloth scarf (P1-6) and directional lighting with surviving
  distance texture (P1-10). If a round fixing all P0s still reads as
  toy diorama in closeup, name the ceiling then: hero asset sculpt/
  texture resolution, not lighting or materials.
