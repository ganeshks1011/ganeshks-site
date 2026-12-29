# VERGE reviewer loop

Independent reviewer subagents (did not build), screenshots at
390x844 plus desktop, captured by `tests/screenshots.cjs` into
`~/workspace/verge-review/`. External Gemini/ChatGPT review was
not attempted; the independent reviewer loop is the evidence
here, and real-iPhone feel remains Ganesh's check.

## Round 1: 4.4/10, do not ship

P0s and dispositions:

- Ribbon joins read as butted planks. Fixed: mitred segment
  polygons sharing one diagonal cut, internal end caps removed,
  2px edge highlight on both top edges.
- Score pill occluded the route. Fixed: pill removed, score
  small at top-left; later a small solid chip after round 2
  flagged the halo. Brand badge removed during play.
- Scoring incoherent (complete 2 vs fall 18, target vs best).
  The complete score was a dev-shortcut artifact, but the
  presentation was still wrong. Fixed: score breakdown on
  results (Distance + Turn bonus + Edge + Sparks + Bonus),
  finish bonus raised and labelled, challenge target labelled
  with live progress and a beaten/missed verdict, new best
  labelled by level/mode.
- Ready primary action ambiguous. Fixed: real Play button
  naming the mode/level, tap-anywhere still starts, version
  string removed from player screens.
- Level 85 title overlapped by ribbon. Fixed: ready camera
  reframed; no overlap in later captures.
- Level 85 objects cropped under HUD. Fixed in round 2/3:
  brand gone during play, sparks enlarged, challenge legend.
- Desktop framing broken. Fixed: scale by viewport height,
  ember enlarged, side label deleted, HUD capped to a column.

P1s fixed: centre dashed line replaced by graze bands, ember
enlarged with contact shadow, tutorial cut to two rows and
hidden after the first run, HUD clutter reduced, cards solid
with button grid, result hierarchy (outcome first, timing
detail second), fall marker added, level selector state and
challenge labelling.

## Round 2: 6.2/10, two P0s remain

- Fall exit point still invisible: card covered it, marker did
  not persist visibly. Fixed: results became a bottom sheet,
  camera raises the ball above the sheet on results, ghost
  ember plus pulsing X ring persist at the exit point.
- Level 85 challenge entry explained nothing. Fixed: challenge
  ready lists the active modifiers with their rules and the
  flag meaning; target shown without a meaningless best
  comparison; game-over best line suppressed for challenges.

P1s fixed: score solid chip (halo removed), join edge stubs
trimmed and segment polygons overlapped against seams, graze
bands brighter with glow ring and +Edge ticks while grazing,
square start cap, ready void reduced by camera anchor, desktop
score/HUD pinned to the playfield column, cards solid with
dimmed playfield and HUD hidden under modals, naming collision
resolved, challenge progress pill under the score during play,
complete headline orange with the finish arch visible above
the sheet, camera anchor lowered to 65% height.

Rejected with evidence: hiding the level stepper until level 2
unlocks (the stepper now reads "Level 1 of 100", which states
the lock plainly); sound icon state flip (same icon, waves are
part of the sound-on glyph at small size).

## Round 3: 7.2/10, one P0 remains

Both round 2 P0s confirmed fixed. Remaining P0: turn
outer-corner miter spike floated past the side face; the fall
X sat on the spike, so the rendered edge was not the true
edge. Fixed: square-extension joins (neighbouring tops overlap
the corner square) plus an east face under the outer corner;
edge lines trimmed by absolute distance at joints.

P1s fixed: graze strip filled translucent amber with the dash
on its inner boundary, dashes clipped inside their segment,
challenge legend became rows with colour swatches plus a tap
row and mode tabs hidden on challenge entry, finish arch posts
inset onto the top surface, desktop scale raised, title glow
removed, ember scales with ribbon width, pause camera raise,
fall X fixed red with white outline at every level, level
badge hidden on ready, complete stats include turns taken.

## Round 4: 7.7/10, desktop P0 only

Gameplay P0 confirmed dead: no spike, fall X on the true edge.
New P0: desktop ready title collided with the preview track
(V black on near-black). Fixed: desktop ready preview scaled
0.78, raised and shifted right so the title zone is clear;
HUD column narrowed to 760px.

P1 dispositions: graze strip and dashes extended to 0.16 tile
from the cap, edge trim increased, flag swatch redrawn with
pole and pennant, slick swatch matched to the slate in-game
slab, ember shrunk further on narrow ribbons. Corner
side-wall notch: a continuous-wall fill was attempted, read
worse (red fin over the top), and was reverted; the small
notch under the outer corner remains as known P1 backlog,
accepted for ship because the top edge, the surface the
player judges, is truthful. Desktop right-side void is
inherent to the isometric route heading up-left; playfield
centred and HUD pulled in, remaining void accepted.

## Round 5: 8.0/10, ship

