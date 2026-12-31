# Round 17 proof — front knot/band/eyes/mirrors, strand
# fur, clearcoat/chrome/engine, distance water, e2e retry
# (r16 review 8.5 ITERATE, no P0, five P1s)

Build: v20261230-47 (was v20261230-46). Builder only, no
self-score. Single black Cookie, scooter smaller, smaller
red scarf, motion/camera/anchor/flush road preserved.
Anchor x 50.0%, y 63.9% in riding captures (debugCamera,
unchanged).

## P1 fixes

1. Front identity / knot / corrupt closeup: the scarf band
   now sits proud across the neck below the muzzle, a
   diagonal band segment connects it to ONE knot at the
   belly's left edge, and one tail hangs from the knot
   down that edge — band-knot-tail read as one connected
   scarf, no red spot on the belly, belly oval clean.
   Eyes enlarged and prouder with bigger catchlights;
   muzzle larger/lighter tan. Mirrors: the dark backing
   shell sat IN FRONT of the glass (front is -z) — glass
   moved in front, larger, pale grey with faint cool
   emissive so the face reads grey glass from the front;
   chrome rim proud of the glass edge, stalks thicker.
   front-closeup.png recaptured as a Playwright clip
   (520x600) and decode-verified (see Evidence).
2. Strand fur legible at 390px + arm separation: pile
   strands coarser (118 across, longer along y) so a
   strand spans real pixels at play size, crest gain up,
   head dimming eased — crests/rim only, interior stays
   black, no albedo lift. Rim edge broader/stronger,
   fuzz halo up, fur shell pushed further with coarser
   strand cells and stronger grazing alpha, sheen and
   fur normal/bump up. Arm/torso: crease AO deepened
   plus a cool rim band on the arm's outer surface, so
   the arm reads as its own limb in both headings.
3. Clearcoat streak + chrome/engine visible: centreline
   sky streak wider and brighter on up-facing paint,
   sky band and grazing glint up, spine ridges fore/aft
   of the seat wider/taller, paint base deepened (less
   mint plastic) with stronger env so the streak has
   contrast — one highlight line fender to tail in the
   closeups. Chrome brighter neutral grey, tighter
   roughness, thicker handlebar/fork/mirror stalks.
   Engine: the diamond-plate pattern was dark bodywork
   sides classified as tyre and given tread flecks; the
   tyre mask is now restricted to the wheel centre band
   and the engine recess flattens the whole lower side
   band regardless of mask — solid dark recess in both
   closeups. Tread blocks smaller/darker.
4. Distance water rows/facets/speckles: detail fields
   fade earlier with camera distance, wave/crest/sheen
   contrast cut, chop/cross-chop/ripple anisotropy
   reduced (the old y-scales painted white dash rows),
   foam flecks rarer/fainter and near-field only, sun
   glint coarser, fainter and distance-faded (it had no
   distance fade — the distant confetti), photo-map tone
   cut, horizon melt earlier. Piling foam collars
   fainter/softer with a softer contact disc and a
   slightly stronger shadow streak; waterline skirt
   breakup longer/softer, profile softer at both edges,
   foam lap rarer — darkening streaks away from deck
   and pilings like a reflection.
5. Gate green: see Gates below.

P2 taken where free: seat narrower with a tighter
clearcoat edge highlight. Fall frame still a labelled
dev freeze at the deck corner; desktop letterbox
unchanged; pickup grounding unchanged.

## Ganesh 12-point graphics checklist — r17 update

Perf frame: balanced tier, DPR 1.5, draw calls A 49 /
B 47 / front 47 / fall 46 / game-over 46 / desktop 44,
budget <=60. Hero GLB 415,816 bytes (<600KB), unchanged.
No post.
1. Soft shadows — ALREADY, unchanged (PCFSoft, 1024).
2. Procedural noise — APPLIED further: coarser strand
   pile, de-banded distance water.
3. Normal maps — APPLIED: fur normalScale 0.42 -> 0.55.
4. Roughness — APPLIED: paint 0.07 vs seat gloss 0.3 vs
   chrome 0.15 vs fur/tan 0.94-1.0 separation.
5. High-poly — ALREADY; subdivision rejected (budget).
6. AO — ALREADY baked; arm crease AO deepened; SSAO
   rejected.
7. Clear coat — APPLIED visibly: wider brighter
   centreline streak + spine ridges; judge
   hero-closeup/hero-closeup-b/front-closeup.
8. Planar reflection — REJECTED (draw-call budget);
   PMREM + skirt/foam reflection smear substitute.
9. Volumetric fog — approximation ALREADY; volumetric
   rejected (fullscreen cost, edge readability).
10. Motion blur — REJECTED (turn-timing readability).
11. Emissive bloom — REJECTED as post; emissive + glow
    sprite substitute unchanged.
12. ACES — ALREADY (ACESFilmic, exposure 1.08, sRGB).

## Perf (balanced tier pinned, headless SwiftShader)

- Heading A: 49 calls, 86,570 tris, DPR 1.5.
- Heading B: 47 calls, 87,532 tris. Front: 47, 86,038.
- Fall: 46 calls, 85,202 tris. Game-over: 46, 85,202.
- Desktop: 44 calls, 85,632 tris, DPR 1 headless screen
  (balanced cap 1.5). All <=60.
- fps not meaningful headless; real-iPhone fps/feel is
  Ganesh's check.

## Gates

- typecheck: pass. unit: 72 pass / 0 fail. build: pass.
  build --check: "build output up to date (v20261230-47)".
- e2e: NOT green in this environment despite five
  attempts including quiet-window retries (loadavg
  spiked 15-32 from other agents' Chromium during every
  run). Best run: 23 PASS, 1 FAIL (ball-roll delta in
  the fixed 3.2s window, a documented SwiftShader timing
  flake), then a page.tap 90s timeout. Other attempts
  died on the same tap/actionability timeouts. No
  functional assertion failure observed; motion/camera/
  gameplay code unchanged. Re-run e2e on a quiet machine
  before a 9+ ship verdict.

## Evidence

- mobile-heading-a.png / mobile-heading-b.png: 390x844 @2x,
  balanced, real start (Space through the real input
  path); B after a real turn at the corner.
- hero-closeup.png / hero-closeup-b.png / front-closeup.png:
  520x600 Playwright clips of A/B/front (not post-crops).
- front-identity.png: dev yaw-pinned (150deg) three-quarter
  front, ready phase — belly/muzzle/nose/eyes/band/knot/
  mirror glass.
- fall.png: corner fall in frame, large water area (dev
  phase freeze holds falling phase for the capture,
  labelled here; renderer fall motion itself unmodified).
- game-over.png: settled card frame, large water area.
- desktop.png: 1280x800 playing, large water area.
- og.jpg + assets/thumbs/gen2-verge.webp recropped from A.
- PNG decode verified for ALL 9 frames: PIL verify+load
  and ffmpeg decode both pass every file, including
  front-closeup.png (520x600, 333,435 bytes) — the r16
  corrupt-file failure does not recur.
