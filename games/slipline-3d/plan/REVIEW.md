# Reviewer loop
Round 1 (home 390 screenshot, pre-fix): overall 3.5/10, realism 2.5, identity 2, readability 6.
P0s: no hero car, no Seattle identity, fps label (?fps param only, not shipped default),
floating slab, no scrim (gradient existed, strengthened by lower hero camera).
Fixes applied: street-level hero camera on player cab, dusk gradient sky dome + fog,
larger windows fewer lit, blue-grey roofs + rooftop boxes, lighter asphalt,
one-line subtitle, title one line. Gameplay capture unavailable: headless GPU
crashed repeatedly under parallel-lane memory pressure; manual render + unit
seed sweep passed. Re-review owed with gameplay capture / Ganesh iPhone.

Round 2 (2026-12-31, gameplay captures 390x844, swiftshader 1-2fps, pixelRatio 0.55;
shots/r2-*.png; natural chase unreachable at 2fps so chase staged via test hooks):
overall 3.2, NFS-feel 2.0, realism 3.5, readability 2.5, next-action 3.0.
P0s: high/top-down camera (34m back/26m high), buildings occluding car/road,
player unreadable, no exit bearing.
Fixes (d20261231-2): low chase cam, footprint shrink toward centroid, wider roads,
smaller windows 28% lit, taillight bar, police red/blue glow pool, exit bearing
arrow, meters/speed hidden in intro, home camera behind cab, HUD backings.
Round 3a re-review: overall 3.9, NFS 2.7, realism 3.6, readability 4.3, next 3.5.
P0s left: foreground building occlusion, police invisible in chase, turn guidance.
Fixes: shrink 0.72, FOV 66->78, camera 13m/6.2m following lane offset, player
starts in lane, rear-threat pill (bearing+distance), turn pill with junction
distance, contact shadow, wheels out, SPOTTED/BUST labels, stronger streaks.
Round 3b re-review: overall 4.2, NFS 3.0, realism 2.8, readability 5.3, next 6.1;
P0s foreground occlusion + police invisible.
Fixes: per-building occlusion fade (corridor + <15m of camera -> 13% opacity),
player starts opposite lane, police red/blue ground wash + point light, threat pill.
Round 4 re-review: overall 5.5, NFS 4.3, realism 3.3, readability 6.9, next 7.7.
No gameplay-blocking P0 in frames; occlusion + invisible-police downgraded to P1
(not proven at junctions; pursuer still not literally visible). Ceiling named
~6.0-6.3 with box cars/buildings; breaking it needs visible pursuer/mirror,
hero-car pass, localized police lighting, street furniture. iPhone verdict still owed; headless stills do not
prove NFS feel, swipe boundary, or fps.

Hero-car + visible-pursuer pass (d20261231-3, 2026-12-31): rounded layered
hero taxi/police/traffic variants (glass, wheels/spokes, taxi sign+checker,
POLICE livery, push bar, lightbar strobes), rear-view mirror inset (x-flipped,
telephoto, pursuer 2.6x in mirror only, toggle + fps perf guard, hidden when
clear), camera pull-back when pursuer close behind, dual red/blue point
lights + wash (cut repeatedly per reviewer), instanced street furniture
(crosswalks, edge lamps, OSM signals cycling, signs, planters, bollards).
Reviewer rounds (390x844 staged chase, swiftshader soft): 5.7 (mirror 2.8)
-> 5.8 (mirror 4.2, home pin bug) -> 5.9 (mirror 4.6, hero 5.2) vs 5.5
baseline. P0s fixed: mirror size/exposure/identity, red wash, home pin,
one-line HUD. Remaining P0/P1 accepted with ceiling ~6.5-6.8 on this asset
base: intro pin/exit still hard to find, mirror police identity marginal,
buildings window-wallpaper, clear-state turn guidance weak. Not NFS parity.
Draw calls main pass ~180-480 by frustum (620 before instancing/merging).
iPhone verdict owed: fps with mirror, mirror readability, swipe feel.