Desktop P0 confirmed dead: title fully legible clear of the
track. No remaining P0 in any frame. Remaining P1 backlog:
corner side-wall notch (top follow-up fix), desktop playing
right-side void, graze band step at corner pads. P2s: sound
button over track on ready, duplicate wordmark, slick copy
says pale stone while swatch is slate, score pill overlap,
L85 ready gap. None held the release.

Final gate: PASS. Scores 4.4 -> 6.2 -> 7.2 -> 7.7 -> 8.0.

## v2 reviewer round 1 (independent, 5.0/10 FIX FIRST)

Dispositions, all implemented unless noted:

- P0-1 HUD plate: solid cream plate top-centre (score 52px,
  Best/Beat 15px/700), LV+pause on same plate, halos deleted.
  "Beat" kept only for true challenge targets (a target is not a
  best; Best everywhere else) on the readable plate.
- P0-2 Bubble: no bubble at run start or halfway; speech only
  at score milestones during play (1.8s, max 132px), plus
  ready/game-over/complete. Mascot dances silently otherwise.
  Route-quadrant suppression not implemented: milestone-only
  speech is rare and brief; noted as accepted.
- P0-3 Edge truth: rails redrawn as per-segment inner/outer
  lines with asymmetric ends (inner corner-to-corner, outer
  extended half width); neighbouring endpoints coincide, zero
  gaps, 3px. A small rust side-face sliver can still show at
  outer corners (a few px, the side face of the next segment);
  accepted and documented here.
- P0-4 Seam: solid hot amber trail 1.4 tiles behind ball plus
  faint cooled solid seam (alpha 0.13), no dashes. Slick marks
  are diagonal sheen bands at 18% white.
- P0-5 Complete: score 72px biggest, "Level N complete" above,
  giant numeral deleted, zero stats suppressed, bubble gated on
  the actual score band. Screenshot now uses a realistic score.
- P1-6 Ready: "Tap anywhere" deleted, title/tagline on cream
  plate, scene scaled up and ball just below centre, trophy
  hidden until best > 0, mode labels under icons, chevrons on
  solid plates.
- P1-7 Game over: compact card, stats only when non-zero,
  Share demoted to rust outline beside Ride again, trace only
  when turns >= 3, info 44px, new-best only when previous best
  > 0, seam teleport beam removed (jump segments skipped).
- P1-8 Dots labelled "Level N of 100", bigger dots, plain
  unlock copy, chequered threshold strip across the ribbon at
  the finish arch.
- P1-9 Glyphs: 28px dark circular badge, gold glyph, cream
  ring, seated on the ribbon at segment entry. First-encounter
  toast moved to the bottom.
- P1-10 Desktop: stage column capped 520px, HUD anchored to a
  560px column, outside background darker, mascot inside.
- P1-11 Ball: white seam stripe deleted, six smaller speckles,
  tighter darker contact shadow.
- P1-12 Mascot: arms up motivate/celebrate, ears down + flat
  sad mouth, ground shadow, bubble tail.
- P2: star halo reduced, pause/sound solid plates. Background
  banding at L85 left as calm strata (accepted).

## v2 reviewer round 2 (5.9/10 FIX FIRST)

- P0-1 Union track: gold trim is now only the true union
  boundary. Two boundary chains (north-west / south-east) with
  alternating lane sign and corner-square connector points at
  v-to-u joints; start/finish caps clipped; tops are flat
  colour rects plus corner squares (no square extensions, no
  double-draw patch); shadows, walls, tops and rails are drawn
  in phases interleaved far-to-near so no far boundary paints
  across a near surface. Walls only under the south-east chain,
  mitred at joint points. Cooled seam removed; trail is a short
  pale 2px line distinct from the 3px gold boundary.
- P0-2 Occlusion: HUD plates near-opaque (0.985), mascot 44px,
  playing scale 0.9x and anchor 61% to reserve the top band,
  lookahead cap 16px. Route still scrolls under the HUD band
  eventually (inherent to a fixed HUD); next corners and stars
  are visible in the L1/L85/L100 captures.
- P0-3 Modifier surface: wind arrows, tempo chevrons, narrow
  lines, crumbling zigzag and sliding arrows deleted; badge
  (30px, centred on segment, inside the surface) plus subtle
  slick sheen / portal rings only.
- P1: L85/L100 captures are normal play showing Best (Beat only
  on challenge links); playing captures after 1.5s so score is
  non-zero; ready plate opaque, equal mode segments, disabled
  chevrons clearer; game-over stats deduped (time removed,
  score encodes it), Details labelled; complete has one level
  label (dots labelled Progress); desktop background full-bleed
  with soft vignette, no hard seams.
- P2: strata calmer, star bigger, mascot lines punctuated,
  motivate band copy at 41 in Levels is correct (threshold 35).

## v2 reviewer round 3 (fresh independent, 6.1/10 FIX FIRST)

