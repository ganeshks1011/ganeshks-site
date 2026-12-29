# The Self-Improving Loop: SWELL in 10 Iterations

One evening (2026-12-28). A 2D pufferfish game became a realistic 3D
reef game by looping: ship, screenshot at real phone width (390x844),
independent LLM council review with a score and ranked specific fixes,
implement, ship live, repeat. The human steered in one-line directives
and his verdict always outranked the council score.

Game: https://ganeshks.com/games/swell/ (hold to inhale and rise,
release to exhale and sink). Auto mode for comparable frames:
https://ganeshks.com/games/swell/?auto=1

## The 10 milestones

### 1. 2D puffer reskin (5.4 to 7.5/10)
Ask: "update swell to be a puffer fish that inhales and exhales, make
the UI look realistic." Breath bubbles, puff-driven altitude, glass UI.

![Glass UI](images/glass-playing-390.png)

### 2. Full 3D rebuild (4.5 to 6.8/10, 7 rounds)
Three.js, orthographic camera, seeded recycled reef chunks,
rock/coral/urchin/wreck gates, procedural puffer, procedural audio.
Shipped honestly below the 2D score. Scores are steering, not vanity.

![Council UI round](images/council-playing-390.png)

### 3. Performance fix (human: "Performance is bad")
Lower DPR, cheaper materials, no point lights, prebuilt chunks,
adaptive quality. Framework and WASM research both said no engine
removes GPU cost. Human on iPhone: "This works." Device verdict wins.

### 4. Target photo, then realism loop (4.0 to 4.6, plateau)
Generate the photoreal target first, score every round against it.
Procedural painting plateaued. Council: it will never pass 6; the gap
is micro-detail density. Switch to generated photo textures.

![Target photo](images/target-photo.webp)

### 5. Photo textures (6.5 to 7.1/10)
Photo reef backdrop, photo rock pillars, photo coral. Photo fish
sprite scored well, human said "I liked the previous fish better,
revert." Reverted same round. Human outranks council, always.

![Photo backdrop](images/backdrop-playing-390.png)

### 6. Gameplay steers (one line each, shipped same round)
Pearl replaced by puffer food rotating clam/shrimp/crab/snail, points
simplified to score plus distance in metres, retry as plain text not
a button, four rock archetypes, physics with added-mass inertia and
quadratic drag, smaller starting fish, obstacles further apart,
inhale bubbles streaming into the mouth.

![Foods](images/foods-playing-390.png)
![Rock archetypes](images/rocks-playing-390.png)

### 7. Auto mode + difficulty proof (6.5/10)
Autopilot steers to gate gaps and restarts on death, giving
comparable frames every round. Simulation proved easy start,
progressive difficulty: gap 58% of screen at gate 1 to 22% at gate
50, speed x1.0 to x2.1.

![Smaller fish](images/smallfish-playing-390.png)

### 8. Council grind (7.0 to 7.8/10, increments shrinking)
Capsule shrunk, food halo, puff meter, coral deleted from pillars,
backdrop toned, tail beat, cyan fill. Increments +0.5, +0.3, +0.2,
+0.1, +0.1, +0.1. Council named the ceiling: procedural fish tops
out near 8.5, a 9 needs a sculpted asset. The curve is the diagnosis.

### 9. Sculpted CC0 puffer (8.1 to 8.5/10)
Mint porcupinefish GLB, CC0, optimized 2.5 MB to 245 KB, squash-
stretch morph for slim to puffed, procedural fallback while loading.
Then grading into the water, camera angle, foreground deletion,
urchin cores, tail tint. Still not 9: tail detail, pillar texture
stretch, backdrop seam, caustics on the body remain named gaps.

![Sculpted fish](images/auto-12s.png)

### 10. Elegant game-over card
Human screenshot plus "make it elegant" plus "different font that
matches the vibe for the score": smaller card, letterspaced POP!,
centered distance, no jargon death line, slim gold pill, Quicksand
font across score and UI.

![Elegant game over](images/elegant2-gameover-390.png)

## Costs

48 shipped builds in about 5.5 hours, every one live-verified.
Chat context ended near 229k of 350k tokens; council subagents ran
separate contexts. Assets: generated textures, one CC0 model, one
open font. Money spent: $0.

## Lessons

1. Independent review from screenshots beats builder self-review.
2. Name the target (a photo) before looping; score against it.
3. Watch the increment curve. Shrinking gains mean the bottleneck
   moved; make the reviewer name the ceiling plainly.
4. The human's thumb outranks every score. Revert fast when told.
5. Real-device performance feedback beats any benchmark.
6. Save milestone screenshots only, with the changes between them.
   300 frames is noise; 10 milestones tell the story.
7. Ship every round. A loop that batches fixes is just a plan.