Intro/mirror/buildings pass (d20261231-4, 2026-12-31): exit beacon 320m
pillar + pulsing rings + bordered EXIT/YOU pin labels, both pins framed in
portrait intro with fat dashed route path, hold wide ~1s then dive (2s, no
skip kept), intro EXIT pill from start, route chevrons + junction arrow +
suggested-turn pill (amber <45m), mirror 198x94 with front POLICE plate,
headlight glows, bigger lightbar, distance tag, duplicate threat pill
removed, 10 seeded irregular facades (varied columns/floors/lit floors/
blinds/fins), per-building tint, lit storefront podiums merged, setback
crowns, roof cap material separate from facade, varied roof plant/water
towers. Reviewer rounds 390x844 staged: 6.1 (intro 3.8 mirror 5.7
buildings 4.2) -> 6.3 (5.2/6.0/4.5) -> 6.5 (intro 5.6 mirror 6.3 buildings
5.0 next-action 6.2 NFS 5.7 realism 4.9 readability 7.1) vs 5.9 baseline.
P0s fixed: home pin puck (pin/route overlay leaked onto home), waffle
roofs (cap material), HUD duplication, intro arrow contradiction.
Remaining P0/P1 accepted, ceiling named ~6.8-7.0 on procedural box
buildings/toy taxi: window scale/checkerboard on some towers, chevron bend
weak in stills, mirror cop small at 23m, speed sensation in stills, intro
city diamond with dead margins. Longer intro hold rejected: Ganesh 2s rule.
Draw calls ~450-510 main pass. Not NFS parity. iPhone verdict owed.

Material/asset pass (d20261231-5, 2026-12-31): Ganesh 12-item checklist,
disposition per item (applied / adapted / rejected with evidence):
| # | Item | Disposition | Implementation / evidence |
|---|---|---|---|
| 1 | Soft shadows | Applied | PCFSoft kept, frustum 520m->370m, radius 5, normalBias 0.9, low dusk sun long shadows; governor setEffects(false) drops castShadow first |
| 2 | Procedural noise | Applied | Canvas noise: asphalt aggregate/patches/cracks/manholes, concrete stains, brick/stone/glass facades, roof, worn lane paint, sky stars/clouds |
| 3 | Normal maps | Applied | Height->normal generator; asphalt, concrete, facades (window recess aligned to cells), tyre tread bump |
| 4 | Roughness | Applied | Roughness maps: wet wheel tracks/puddles near-mirror, facade glass vs stone, concrete wet stains; paint roughness 0.24 |
| 5 | High-poly mesh | Adapted | Hero only: 28-seg tyres, rounded panels, detail canopy icosahedron detail 2, needle 48-seg; traffic/props stay low-poly instanced (draw-call evidence below) |
| 6 | Ambient occlusion | Adapted (baked) | Window recess AO, slab shadow lines, cornice bands, contact shadows 0.58, podium/storefront base; no SSAO post pass (phone cost, mirror scissor) |
| 7 | Clear coat | Applied | Car paint clearcoat 1, glass 1, wet asphalt clearcoat 0.65 over roughness base |
| 8 | Planar reflection | Adapted (fake); true Reflector rejected | Equirect env map (dusk+neon) + elongated wet streaks under lamps/taillights/headlights; true planar pass would re-render ~330-420 calls and break mirror budget |
| 9 | Volumetric fog | Adapted (fake) | FogExp2 0.00052 + 14 drifting fog sprites + instanced lamp light cones; governor drops first |
| 10 | Motion blur | Adapted (fake) | Streaming speed streaks, FOV 62->81, camera roll/vibration, wheel blur discs, wet spray, speed vignette; no post pass |
| 11 | Emissive bloom | Adapted (fake) | Additive glow sprites (lightbar/headlights/beacon), neon blades + pools, emissive windows/signals; no UnrealBloom (cost + mirror scissor complexity) |
| 12 | ACES tone mapping | Applied | Already present; exposure retuned 1.38->1.36 with env/hemi rebalance |
Also: parked cars (instanced 3 calls), hydrants/news boxes, neon blade signs
(original words), cornices merged, two-layer trees, needle saucer glass+beacon,
lower/longer hero taxi, engine sub-osc + wind noise + siren yelp/wail.
Governor order: effects (fog/cones/streaks/shadows) -> pixel ratio -> mirror.
Reviewer rounds 390x844 staged: 6.5 baseline -> 6.7 (intro 5.4 mirror 6.4
buildings 5.9 hero 5.8 NFS 6.1 realism 5.3 readability 7.3 next 7.6;
P0 intro illegible, mirror cop small, 654 draw calls) -> fixes (intro crop,
route white core, mirror FOV/scale, buildings single-material, traffic
light-detail) -> 6.8 (7+ not reached, mirror overshot into clipping;
corrected after to FOV 18.5/scale 2.2, not re-scored). Draw calls staged
chase 654->419, e2e play state 332; still above reviewer 320 budget in
chase framing. Ceiling ~6.8-6.9 procedural; blockers hero geometry, facade
geometry, intro presentation, speed in stills. Bundle 640KB/172KB gzip.
Gates: typecheck clean, unit 6/6, build+check up to date, mobile e2e all
PASS (79km/h, mirror toggle, no errors); desktop leg timed out under
parallel swiftshader load; separate desktop retry also timed out in intro
at 1280px (frame time, no page error observed) — desktop not green. iPhone verdict owed: fps
with mirror+effects, mirror scale, swipe feel, speed sensation in motion.