Four P0s: gold trim false lines + full-length graze glow;
modifier badges not telegraphing; bear states unreadable;
L100 playing apparently no pause + score plate occlusion.
Dispositions: graze glow shortened to a streak near the ball
offset inside the trim, particles damped; score plate shrunk
then replaced by a single-line pill (score + Best inline);
bear 56px with cream eyes and thicker mouth, bubble only at
milestones; L100 "no pause" was a capture artifact (frame was
a death frame, pause hides on game over; capture retimed to
900ms, before the first corner). Stars enlarged with dark
outline and a ring on 4-point corner stars; chevron disabled
state keeps its plate (pale right chevron on ready is correct:
next level locked); mode labels enlarged; a mangled
reduced-motion CSS block found and repaired. E2E coyote step
was flaky headless (50ms dt cap eats the 52ms window before an
rAF poll sees it); now driven deterministically on the game
clock via a dev hook, unit tests unchanged.

## v2 reviewer round 4 (fresh independent, 7.0/10 FIX FIRST)

Three P0s remain: gold false lines, score plate occlusion,
badge telegraphing. Fixes: segment tops start-extended by half
width (fills the previous corner square) and rails drawn as
one continuous union-boundary stroke after all tops;
single-line score pill; ready screen lists up to 3 modifier
chips on every level, not only at unlock.

## v2 reviewer round 5 (fresh independent, 7.2/10 NO-SHIP)

Two P0s: transverse gold seams; legend swatches not matching
badges (blue meant two modifiers, rail drawn over badges).
Analysis: the seam is the near arm's north-west edge
silhouetted across the far arm behind it in isometric
projection, geometrically the true edge, but full-gold it
reads as a transverse bar. Fix: north-west rail dimmed to
45% alpha / 2.4px, south-east rail stays full gold. Badges
moved above the rail layer; one unique colour per modifier
(slick deep blue, wind pale); legend chips rebuilt as dark
discs with the same glyph and colour as the in-world badge,
plus the effect rule in words. Rejected with evidence:
Perfect/Graze word labels (Ganesh explicitly asked for less
info and no Perfect/Edge labels; feedback stays particles,
ring, sound and seam flare); chevron enabled/disabled
indistinguishable (right chevron is disabled because the next
level is locked in captures). Accepted P1 backlog: desktop
void, complete-screen dots/icons, game-over flag in void,
trail stick read, ready top-right crowding at high levels.

## v2 reviewer rounds 6-7 (fresh independent, 7.6 then 8.1/10)

Round 6: seam still full strength (dimming had hit the wrong
rail). Fix: rail portions lying over a farther segment's top
(screen-space polygon test, subdivided stroke) dimmed to 22%
alpha; silhouette stays full gold. Wind rule copy changed to
"gusts push you sideways" (no arrows are drawn). Round 7
verified the seam pixel-level (seam RGB 135,115,80 vs edge
239,196,91), no P0; residual P1 crumbling legend glyph
illegible. Fix: legend chip uses an inline SVG of the same
branching crack as the in-world badge. External Gemini/
ChatGPT review not attempted; independent loop is the
evidence, real-iPhone feel remains Ganesh's check.

## v3 (2026-12-28): Ganesh playtest defects + scooter pivot

Ganesh v2 defects: ball spin direction incorrect; colours dull
(his game-over screenshot: beige/grey wash, near-black ribbon,
ball apparently stopped on the ribbon tethered by a pale line to
the fall flag, pointed corner join, no mascot in game over);
mascot not realistic. Pivots: realistic plush Cookie riding a
scooter instead of the ball; realistic animation, good physics,
use a framework.

Spin root cause (verified numerically): roll axis was correct
in right-handed (u,v,z), but the sphere projection camera basis
was left-handed (SCREEN_RIGHT x SCREEN_UP = -VIEW_DIR), so the
surface was mirrored and rotation read reversed against the
ground projection. The ball is gone; the equivalent contract is
now wheel rotation sign per heading, unit-tested in
tests/v3.unit.test.ts (u clockwise, v counter-clockwise), plus
spring settling/overshoot/stability and palette contrast at
every level including sky top.

Framework: Matter.js 0.20.0 lazy-loaded for the fall tumble
only (27.7KB gzip, after first paint, spring fallback if the
chunk fails); custom spring integrator for suspension, lean,
squash; wheel angle matched to ground speed. PixiJS/Phaser/
GSAP/Rive rejected with reasons in plan/FRAMEWORK.md. Sprites:
three generated realistic plush poses (ride/sad/celebrate),
white-background cutout, 384px WebP, 34.4/33.3/38.4KB; ride
eager, sad/celebrate lazy. First load ~66KB gzip. One bear
only: top-right commentator removed, lines speak from a bubble
above the rider (sad mock-curse under threshold, motivate 100+,
celebrate 200+, Levels 35/60).

