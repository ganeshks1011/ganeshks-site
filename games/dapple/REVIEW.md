# DAPPLE review log

Separate unlisted fork of SWELL (owner steer 2026-12-28: keep it
separate, fork the UI), renamed DAPPLE later that night.
Halftone dot-matrix pond, top-down koi. Build d20261228-1
(first shipped as SWELL V2 s20261228-1; games/swell-v2/ now
redirects here). Screenshots in ~/workspace/dapple-review/
(before shots copied from ~/workspace/swell-v2-review/).

## Reviewer loop

Round 1 (independent reviewer, reference + intro/playing/game-over
390x844 + desktop): closeness 5/10, readability 4/10, UI 4/10.
P0s: gate pads read as broccoli columns, gap unframed, food tiny
orange specks, game over duplicated HUD and cut-off koi, intro HUD
clutter with no start affordance.
Fixes: gates rebuilt as one big lip pad + shoulders + edge fillers
with dark rim, bright lip edge, radial veins; light pool frames the
gap; food is now a white-core yellow ring with dark halo and pulse;
HUD hidden on intro/game over, koi frozen inside, dark overlay;
brand and state words deleted, trophy pill for best, x2 badge when
fat; koi proportions, quieter ambient koi, calmer dapple.
Rejected with reason: retry pill button (owner steer is plain
"Tap anywhere to retry" text), 176px gap (too tight for the
forgiving phone tuning; gap starts ~318px and squeezes).

Round 2 (fresh independent reviewer): closeness 6/10, readability
6/10, UI 7/10. No P0 for the owner's unlisted phone test.
P1s addressed after: food enlarged again, fat girth increased,
lotus desaturated and shrunk, phone pads slightly smaller, intro
pads lifted, game-over copy de-duplicated, HUD contrast up.
Remaining P2: koi elegance, desktop right-side emptiness in forced
shots (real play has gates across the width), title wording.

## Verification

Headless playtest (390x844): hold starts/swells/rises, gate pass
scores (food +2, gate +1 slim), release sinks/slims, collision
ends run, best persists under swell-v2.best, tap retries after
guard. No page errors. Headless fps varies 18-52 with machine load
and mobile emulation; plain-viewport run measured 51fps. Adaptive
dot size grows the cell if frames run long.
Real-iPhone feel and frame rate still owed: owner's verdict next.

## Rename + vibrancy + reflection (2026-12-28 night)

Renamed SWELL V2 to DAPPLE (owner pick), build d20261228-1,
games/swell-v2/ is now a redirect stub to ../dapple/ preserving
query and hash. Save key dapple.best with swell-v2.best adopted
as migration fallback (legacy removed after verified write).
Still unlisted; original SWELL untouched.

Owner steers applied: colors more vibrant (saturation first, not
a brightness lift, dark dot gaps stay deep); water base deep
green (emerald to forest), turquoise only in light pools and
dapple; pads brighter yellow-green separating from darker green
water; koi orange vivid. Reflection added from a second halftone
reference (autumn canopy over turquoise water, sparkle cluster;
style inspiration only, original art and code): warm amber
canopy shimmer patches and broken streaks wobbling with time and
ripples, white/mint sparkle clusters, koi shadow and warm glow,
pad shadow with reflected green fringe. All painted into the
offscreen scene before the dot pass; no new assets.

Reviewer loop (independent, reference + before/after 390x844):
- Round 1: before closeness 6.5/10, first vibrancy attempt
  5.0/10, readability 7/10, no P0. P1s: neon lime pads, huge
  flat cyan pool, hot magenta lotus near HUD, koi shape.
  Fixed: pads to yellow-green, pools shrunk and softened,
  lotus rose then burgundy-rose, no lotus on edge pads, koi
  longer with stronger tail, dot saturation boost 1.5 to 1.34.
  Rejected with evidence: per-dot luminance noise (breaks the
  color-bucket dot pass, performance), finer dot pitch
  (headless fps already load-bound), dark koi underside row
  (shadow ellipse does this job), HUD distance size claim
  (already 13px/700 with trophy pill).
- Round 2: closeness 7.0/10, readability 8/10, no P0,
  pad-vs-water separation pass. P1s: pool still flat, reflection
  not reading in stills, koi not seated, pad interiors flat.
  Fixed: pools smaller/greener, amber stronger and browner than
  food yellow, sparkles tightened into brighter clusters with
  fewer lone dots, koi shadow/glow up, pad hue variation and
  stronger veins, game-over scrim up.
