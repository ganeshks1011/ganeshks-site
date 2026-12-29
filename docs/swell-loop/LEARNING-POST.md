# The Self-Improving Loop: SWELL in One Evening

How a 2D pufferfish game became a realistic 3D reef game in one evening
(2026-12-28), driven by a loop: build, screenshot at real device width,
independent LLM council review with a score, implement the ranked fixes,
ship live, repeat. The human steered with one-line directives and his
verdict always outranked the council score.

Game: https://ganeshks.com/games/swell/ (hold to inhale and rise,
release to exhale and sink)

## The loop

1. Ship a build with a version tag, verify it live.
2. Capture screenshots at 390x844 (real phone width), including an
   autopilot mode (`?auto=1`) so gameplay frames are comparable.
3. An independent reviewer (LLM council, fresh subagents each round)
   scores the screenshots and returns ranked, specific fixes with
   sizes, colors, and positions. No generic advice allowed.
4. Implement the top fixes, or reject with evidence.
5. Recapture, re-review, repeat until the target score or a plateau
   the reviewer can name.

Rules that mattered:

- Builder self-review never counts. The reviewer sees only screenshots.
- The human's playtest verdict outranks the council score, always.
- Scores are a steering signal, not the goal. When increments shrink
  to +0.1, the curve itself is the answer: the bottleneck moved.
- Every fix ships live the same round. No batching.
- Screenshots per round must be saved with round names. We overwrote
  the auto-mode frames each round and lost per-round evidence. Fix
  your capture script first.

## Phase 1: 2D reskin, then full 3D rebuild

The ask: "update swell to be a puffer fish or a character that inhales
and exhales, make the UI look realistic", then a full spec for an
infinite 3D underwater environment.

- 2D puffer reskin: reviewer 5.4 to 7.5/10.
- Full Three.js rebuild (orthographic camera, seeded recycled chunks,
  rock/coral/urchin/wreck gates, procedural puffer, breath bubbles,
  procedural audio): seven review rounds, 4.5 to 6.8/10, shipped
  explicitly below the 2D build. Honest scores beat pretty claims.

![Glass UI round](images/glass-playing-390.png)

## Phase 2: Performance is a feature

Human, on his iPhone: "Performance is bad."

- Lower DPR caps, smaller shadow maps, no point lights, cheaper
  materials, prebuilt recycled chunks, adaptive quality that degrades
  DPR then shadows based on frame-time EMA.
- Framework research (Babylon, PlayCanvas, Unity/Godot web) and WASM
  research both concluded: no engine removes GPU cost. Scene cost and
  cheating on detail matter more than engine choice.
- Human confirmed: "This works." His phone is ground truth; headless
  FPS proves nothing.

![Council UI round](images/council-playing-390.png)

## Phase 3: Realism loop against a target photo

The ask: "create a loop to improve the UI and make it realistic.
Review it with llm council each time and improve till it gets real.
Use web search to find real underwater photos."

First, generate the target photo. Then score every round against it.

![Target photo](images/target-photo.webp)
![Horizontal target](images/target-photo-horizontal.webp)

Procedural painting rounds scored 4.0, 3.5, 4.0, 4.3, 4.5, 4.6, 4.6.
Plateau. Council verdict: procedural painting will never pass 6
against a photoreal target; the gap is micro-detail density. Use
generated photo textures and keep 3D gameplay.

- Photo reef backdrop, photo rock texture, photo coral: 6.5, 6.7, 7.1.
- Photo fish sprite: council liked it. Human: "I liked the previous
  fish better. Revert." Reverted. Human feedback outranks council.

![Backdrop round](images/backdrop-playing-390.png)
![Clam pickup round](images/clam-playing-390.png)

## Phase 4: Gameplay steers

One-line directives, each shipped same round:

- "Replace the pearl with what puffer fish eats" then "Try different
  foods": pickups rotate clam, shrimp, crab, snail.