Colours: ten decade biomes rebuilt with coloured skies, tinted
ribbon tops, saturated strata; saturation reserved for rails,
stars, teal scooter. Round 2 saturated Teal Canyon sky
#bfe0dd -> #8fd0c4 and Lantern Indigo #aebadd -> #8ba3e0 with
deeper ridges after reviewer called L37/L85 washed out.

Reviewer round 1 (fresh independent, 5.3/10 FIX-FIRST): tether
and on-ribbon death fixed, but flag floated in void on no-turn
death, sprite covered the judged corner, join overlap, pose
crossfade ghosted a duplicate bear, HUD icons clipped under
pills, sun blob, desktop void, bubble mid-fall, pale scratch
seam. Fixes: sprite 1.62 -> 1.30 scale factor, wheelbase
aligned to iso axis, per-wheel contact shadows + judged-centre
dot, single flag on missed corner centre with ring, crossfade
removed, glyphs/stars suppressed in HUD band, sun removed,
parallax stronger, desktop scale up (max 118), sad bubble
delayed 850ms, white bubble, dim 0.2 -> 0.08, dark tyre seam,
smaller glyphs, stronger lean kick. Rejected/deferred with
reason: 3/4 top-down resprite (generated side pose is the
realistic read Ganesh asked for; heading/edge legibility fixed
by size/alignment instead, real-iPhone verdict is his),
separate bear/scooter tumble rates (single rigid body is the
Matter presentation; splitting needs layered sprites).
External Gemini/ChatGPT review not attempted.

Reviewer round 2 (fresh independent, 6.6/10 FIX-FIRST): colour,
character, biomes, HUD fixed; P0s were up-left capture actually
a falling frame (capture bug: tap before corner), flag hidden
behind bear on no-turn death, bubble occluding flag on
late-turn death. Fixes: turned capture now turns at the corner
on the outgoing segment; flag drawn above rider with taller
pole, fall clears the edge further; bubble anchor shifts away
from the flag; judged dot ringed, ready ring shrunk, desktop
HUD column widened. Then Ganesh steered 3D UI with animated
backgrounds: Three.js scene supersedes the 2D presentation
(Canvas kept as fallback), see plan/FRAMEWORK.md. Round 3
review judges the 3D build.

Reviewer round 3 (3D, 6.5 FIX-FIRST): rider covering edge,
background imperceptible, late-turn capture invalid. Round 4
(7.0 FIX-FIRST): tilt insufficient, no contact shadow, clouds
invisible, late death still not evidenced. Ganesh then steered:
face direction of travel, slow clean turn vs fast skid turn,
road with yellow curbs, sky-island environment from his
reference image, reflections. Implemented: approved Cookie
render sprite facing travel both headings, tilt spring aligned
to segment angle, visible contact shadow; skid threshold
3.15 tiles/s (unit-tested, ~mid levels or tempo boost) with
yaw overshoot, rear step-out, tyre smoke, fading skid marks,
screech; asphalt noise road, yellow curb blocks, centre
dashes; procedural sky-island world (cliff islands, trees,
animated waterfalls, ocean shimmer/glints, low/high drifting
clouds, mesas, sun glow) with biome tints; PMREM environment
reflections, road sheen, gem metalness. Environment assets are
procedural geometry/shaders, zero added asset weight; ride
sprite 27.9KB from the approved render.

## v3 reviewer rounds 5-6 (road / sky-island / reflections)
- Round 5: 7.3/10 FIX-FIRST. P0 NW heading axis horizontal (tilt
  spring too slow to settle in capture + weak kick); P0 skid smoke
  opaque oval covering curb corner. P1 peach sky, cardboard mesas,
  no visible waterfall, diamond ocean glints, reflections invisible
  in stills, stale L85 frame.
- Fixes: tilt spring 95/11 + stronger kick (NW axis now aligns with
  segment in recapture); smoke 0.55 scale, 0.5 opacity, anchored
  behind rear wheel; mesas removed (ocean horizon + blue sky
  gradient visible); sky top lerps 0.62 to #4fb2ec, gradient band
  steepened; waterfall opacity 0.88, wider, moved to SW cliff edge,
  DoubleSide; ocean glints sparkle-sized (hash p*16, weaker);
  gem glow pools (additive, 0.18) reflected on asphalt + road
  roughness 0.36 / envMapIntensity 1.05 sheen; fresh L85 skid
  captures on current build.
- Bundle: renderer3d lazy chunk 143,129 B gzip; main 26,633 B gzip;
  matter fallback lazy 27,447 B gzip; ride sprite 27,946 B,
  sad 33,340 B, celebrate 38,444 B (lazy). Environment procedural,
  zero added asset weight. Skid threshold 3.15 tiles/s.
- Round 6: 7.6/10 SHIP. Both P0s closed in evidence (NW facing,
  smoke no longer covers curb). Remaining P1 polish accepted for
  ship: skid subtle (then strengthened: puffs trail behind rear
  wheel along old heading, darker/longer mark), waterfall and
  reflections not visible in stills (do not claim fixed), L1 sky
  grey-peach dawn (blue lerp raised to 0.8), island undersides
  flat, dead lower frame, distant icon clutter.