## d20261231-6 — isometric + hold-halves pivot (Ganesh steers)
- Mechanics: NO swipe/drag. Hold left half steer left, hold right half steer
  right, release straightens, auto-accelerate (cruise 34, brake 7, nitro 47
  with meter). Both halves held = brake; BRAKE/NITRO hold buttons; keyboard
  arrows/A,D hold, Space brake, Shift nitro. Free driving, gentle road
  assist only, building collision slowdown, off-road cap. AUTO pure-pursuit.
- Camera: true isometric ortho (yaw 45, pitch 35.264), fixed orientation,
  pan follow, viewH 188 widening with speed; ?cam=chase fallback. Intro 2s
  whole-city iso dive, HTML YOU/EXIT pins, gold route over dimmed city.
- AUTO sweep 24 seeds/level: L1 23/24, L2 21/24, L3 13/24, L4 7/24,
  L5 18/24 escape (L4/L5 inversion noted, prototype).
- Draw calls: 419 baseline -> 319-333 staged chase (target <350 met,
  <320 borderline by frame), 203 clear play.
- Reviewer loop (390x844 SwiftShader): r27 iso 5.4 (car under roofs, mirror
  empty) -> fixes (car 1.95x + ring, per-building roof caps fade, mirror
  aim/scale, pins, HOLD tutorial, labels) -> r30 5.9 -> r31 5.6 BLOCK
  (threat pill overlapped TURN, mirror cop small at 94m). Post-r31 fixes:
  threat pill moved clear (r32 verified), mirror aims most-behind pursuer,
  distance-clamped cop scale. Still below 6.8 chase-cam baseline in stills;
  shipped unlisted per owner direction, iPhone verdict is the gate
  (hold feel, iso readability, fps+mirror). External Gemini/ChatGPT review
  not run this pass.
- Gates: typecheck clean, unit 7/7, build+check up to date (647KB/175KB
  gzip), e2e mobile all PASS (hold-left heading, iso ortho, draw calls);
  desktop e2e goto timeout under SwiftShader load, no page errors.

## d20270101-1 — iso P0 fixes (builder, reviewer loop pending, NOT pushed)
- Mirror: constant-angular-size framing (core/guidance mirrorFraming):
  distance-clamped cop scale 1.85/2.30/2.96 + telephoto FOV
  30.2/15.1/12.9deg at 20/50/94m, most-behind aim at rendered (lane-
  offset) cop, tag = aim cop, hidden when clear, toggle + fps governor
  kept. Staged proof shots/r33-mirror-{20,50,94}m-390.png: est cop
  59x56px in 198x108 inset at all three distances; measured white/red
  core bbox ~45px wide, 54/48/44px tall (SwiftShader 0.38 soft).
  Hood navy band + POLICE decal, push bar, red/blue lightbar.
