# VERGE realism round 14 — fresh reviewer

Build reviewed: v20261230-44, evidence in `round-14/evidence/`
only (PROOF.md + 8 captures). No code read, no self-review.
Previous round: 7.9/10 ITERATE, no P0.

## Score: 8.2/10 — ITERATE (goal 9+ not met)

Real gains over r13, all visible in the captures: the front
three-quarter finally reads as Cookie (tan muzzle, dark nose,
bead eyes with catchlights, tan inner ears/paws/belly, red
scarf at the front), the scooter paint is clean teal with a
visible gloss band on the front fender and side panels,
mirrors are small and dark instead of binocular eyes, the
fall stays in frame with no black streak on the water, and
the game-over hero no longer peeks or edge-clips. Road is
flush and unblocked in both headings, one Cookie only, red
scarf reads at gameplay distance, dynamic shadow grounds the
hero on the deck. What keeps this under 9 is material read at
close range: fur, seat/engine mass, and water still look
procedural rather than plush, glossy, and wet.

## P0 — none

Nothing blocks play or breaks the identity. Single black
Cookie, smaller teal scooter, flush road, fall and game-over
framing all pass in evidence.

## P1

1. **Fur reads as grey speckle, not directional plush pile.**
   In both hero closeups the additive noise lightens the whole
   head/torso to mottled dark grey; strands do not visibly run
   in one direction, so at close range it reads as stone or
   felt static, and Cookie is less black than the goal states.
   Fix: keep the interior nearer black (cut additive amplitude
   on up-facing/head areas), make the strand stretch actually
   legible as downward pile, and let rim/sheen, not albedo
   speckle, carry the plush read.
2. **Seat / tank / engine mass is still a muddy dark pattern.**
   Rear closeups show a patterned teal-black block under the
   bear; the seat barely separates from the torso (thin brown
   band), and gloss is only convincing on the front fender and
   side panel. Fix: a distinct matte seat shape with a clean
   silhouette gap from the belly, simpler darker engine
   recess, and one continuous clearcoat highlight running
   fender-to-tail so the whole scooter reads glossy, not just
   its front half.
3. **Front belly is fragmented.** In front-closeup the tan
   belly is broken up by the two scarf tails and dark spots,
   reading as patches rather than one matte-tan oval; scarf
   front reads as two red tabs, knot not legible. Fix: widen/
   raise the belly oval so a continuous tan area survives
   between the tails, move tails outward or shorten them, and
   make the knot a single readable offset lump.
4. **Water is flat banded turquoise with blotchy foam.**
   Horizontal streak bands repeat across every frame, foam at
   piling bases is white blotches, and piling shadow streaks
   are still hard dark smears. Softer than r13, but it is the
   largest surface on screen and the least realistic. Fix:
   break band periodicity (vary wavelength/phase with depth),
   make foam a thin broken ring at the waterline only, and
   fade piling streaks into the general shadow direction with
   much lower contrast.

## P2

- Game-over card is translucent enough that the settled hero
  ghosts through its left side. Either raise card opacity or
  accept it as intentional; as captured it looks accidental.
- Mirror stalks are thin lollipops in front view; chrome
  forks read blue-grey plastic at close range. Thicken stalks
  slightly, add one bright specular edge to forks/bars.
- Rear tyre tread is chunky motocross, at odds with the
  scooter; finer tread or a smoother tyre with a sidewall
  ring would match the vehicle.
- Road surface texture repeats visibly down the straights and
  pilings are plain boxes with streaky sides; acceptable at
  speed, noticeable in stills/desktop.
- Desktop letterbox bars are a flat teal gradient that does
  not match the water tone at the playfield edge.

## Goal checklist audit (from evidence + PROOF)

- Single black Cookie, tan muzzle/belly/paws/inner ears, red
  scarf: **pass** front and rear; blackness diluted by fur
  speckle (P1-1).
- Plush directional fur: **partial** — plush silhouette and
  rim read, directionality not legible (P1-1).
- Scooter smaller than bear, glossy teal, chrome, mirrors,
  seat, tread, tail: **partial** — size/gloss/mirrors/tail
  light/rack pass; seat and engine mass muddy (P1-2), tread
  wrong vehicle class (P2).
- Road flush, unblocked, both headings: **pass**.
- Shadow: **pass** — soft dynamic shadow grounds hero, no
  airborne streak in fall frame.
- Water: **partial** (P1-4). Game-over: **pass** with ghost
  nit (P2).
- Perf: PROOF reports 44–49 draw calls (<=60), DPR 1.5
  balanced, hero GLB 415,816 bytes (<600KB). Accepted as
  stated; fps headless not meaningful, real-iPhone check is
  Ganesh's.
- 12-point graphics checklist: all 12 items in PROOF are
  dispositioned applied / already / rejected with a reason
  (soft shadows, noise, normal maps, roughness, high-poly,
  baked AO vs SSAO, clearcoat, planar reflection rejected on
  draw-call budget, fog approximation, motion blur rejected
  for turn readability, bloom rejected for emissive substitute,
  ACES). Justifications are coherent with the perf budget;
  the visible shortfalls above are tuning, not missing items.

## Verdict

ITERATE. Fix P1-1 to P1-4 (fur blackness/direction, seat and
full-length gloss, continuous belly, water banding/foam),
recapture the same 8 frames, re-review. No P0, so this is a
material-realism gap to 9+, not a rebuild.