## v4 rider facing (Ganesh repeated steer 2026-12-28 18:51)
- V3 sprite showed Cookie's face to camera riding NE. First v4
  attempt square rear sprite: reviewer round 1 5/10 NO-SHIP,
  face hidden but scooter axis vertical both headings, skid
  indistinct, rider too big, shadow oversized, plate bright.
- Fix: generated yawed three-quarter-rear sprite (black plush
  Cookie, teal Vespa axis diagonal NE, scarf trailing down-left,
  tail light, muted plate), mirrored for NW; rider height
  1.3 -> 1.12, shadow radius 0.62 -> 0.46, tighter matte.
  Round 2: 7/10, facing PASS both headings, P1 skid weak.
- Skid strengthened: smoke larger/more opaque, marks
  repositioned as L on road behind corner, stronger lean kick.
  External Gemini/ChatGPT review not attempted.
- Final re-review: 7.5/10, facing PASS NE and NW (axis aligned,
  back of head only, scarf trailing behind). Skid presentation
  remains P1, accepted for ship: it is pre-existing v3 polish,
  smoke/marks/lean/screech present in motion, still frame reads
  weak. Real-iPhone skid feel check owed.

## v5 perf kit integration (2026-12-28, Ganesh "Ok - build it")
- Shared three-perf PerfRig wired into renderer3d: start
  balanced AUTO, governor tiers cinematic/balanced/fast, DPR
  caps 2/1.5/1, shadow 2048/1024/512, onApply toggles clouds
  (propScale; low band cinematic-only), waterfalls/pollen/gem
  glow off on fast, tree propScale, particleScale, env
  intensity scaled relative to balanced. Gameplay core,
  facing sprite, skid, Canvas fallback untouched. Hidden
  ?perf=1 HUD (fps/calls/tris/tier/DPR, safe-area), absent for
  players. Kit bug fix: governor clamps frameMs at 100 so a
  tab-hidden gap cannot poison the EMA and step quality down
  on resume (+unit test).
- Instancing to meet budget: cliffs/grass/trees/waterfalls,
  curbs and dashes are one draw call each. Measured playing
  L1 390x844: cinematic 54 calls / 4,104 tris / DPR 2,
  balanced 46 / 3,956 / 1.5, fast 27 / 3,622 / 1. E2E gates
  DPR caps exact at deviceScaleFactor 3 and balanced <=100.
  Bundle delta +3,257 B gzip (renderer3d +3,186, main +71).
- Reviewer round 1: 6.7/10, no P0, facing PASS both headings,
  perf HUD PASS, fast PASS, balanced narrow FAIL on invisible
  road sheen + cloud smears. Fixes: asphalt roughness
  0.36->0.27, env intensity up, low clouds cinematic-only,
  sun glow kept on fast, HUD safe-area both axes. Other P1s
  (dead lower frame, card size, fall clipping, flag, progress
  sliver) are pre-existing v4-accepted polish, rejected for
  this scope. Round 2: 7.0/10, no P0; road sheen still subtle
  in stills, accepted with evidence (same accepted state as
  v3 reflections 4/10; scooter/gem/curb reflections visible,
  sheen reads in motion). External Gemini/ChatGPT not attempted.
- Honest remainder: headless SwiftShader ~1fps steps governor
  to fast by design; real-iPhone fps, governor feel, tier
  transitions in play still owed.

## v6 realism + tight-angle rebuild (Ganesh 2026-12-28 22:05-22:16)
- Ganesh: "It doesn't look realistic" / "Ui should feel
  realistic" / "Make the turns steeper" / "More tight angle" /
  "It can have longer roads" / "In same direction" / "Can you
  use this ui to build the game" (left-travel render). His
  feedback seated as council voice, not overridden.
- Targets: verge-review/target-gameplay.webp, target-skid.webp,
  target-wide.webp, target-photo.webp; left-heading render
  imagine_media/verge-teddy-traveling-left.webp is the UI spec.
- Council baseline v5 vs target: 2 / 2.5 / 2.5 closeness.
  Gaps: flat low-poly, cone trees, peach slabs, flat ocean,
  grey sky, small rider, opaque cream HUD, 90 degree turns.
- Build: photo backdrop plate + photo ocean foreground,
  generated photo textures (asphalt/rock/grass/pine, mirror
  tiled, bump), worn yellow curb paint, ACES grade, warm sun,
  fog aerial perspective, frosted-glass HUD/cards, vignette,
  larger rider lower-centre, bigger gems. 3D cone islands
  hidden: photo plate carries islands/trees/waterfalls.
- Tight angle: renderer-only 60 degree heading basis, both
  headings travel forward up-screen; deterministic core, lane
  offset, buffer+coyote untouched. Segments lengthened ~35%
  (L1 5.4-9.4 tiles, L100 2.6-4.6), width 1.28->1.02, speed
  2.8->3.85. Shortest turn gap: L1 1929ms, L10 1729ms,
  L25 1460ms, L50 1147ms, L75 889ms, L100 675ms (floor 500).
