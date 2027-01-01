# Slipline 2.5D stability — reviewer round 2

**Score: 7.0/10** (round 1: 5.5)
**Verdict: ITERATE** (one narrowed P0 remains; not a ceiling)

Scope: round-01 P0/P1 fixes and regressions only, judged from
round-02 evidence images and `capture-report.json`. New
non-regression findings are P2 backlog. Stills cannot prove
inter-frame swimming; geometry, silhouette, and the rebake step
are what is scored.

## Round-01 P0 disposition

**P0 partially fixed — still blocks.** Seattle taxi and the new
police lineup are clean: wheels overlap/touch the body with no
white gap, cabin centred, one coherent side face, soft shadow.
At 390px in chase/cones/exit frames both cars read instantly and
the dark offset no longer reads as a second body. That half of
the P0 is done.

The other half is not:

- **Chennai (`car-chennai-anna-salai`) still does not read as an
  auto without context.** Black canopy block and driver head are
  there, but the front wheel protrudes past the nose crossed by
  a yellow bar, only one rear wheel is visible (a tab on the
  olive side wedge), and that side wedge is nearly as wide as
  the body itself. Three-wheel stance is not readable; it reads
  as a yellow boat/iron with a black cabin. Round 1's exact test
  — canopy + three-wheel stance, no label — still fails.
- **Dubai (`car-dubai-business-bay`) still has a detached
  front-left wheel** (black pill, white gap to the body, visible
  at lineup scale and confirmed zoomed), a long black bar down
  the left rear, and the over-wide black rear bar round 1 named.
  The floating thin line is gone and the cabin is centred, but
  the pointed nose plus thick olive side band reads as a boat
  hull as much as a supercar.
- Both cars share the root cause: the side extrusion band is so
  thick and dark-olive that it competes with the body instead of
  reading as its side. Seattle/police get away with it because
  the body is wide and rectangular; the narrow Chennai/Dubai
  bodies do not.

## Round-01 P1 dispositions

1. **Shadow rule — PASS.** All four lineups now show the same
   soft grey shadow falling east/north-east, Seattle included;
   none reads as a second body in chase/exit frames. Turn frames
   show the taxi separated and uncovered, shadow/side rotating
   with the scene. World-locking across headings is consistent
   with the stills, though a single car per turn frame is thin
   evidence.
2. **Rebake shading pop — PASS, decisively.**
   `capture-report.json`: same-heading 135 pre/post rebake
   any-diff **0.011%** of pixels (round 1: 42.6%), pixels
   differing by >10/255 **0%** (round 1: 8.2%). The two frames
   are visually identical. This P1 is closed.
3. **Facade consistency — PARTIAL.** The large centre building
   in all turn frames now carries an obvious tiled wall
   (~30–50px), and report `facadePx` low/mid/tower/max =
   21/39/56/56 matches the 20–56px goal. Roads, lane dashes,
   and intersections stay legible; no facade swallows a road.
   But other large roofs still read near-flat with a thin edge
   (turn-045 bottom-centre grey roof, turn-000 bottom-centre),
   and triangular facade shards still poke beyond roof
   footprints (turn-090 left edge, turn-135 centre-left,
   turn-045 left). Height still reads inconsistently:
   tiled-wall buildings tall, plain large roofs flat.
4. **Evidence gaps — MOSTLY PASS.** Police lineup provided and
   clean. Open EXIT provided (`gameplay-exit-open-390`): green
   ring + EXIT label readable at 390px, distinct from locked.
   Cones: `gameplay-cones-390` + crop show a labelled ROADBLOCK
   striped barricade, readable as an obstacle — but no
   individual cone is identifiable as a cone in either frame.
   If the goal criterion means literal cones, it is still
   unproven; if it means roadblock obstacles, it passes.

## Regressions

- None in the fixed areas: rotation across 000/045/090/135
  remains rigid, walls stay obvious in gameplay frames, car
  labels readable at 390px, `errors: []` in the capture report.
- Gate evidence gap (not a visual regression): the capture
  report carries no `npm test` result, so GOAL criterion 3's
  test gate cannot be signed off from this evidence. Perf in
  the sweep (13.9 fps, p95 frame 187.9ms) is capture-rig
  numbers, not judged here.

## P0 (blocks ship)

1. **Chennai + Dubai silhouettes only.** Wheels overlap the body
   with no white gap (Dubai front-left; Chennai front wheel
   tucked under the nose, both rear wheels visible); thin the
   side extrusion band on narrow bodies so it reads as a side,
   not a second hull; drop Dubai's left-rear black bar and
   narrow its rear bar. Chennai must read as an auto —
   canopy, driver, three wheels — with no label. Seattle and
   police need no further work; do not regress them.

## P1 (fix this loop)

1. **Facade clamp/consistency:** no triangular shards beyond
   roof footprints in turn frames; minimum obvious wall on
   plain large roofs, not only tiled ones.
2. **Cone evidence:** one 390px frame where individual cones
   are identifiable as cones, or amend the criterion to
   roadblock obstacles.
3. **Gate evidence:** include the `npm test` result in the
   round evidence so criterion 3 is sign-offable.

## P2 (backlog, non-regression)

- Sight-cone wash still flattens detail (red cone in chase
  covers buildings/roads; white outline in cones frame is
  visually noisy) — carried from round 1, out of scope.
- Tiny parked cars/props still read as debris at 390px.
- GARAGE/P labels clip at frame edges (turn-135 right edge);
  HUD + banner text load unchanged.
- Muddy brown/grey roof palette; road-vs-roof contrast low in
  patches of the turn frames.

## Verdict

**ITERATE.** Rebake and shadow P1s are closed, Seattle/police
are clean, and the score jump is real. Ship gate is no P0, and
Chennai/Dubai still fail round 1's explicit silhouette test.
One focused round on those two cars plus facade shards should
close this; nothing here looks like a ceiling.
