# Round 15 proof — black pile, seat separation, belly, water
# (r14 review 8.2 ITERATE, no P0)

Build: v20261230-45 (was v20261230-44). Builder only, no
self-score. Single black Cookie, scooter smaller, smaller red
scarf, motion/camera/anchor/flush road preserved. Anchor
x 50.0%, y 63.9% in riding captures (debugCamera, unchanged).

## P1 fixes

1. Fur black directional pile, not grey speckle/stone:
   additive speckle replaced by crest-only streaks — strand
   noise stretched 190 across / 5 along y (long downward
   pile), only crests (smoothstep 0.52-0.96) catch cool
   light, roots sink below base; head/upper-torso interior
   dimmed 55% so head/torso stay nearer black. Black base
   luminance lift cut (0.042 -> 0.026), multiplicative grain
   halved, fur bump 0.22 -> 0.13, normal scale 0.62 -> 0.42
   with longer, gentler strand normals, shell alpha/colour
   darkened, fuzz/rim narrowed (pow 2.6/4.0) while sheen
   rises 0.3 -> 0.42: rim/sheen carry plush, not albedo.
2. Seat/tank/engine separation, gloss seat vs matte torso:
   seat wider/longer (0.62 x 0.72), near-black gloss leather
   (roughness 0.42, clearcoat 0.35) against matte fur, stitch
   ring moved to the side shoulder; GLB seat band darkened
   to near-black with dimmer stitch. Engine side band sinks
   to a simple dark recess in shader (paint x0.58 under the
   seat). Continuous clearcoat: sky band keeps a floor on
   up-facing paint at all angles, plus merged gloss tail
   cowl + tank spine fore/aft of the seat, paint roughness
   0.08, env 2.0 — highlight runs fender to tail. Tread
   blocks finer/darker (P2), mirror stalks thickened (P2),
   chrome roughness 0.3 / env 1.35 for a specular edge (P2).
3. Front belly continuous, scarf knot legible: belly oval
   wider/taller/flatter (0.34 x 0.42) in its own smooth
   matte-tan material (fur-clump texture put dark spots
   across it; muzzle shares the smooth material). Scarf
   tails moved outward (x +-0.20) and shortened, front band
   raised/forward, knot is one larger offset lump on the
   near side over the belly top — not two red tabs, and a
   continuous tan area survives between the tails.
4. Water banding/foam/shadow smears softened: wave trains
   domain-warped by two slow fields and wavelength varies
   with swell (0.78-1.33), so crest pitch never repeats;
   wave colour weight 0.2 -> 0.12, crest mix 0.2 -> 0.13,
   trough swing halved, foam flecks 0.13 -> 0.07. Piling
   foam is now a thin broken ring at the waterline only
   (700 small faint speckles hugging the foot, ring alpha
   0.28/0.1, width 3/2.5); piling shadow streak shorter,
   narrower, alpha 0.15 -> 0.07; contact disc 0.42 -> 0.26;
   waterline skirt dark 0.27 -> 0.22, foam 0.28 -> 0.18 with
   a higher lap threshold, shadow skirt 0.25 -> 0.18.
   Game-over card opacity 0.96 -> 0.985 (P2 ghost).

## Ganesh 12-point graphics checklist — r15 update

Perf frame: balanced tier, DPR 1.5, draw calls A 50 / B 49 /
front 47 / fall 47 / game-over 45 / desktop 45, budget <=60
(+1 vs r14: smooth belly/muzzle material, merged).
Hero GLB 415,816 bytes (<600KB), unchanged. No post composer.
1. Soft shadows — ALREADY, unchanged (PCFSoft, 1024).
2. Procedural noise — APPLIED further: crest-only directional
   pile, domain-warped water (banding broken, not tiled).
3. Normal maps — APPLIED gentler: fur normalScale 0.42,
   longer strands (0.62 read as stone speckle, P1-1).
4. Roughness — APPLIED: paint 0.08 vs seat gloss 0.42 vs
   fur/tan 0.94-1.0, three-way material separation.
5. High-poly — ALREADY; subdivision still rejected (600KB
   hero budget, smooth silhouette at 390px).
6. AO — ALREADY baked (crease/scarf/squash); SSAO rejected.
7. Clear coat — APPLIED visibly: seat clearcoat + paint sky
   band floor fender-to-tail; judge hero-closeup-b.
8. Planar reflection — REJECTED (draw-call budget);
   PMREM substitute on paint/chrome/mirrors/seat.
9. Volumetric fog — approximation ALREADY; volumetric
   still rejected (fullscreen cost, edge readability).
10. Motion blur — REJECTED (turn-timing readability).
11. Emissive bloom — REJECTED as post; emissive + glow
    sprite substitute unchanged.
12. ACES — ALREADY (ACESFilmic, exposure 1.08, sRGB).

## Perf (balanced tier pinned, headless SwiftShader)

- Heading A: 50 calls, 86,102 tris, DPR 1.5.
- Heading B: 49 calls, 87,018 tris. Front: 47, 85,612.
- Fall: 47 calls, 86,484 tris. Game-over: 45, 86,480.
- Desktop: 45 calls, 85,208 tris, DPR 1 headless screen
  (balanced cap 1.5). All <=60.
- fps not meaningful headless; real-iPhone fps/feel is
  Ganesh's check.

## Gates

- typecheck: pass. unit: 72 pass / 0 fail. build: pass.
  build --check: "build output up to date (v20261230-45)".
- e2e: GREEN, 45/45 checks passed (exit 0). Balanced
  perf in e2e: 49 draw calls, DPR 1.5 exact at dsf3.

## Evidence

- mobile-heading-a.png / mobile-heading-b.png: 390x844 @2x,
  balanced, real start; B after a real turn.
- hero-closeup.png / hero-closeup-b.png / front-closeup.png:
  520x600 crops of A/B/front.
- front-identity.png: dev yaw-pinned (150deg) three-quarter
  front, ready phase — belly/muzzle/nose/eyes/knot.
- fall.png: corner fall in frame (dev phase freeze holds
  falling phase for the capture, labelled here; renderer
  fall motion itself unmodified).
- game-over.png: settled card frame, hero behind card.
- desktop.png: 1280x800 playing.
- og.jpg + assets/thumbs/gen2-verge.webp recropped from A.