- Bot regression 300 runs/cell same seeds, death% sigma40:
  L1 27.0 (v2 19.0), L10 40.0 (35.0), L50 88.7, L100 95.7
  (95.3); sigma70 L1 69.0, L10 81.0, L50 98.7, L100 100.
  Longer straights compensated by width/speed; not easier.
- Council round 2 (v6f): closeness 3.8/10; reviewer 5.5/10
  FAIL, facing PASS both headings. Fixes: backdrop saturation,
  game-over card opacity, flag pole shortened, sad pose
  rotation damped, closer camera, wider road, photo ocean.
- Perf: balanced 39 draw calls / DPR 1.5 (budget 100),
  cinematic 49 / DPR 2, fast 23 / DPR 1 (e2e gates).
  New photo assets ~159KB webp; renderer3d chunk ~148KB gzip.
- External Gemini/ChatGPT review not attempted.
- Council round 3 (v6i): closeness 4.7/10, ship 6.1/10 FAIL
  vs target; up from 2-2.5 baseline. Round 4 tweaks: closer
  camera, larger rider, thinner brighter orange slab side,
  larger asphalt grain, higher-res saturated backdrop.
  Remaining ceiling: backdrop plate is a flat photo (blur/
  horizon seam), rider is a sprite, no real cliff geometry
  under road. Honest closeness still under 7; ship v6 as
  material increment, loop continues next round.

## v7 realism round 5-6 (2026-12-28 late)
- Council v6j re-score: realism 3.5, environment 2,
  skeptic 4.2 closeness. Gaps: horizon seam mid-frame,
  flat ocean foreground, no foreground cliffs/pines,
  thin dark slab, weak shadow, small gems, washed sky.
- Build: generated photo cliff/pine cutouts (magenta-keyed,
  despilled) framing road both sides at staggered depths,
  backdrop plate resized to show full island panorama with
  alpha-faded bottom (seam gone), photo ocean texture
  mirror-tiled + drift, slab depth 0.24->0.44 with orange
  rock-textured side + emissive, elongated rider shadow
  lower-right, gems 0.17->0.26 (corner 0.34) saturated
  toneMapped off, low clouds at road level on balanced,
  saturation grade on backdrop/ocean, camera higher +
  look-ahead, sun ahead-left.
- Council v7 re-score: realism 4.8, environment 3.5;
  reviewer playing 6/10, ready 5/10, turned capture 3/10
  (falling frame timing in headless capture, facing PASS
  right heading). Still under 7: flat slab vs photo world,
  sprite rider, ocean foreground softness are the ceiling.
  Ship v7 as material increment; loop continues.
- Perf e2e: balanced 51 draw calls / DPR 1.5 (budget 100),
  cinematic 54 / DPR 2, fast 26 / DPR 1. New assets
  ~310KB webp cutouts+ocean. 62 unit, 34/34 e2e.
- External Gemini/ChatGPT review not attempted.

## v8 realism round 7 (2026-12-28 late)
- Council v7 detail: camera too close (3 turns visible),
  no rider shadow (blob alpha map was invisible; root
  cause map alpha + backface), ocean mirror seam, clouds
  absent at road level, rider oversized. Reviewer P0 left
  heading was a falling-frame capture; verified heading v
  playing with mirrored sprite, scarf trailing right.
- Build: camera dist 9.8->11.6, rider 1.68->1.44, blob
  shadow alphaMap + DoubleSide (long soft shadow now
  visible), ocean repeat wrapping (mirror seam gone) +
  turquoise lift, 6 road-level cloud puffs.
- Council v8 re-score: closeness 6.2/10, bear/scooter 8,
  road 7, environment 4. Facing both headings PASS.
  Still under 7; environment integration is the ceiling.
- Perf e2e: balanced 61 calls / DPR 1.5, cinematic 66/2,
  fast 27/1. 62 unit, 34/34 e2e, typecheck, build check.

## v9-v11 realism loop (2026-12-28 late, council)
- v9 candidate: split backdrop plates (open centre horizon),
  camera closer/rider bigger, ocean cloud-shadow overlay,
  shaped shadow, saturated rim, lighter HUD. Council 3 judges
  closeness 6.4/6.6/6.7 (avg 6.57, v8 6.2). P0s: washed
  horizon, shadow blob on water, sparse cropped islands,
  game-over flag artifact, left-heading framing. Not shipped.
- v10: richer framing, shadow ellipse on asphalt elongated
  along travel, thicker golden curb, brighter dashes,
  saturated smaller gems, smaller HUD/ready/game-over cards,
  flag/finish shrunk. Council 6.7/6.7/6.8 (avg 6.73), env 5.3.
  Not shipped; environment still flat backdrop.
