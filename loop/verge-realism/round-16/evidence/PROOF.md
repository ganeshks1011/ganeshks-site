# Round 16 proof — seat, front knot/belly, chrome/engine,
# clearcoat streak, distance water, plush pile
# (r15 review 8.4 ITERATE, no P0, five P1s)

Build: v20261230-46 (was v20261230-45). Builder only, no
self-score. Single black Cookie, scooter smaller, smaller
red scarf, motion/camera/anchor/flush road preserved.
Anchor x 50.0%, y 63.9% in riding captures (debugCamera,
unchanged).

## P1 fixes

1. Seat near-black gloss leather, not silver-bronze disc:
   env/sky lift killed on the seat specifically
   (envMapIntensity 0.7 -> 0.08, specularIntensity 0.35,
   sheen removed, colour 0x080707, roughness 0.3, tight
   clearcoat 0.4/0.1 for one narrow edge highlight, fine
   grain bump 0.18 -> 0.035), cushion narrowed/flattened
   (0.62x0.72 -> 0.55x0.66 saddle, not a platter), stitch
   dashes dark trim material, smaller and sunk to the
   shoulder (bright tan ring merged away, -1 draw call).
   GLB seat band darkened to near-black, stitch whisper,
   seat excluded from clearcoat/fresnel lift in shader.
   Seat now reads darker than torso fur in both closeups.
2. Front belly/knot continuous, no bow lumps: front band
   tucked up under the muzzle, ONE knot low on the belly's
   left edge, ONE short tail hanging from it along that
   edge; symmetric front tails deleted. Belly oval wider,
   taller, prouder (0.36 x 0.45), top reaching the muzzle:
   one uninterrupted tan oval between muzzle and bars in
   front-closeup/front-identity.
3. Chrome neutral metal, engine dark recess, clearcoat
   streak visible: chrome base 0x7e939e -> neutral grey
   0x9aa0a4, roughness 0.3 -> 0.2, env 1.35 -> 0.95 so
   ocean turquoise stops tinting stalks; mirror faces grey
   glass 0x8b9297, no emissive, env 1.65 -> 0.9, smaller
   faces/rims, thicker stalks, smaller bar-end caps.
   Engine band flattened to near-solid dark recess in
   shader (mix 0.93, not pattern scaling), wider/taller
   rear band, cowl seam strips removed (one panel break
   stays). Clearcoat streak: narrow centreline sky
   reflection on up-facing paint in shader plus thin
   up-facing gloss spine ridges fore/aft of the seat in
   the paint parts — one highlight line fender to tail,
   visible in hero closeups.
4. Distance water bands/facets + reflection smear: wave
   detail fields fade with camera distance before
   perspective compresses them into rows, wave direction
   rotates across the field, train far less anisotropic
   (x-scale 0.18 -> 0.42), quintic value noise + rotated
   2-octave fbm (sin-free hash, perf) for swell/wave (single-octave cells
   projected as diamonds), swell/deep-mid contrast cut,
   cross-chop rotated 25deg and distance-faded, ripple
   near-only. Reflection smear: waterline/shadow skirts
   broader with streaky anisotropic breakup so darkening
   streaks away from the deck/pilings like a reflection,
   within the same two draw calls.
5. Directional plush pile legible at 390px, still black:
   crest streaks coarser across (190 -> 150) and longer
   along y (5 -> 4), crest gain up with a narrower crest
   window (no grey speckle), head dimming eased, rim and
   sheen up; fur shell push 0.015 -> 0.023, coarser
   longer strand cells, stronger grazing alpha so the
   silhouette breaks into fuzz on head/shoulders at play
   size while albedo stays near-black.

## Ganesh 12-point graphics checklist — r16 update

Perf frame: balanced tier, DPR 1.5, draw calls A 48 /
B 48 / front 46 / fall 45 / game-over 45 / desktop 44,
budget <=60 (-2 vs r15: stitch merged into trim).
Hero GLB 415,816 bytes (<600KB), unchanged. No post.
1. Soft shadows — ALREADY, unchanged (PCFSoft, 1024).
2. Procedural noise — APPLIED further: fbm water,
   coarser directional pile crests.
3. Normal maps — ALREADY (fur normalScale 0.42).
4. Roughness — APPLIED: paint 0.08 vs seat gloss 0.3 vs
   chrome 0.2 vs fur/tan 0.94-1.0 separation.
5. High-poly — ALREADY; subdivision rejected (budget).
6. AO — ALREADY baked; SSAO rejected.
7. Clear coat — APPLIED visibly: centreline streak +
   spine ridges; judge hero-closeup/hero-closeup-b.
8. Planar reflection — REJECTED (draw-call budget);
   PMREM + skirt reflection smear substitute.
9. Volumetric fog — approximation ALREADY; volumetric
   rejected (fullscreen cost, edge readability).
10. Motion blur — REJECTED (turn-timing readability).
11. Emissive bloom — REJECTED as post; emissive + glow
    sprite substitute unchanged.
12. ACES — ALREADY (ACESFilmic, exposure 1.08, sRGB).

## Perf (balanced tier pinned, headless SwiftShader)

- Heading A: 48 calls, 86,298 tris, DPR 1.5.
- Heading B: 48 calls, 87,220 tris. Front: 46, 85,784.
- Fall: 45 calls, 86,654 tris. Game-over: 45, 86,654.
- Desktop: 44 calls, 85,388 tris, DPR 1 headless screen
  (balanced cap 1.5). All <=60.
- fps not meaningful headless; real-iPhone fps/feel is
  Ganesh's check.

## Gates

- typecheck: pass. unit: 72 pass / 0 fail. build: pass.
  build --check: "build output up to date (v20261230-46)".
- e2e: NOT green in this environment. Best run: 38 PASS,
  0 FAIL through perf/DPR checks, then autoplay wait
  timed out (180s) under shared-machine load (loadavg
  spikes 8-14 from other agents' Chromium/ffmpeg).
  Repeated runs flaked only on timing checks documented
  in tests/e2e.cjs as SwiftShader flakes: page.tap
  90s timeout, ball-roll delta in fixed 3.2s window,
  autoplay turns in fixed window. No functional
  assertion failure observed; motion/camera/gameplay
  code unchanged. Re-run e2e on a quiet machine.

## Evidence

- mobile-heading-a.png / mobile-heading-b.png: 390x844 @2x,
  balanced, real start; B after a real turn.
- hero-closeup.png / hero-closeup-b.png / front-closeup.png:
  520x600 crops of A/B/front.
- front-identity.png: dev yaw-pinned (150deg) three-quarter
  front, ready phase — belly/muzzle/nose/eyes/knot.
- fall.png: corner fall in frame, large water area (dev
  phase freeze holds falling phase for the capture,
  labelled here; renderer fall motion itself unmodified).
- game-over.png: settled card frame, large water area.
- desktop.png: 1280x800 playing, large water area.
- og.jpg + assets/thumbs/gen2-verge.webp recropped from A.
