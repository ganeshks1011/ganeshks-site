# VERGE realism — Round 11 review (fresh reviewer)

Evidence reviewed only: `evidence/desktop.png`, `evidence/hero-closeup.png`,
`evidence/mobile-heading-a.png`, `evidence/mobile-heading-b.png`.

Goal: bear / scooter / road realistic, textured road unblocked, true 3D lighting.

## Score: 7.3 / 10

## Verdict: ITERATE

Not SHIP against a 9+ realism goal. Not yet CEILING: several defects below are
plain fixable errors (floating pillar bases, rider contact points, faceted
water), not taste. But see the ceiling note — polish alone will not reach 9.

| Dimension | Score | Note |
|---|---:|---|
| Road: textured + unblocked | 7.8 | Best element. Asphalt grain, dashes follow both headings, no barrier/kerb blocking the slab, zigzag ahead readable at a glance. |
| Bear | 7.0 | Fur texture, ears, scarf read instantly from behind; anatomy/contact points fail close up. |
| Scooter | 7.2 | Teal bodywork, mirror, lit tail light, rear tyre all read; front assembly and floorboard do not. |
| True 3D lighting / shadow | 7.0 | Real cast shadows on road and water, consistent sun side; shadow length/direction on water disagrees with the hero shadow. |
| Water / environment | 6.2 | Weakest element. Flat streaked plane, visible facets, foam and pillar shadows detached from pillars. |
| Readability (both headings) | 8.8 | Heading A and B both orient the hero correctly on the slab; next turn and gems legible on mobile. |

## What works

- The road is genuinely unblocked and flush-edged in all four frames; nothing
  sits on the slab except the hero and gems. The turn ahead is readable early.
- Asphalt has grain and value variation, not flat grey; slab sides and pillars
  carry a separate concrete texture, so top/side/underneath separate in 3D.
- Hero is a true 3D form lit from one side, with a contact shadow that grounds
  the rear tyre; scarf trails opposite travel in both headings.
- Mobile framing is strong: hero low, road snaking up-frame, HUD minimal
  (pause + score pill only).

## P0 — blocks 9+ / must fix

1. **Pillar bases float above the water.** In both mobile frames the nearest
   pillars end in a flat cut above the surface, with the white foam ring and
   dark shadow sitting below them, disconnected (mobile A bottom-right pillar;
   mobile B bottom-left pillar). A support that does not reach the water reads
   as a rendering bug, not realism. Extend pillars below the waterline and
   centre foam/shadow on the actual base.
2. **Rider contact points fail in close-up.** The visible arm is a cylindrical
   stump ending near the mirror; no paw visibly grips a handlebar (the bar
   itself is almost invisible). The foot hangs as a pale slab over a thin blue
   plank that protrudes like a ski — that plank does not read as a scooter
   floorboard. Bear, seat and bodywork merge into one brown/teal mass with no
   ambient occlusion seam. Fix grip, foot-on-floorboard, and seat separation;
   the hero is on screen 100% of play, so this is the realism ceiling in
   miniature.
3. **Foreground water is a flat, faceted plane.** Large pale polygon patches
   (mobile A/B bottom corners, hero-closeup right) and repeating horizontal
   streak bands give away a textured plane with no normal detail, displacement
   or reflection. It occupies roughly half of every frame, so it caps the
   realism score regardless of hero quality.

## P1 — should fix

4. **Shadow inconsistency.** Pillar shadows on water are very long, sharp dark
   smears; the hero/road shadows are short. One sun cannot produce both.
   Shorten/soften water shadows or match the sun angle everywhere.
5. **Road too pristine, edges razor-sharp.** Dashes are uniformly bright and
   unworn; at corners they kink into a doubled "V" (mobile B bottom-right,
   desktop mid-right) instead of following the turn cleanly. Slab edges have
   no bevel, wear, staining or edge line, so the slab reads as an extruded
   CG block. Asphalt speckle tiling is visible in the near foreground.
6. **Scooter front half is missing in action.** Front wheel, leg shield and
   handlebar are occluded or absent-looking; the mirror stalk floats with
   nothing anchoring it. In heading B the mirror sits left of the bear with no
   visible bar connecting it.
7. **Bear surface reads plush-toy, not animal.** Fur texture is blotchy with
   bald-looking patches on the head/back; ears are flat dark discs; scarf is a
   stiff flat ribbon with a hard saturated colour and no fold shading. Fine for
   charm, short of "realistic" as stated in the goal.
8. **Desktop framing wastes ~45% of width** on blurred gradient side bars.
   It looks like an unfinished letterbox rather than an intentional desktop
   composition, and shrinks the hero exactly where detail would show.
9. **Floating gold gems** with pin shadows are pure arcade tokens; they fight
   the realism goal (keep them if gameplay needs them, but they cost points
   against this goal, and their shadows are too small/sharp for their height).

## P2 — polish

10. Pause button is oversized relative to the score pill, especially desktop.
11. No horizon, sky gradient or depth haze: distant road/water stay as
    saturated and sharp as the foreground, flattening depth.
12. Tail light is a flat red disc with a white ring; no lens depth or glow
    falloff on the bodywork.
13. Foam rings are static white blotches with hard edges; no breakup or fade.
14. Slab underside is near-uniform dark; no bounce light from the water.

## Ceiling note and break options

With the current asset class (textured low-poly hero, extruded slab, flat
water plane), fixing every P0/P1 above plausibly reaches ~7.8–8.0. That is a
good-looking stylised 3D game, not 9+ realism. Named options to break past it,
in expected-value order:

- **A. Water/environment upgrade (biggest single lever):** normal-mapped or
  shader water with moving normals, sun specular path, pillar reflections and
  soft foam blending; add horizon/haze. Fixes P0-3, P1-4, P2-11, P2-13 together.
- **B. Hero asset upgrade:** higher-fidelity bear (sculpted form, fur shell or
  groom-look texture, articulated arms ending in paws on real grips) and a
  modelled scooter with visible front assembly, floorboard, exhaust and PBR
  paint/metal/tyre materials. Fixes P0-2, P1-6, P1-7.
- **C. Lighting/post pass:** HDRI-style environment light, AO at contact
  seams, soft shadows matched to one sun, subtle bloom on tail light/gems,
  colour grade. Lifts everything ~0.3–0.5 but cannot rescue A/B defects alone.
- **D. Desktop composition:** widen the camera FOV / playfield on desktop
  instead of blurred bars, so the extra width shows water and road.

Recommendation: fix the three P0s first (they are bugs, not style), then decide
whether the goal is truly 9+ realism — that decision is really "fund option A
and/or B" — or whether ~8.0 stylised is the ship bar, in which case one more
polish round after P0 fixes should be enough.