- v11: generated no-road panorama backdrop (cliffs/waterfalls
  sides, mountains, glinting ocean horizon, 286KB webp),
  thumbnail refreshed from gameplay. Council 6.8 / 5.9
  (environment subscore 6.1, up from 4.0 v8) / 6.8.
  Plateau declared: increments 6.2 -> 6.57 -> 6.73 -> ~6.8
  with one harsh outlier; ceiling is sprite rider + flat
  photo plate + extruded slab vs full 3D world. Ship v11 as
  material increment, not final art. Facing PASS both
  headings every round. External Gemini/ChatGPT not attempted.
- Perf e2e v11: balanced 62 calls / DPR 1.5 (budget 100),
  cinematic 66/2, fast 28/1. 62 unit, 34/34 e2e, typecheck,
  build --check. Bundle renderer3d ~149KB gzip, main ~27KB.
- Honest remainder: closeness under 7, lower ocean still
  saturated/soft, slab side wood-grain, gems flat, real
  iPhone fps/feel/safe-area check owed.

## v12 sculpted push + hero rebuild (2026-12-28 23:48)
- Ganesh chose sculpted 3D assets over accepting v11, then
  "Cookie is also not great" + iPhone screenshot defects
  (front sad sprite, detached shadow, ocean kaleidoscope,
  road cropped, HUD oversized, flat gem). His screenshot
  outranks council.
- Built sculptedWorld.ts: displaced cliff islands (4
  variants, strata vertex colours), grass caps, instanced
  3D pines (trunk+3 layers, sway shader), shader
  waterfalls, shader ocean. Council round1: 5.0-5.9
  overall, env 4.6-5.2, bear 5.5-6.8 (v11 6.2-6.5).
  Round2 hybrid cutouts+sculpted: 5.2-5.4, cone island P0.
  Round3 sculpted ocean only: 5.9, ocean regression P0.
  Round4: v11 photo env restored, sculpted scenery/ocean
  hidden in code, hero/HUD/gem/shadow fixes kept: 6.5
  overall, env 6.2, bear 6.4, SHIP, no P0. Plateau under
  7.5; procedural sculpted env is a regression vs photo
  plate at this budget, honest ceiling recorded.
- Hero route verdict unanimous B multi-pose sprites over
  A procedural sculpted Cookie (ceiling ~5 vs B ~8).
  New rear-left sprite mirrored both headings, sad-rear,
  celebrate-rear from cookie-avatar + close-up target;
  falling always rear sad, never front-facing. Source
  sprites judged 8.7, in-game bear 6.4 (scale/shadow).
- Defect fixes: shadow anchored contact patch, HUD score
  48px short-viewport bug fixed + pills shrunk, gem
  smaller faceted material, flag hidden while falling,
  composition lookahead centred.
- Perf: balanced 65 calls / 88k tris headless (budget
  100), DPR cap 1.5. Renderer3d ~152KB gzip. Hero assets
  ~172KB webp. 62 unit pass. E2E headless SwiftShader
  timing failures (tap timeouts at ~1fps), not gameplay;
  real iPhone fps/feel owed. External review not attempted.

## v13 CC0 PBR sourcing (2026-12-29, Ganesh chose CC0 assets)
- Sourced verified CC0: Poly Haven rock_face_01/02 cliff
  meshes, pine_sapling_small, ambientCG Rocks025 PBR.
  Licenses/sizes/optimization in plan/ASSETS.md. Coastal
  cliffs (29-46MB) and pine/fir trees (487-958MB) rejected
  on size; Quaternius stylized rejected on read.
- Round 1 integrated instanced scanned cliffs + pines +
  grass caps + waterfalls, slab PBR: council 5.9/6.0/6.2
  closeness, NO-SHIP vs v12 6.5. P0 ghost fog-washed cliffs,
  green cap disc, bonsai saplings, detached waterfall.
  Balanced 67 calls / 118k tris / DPR 1.5, +464KB assets,
  renderer +25KB gzip (GLTFLoader).
- Round 2: meshes/loader removed, texture-only ship:
  ambientCG slab side warm orange + normal, ocean teal
  grade. Council 6.6 SHIP barely (env 5.5, bear 7.5, road
  6.0); reviewer 6.6, game-over capture artifact from debug
  tap (ready+playing HUD overlap in capture only, logic
  unchanged from v12). Plateau named: scanned meshes clash
  with photo plate same as procedural sculpted in v12;
  composition-first environment rebuild is next lever, not
  more assets dropped in. External review not attempted.
- Perf: renderer3d 151.6KB gzip, added textures 30,068 B.
  Typecheck clean, 62 unit, build + --check pass. Real
  iPhone fps/feel/safe-area still owed.

## v14 smaller hero (Ganesh 2026-12-29 "Make the scooter and cookie smaller")
- Rider height 1.74 -> 1.28 first, reviewer 6/10: proportion 6,
  readability 7, facing PASS both headings, shadow FAIL detached
  semicircle on slab side (P0), hero frame share overshot small.
