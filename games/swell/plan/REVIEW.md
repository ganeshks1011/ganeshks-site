# SWELL refactor review record (2026-12-28)

Behaviour-preserving refactor: one HTML file (1,347 lines,
40.7KB) to typed TypeScript modules, plain Canvas 2D, no
framework (`plan/FRAMEWORK.md`). Build s20261228-1.
Screenshots at 390x844 (ready / playing / game over) plus
pre-refactor baseline captures of the same seed and save,
reviewed by independent subagents who did not build it.
External Gemini/ChatGPT review: not run (not requested for
this refactor; the independent reviewer loop ran twice).

## Round 1: 8/10, no P0, parity PASS

- Ready 9/10, playing 7.5/10, game over 7.5/10.
- Ready screen pixel-level parity vs baseline (0.16% of
  pixels differ, orb glow phase only).
- P1-1: `BEAT 50` HUD text crossed by gate spikes when a
  pillar passes centre-screen (pre-existing in baseline).
  Fix applied: dark text shadow on the score/GATE/BEAT
  stack; no layout move. (HUD was already drawn after the
  pillars; the issue was legibility, not z-order.)
- P1-2: game-over card said "Sank at x3" but MAX TIER x1.
  Verified against the original: a debug-kill capture
  artifact (kill before any physics step, so maxTier never
  updated). Baseline card has identical layout/copy.
  Capture script now plays 800ms before killing.
- P2s noted, not applied (parity): POP! headline for all
  causes, duplicate BEST in HUD + card, small-orb eyes
  merging, grey stat labels, mute glyph size. All match
  the baseline.

## Round 2: 8.5/10, no P0, no P1, parity PASS

- Playing 8/10, game over 9/10.
- P1-1 resolved on readability: BEAT 50 fully legible in
  the worst-case frame. Residual P2: translucent backing
  plate behind the HUD stack if layout changes ever come
  into scope; explicitly not a refactor blocker.
- P1-2 resolved: realistic capture is internally
  consistent (Sank at x5, MAX TIER x5).
- Verdict: ship the refactor.

## Gates at ship

- Typecheck (strict): zero errors.
- Unit: 33 tests pass (physics, gate ramp, golden seeded
  gates vs the original, collision/graze, scoring, legacy
  save, architecture boundaries).
- E2E: 19/19 checks pass at 390x844 (challenge seed, legacy
  save, hold/release, death, retry, mute, Space, canonical).
- Build + check: output up to date; first load ~11.2KB gzip
  total (index + CSS + JS), under the 50KB budget and
  smaller than the original single file's 12.4KB gzip.
- Headless pass does not prove feel: hold/release feel, tap
  latency, safe area and audio unlock still need Ganesh's
  real iPhone.

## Pufferfish reskin (2026-12-28, build s20261228-2)

Bubble orb replaced by a pufferfish in a reef: hold = inhale
(open O mouth, stream lines and bubbles converge in, spines
stand up, skin flushes olive to gold to capped red-orange),
release = exhale (pursed lips, bubbles blow out). Rock/coral
gates with pale bone teeth whose tips land on the collision
line, pearl in an open shell, foam-crested lethal surface and
rock-teeth floor. Gameplay, tuning, saves, seeds unchanged.
Home and Games listings updated (copy + thumbnail from the
ready screen).

Reviewer loop (independent subagent, 390x844 screenshots):
round 1 5.4/10 do-not-ship (hitbox silhouette, gate-tip
falsehood, lethal edges, inhale/exhale, flat fish, pearl
flare, striped rays, duplicated HUD) -> fixes -> round 2
6.1 (HUD panel occluded gate, sand floor friendly, inhale
read as exhale) -> fixes -> round 3 7.0 (surface still not
lethal) -> surface mirrors floor, inhale lines shortened ->
round 4 SHIP 7.5/10, no P0. Live s20261228-2,
commit dedc4fb, MD5 verified. Real-iPhone feel check owed.

## 3D reef world (s20261228-3, 2026-12-28)

Ganesh supplied a reference image + spec: infinite 3D
underwater environment, Three.js ortho camera, GLSL god rays
and caustics, FogExp2, seeded recycled chunks, modular
urchin/coral/rock/wreck obstacle families, pooled pillars,
procedural everything, no external assets. Gameplay, tuning,
seeds, saves unchanged; bundle 153KB gzip (Three.js),
superseding the 50KB budget by his direction.

Reviewer loop, 7 rounds at 390x844 + desktop:
4.5 -> 5.5 -> 6.0 -> 6.2 -> 6.4 -> 6.4 -> SHIP 6.8/10, no P0.
Fixed across rounds: fish presence (scale, gold skin, rim
light, puffed ready hero, slim stub spines), inhale read
(streamlines tried, removed; converging bubbles only),
urchin tips inside pillar width then scaled to read as
hazards, hazard teeth irregular on rock bands, rock ceiling
replacing ice strip, distant spires, floating coral removed,
desktop fish scale, pearl shell/halo, mute bottom-right.
Remaining P1s: still-frame bubble ambiguity, background
silhouettes shard-like on desktop, ceiling dark, stylised
low-poly not reference realism, desktop sparse.
Real-iPhone feel/perf check owed; headless FPS unmeasurable
(software GL, rAF throttled).
