# VERGE overnight realism loop (Ganesh 2026-12-29 01:30)

"Loop - improve till tomorrow" + autoplay screenshots +
Ride again tested every round. Target:
`imagine_media/verge-teddy-traveling-left.webp`.
Frames: `~/workspace/verge-review/rounds/<round>/`
(auto-5s/12s/22s, both headings, gameover, ride-again).
Stop: closeness >= 7.5, or 3 flat/regressing rounds, or morning.

## Round 0 — v17 Ride-again fix + autoplay (baseline)
- Bug reproduced headless: die on heading v, Ride again ->
  heading u but sad texture mirrored for ride heading, Cookie
  faced up-left on up-right road. Root cause: renderer3d
  `resetCamera()` set `pose="ride"` without restoring texture;
  draw only swaps texture on pose change. Fix: single
  `setPose()` path + full reset (bank, rings, floaters, skids,
  smoke, flag, finish, star pose, rider state) both renderers.
- `?auto=1&s=seed` autoplay: seeded gaussian turn timing
  sigma 40ms, endless, auto start + auto Ride again, save/best
  never written. E2E asserts restart pose/heading + autoplay.
- Council on autoplay frames: 6.4 / 6.1 / 6.1 (avg 6.2),
  facing PASS both headings + ride-again. Consensus fixes:
  rim saturation split (#F6A21E top / #C65312 side), FOV -5deg
  compression, foreground cliff framing, long hero shadow,
  gems -40-50%, ocean turquoise, HUD -20%.

## Rounds 1-5 — v18-v22 composition fixes
- r1 v18: rim split, FOV 45, foreground cliffs, long shadow,
  gems -40%, ocean turquoise. Council 6.3/6.1/6.2 avg 6.2 flat;
  fixes invisible (rim washed, shadow missing).
- Root causes found: shadow blob y 0.012 under road bevel top
  0.03; alphaMap white gradient; waterfall streaks baked into
  tex-ocean.webp; ACES washing rim/side/gems.
- r2-r5 v19-v22: toneMapped off rim/side/gems, shadow map
  texture at y 0.045, plate crop test + plate-off test,
  generated clean seamless ocean texture. Streaks gone,
  shadow visible, rim saturated (judge: oversized neon).
- Council r5: 6.5/6.4/6.0 avg 6.3. Facing PASS all frames
  incl ride-again every round. Ship v22.

## Rounds 6-11 — plateau, stop
- r6 v23 curb thinner/HUD smaller/cliffs bigger: 6.3/6.3/6.3 flat.
- r7-r11 v24-v28 generated portrait backdrop plate, ocean
  plane shortened, plate resized/cropped five ways: plate
  occluded by ocean below horizon, cliffs cropped, then
  framing landed but traded sky/horizon. Council r11:
  6.1/6.3/6.3 avg 6.23, flat/regressing.
- Stop condition met: 3+ flat rounds (6.2/6.2/6.3/6.3/6.23).
  Unshipped v23-v28 reverted; live stays v22 (6.3).
- Ceiling: sprite rider + photo plate/cutouts vs full 3D
  world; environment enclosure is the gap, not tuning.
  Facing PASS both headings + ride-again every round.

## v23 council top5 + Ganesh steers (2026-12-29)
- Longer roads: segments L1 7.8-13.6, L100 3.8-6.7 tiles;
  turns 15-54, width L1 1.36 L100 0.90, shortest L100 gap
  987ms. Bot death vs v22: L1 s40 27.0->10.0, L10 40->27.7,
  L50 88.7->87.0, L100 95.7->95.3 (early easier by design).
- Distance metres in score pill; 50m blue, 100m violet,
  150m teal, 200m rose, cycle 250m, ~1s cross-fade.
- Landmark plates rotate per band: Space Needle/Golden Gate,
  Eiffel/Big Ben, Taj/Opera, Fuji/Liberty. Generated webp,
  496,884 B total, loaded on demand, haze tint by theme.
- Cookie 1.35->1.11 (-18%). Smooth turn mirror min width,
  counter-steer, speed lean, suspension dive, camera swing.
- Tyre trail ribbon on actual path, skid darker/wider,
  contact+cast shadow, dust, engine vibration.
- Physics council: r1 2.8/2.8/4.6 avg3.4; r2 3.7/3.4/3.1
  avg3.4 flat; root cause lean sign inverted in Three.js
  (CCW) vs canvas (CW) + weak kick, fixed round3.
  Ceiling: rear-view sprite, no articulated wheels/body;
  7.5 needs multi-pose/3D hero, not tuning.
- Effects kept: ACES (existing, exposure1.12), road
  clearcoat sheen, gloss/rim/tail glow sprites, light
  shafts, ocean ripple sparkle, contact AO, camera swing.
  Skipped: bloom, motion blur, rain, interior mapping,
  hard-surface modelling (sprite hero won).
- Gates: typecheck, 71 unit, build+check, e2e 42/42,
  balanced 75 calls DPR1.5 dsf3. External review not run.

## v24 turnings + projection (2026-12-29, Ganesh iPhone)
- Ganesh: "Turnings are bad" + "The projection also seems off"
  (screenshot: near segment huge, mid narrow, corner join line,
  bubble occluding rider, pause huge).
- Root causes: mirror flipped instantly at turn midpoint with
  42% width squeeze; lean spring kick overshoot; camera lateral
  flip +-0.85; portrait FOV 45 + short dolly exaggerated
  near/far road scale; sprite axis vertical vs road diagonal
  (council judge 3 P0).
- Fix: generated lean + skid poses (cookie-avatar ref,
  magenta-keyed, 62KB + 77KB webp) cross-faded over
  440/540ms arc hiding flip, deterministic speed-scaled lean
  profile + anticipation counter-lean, gentler springs, bank
  decay 55ms -> 170ms, camera lateral +-0.45 tau 0.38, swing
  0.32 -> 0.12, FOV portrait 45 -> 38, dolly 11.3 -> 12.9,
  elevation offset 0.46 -> 0.62, lookahead 2.6 -> 2.2, curb
  overlap +0.08 -> +0.02, bevel halved, bubble max-width
  196 -> 158px font 13 -> 11.5, heading alignment tilt
  0.05 -> 0.4 rad eased spring (scooter axis = road axis).
- Council turning: v23 3.4 -> round1 4.5/4.6/3.5 avg 4.2
  (pre-alignment), round2 after alignment 5.8/4.7 avg 5.3, facing PASS.
- Gates: typecheck, 71 unit, build+check, e2e 42/42,
  balanced 61 calls DPR 1.5. Facing PASS both headings +
  Ride again (autoplay assertion).
- Ceiling: rear sprite, no articulated wheels/handlebar;
  lean pose cross-fade is presentation, not simulation.
  iPhone feel owed.

## v25 projection deep fix (2026-12-29, Ganesh "still off")
- Measured target: current segment ~31deg from vertical, next
  ~74deg, horizon ~8% from top = chase camera yawed behind
  heading. v24 symmetric iso: both headings 47.6deg, pitch
  31.8deg FOV38, horizon 40% above frame (sky impossible).
- Variants ?cam=a|b|c|d autoplay sheets; council B winner
  (judge2 B6.6/D6.4/C6.1 projection, B turn readability 7.2).
  B: elev0.40 pitch21.8 FOV44 dist11.5 yaw18 eased 0.45s,
  lookahead3.0. Angles ~30/72deg, horizon ~0-8%.
- Plate edges alpha-faded all borders (multiply, alphaMap
  green channel), plate 30x16 z-46; foreground cutouts
  pushed out/back/down; pause 52->44px total.
- Plateau <7: backdrop plate/cutouts vs enclosed world,
  hero grounding shadow. iPhone owed.

## v26 declutter + palette + framerate + pace (2026-12-29)
- Ganesh verdict: cluttered, palette does not complement,
  framerate low / users wait, ZigZag fast frequent direction
  changes, not engaging. Reverses landmark/clutter additions.
- Removed: landmark plates, backdrop plate, cliff/pine
  cutouts (2 distant islands left), waterfall streaks, pollen,
  light shafts, gloss/rim sprites, ocean shader overlay,
  hidden instanced cliffs/trees/grass, sculpted world build,
  gem core+glow meshes, glyph sprites beyond +2 segments,
  backdrop-filter HUD blur, bubble on motivate (celebrate
  only). Clouds 38 -> 6. Track window +16 -> +10 segments.
- Palette: analogous teal-blue + one amber accent. Road
  slate #33414f, curb #e8a33d/#9a4a28, slab #9c6644, sky
  #bfe3f2/#6fb3d9, fog #a8d4e2, gem pale lemon #ffe27a.
  50m themes deepened after colour council P0 (ice-blue/teal
  curb camouflage): blue #5ea8d8, teal #3fb3a4. Contrast
  curb/road 4.6-5.5 all themes; deuteranopia curb/road 7.2.
  Colour council v25 3.5 -> v26 7.5.
- Perf: balanced draw calls 57 -> 27, bundle 2.5MB -> 1.4MB
  (landmark/backdrop/cutout assets out of bundle), standard
  material not physical clearcoat, anisotropy 8 -> 4, HUD DOM
  writes cached/change-only, bubble width cached, facade
  stops double canvas work, Three loads after first paint
  (not idle 1.2s), governor steps down after one 400ms bad
  window, fast tier shadow map off. Headless SwiftShader
  ~1-3fps proves calls/DPR only; iPhone fps owed.
- Pace: L1 segments 7.8-13.6 -> 3.0-4.6, speed 2.8 -> 3.1,
  mean turn gap 3.82s -> 1.23s (2.6 -> 8.1 turns/10s); L100
  gap 1.36s -> 0.55s (18.3/10s), shortest 455ms > 370 floor.
  Width L1 1.45 grace 0.12 after bot showed 76% casual death
  at first attempt; final L1 death sigma40 12.0% sigma70
  61.0% (v25 10.0/47.3), L100 sigma40 99.7%. Tap lockout
  70 -> 45ms, restart guard 700 -> 250ms, gems 0.42 -> 0.65
  regular / 0.45 corner, score pop per tick.

## v27 anchored camera + calm opening (2026-12-29)
- Ganesh: "Position is incorrect and the screen shifts when
  turning it. doesn't feel like a smooth game" + "Make the
  roads longer so you dont have to hit turn too soon initially".
- Root cause measured in autoplay (?auto=1, in-page rAF
  samples, ?dev=1 camera metrics): v26 hero x swung
  -37..137% screen, y 48.6%, camera yaw -17..+16deg. Focus
  was ball + lookahead along heading, so it jumped ~3 tiles
  sideways at every turn; lagged camTarget (tau 0.16),
  lateral flip and +-18deg chase yaw swung the screen.
  Headless 2-4fps exaggerates lag; direction is real.
- Fix: anchored camera default (?cam=e; legacy chase a-d
  kept for A/B). Focus = hero + constant north offset 2.4,
  set directly, no yaw/lateral/phase zoom. Hero contact
  patch locked 50.0% x / 63.9% y, zero drift across turns
  (e2e asserts). Fixed-timestep sim 1/120s accumulator,
  frame clamp 100ms. Turn arc tightened 0.44/0.54 ->
  0.30/0.40s, tilt spring 34/8.5 -> 72/13 (council P0:
  rider must visibly turn).
- Calm opening every run/mode: first turn 8 tiles (~2.6s
  L1), segment ramp x2.2/1.9/1.6/1.35/1.15 then v26 pace.
  L1 gaps 2.66/2.32/1.99/1.68/1.44 -> 1.25s steady
  (5.0 turns/10s opening, 7.9 steady). Bot L1 death
  sigma40 13.3% sigma70 62.0% (v26 12.0/61.0).
- Council smoothness: judge1 7.0, judge2 7.5 (position 8,
  smoothness 7 provisional), judge3 skeptic 6.0. Below 7.5
  bar on stills; ceiling is proof, not structure: real
  iPhone frame recording decides. External review not run.
- Gates: typecheck, 72 unit, build+check, e2e 43/43 incl
  anchored-camera assert. Headless frame median ~400-500ms
  SwiftShader proves calls/anchor only, not phone fps.
- Council P0/P1 dispositions: judge2 "shift sprite left
  20-24px, visual mass right of centre" rejected with
  evidence: sprite is centred on the true contact patch;
  apparent offset in stills is lane offset from late
  autoplay taps. Shifting the sprite would misalign wheels
  from lane/edge truth (judge1 P1 opposite). Anchor y:
  judge2 65-66% vs judge1 58-60% + zoom; kept 63.9%
  pending Ganesh iPhone A/B. Far-road braid/diamond clutter
  and contact-shadow strength accepted P1 for next pass.

## Hero 3D model A/B (2026-12-29)
- Mint CC0 teddy + scooter GLBs optimized 395KB total,
  recolored Cookie/teal, scarf, tail light, autoplay frames
  both headings vs sprite.
- Council 3 judges: model 3.0/4.0/3.5, sprite 6.5/7.5/6.5.
  Round 2 fixes (smaller bear, bigger saturated scooter,
  streaming scarf): model 4.0 vs sprite 7.2. KEEP SPRITE
  unanimous; model not shipped, live stays v27.
- Ceiling: sourced static GLB anatomy/material, not tuning.
  Custom rigged/textured hero is the next lever.

## v28 3D teddy+Vespa shipped (2026-12-29)
- Ganesh after model-vs-sprite: "Teddy and Vespa is ok".
  His verdict supersedes council keep-sprite (model 4.0 vs
  sprite 7.2). Mint CC0 GLBs restored, re-optimized
  quantize+webp+simplify0.12: teddy 116,252 B, scooter
  165,320 B, hero total 281,572 B (<500KB).
- Improvements over trial: luminance-split recolor (tan
  muzzle/belly/pads survive, fur near-black; scooter
  saturated teal clearcoat, dark tyres/seat), sheen fur +
  warm rim light, procedural arms shoulder-to-grip with tan
  paws + bar stubs, scarf collar + streaming ribbon,
  emissive tail light, bigger scooter/smaller bear readable
  proportion, true yaw through turn arc, lean/skid/fall
  whole-body transforms, engine vibration. Static GLBs:
  no rig, wheels not separable (no wheel spin).
- Anchored camera preserved: hero 50.0% x / 63.9% y zero
  drift autoplay both headings. Balanced 47-50 draw calls
  DPR1.5, ~12k tris. Sprite = load fallback only.

## v30 teddy larger + retro scooter (2026-12-29)
- Ganesh: "motion is good, make teddy larger than scooter".
  Teddy scale 0.34/0.38 -> 0.46/0.52, tan ear patches,
  arms/legs procedural to grips/floorboard, scarf up.
- Sketchfab Vespa chosen then rejected: CC-BY + NoAI
  ("may not be used as inputs to generative AI programs"),
  CC0-only asset rule. Fallback Mint Green Retro Scooter
  CC0, 172,144 B optimized. See plan/ASSETS.md.
- Council A/B: v29 realism 4.2, v30 first candidate 3.8
  (readability 4.5 -> 7.0, scooter occluded, arm logs);
  fixes: scooter lengthened/scaled, arms shortened black,
  legs out, ears smaller. Anchor 50.0/63.9 zero drift.

## Council loop to 9+ (2026-12-29, Ganesh steer)
Baseline v30 independent judges: UI 6.4, palette 6.8,
hero 4.7, gameplay 6.7, physics 7.3, performance 7.0,
mobile UX 7.5, virality 4.0. No aspect at 9; ceilings with
current assets in plan/ASSET-PLAN-9.md (hero ~5.5 static
GLB, virality ~7.5 concept, UI ~7.5).
v31 fixes: Best 0 hidden in HUD pill (virality P0), OG card
recomposed hero+wordmark (was empty ocean/glitch), share
image card via navigator.share files + stakes text (daily
date, metres, same-ridge challenge), fog 26/92 -> 19/66
far-braid declutter, contact shadow 0.52 -> 0.68 larger.
Rescore: UI 6.9, palette 7.1, hero 4.9, virality 5.1.
Motion/camera/pace untouched (Ganesh: motion good).
9 unreachable current assets; asset plan options ranked:
Mint custom Cookie generation (paid, approval needed),
commissioned model, sprite return, environment rebuild
(rejected history), engine stay Three.js.
v32 round 2: OG recomposed panel (hero head + zigzag in
frame, judge P0 crop), pause opacity 1.0 + shadow, bear fur
lifted black-on-black. Rejected: scooter cream recolor
(teal Vespa is Ganesh-approved identity), mastery scoring
change (economy is Ganesh's call), camera shift (anchored).

## v33 TRELLIS/Hunyuan hero trial, rejected (2026-12-29)
- TRELLIS MIT textured GLB 2.3MB/44,820 tris optimized
  416KB/23,858 tris; Hunyuan shape-only 8.96MB/497,618
  tris optimized 249KB, black silhouette recolor.
- Council three-way: v32 5.5 realism/6.5 overall, TRELLIS
  4.5/5.0, Hunyuan 2.0/2.5. Skeptic picked TRELLIS after
  fixes; fixes applied (scarf ribbon removed, wider model,
  fur lift) re-judge TRELLIS 5.7/5.9 still below v32
  overall. Keep v32 live, trial reverted.
  Evidence ~/workspace/verge-review/v33/three-way.jpg

## v33 TRELLIS hero iteration shipped (2026-12-29)
- Ganesh chose iterate TRELLIS fixes. Root cause black
  render: GLB ships no NORMAL attribute; computeVertexNormals
  + grade shader (teal lower-body, warm tan, narrow fresnel
  rim), tan paws/feet, narrower darker scarf, contact
  shadow 0.64 -> 0.8, cast blob tightened.
- Council: iter5 judge1 5.0 realism/6.1 overall keep v32,
  skeptic ship; fixes blacker fur/scarf/paws; iter6
  re-judge SHIP realism 6.1, beats v32 5.5/6.5 overall.
- Hero GLB 415,820 B optimized quantize+webp384+simplify
  0.12, MIT. Motion/camera/anchor unchanged.

## v35 realism textures + road not blocked (2026-12-29)
- Ganesh: bear/scooter/road realistic texture; road not blocked.
- Goal loop loop/verge-realism/: 6.1 -> 6.6 -> 6.7 -> 6.7
  CEILING (sprite-over-slab-over-photo-plate ~6.7-7.1).
  Road-not-blocked 8.5-9.0 every round: curb height
  0.16 -> flush painted edge strip 0.045 wide, no wall.
- Bear: strand fur grain, fuzz fresnel, matte roughness,
  stitched back seam, fur-bump tan paws/feet, legs, red
  fabric scarf. Scooter: per-material shader (paint
  roughness 0.16 clearcoat glint, seat satin + stitch,
  tyre rough), procedural treaded wheels + chrome hubs,
  dark-glass mirrors, chrome bar, red tail light.
- Road: mirrored-repeat asphalt (stamp killed), bump,
  anisotropy 8, worn bigger dashes, matte edge paint,
  desaturated slab, stronger directional contact shadow.
- Ceiling break options: true 3D hero + scene lighting
  (only 8.5-9 route, Ganesh sign-off), pre-rendered
  multi-pose hero (~7.5-8), or accept stylized diorama.
