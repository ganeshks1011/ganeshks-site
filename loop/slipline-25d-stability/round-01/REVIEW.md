# Slipline 2.5D stability — reviewer round 1

**Score: 5.5/10**
**Verdict: ITERATE** (P0 present; not a ceiling — the car construction
is fixable, and the building rotation is close)

Judged only from the round-01 evidence images against GOAL.md.
Stills cannot prove inter-frame swimming; they can prove geometry,
silhouette, and the pre/post-rebake step, and that is what is scored.

## Missing points (named)

- **−2.0 Cars are stacked-silhouette smears, not 2.5D cars.** In all
  three lineups (`car-seattle-downtown`, `car-chennai-anna-salai`,
  `car-dubai-business-bay`) the wheels are detached black pills/bars
  floating beside the body with white gaps, the cabin is offset from
  the body shell, and the "side" is a thick layered offset band, not a
  side panel. Chennai does not read as an auto at all — black blob
  cabin, peach dot, pointed gold body, four black bars; it reads as an
  iron. Dubai reads as a wedge only until the detached wheels, the
  floating thin black line on the left, and the over-wide black bar at
  the rear. Seattle reads as a taxi only because it says TAXI.
- **−0.7 Car shadow is inconsistent and not demonstrably world-locked.**
  Seattle: effectively no shadow, the dark band is body layers.
  Chennai: a grey blob behind the top-right. Dubai: grey slab to the
  east. Same nominal orientation, three different shadow treatments,
  none clearly matching the building extrusion direction. In gameplay
  (`gameplay-chase-390`) the dark offset reads as a second body, not a
  shadow. In the turn frames the cars overlap each other under
  FOLLOW / NEAR MISS +100 text, so shadow stability on turns is not
  judgeable from this evidence at all.
- **−1.0 Facades are uneven: obvious on some buildings, absent or
  spilling on others.** Good: `gameplay-exit-390` right side and
  `gameplay-chase-390` right-side small buildings and left blue
  building have clear 20–40px walls; roads stay readable. Bad: large
  roofs are near-flat with a thin edge (chase top-centre, exit
  top-left, turn-045 centre grey building), so height reads
  inconsistently — small buildings tall, big buildings flat. Turn
  frames show triangular facade shards poking beyond roof footprints
  (turn-090 top-right, turn-135 top-centre/right) and walls/roofs
  spilling over road edges, which reads as extrusion not clamped to
  the footprint.
- **−0.5 Rebake step is real.** `turn-heading-135` vs
  `turn-heading-135-rebaked` at the same heading: geometry is rigid
  and unchanged (good), but 42.6% of pixels differ, 8.2% by more than
  10/255 in a channel, concentrated on the right-centre facades.
  That is a visible shading/texture pop on rebake, which the goal
  explicitly forbids during heading change. Geometry passes;
  shading does not.
- **−0.3 Cones and open EXIT are unproven.** No cone is identifiable
  in any evidence frame. EXIT appears only as EXIT LOCKED (diamond +
  label, readable) and HUD text; no open EXIT gate is shown. The
  criterion "roads, cars, cones, EXIT readable at 390px" is therefore
  only partly evidenced. Roads and car labels (TAXI, POLICE) are
  readable at 390px; that part passes.

## What passes

- Scene rotation across headings 000/045/090/135 is rigid: roof
  shapes, vents, and road layout rotate as one scene with no gross
  swimming or footprint drift visible at 45° samples.
- Walls are obvious where present (exit/chase frames) without
  swallowing the roads; intersections and lane dashes stay legible.
- Rebake does not move geometry.

## P0 (blocks ship)

1. **Detached wheels + offset cabin/body in every car silhouette.**
   Fix the construction, not the palette: wheels must overlap the
   body edge with no white gap at lineup scale and at 390px gameplay
   scale; cabin centred on the body; one coherent side face instead
   of stacked offset layers. Chennai must read as an auto (canopy +
   three-wheel stance) without a label; Dubai's floating line and
   over-wide rear bar go. Re-evidence with the same three lineups
   plus a police lineup (police is currently only judgeable small,
   overlapped, and label-covered).

## P1 (fix this loop)

1. **One shadow rule for all cars:** same offset direction as the
   building extrusion, soft, present on Seattle too, and not so dark
   it reads as a second body in gameplay. Evidence: turn frames with
   cars separated and labels not covering the bodies.
2. **Rebake shading pop:** world-lock the facade shading or crossfade
   the rebake so same-heading pre/post frames match. Target: the
   measured 8.2% of pixels differing by >10 drops to noise level.
3. **Facade consistency:** minimum obvious wall on large buildings
   too, and clamp facades to the footprint — no triangular shards
   beyond the roof outline, no spill over road edges in turn frames.
4. **Evidence gaps:** add a frame with cones and an open EXIT gate at
   390px, and a police car lineup. Without these the goal criteria
   cannot be signed off, however the code behaves.

## P2 (backlog, non-regression)

- Sight-cone wash (yellow in turn frames, red in chase) flattens lane
  markings and facade detail underneath it.
- Tiny parked cars/props on roads read as debris at 390px.
- GARAGE / P labels clip at frame edges in turn-000/090; tutorial
  banner plus HUD is text-heavy over the playfield.
- Muddy brown/grey roof palette: road-vs-roof contrast is low in
  patches of the turn frames.

## Verdict

**ITERATE.** Ship gate is no P0; the car P0 alone blocks. Buildings
are close — rigid rotation, obvious walls in gameplay frames — and
need only the rebake-shading and facade-clamp P1s. Do not re-score
from gameplay frames alone: the lineup close-ups are where the car
defect is undeniable, and they must be clean next round.
