# Round 13 proof — tan identity, black pile, scooter detail, contact, fall

Build: v20261230-43 (was v20261230-42, review 7.6 ITERATE, no P0).
Builder only, no self-score. Single Cookie, scooter smaller,
black fur + red scarf, motion/camera/anchor/flush road/dynamic
shadow preserved. Anchor x 50.0%, y 63.9% (debugCamera, unchanged).

## P1 fixes
1. Tan identity: insets on the SAME GLB silhouette (marks, not
   limbs): inner-ear tan discs (crescent from rear, full disc in
   front-identity/front-closeup), tan paw caps on the grips,
   tan foot pads at the floorboard rear edge. Warm-tan shader
   detection broadened/brighter so baked muzzle/belly survive.
   Front frame via dev-only hero-yaw pin (?dev=1 setHeroYaw,
   never set in play): tan muzzle, belly, inner ears, paws on
   one silhouette.
2. Fur: true-black base (0.005 + lum*0.042), env/sheen/emissive
   lift cut (grey-felt cause), directional pile (long strand
   cells fine-across/stretched-along-y + clumps + dark roots),
   fur normal map, narrow cool rim (pow4) separating arm/torso/
   head while interior stays black, shell halo darkened/thinned.
3. Scooter detail at play size: seat stitch dashes enlarged and
   raised to cushion shoulder (+ brighter shader stitch), tread
   blocks larger/lighter with sidewall pinstripe contrast vs
   darker tyre, chrome handlebar thicker/longer with bar-end
   caps outside the paws, brighter chrome, floorboard wider
   with lighter rubber mat + foot contact discs + chrome edge
   trim, exhaust moved outward, rear rack rebuilt as open
   chrome grid (cross bars + 3 slats + side rails + struts),
   daylight between slats, no slab.
4. Tyre contact: contact patches tighter (halo 68/46, core
   33/36 at 0.94, underbody shade halved); tyre trail near-
   invisible in normal riding (alpha 0.04, fade 55, width
   0.02), reads only during/just after a skid turn (0.3).
   No skid-smear streak in either heading frame.
5. Fall/game-over: fall rest raised (-1.7 -> -1.02) so the
   fallen hero stays in frame; fall.png is the falling phase
   hero in shot (dev-only setFallFrozen holds the phase for
   the headless capture, labelled here; renderer fall motion
   itself unmodified). game-over.png card frame also captured.
   E2E tap-stability flake fixed with force taps (same
   rationale as the existing perf-page force tap).

## Ganesh graphics list (2026-12-30 08:01 PST) — disposition
Perf frame: balanced tier, DPR 1.5, draw calls 45/44/43/42/40
(headings/front/fall/desktop), budget <=60. Hero GLB 415,816
bytes (<600KB), unchanged. No post-processing composer added.
1. Soft shadows — ALREADY: PCFSoftShadowMap, 1024 shadow map
   balanced, tight 5.5-unit shadow camera, normalBias 0.012,
   plus contact patches. No change needed; verified in frames.
2. Procedural noise — ALREADY + APPLIED: road macro/aggregate/
   crack/patch value-noise shader, canvas fur/knit/tread; r13
   directional strand/clump pile noise on fur.
3. Normal maps — APPLIED: fur normal map generated (Sobel of
   strand height field, normalScale 0.34; paint restores
   geometric normal in shader). Slab already had CC0 rock
   normal (0.55); asphalt bump + roughnessMap already present.
4. Roughness — ALREADY + APPLIED: per-fragment masks (paint/
   fur/seat/tyre), road roughnessMap + macro sheen; r13 strand-
   varied roughness (paint 0.19-0.33, fur 0.90-1.0).
5. High-poly mesh — ALREADY: hero GLB 21,398 verts / 23,858
   tris, scene ~81k tris. Subdividing would breach the 600KB
   hero budget for no silhouette gain at 390px. Rejected
   further subdivision with that evidence.
6. Ambient occlusion — APPLIED (baked, no SSAO pass): contact
   patches, seat squash shadow, seat AO rim; r13 scarf/chin
   band + arm-torso crease AO in hero shader. SSAO post pass
   rejected: composer cost + edge-read risk for a contact
   effect the baked terms already deliver.
7. Clear coat — ALREADY: MeshPhysicalMaterial clearcoat masked
   to teal paint only, clearcoat panels/fender, tail-light
   lens clearcoat; fur sheen masked separately.
8. Planar reflection — REJECTED: a true planar reflector
   re-renders the scene, roughly doubling draw calls
   (45 -> ~90, over the <=60 budget) plus a render target at
   DPR 1.5. Substitute already present: PMREM environment
   (sky/sun/ocean) reflected in paint/chrome/mirrors, water
   specular + bridge shadow/foam on the surface.
9. Volumetric fog — APPLIED as approximation, volumetric
   REJECTED: linear distance fog tightened 40-155 -> 34-138
   so the far ridge hazes into sky/water. Raymarched
   volumetrics = fullscreen cost and would soften the edge
   the player must judge; readability loss.
10. Motion blur — REJECTED: blurs the verge edge and turn
    timing the game is judged on, needs a post pass, conflicts
    with prefers-reduced-motion handling. No readability-safe
    version at this budget.
11. Emissive bloom — REJECTED as post pass (composer + blur
    passes, HUD wash, perf); substitute ALREADY present:
    emissive tail light + additive glow sprite, emissive gems,
    sun sprite. Glow reads without bloom.
12. ACES tone mapping — ALREADY: ACESFilmicToneMapping,
    exposure 1.08, sRGB output. Verified in renderer setup.

## Perf (balanced tier pinned, headless SwiftShader)
- Heading A: drawCalls 45, triangles 81,568, DPR 1.5.
- Heading B: drawCalls 44, triangles 82,484, DPR 1.5.
- Front identity: 43 calls. Fall: 42. Desktop: 40 (DPR 1
  headless screen; balanced cap 1.5). All <=60.
- fps not meaningful headless (~100ms SwiftShader frames);
  real-iPhone fps/feel still Ganesh's check.

## Gates
- typecheck: pass. unit: 72 pass / 0 fail. build: pass.
  build --check: "build output up to date (v20261230-43)".
- e2e: GREEN, 45/45 checks passed (exit 0). Fixes: force
  stage taps, 90-180s SwiftShader timeouts, waitForFunction
  options-as-arg bug, bubble-line assert after fade window,
  close first context before perf page. Balanced perf in e2e:
  45 draw calls, DPR 1.5 exact at dsf3.

## Evidence
- mobile-heading-a.png / mobile-heading-b.png: 390x844 @2x,
  balanced, real touchscreen start; B after a real turn.
- hero-closeup.png / hero-closeup-b.png: crops of A/B.
- front-identity.png / front-closeup.png: dev yaw-pinned
  three-quarter front (identity marks), ready phase.
- fall.png: falling phase, hero in frame (dev phase freeze,
  see above). game-over.png: card frame.
- desktop.png: 1280x800 autoplay.
- og.jpg + assets/thumbs/gen2-verge.webp recropped from A.