- "Keep the points simpler": HUD is score plus distance in metres.
- "Tap anywhere to retry should not be a button": plain text.
- "Make the rock shapes different for each obstacle": four archetypes.
- "Improve the physics": substepped integration, added-mass inertia,
  quadratic drag, pitch spring with lag, micro-bob.
- "Fish is too big to start": smaller starting fish.
- "Obstacles further apart": gate interval 1.45s to 1.9s.
- "When inhaling the bubble direction should change": bubbles stream
  into the mouth in a cone.

![Foods round](images/foods-playing-390.png)
![Rock archetypes](images/rocks-playing-390.png)
![Smaller fish](images/smallfish-playing-390.png)

## Phase 5: Auto mode and the 9+ chase

The ask: "Run in auto mode so you can verify the gameplay", then
"Improve till you get 9+".

Auto mode (`?auto=1`) steers to each gate gap and restarts on death.
Simulation across seeds verified easy start, progressive difficulty:
gap 58% of screen height at gate 1 shrinking to 22% by gate 50,
speed x1.0 to x2.1.

Council rounds on auto-mode frames:

| Round | Score | What changed |
|---|---|---|
| 1 | 6.5 | Baseline auto playthrough |
| 2 | 7.0 | Small capsule, food halo, mute 44px, spacing 1.9s |
| 3 | 7.3 | Coral off pillars, backdrop toned, fish range narrowed |
| 4 | 7.5 | Foreground coral capped, tail beat, puff meter in capsule |
| 5 | 7.6 | Tail darker, food 66px, mute top-right |
| 6 | 7.7 | Fish slim body lengthened, meter thresholds |
| 7 | 7.8 | Forked tail, cyan fill light. Council: ceiling ~8.5 procedural, 9 needs a sculpted asset |

Increments: +0.5, +0.3, +0.2, +0.1, +0.1, +0.1. The curve said the
bottleneck was the fish asset, not more polish.

## Phase 6: Sculpted asset

Found a CC0 porcupinefish GLB (Mint, free, no attribution), optimized
2.5 MB to 245 KB with gltf-transform (meshopt, WebP textures,
simplify), integrated with a squash-stretch morph for slim to puffed,
procedural fish kept as load fallback.

| Round | Score | What changed |
|---|---|---|
| 8 | 8.1 | Sculpted fish integrated |
| 9 | 8.2 | Fish graded into water, min size raised |
| 10 | 8.3 | Fish rotated toward camera, pillars widened |
| 11 | 8.4 | Foreground coral deleted, backdrop toned |
| 12 | 8.5 | Slim lengthened, cyan water tint, urchin cores |

Still not 9. Remaining named gaps: tail fin detail, pillar texture
stretch, backdrop mirror seam, caustics on the fish body. The loop
continues by human choice, with eyes open about +0.1 increments.

![Sculpted fish in game](images/auto-12s.png)

## Phase 7: Elegant game-over card

Human screenshot, two steers: "improve this UI", "make it elegant",
"use a different font that matches the vibe for the score".

Smaller card, letterspaced POP!, centered distance, death line
without gate/px jargon, slim gold pill share button, Quicksand
rounded geometric font across score and UI.

![Elegant game over](images/elegant2-gameover-390.png)

## Costs

- One evening, roughly 5.5 hours wall clock, 48 shipped builds
  (s20261228-2 to s20261228-48), every one live-verified.
- Chat context at the end: about 229k of 350k tokens in window (66%).
  Council subagents ran separate contexts per round on top of that.
  Total billed usage is not visible from inside the chat.
- Assets: generated photo textures, one CC0 sculpted model, one
  open font. Money spent: $0.

## Lessons

1. Independent review with screenshots beats self-review every time.
2. Name the target (a photo) before looping; score against it.
3. Watch the increment curve. Shrinking gains mean the bottleneck
   moved; ask the reviewer to name the ceiling plainly.
4. The human's thumb outranks every score. Revert fast when told.
5. Performance feedback from a real device beats any benchmark.
6. Save per-round screenshots with round names from round one.
7. Ship every round. A loop that batches fixes is just a plan.
