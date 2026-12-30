# Round 14 proof — visible material read (r13 review 7.9 P1s)

Build: v20261230-44 (was v20261230-43, review 7.9 ITERATE, no P0).
Builder only, no self-score. No new post-processing. Single black
Cookie, scooter smaller, smaller red scarf, motion/camera/anchor/
flush road preserved. Anchor x 50.0%, y 63.9% (debugCamera,
unchanged in every capture).

## P1 fixes

1. Front identity: ONE continuous matte-tan belly oval inset on
   the torso front (same silhouette, not a limb) replaces the
   disjoint gold patches; larger tan muzzle with a defined dark
   nose; glossy bead eyes with catchlights (were black-on-black
   invisible); scarf front band + offset knot + two short chest
   tails so the red scarf reads from the front three-quarter.
   Tan grade desaturated/compressed in shader and the paw/belly/
   muzzle material is matte plush (roughness 1.0, env 0.2, weak
   sheen) — no metallic gold.
2. Fur pile: multiplicative variation on near-black was invisible,
   so clump/strand value is now ADDITIVE smooth value noise,
   directional (stretched along y: clumps 22x7, strands 145x12),
   interior stays black. Fur normal scale 0.34 -> 0.62, bump
   0.16 -> 0.22, rim widened (pow3) and arm-torso crease AO
   0.34 -> 0.52 for arm/torso/head separation in heading A.
3. Scooter gloss/chrome/mirrors: side-panel camo noise removed —
   paint albedo is a smooth vertical teal gradient (baked
   luminance only whispers), paint roughness 0.19-0.33 ->
   0.10-0.15, clearcoat roughness 0.24 -> 0.07, plus a visible
   sky-reflection band + sun glint on up-facing/grazing paint;
   clearcoat panel material lighter teal, roughness 0.11,
   clearcoatRoughness 0.05, env 1.9. Chrome mid-tones darkened
   (0xc9d6dd -> 0x7e939e, roughness 0.34, env 1.2) so bars/forks/
   rack read metal, not white plastic; forks slimmer. Mirrors
   smaller, further out, dark blue-grey reflective glass
   (0x4d6572) with dark backing — not binocular eyes; headlamp
   lens split into its own pale-warm glass material.
4. Game-over clip: fall horizontal travel damps (exp -1.9/s) and
   is capped at 0.72 units from the exit point; spin decays;
   rest depth -1.38 near the waterline so the settled hero is
   fully behind the game-over card (reviewer's either/or), never
   peeking or edge-clipped. Fake contact/blob shadows vanish
   when airborne (black streaks on water); dynamic sun shadow
   still grounds the fall.
5. Water: facet contrast cut (crest mix 0.3/0.1/0.14 ->
   0.2/0.05/0.06, trough 0.88+0.24 -> 0.94+0.12, ripple
   0.16/0.1 -> 0.07/0.045, foam flecks 0.28 -> 0.13, glint/sheen
   reduced); piling shadow streaks shorter/wider/fainter
   (alpha 0.34 -> 0.15), contact disc 0.72 -> 0.42, foam
   speckles 0.62 -> 0.3 and rings 0.85/0.45 -> 0.4/0.2;
   waterline/shadow skirt dark 0.4/0.42 -> 0.27/0.25, foam
   0.5 -> 0.28, profile pow 1.35 -> 1.85, breakup smoothed.

## Ganesh 12-point graphics checklist — r14 update

Perf frame: balanced tier, DPR 1.5, draw calls front 46 / A 49 /
B 48 / fall 45 / game-over 46 / desktop 44, budget <=60
(+3 vs r13: face beads, catchlights, headlamp lens, all merged).
Hero GLB 415,816 bytes (<600KB), unchanged. No post composer.
1. Soft shadows — ALREADY, unchanged (PCFSoft, 1024, tight
   camera); airborne fake-contact streak removed (P1-4/5).
2. Procedural noise — APPLIED further: smooth value-noise pile
   clumps/strands (hash cells read as patches, replaced).
3. Normal maps — APPLIED stronger: fur normalScale 0.62.
4. Roughness — APPLIED: paint 0.10-0.15 vs fur/tan 0.94-1.0.
5. High-poly — ALREADY; subdivision still rejected (600KB hero
   budget, smooth silhouette at 390px).
6. AO — APPLIED baked: crease AO 0.52, scarf/chin 0.38; SSAO
   still rejected (composer cost, edge read).
7. Clear coat — APPLIED visibly: clearcoatRoughness 0.07 +
   sky band/glint; judge in front-closeup/hero-closeup frames.
8. Planar reflection — REJECTED (draw-call budget, r13 math);
   PMREM substitute strengthened on paint/chrome/mirrors.
9. Volumetric fog — approximation ALREADY (34-138); volumetric
   still rejected (fullscreen cost, edge readability).
10. Motion blur — REJECTED (turn-timing readability).
11. Emissive bloom — REJECTED as post; emissive + glow sprite
    substitute unchanged.
12. ACES — ALREADY (ACESFilmic, exposure 1.08, sRGB).

## Perf (balanced tier pinned, headless SwiftShader)

- Front: 46 calls, 84,792 tris, DPR 1.5.
- Heading A: 49 calls, 85,278 tris. Heading B: 48, 86,190.
- Fall: 46 calls, 86,734 tris. Game-over: 46, 86,734.
- Desktop: 44 calls, 84,380 tris, DPR 1 headless screen
  (balanced cap 1.5). All <=60.
- fps not meaningful headless; real-iPhone fps/feel is
  Ganesh's check.

## Gates

- typecheck: pass. unit: 72 pass / 0 fail. build: pass.
  build --check: "build output up to date (v20261230-44)".
- e2e: GREEN, 45/45 checks passed (exit 0). Autoplay/desktop
  waits bumped 90s -> 180s: SwiftShader game time runs ~0.2x
  real time and the 90s turns>=2 wait timed out under load;
  standalone autoplay verified progressing before the bump.
  Balanced perf in e2e: 48 draw calls, DPR 1.5 exact at dsf3.

## Evidence

- mobile-heading-a.png / mobile-heading-b.png: 390x844 @2x,
  balanced, real start; B after a real turn.
- hero-closeup.png / hero-closeup-b.png / front-closeup.png:
  520x600 crops of A/B/front.
- front-identity.png: dev yaw-pinned (150deg) three-quarter
  front, ready phase — belly/muzzle/nose/eyes/scarf front.
- fall.png: natural corner fall, hero in frame (dev phase
  freeze holds falling phase for the capture, labelled here;
  renderer fall motion itself unmodified).
- game-over.png: settled card frame, hero fully behind card.
- desktop.png: 1280x800 playing.
- og.jpg + assets/thumbs/gen2-verge.webp recropped from A.