- Screen-space TURN: world turn vector projected through iso camera
  (core/guidance isoScreenVector/turnGuidance, unit-tested); pill shows
  rotated screen arrow + TURN/STRAIGHT + HOLD ◀/▶; EXIT/cop pills same
  projection; chevrons bend clamped, junction arrow on route vertex;
  routeGuidance aims at route-polyline lookahead (no behind/U-turn
  arrows). Chase cam keeps relative arrows.
- Hero: iso scale 1.95->2.55 (cop 2.25, traffic 1.85), viewH 188->154
  (+speed widen), ahead offset capped to portrait frame (isoAhead),
  headlight cone wedge + head/tail glows, direction ring + front
  chevron depth-test-off, tighter contact shadow, occlusion fade
  0.13 + under-roof fade. Exit beacon shrinks in iso play.
- Intro/home: skyline/rainier/needle/sky-dome hidden in iso (no
  hexagons/floating landmark), lighter dusk bg/land/water, tighter
  city framing, pins clamped in frame, home hero tableau zoomed with
  ring. Whole-city intro still ~600 draw calls (2s, known).
- Draw calls main pass staged: play 200, chase 260, mirror 246-248
  (target <320 met); home 271. Mirror pass extra, not in count.
- Gates: typecheck clean, unit 14/14, build+--check up to date
  (653KB/177KB gzip), e2e mobile all PASS incl staged mirror
  94/20m, turn pill, mirror-hidden-clear, toggle; desktop leg goto
  timeout under SwiftShader load (same as d20261231-5/6), no page
  errors. Captures shots/r33-{home,intro,play,chase,mirror-*}-390.png
  staged via test hooks (stageMirror/stageChase/stagePlay/stageIntro).
  Reviewer score + iPhone verdict owed; do not push before review.

### d20270101-4 — reviewer r33 P0/P1 fixes (6.1/10), r34 captures
- P0 TURN pill: single instruction words only (`107m · HOLD RIGHT
  SIDE` / STRAIGHT), no arrow glyphs in TURN/EXIT/cop pills; edge
  steer bars pulse amber on correct side, dim wrong side; destination
  carried by road chevrons (thinner, outlined, teal vs amber ring).
- P0 mirror: target height 64% of inset = est 69x73px at 20/50/94m;
  full-width lightbar pure-colour basic materials, red AND blue lit
  simultaneously in stills (flash = bright/dim, never off); black
  hood/front, white doors, bigger POLICE fascia white-on-black
  (readable in staged still), red/blue road spill, darker night
  mirror palette (exposure 1.5).
- P0 intro: city ~1.6x (route endpoints off-frame, pins clamped
  >=12px inset), `GET READY 2 · EXIT 901m` countdown matching 2s auto.
- P1: hero scale 3.05 + viewH 146, brighter twin headlight beams,
  red taillight glow, solid amber ring chevron; ghost arrows -> edge
  bars; duplicate cop pill deleted while mirror visible; speedo
  shrunk; MIRROR labelled button; BRAKE/NITRO text-only; SPOTTED/
  BUST %; home zoom 112 + cop behind taxi, roof boxes/towers/neon
  hidden in iso (stray cylinder/streak gone, draw calls down);
  AUTO demoted; chase wash = edge vignette only. P2: single EXIT
  distance per phase, street pill faded.
- Draw calls staged: home 132, play 203, chase 263, mirror 233-251,
  intro 414 (2s). Gates: typecheck clean, unit 14/14, build+--check
  d20270101-4, e2e mobile all PASS (mirror 69px, no-arrow queue
  asserted). Captures shots/r34-*-390.png. Not pushed; reviewer
  re-score + iPhone verdict owed.
