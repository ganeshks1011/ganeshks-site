# Slipline car shadow — round 01 review

Fresh reviewer, evidence images only. No code read or edited.

## Score: 6.5/10 — ITERATE

Blunt summary: the isolated previews are genuinely better — the dotted generic
ellipse is gone and the shadow now follows the auto/supercar silhouette with a
soft edge. But in the place Ganesh actually complained about, asphalt gameplay
at 390px, the improvement is barely perceptible. The car still reads as a
sticker sitting on a flat tan/grey slab offset to the east, with no dark
contact under the wheels. That is the "fake" read, and it survives round 01.

Per-surface scores:

- Isolated white previews (Chennai auto, Dubai supercar, menu taxi): 8/10
- Police/player lineup on dark menu slate: 6/10
- Seattle asphalt crop + 390 gameplay: 5.5/10
- Heading crops (000/045/090): 6/10

## What passes

- **Silhouette:** Real win. Chennai auto shadow carries the roof hump and
  wheel bumps; Dubai supercar shadow carries the pointed nose and flared
  rear wheels. No generic ellipse anywhere in the after set.
- **Direction:** Cast falls SE (right and slightly down) in every heading
  crop, consistent with tree shadows falling E/SE in the Seattle crop and
  with the building facade/shadow side in 390 gameplay. No evidence of the
  shadow rotating with the car instead of staying world-locked — static
  frames only, so swim/pop in motion is unjudged, not passed.
- **Penumbra on light ground:** White previews show a proper gradient,
  darkest near the body, dissolving outward. No hard ellipse edge.
- **Readability:** Shadow does not cover cones, EXIT, CHASE, or road
  markings at 390. Nothing gameplay-critical is obscured.

## P0 — blocks ship

- **P0-1 No contact grounding in gameplay.** Acceptance asks for darkest at
  contact under body/wheels. Evidence shows the opposite: the cast is offset
  SE and the west/north wheels sit on plain lit asphalt with no dark pool
  under the tyres (Seattle crop, heading 045). The car floats. On the white
  previews the same gap is visible — light ground right up to the west
  wheels, shadow only on the east. A real top-down car shadow is anchored
  at the tyres; this one is a detached silhouette copy. Fix: add a tight,
  dark ambient-occlusion layer directly under the body/wheel footprint
  (alpha ~0.35–0.45 at contact, small blur, fading within a few px), under
  the softer cast layer. This layer must be visible on asphalt, not just
  on white.
- **P0-2 Gameplay read is still a solid slab.** In the Seattle crop, heading
  crops, and 390 gameplay, the dominant shape under the taxi is a flat,
  uniform tan board with a fairly straight, crisp east edge and rounded
  corners; under police it is the same board in grey. It has no visible
  opacity falloff across its surface, so it reads as a second flat car /
  wooden pallet, not as shadow. Before/after at gameplay scale are nearly
  indistinguishable, which means Ganesh will likely say it still looks
  fake. Whether that slab is shadow fill or body-side extrusion, the
  combined shadow presentation fails the goal. Fix within shadow scope:
  cut cast offset roughly in half (target ~10–12% of car width, ~4–6px at
  390 gameplay scale, not the current ~25%), drop cast alpha to ~0.22–0.28
  in a neutral blue-grey/black (never warm tan), and widen blur so the east
  edge dissolves instead of ending in a straight line. If the slab is
  sprite body-side, log it as backlog with a screenshot — but do not ship
  claiming the shadow is fixed while the slab dominates.

## P1 — fix this round if iterating

- **P1-1 Offset too large / hovering.** On white previews the shadow lobe
  east of the front wheel is nearly detached; offset implies the car is
  hovering well above the road, while building/tree shadows in gameplay
  are short. Halving the offset (P0-2) also fixes the height story.
- **P1-2 Too weak on dark surfaces, too strong on light.** Police lineup on
  dark slate: shadow is nearly invisible, only the grey slab edge shows.
  White preview: shadow is long and assertive. Asphalt: cast washes out
  and the slab takes over. One alpha/offset setting is not landing across
  surfaces. After P0 fixes, re-check all three surfaces; the contact layer
  (P0-1) is what should carry dark surfaces, the cast layer can stay weak.
- **P1-3 Heading 090 shadow pools behind the rear.** With the car NE-bound,
  the visible shadow mass sits SW/below the rear bumper, reading as a
  trailer the car is towing rather than a SE cast. Smaller offset + contact
  layer should collapse this; re-capture heading 090 specifically to prove
  it.

## P2 — polish / evidence

- **P2-1 Before/after sheet composites auto/supercar on black**, where the
  after shadow is almost invisible and shows a faint blue/purple fringe.
  The standalone white previews show a neutral shadow, so this looks like a
  compositing artefact — but the sheet is the headline evidence and it
  undersells/misrepresents the change. Composite on asphalt-grey instead.
- **P2-2 No motion evidence.** Turn stability (swim/pop) and perf cannot be
  judged from stills. A short heading-sweep strip or clip in round 02 would
  close the acceptance item instead of leaving it assumed.
- **P2-3 Menu taxi preview** (white) is the best-looking frame in the set;
  if menu uses a different scale/offset than gameplay, say so in evidence,
  because it does not match the asphalt read.

## Verdict: ITERATE

Ship gate is no P0; two P0s stand, both about the core complaint (contact
grounding + slab read in gameplay), not edge cases. Direction, silhouette,
and penumbra are solved — do not redo those. Round 02 should be a small
tuning pass: contact AO layer in, cast offset halved, cast alpha down and
neutral, blur up, then re-capture the same set (Seattle crop, 390 gameplay,
headings, lineup, auto, supercar) so before/after is directly comparable.