- Round 3: closeness 7.3/10, readability 8/10, no P0,
  separation pass. Reflection partially reads (amber visible,
  sparkle clusters still subtle in stills; shimmer is a motion
  cue). Remaining P1s accepted for the unlisted owner phone
  test, fix before listing: broader amber shimmer, denser
  sparkle clusters, pad saturation. Food ring enlarged after
  round 3 so it cannot be mistaken for amber or sparkles.

Verification: headless playtest 390x844 all pass (ready, build
tag, title, hold swells/rises, gate scores, release sinks,
collision game over, best saved to dapple.best, tap retries,
legacy best migrates and legacy key removed, swell-v2 redirect
keeps query and hash). Headless fps 12-41 across runs with
machine load; adaptive dot cell unchanged. Real-iPhone feel
and frame rate still owed.

## Dark green, brighter fish, dotted corner score (2026-12-29)

Owner verdict on the vibrancy pass: "The green is too bright".
Same pass steers: "The fish should be brighter", "make the score
as part of the dots as well", "dark corners and have score in
one of the corners". Build d20261229-1. Still unlisted; original
SWELL untouched. Too-bright shot kept as
~/workspace/dapple-review/bright-playing-390.png.

Changes: water gradient emerald #2e7d46/#14663f/#0d553c/#083f34
to deep pond green #114f30/#0a422c/#07382a/#052e26 (green
dominant, rich not grey, darker below); turquoise stays only in
light pools, amber reflection/sparkles unchanged; pads down a
notch (base #368236/#2f7431/#26652c, sunlit/vein/lip alphas
down) but still brighter yellow-green than water; vine leaves
de-neoned and faded/cleared behind the score corner; vignette
strengthened for dark corners (0.22 at 52%, 0.8 at edge).
Player koi brighter: hotter orange (#ff5c10/#ff6414/#ff8a2a,
hot #ff4208/#ff4a0a), warm-cream whites, brighter tail/fins,
warm glow ellipse up (0.36 alpha, larger); ambient koi glow
down so they do not compete. Score + distance moved into the
dot matrix top-left (best pill crisp top-right, x2 badge crisp
under the score corner): hand-defined bitmap font, score 5x7
glyphs, distance 3x5 + m, one bitmap pixel per dot at the
current cell size, uniform lit dots, two-dot gap, soft dark
suppression shade behind the block. +1/+2 floaters use the
same dot font inside the scene. DOM score/distance copies are
visibility-hidden layout only; aria-live announcements unchanged.

Reviewer loop (independent, reference + bright before + new
390x844 intro/playing/score-check/game-over):
- Round 1: closeness 6.5/10, readability 6/10. Green pass
  (slight dark overshoot), koi mostly pass, corners mostly
  pass, pad separation pass. P0: sampled-crisp-text dotted
  score malformed, distance illegible. Fixed with the bitmap
  font above; also koi white to cream, water lifted one step,
  pad highlights down, best pill backing darker, floaters
  dotted. Deferred with reason (pre-existing, outside this
  color/score pass, listing polish): tail/fin redraw, ambient
  koi silhouette, lotus position near pill, decorative vs
  obstacle pad distinction, vine strand shape.
- Round 2: score P0 fixed, distance unit glyph still
  illegible, pad rims too bright. Fixed: m glyph redesigned
  (101/111/111/101/101), lip rim alpha 0.92 to 0.72.
- Round 3: closeness 7.2/10, readability 7.8/10, no P0,
  "ship it to the phone". Reviewer read score 0 over 3M and
  3 over 5M at a glance; green deep like reference, koi pops
  not blown, corners dark, pad separation and rims pass.
  P1s then addressed: score-corner shade strengthened
  (0.97/0.9), m glyph given x-height so it reads metres not
  millions, pad base toned another ~10% (#368236/#2f7431/
  #26652c). Remaining polish: foreground pad size vs
  reference, fin blob in some poses, pill border faint.

Verification: headless playtest 390x844 all pass (ready, build
tag d20261229-1, title, hold swells/rises, gate pass scores 3
with dotted score updating 0 to 3 in screenshots, release
sinks/slims, collision game over, best saved to dapple.best,
tap retries, legacy best migrates, swell-v2 redirect keeps
query+hash, no page errors). Headless fps 14-58 across runs
with machine load; final run 58. Real-iPhone feel, frame rate
and dotted-score glanceability still owed: owner verdict next.

## Font pass (d20261229-2)

Owner sent his real iPhone game-over screenshot
(~/workspace/user/files/519A24A8-FFE5-4316-90C6-EFDDA22C48B5-photo-C6D27B60-0A7A-4B27-BD07-EB0BD99751A5.jpg:
stark white bold system sans "124 / Best 241 · 261 m / Tap
anywhere to retry") and said "Improve this font as well".
Elegant serif system, zero external bytes: "Iowan Old Style",
Palatino, "Palatino Linotype", "Book Antiqua", Georgia, serif
(Apple devices get Iowan/Palatino; headless shots fall back to a
generic serif, same voice). Warm cream #f3ead3 everywhere, no
stark white, no bold sans. Game over: letterspaced DAPPLE
wordmark + hairline rule, large light serif score (weight 400,
lining tabular), BEST label in letterspaced caps with lowercase
m unit, italic retry line (plain text, gentle pulse, reduced
motion respected), radial scrim behind the cluster. Intro title
letterspaced serif, instruction italic. Best pill and x2 badge
dark translucent serif pills. Dotted corner score tinted cream
to match; small dotted distance replaced by crisp serif caps
under it (reviewer: small dotted glyphs disintegrate), x2
stacked below with cell-aware spacing so it never overlaps.
Copy wording unchanged. Gameplay/pond/colors untouched.
Reviewer loop (independent, owner before vs new 390x844
game-over/intro/playing): round 1 game over 6.5/10, intro
8/10, HUD 5.5/10; P0s no scrim behind overlay text and x2
overlapping illegible dotted distance, both fixed as above
plus its P1s (wordmark size/tracking, score weight 400 lining
tabular, BEST tracking/unit, retry size/pulse, secondary
shadows, best pill contrast). Round 2: no P0, "ship to
owner's phone"; game over elegance 8.5/readability 8, intro
9/9, HUD 7.5/7. Verification: headless playtest all pass
(ready, build d20261229-2, hold swells/rises, gate scores,
release sinks, collision game over, best saved, tap retries,
legacy migrates, redirect keeps query+hash, no page errors).
Real iPhone Iowan Old Style rendering still owed: owner
verdict next. Still unlisted; original SWELL untouched.

## Council loop to 9+ (2026-12-29, owner ask)

Protocol: 3 independent Muse reviewers per round (UI / physics /
gameplay focus), each scores all three categories; bot metrics
(40 seeds/policy: naive, decent, fat-greedy, perfect-ish) and
390x844 frames per round in ~/workspace/dapple-review/rounds/.
Stop at all medians >=9, evidenced plateau, or 14 rounds.

Round 0 baseline (d20261229-2, serif font): UI 7.0, PHYSICS 6.4,
GAMEPLAY 5.6 (medians). Unanimous P0s: fat is a trap (fat-greedy
44 vs decent 121), buoyancy decoupled from swell, ramp flatlines
~gate 24, food at safe centre is 56% of score, fish reads side-on
goldfish, pads amorphous, HUD pills clash, death freeze-frame,
tail phase snap on press/release, naive dies 6.7s.
Bot baseline: naive 6.7s/2, decent 53.1s/121, fat 31.2s/44,
perfect timeouts.

Round 1 (d20261229-3): buoyancy coupled to swell (0.5 floor +
0.5*swell^1.15 held, residual float released), drag/terminals by
size, swell 4.2 up / 3.4 down, soft surface (no invisible edge
death), fixed-step 120Hz physics, accumulated tail phase,
proportional tilt, 0.55s dying state (deflate, sink, killer-pad
flash) before panel. Economy: slim gate 2, fat ladder 4-7 by
streak, food centre 2 / offset toward pad 3 from gate 6, graze
+1 once per gate. Ramp: gentle first 3 gates (340/330/320, 138px/s,
centred), speed to 330, gap to 182, spacing 308->260, gapY delta
clamped 190px reachable. Collision: constant 12px grace, notch
wedge safe, hit radius 14-24 vs wider visual belly. UI: elongated
top-down koi (132 long, 30->52 wide, dark outline, eyes+glint,
spine patches), pad lip rim palest + stronger veins, food as
amber pellet cluster, pills removed (plain serif best, fat label),
intro title top + "Fat through the gate scores more.", game-over
88px score + gates/food/fat breakdown, streak-pitch tones.
Bot after: naive 20.4s/36, decent 38.8s/116, fat 41.3s/137
(fat now beats decent), perfect 228s median (still long tail).

Round 2 council (on d20261229-3): UI 7.3, PHYSICS 7.0,
GAMEPLAY 6.8. P0s: slim/swollen near-identical, food tiny,
hitbox vs body length dishonest, fat/streak illegible, no
endgame, gate vs decorative pads same language.
Round 2 build (d20261229-4): spine-circle collision (3 circles,
tilt-rotated, pad grace 18), press floor 0.58, residual 0.44,
swell 3.4/3.2, staggered ramp (gap shrink 3.0 to 168, speed
4.0/gate + late to 340, spacing to 252), authored 32-gate
pattern phrases from gate 16, economy centre food 1 / offset 5
(from gate 3), fat ladder 5-10, fish width step 27->58, pads
darker with faint veins and capped diameter, food pellet cluster
fish-head size, fat xN label + swell bar with fat tick, fat
crossing chime + ripple, game-over delta-to-best + stronger scrim.
Bot: naive 17.1s/27, decent 37.4s/122, fat 43.4s/143,
perfect 74.2s/160 (endgame now kills perfect play).

Round 3 council (on d20261229-4): UI 7.4, PHYSICS 7.2,
GAMEPLAY 7.1. P0s: slim/swollen capture both fat (autopilot
artifact, fixed capture), obstacle boundary ambiguous, food vs
decoration language collision, fat incentive +17% only.
Round 3 build (d20261229-5): finer dot pitch 6->5px (adaptive
still protects slow devices), swell 2.8/2.6 analogue dial, drag
2.3+0.9s, terminals 310+80s / 480-100s (overshoot down), fat pad
grace 18->10, fish 116/104 long width 24->60, first gate sooner
(1.15s, 152px/s), fat ladder 6-12, offset food 3, pattern phase
shift after gate 75, dotted 0 glyph cleaned, swell bar 4px,
BEST label, intro "Slim 2 · fat 6 to 12. Tap to start.",
game-over grammar + graze in breakdown, decorative pads rimless,
tail cream, sparkles white/turquoise only, amber softer.
Bot: naive 17.1s/19, decent 47s/132, fat 44.7s/169 (+28%),
perfect 71.8s/138.

Round 4 council (on d20261229-5): UI 7.4, PHYSICS 7.4,
GAMEPLAY 7.3. Biggest levers named: solid veined pads over
darkened background, swell-as-state buoyancy, authored
slim/fat rhythm phrases. Capture artifacts (dying-state HUD
off) hurt scores; capture now stages alive swollen/playing.
Round 4 build (d20261229-6): buoyancy floor 0.45/residual 0.3
(swell-only buoyancy sim-tested and rejected: fat cannot sink,
fat bot died 6s), terminals rise 360+70 / sink 440-70, swell
3.0/2.4, fat ladder 5-10, solid bright pad fill with dark veins
and dark rim (lip edge pale), fish 138/122 long 30->66 wide,
dorsal stripe thinned, HUD top scrim, pointerId tracking,
graze lip-pads only.
Bot: naive 20.5s/29, decent 42.2s/125, fat 47.1s/176,
perfect 71.8s/147.

Round 5 council (on d20261229-6): UI 7.6, PHYSICS 7.5,
GAMEPLAY 7.3. Levers: visual hierarchy, real fat tax,
risk/payoff/escalation alignment in a 60-90s run.
Round 5 build (d20261229-7): held floor 0.5 / residual 0.18,
hit radius 14->26, fat pad grace 18->4, gate scores at x-48
(after the fish clears), food pickup r+12, centre food 2 +
centre-precision bonus +2 within 18px of gap centre, pads
muted one step, tail orange-cream, eye larger, death-cause tip
on game over, haptics on fat crossing and death.
Bot (approx): naive 22.1s/49, decent 38.8s/116, fat 51.6s/221,
perfect 71.8s/187. Fat bot is also the better controller, so
fat-vs-decent gaps overstate dominance; noted, not over-taxed.

Round 6 council (on d20261229-7): UI 7.7, PHYSICS 7.6,
GAMEPLAY 7.5. Game-over capture was mid-dying (panel not yet
shown); capture wait fixed. Levers: gate language, direction-
aware reachable gates, offset food dominated by centre total.
Round 6 build (d20261229-8): gap delta clamped by real gate
interval and direction (rise 430 / sink 320 basis), fat sink
terminal up (460-40s), swell locked at nose crossing for fat
points, offset food 5 (above centre 2+2), pads sage-muted, lip
rim brighter, centre-precision ring at gap centre, press tone.

Round 7 council (on d20261229-8): UI 7.8, PHYSICS 7.5,
GAMEPLAY 7.6. Levers: live gate legibility (projected points),
continuous buoyancy, min-swell lock.
Round 7 build (d20261229-9): buoyancy state smoothed at 9/s
(no press/release acceleration step; pure swell-only buoyancy
sim-tested again in two forms and rejected: fat bot 6-12s,
decent score halved), fat points judged on minimum swell across
the whole crossing, projected +N preview above approaching
gates (gold when fat, dim when slim).

Round 8 council (on d20261229-9): UI 7.6, PHYSICS 7.4,
GAMEPLAY 7.5 (capture artifacts under headless load dragged
scores; capture now pauses the sim for staged shots).
Round 8 build (d20261229-10): fit-aware gate preview colour
(green clears / amber tight / red too fat, from live clearance),
asymmetric buoyancy smoothing (9/s up, 14/s down), buoy reset
on run start, NEW BEST floor at 20, intro text backing.

Round 9 council (on d20261229-10): UI 7.7, PHYSICS 7.3,
GAMEPLAY 7.6. Press dead zone named P0.
Round 9 build (d20261229-11): buoy floor 0.6, rise smoothing
13/s, preview range 430px with large 5x7 glyphs and predictive
clearance (vy-projected), direction-aware death tips.

Round 10 council (on d20261229-11): UI 7.5, PHYSICS 6.0,
GAMEPLAY 6.0 medians, wide reviewer variance; slim-shot HUD
desync was a paused-capture artifact (stageShot now syncs HUD).
Physics P0 package (thrust 2300, swell 1.8/1.5, smoothing 7/6)
sim-tested: decent 38.8s/116 -> 23.7s/57, fat dominance up.
Rejected with evidence; compromise also worse. Current control
model is what the owner scored 124/best 241 on.
Round 10 build (d20261229-12): preview moved into gap centre
with dark outline, first gate sooner, offset food 4.

Round 11 council (on d20261229-12): UI 7.5, PHYSICS 7.0,
GAMEPLAY 7.5. Plateau forming around 7.5 across rounds 8-11
despite bigger levers; stills-only judging and headless capture
cap physics/UI scores, real-iPhone feel unproven.
Round 11 build (d20261229-13): fit ring at gate centre scaling
with body width and clearance colour, ambient dragonfly.

Round 12 council (on d20261229-13): UI 7.0, PHYSICS 6.0,
GAMEPLAY 6.0 medians, high variance, stills-capped physics.
Slow-dial package (hold 0.35+0.45lift, swell 1.6/1.3) sim:
decent gates 21 -> 14, fat% up. Rejected with evidence.
Round 12 build (d20261229-14): on-fish fit ring (clearance
colour around the koi), stronger gap light channel.

Round 13 council (on d20261229-14): UI 7.1, PHYSICS 6.0,
GAMEPLAY 6.5 medians. Scores have plateaued/declined across
rounds 8-13 (best medians UI 7.8 / PHYSICS 7.6 / GAMEPLAY 7.6
at round 6) despite fit rings, previews, buoyancy variants
sim-rejected, and economy changes. Stills-only judging caps
physics; gate legibility in the dot medium is the ceiling.
Round 13 build (d20261229-15): competing gate-centre ring
deleted (on-fish fit ring + preview remain), gate pads darker
silhouette than decorative pads.

Final council round 14 (on d20261229-15): UI 7.5, PHYSICS 6.5,
GAMEPLAY 7.0 medians. Loop ends at the 14-round cap below 9.
Score progression (medians UI/PHYSICS/GAMEPLAY): r0 7.0/6.4/5.6,
r1 7.3/7.0/6.8, r2 7.4/7.2/7.1, r3 7.4/7.4/7.3, r4 7.6/7.5/7.3,
r5 7.7/7.6/7.5, r6 7.8/7.5/7.6 (peak), r7 7.6/7.4/7.5,
r8 7.7/7.3/7.6, r9 7.5/6.0/6.0, r10 7.5/7.0/7.5,
r11 7.1/6.0/6.5, r12 7.0/6.0/6.0, r13 7.5/6.5/7.0.
Ceiling diagnosis: gate legibility inside the halftone medium
(pads vs decor vs rim), stills-only physics judging (reviewers
cap physics without motion/feel), and reviewer variance.
Bigger levers for owner call: (1) real-iPhone playtest verdict
before more tuning, (2) gate aperture redesign breaking the
pond illusion (bright arch/notches), (3) slower swell dial
A/B on device, (4) listing + stranger first-10-seconds test.
Bot final approx: naive ~20s, decent ~40s/120, fat ~47s/175,
perfect dies ~72s. Still unlisted; SWELL untouched.

## Restore round 6 peak + gate aperture redesign (d20261229-16)

Owner steer superseded the final build: restore to round 6 peak,
then aperture redesign on top. Peak identified exactly: round 6
build d20261229-8, commit 4eb9713 (the build the next council
scored UI 7.8 / PHYSICS 7.5 / GAMEPLAY 7.6; summary table labels
it r6). games/dapple/index.html restored to that exact state;
rounds 7-14 changes (smoothed buoyancy, previews, fit rings,
dragonfly, darker gates, offset food 4, first gate 0.8s) are
gone by design. Physics/tuning/scoring/save keys = round 6.
Only test-hook additions: paused/setPaused + stageShot sync.

Aperture prototypes, identical staged state 390x844 (fat koi,
gate right, amber food in gap), screenshots in
workspace/dapple-review/aperture/variant-*.png:
- current (round 6 gate): full pale pad rims, light pool.
- A lantern lips: lotus lanterns at aperture corners, gold lip
  arcs, light shaft, shadow mass, lit lip pads.
- B bamboo/torii: bamboo posts to edges, rosewood lintels,
  gold caps, mint lip arcs.
- C negative-space corridor: dark silhouette pads, mint lip
  arcs, elongated pool + horizontal streaks.
Council (3 independent, medians legibility/elegance/pond):
current 4.2/7.8/8.2, A 7.5/7.4/7.0, B 7.0/5.4/4.6,
C 7.8/7.0/6.0. Winner C by median legibility. A rejected:
lantern/food confusion (same warm cluster language). B
rejected: hollow pads + diagram post kills pond identity.

Implemented C with council fixes: solid deep-green pad mass
(darker than water, not hollow), mint arc only on gap-facing
lip at the collision boundary, faint non-lip rim, teal corridor
band through the exact opening fading toward the koi, dashed
streaks on the true lip lines (gapTop+4 / gapBot-4), cream
terminal dots on aperture endpoints, amber reserved for food.
Collision geometry unchanged; visual edges on/inside it.
Rejected with evidence: lip colour shift when koi diameter
exceeds aperture (dead branch: max fat width 66px, min gap
168px, can never trigger).

Final council (3 independent, final vs round 6 vs round 13):
legibility 8.2/7.4/8.2 (median 8.2), elegance 7.9/7.5/8.4
(7.9), pond 6.4/6.6/6.8 (6.6), overall UI 8.0/7.5/8.0
(median 8.0 vs 7.8 peak). No P0. Legibility clearly beats
round 13 (all three). Consensus P1 polish applied: pad fill
lightened one step + sunlit/vein/outer-rim cues restored,
lip arc dimmed/greened ~20%, terminal dots enlarged to
cream r10, streaks strengthened, pool softened. Deferred
with evidence: staged BEST 0 (capture artifact, score staged
manually), fat x5 vs x8 size (both staged swell 0.9),
game-over stat wrap and food-as-flower (round 6 traits,
outside aperture scope, owner call).

Verified headless 390x844: ready, hold swells/rises, gate
pass scores, collision game over, best saved dapple.best,
tap retries, no page errors. Bot decent (fast-forward sim,
3 seeds): 30.7s/89, 59.8s/222, 59.8s/220, consistent with
round 6 physics untouched. Final shots:
workspace/dapple-review/aperture/final-staged.png and
aperture/final/{intro,slim,swollen,playing,gameover}.png.
Still unlisted; SWELL untouched. Real-iPhone glanceability
and feel are the owner's verdict.