- Fixes: rider 1.35 (-22% vs v13, reviewer floor), Canvas fallback
  sprite 1.3 -> 1.01 scale, shadow blob 2.45x1.15 -> 1.18x0.56
  centred under scooter inside road width. Detached shadow gone
  in recapture; contact patch subtle. Scarf sideways vector and
  hero down-frame placement carried to v15 composition rebuild.
- Gates: typecheck clean, 62 unit, build + --check, e2e 34/34,
  balanced 64 calls / DPR 1.5. External review not attempted.

## v15/v16 composition-first rebuild (Ganesh chose 2026-12-29)
- Target proportions measured: hero ~22% frame height lower half,
  foreground road diagonal fills bottom, slab thin saturated orange,
  horizon ~10% with sky/mountains, islands frame both sides.
- v15: camera dist 10.4->10.0 FOV 52->50 ahead 2.3->2.9 (first
  attempt 9.6/48/3.6 cropped hero, rejected by builder capture),
  slab depth 0.44->0.24 saturated rim, curbs wider/thinner,
  islands larger/inward, plate larger/higher, ocean turquoise
  grade + larger detail repeat, gems +22% emissive up, dashes
  smaller, title card smaller/higher. Council 6.3/6.4/6.7:
  cutout white-rectangle artifacts, hard edges, dead bottom third.
- v16 round 2: lateral focus shift per heading centres road mass,
  cutouts out/down/smaller, alphaTest 0.06->0.2, cutout assets
  despilled (near-white semi-transparent patches faded) + alpha
  eroded, plate lowered restoring horizon, ocean detail calmer.
  Council unanimous 6.7/6.7/6.7, facing PASS, plateau named:
  +0.1 over v13 6.6 across two rounds, ceiling sprite + photo
  plate vs full 3D world. Not 7.5.
- Perf balanced 64 calls / DPR 1.5, cinematic 67/2, fast 29/1.
  Typecheck clean, 62 unit, build + --check. E2E v15 34/34;
  v16 runs: perf-section timeout then 33/34 (tap-rolls timing
  flake at headless ~1fps), gameplay assertions passed.
  External Gemini/ChatGPT review not attempted.

## v23 council top5 + physics/effects
- Death/share: game-over score+best+metres, Ride again,
  Share, Daily, 100 levels; og.jpg 1200x630 + meta.
- Shadow contact+cast, curb half width top/side faces,
  gems outline+core, grayscale checked readable.
- LV pill removed, score top-right, pause 44px, parallax.
- L1 width1.36 grace0.10 taper, perfect ring/surge,
  corner radius0.24, skid edge-only, score economy test.
- Physics council r1 avg3.4 r2 avg3.4, lean sign fix r3.
  UI skeptic r1 6.3 r2 6.0 (landmarks noise); v22 6.2/6.2.
  No P0 in e2e/autoplay/Ride again; P1 realism ceiling
  sprite hero, landmarks distant/small, iPhone feel owed.

## v28 3D teddy+Vespa (2026-12-29)
- Ganesh "Teddy and Vespa is ok" superseded council
  keep-sprite. Independent reviewer round1 6/10, facing
  PASS both headings, no P0. P1s: arms not to grips,
  floating, front weak/mirrors detached, scarf merges,
  road blowout.
- Fixes: procedural arms to wider/higher grips + tan paws
  + mirror stalks, bear lowered/narrowed, scarf darker +
  side stream, road envMapIntensity 1.4->0.7 roughness
  0.38->0.55. Re-review 6.5/10, facing PASS both, no P0.
  Remaining P1 accepted: static GLB anatomy (arms/feet),
  pale segment palette. External Gemini/ChatGPT not run.

## v34 desktop letterbox + road texture (2026-12-29)
- Ganesh desktop screenshot: hero off top, huge gems, blue
  curb walls. Root cause portrait-tuned camera full-bleed
  at wide aspect. Fix: 3:4 portrait column centred only
  when width > 0.75xheight, ocean side fill, mobile
  untouched; bubble clamped to column.
- Road realism: generated asphalt aggregate/cracks +
  bump/roughness, worn dash alpha erosion, curb worn-paint
  luminance map, slab strata texture, anisotropy 8, wet
  sheen roughness 0.42, trail narrower/fainter.
- Reviewer r1 desktop 6.0 mobile 7.0 road 4.0 no P0;
  P1 fixes applied (ocean sides, charcoal asphalt, curb/
  slab contrast, dash wear, trail); r2 6.5/7.5/5.5 no P0.
  Remaining P1 accepted: letterbox is the brief (full-
  bleed rejected), road still stylised not photoreal.
  External Gemini/ChatGPT not run.
- Gates: typecheck, 72 unit, build+check, e2e 45/45
  incl desktop letterbox/anchor, balanced 46 calls DPR1.5.
