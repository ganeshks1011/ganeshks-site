# Lighter realism loop

Goal: Fireworks and glitter look real and premium at phone width, while the game stays readable, cozy, emotional, fun, and ends HAPPY NEW YEAR 2027.

Ganesh steers (council voice, cannot be overridden by reviewer scores):
- "make it look realistic - glitter more - fireworks look real"
- "drop the time - people can see it at any time": remove the visible in-game clock/time HUD (11:00 PM to midnight) and any time-of-day gating feel, so the game/greeting works whenever someone opens it. Replace progress feedback with altitude/stars/balloons released-kept or a subtle rise meter with no clock. Keep the final 10..1 countdown and HAPPY NEW YEAR 2027 ending as a celebration moment.

## Acceptance criteria
1. REAL FIREWORKS: rockets ascend with flickering spark trail and slight wobble; bursts with radial physics (gravity, drag, trails that fade and droop like willow shells); varied shell types (peony, willow/gold brocade, crackle/glitter secondary pops, ring or crossette if feasible); hot white-gold cores cooling to color; additive bloom/glow; lingering smoke haze that catches light; burst light briefly illuminating clouds/city/house. No flat dotted circles, no uniform same-size dots, no cartoon starbursts.
2. GLITTER MORE: ambient gold dust drifting in air; sparkle bursts on weight release and golden-balloon collect; glitter trails behind balloons/house; twinkling city windows and stars; subtle glitter on the end card. Glitter reads as light, not noise/confetti clutter; labels and gameplay stay readable.
3. REALISTIC LIGHT/MATERIALS: glossy balloons with specular highlight and rim light; warm window light spilling from the house; atmospheric depth in skyline (far layers hazier); moon glow; soft vignette/grade. Cozy storybook feel; realistic light, not uncanny photoreal characters.
4. NO CLOCK: no visible time-of-day HUD; progress shown as rise/altitude/stars/released-kept. Countdown 10..1 + HAPPY NEW YEAR 2027 ending kept as celebration.
5. GAMEPLAY UNCHANGED AND WORKING: drag steer, tap weights to release, collect golden balloons, countdown, end card, Send to someone share, Play again. Headless playthrough reaches ending, no console errors.
6. PERFORMANCE: particle budgets capped/adaptive for smooth phone frame rate; report particle counts and headless frame timing if feasible; prefers-reduced-motion respected. Single self-contained HTML, no external deps, <~120KB.

## Score history
| Round | Score | P0 | P1 | Summary | Commit |
|---|---|---|---|---|---|
| 1 | 7.4 | 3 | 7 | Uniform dash stars, glitter reads as snow, quote attribution obscured | 0e4482d |
| 2 | 7.4 | 3 | 9 | Ring dotted ellipse, hollow donut centre, smoke blob, glitter white stickers | a513c4f |
| 3 | 7.4 | 4 | 11 | Persistence trails land (continuous/drooping/gold) but flash spikes, ring/crossette geometry, sparse white glitter cap it. Note: reviewer P1 "no signature on end card" is wrong, signature is visible in end-390.png | 01318a5 |
| 4 | 7.2 | 2 | 7 | Simplification round: ring/crossette dropped, spikes killed, gold glitter 6.0->7.7, procedural painted house still storybook (5.4, Gemini 429), finale bursts cartoon starbursts | (rounds 4-6 commit) |
| 5 | 7.9 | 2 | 6 | Generated raster house (house 8.3), finale bursts rebuilt; black wedges in asset + spoke-wheel trails cap it | (rounds 4-6 commit) |
| 6 | 8.1 | 1 | 6 | Wedges removed, trails shortened/coloured cores, glitter 8.0, readability 8.8; spoke/beaded trails at t=0.3, rocket matchstick, pale cluster smudges remain. 9 not reached; max additional rounds reached, reviewer: not a ceiling, defects fixable (continuous age-gated trail ribbons, rocket taper, alpha cleanup, smoke/tint calibration) | (this commit) |

## Steer added during round 1: quotes (Ganesh approved, sourced via ChatGPT/Gemini at his request)
- Ending card signature line under HAPPY NEW YEAR 2027: "May you travel light and carry what matters." Elegant, uncluttered, above/near personal kept/let-go line.
- In-game quote moments: small, elegant, fade in/out, never block gameplay/labels, max one at a time, contextual triggers, not all every run if noisy:
  - First fear/worry release: "Just keep going. No feeling is final." — Rainer Maria Rilke
  - Catch Hope balloon: "Hope is the thing with feathers." — Emily Dickinson
  - Release perfect/perfection: "Ring the bells that still can ring. Forget your perfect offering." — Leonard Cohen
  - Release regret: "Tomorrow is a new day with no mistakes in it yet." — Anne Shirley
  - Optional, catch Courage: "Life shrinks or expands in proportion to one's courage." — Anaïs Nin
- Exact wording/attribution as above. Readable at 390px. Evidence must include >=1 in-game quote screenshot + ending card; reviewer scores quote legibility/clutter under readability.

## Loop outcome
Three flat rounds (7.4 / 7.4 / 7.4, different fresh reviewers each round) triggers the goal-loop stop rule. Ceiling named: flat storybook hero + geometric shell types (ring/crossette) + sparse glitter cap photographic realism in the current 2D canvas approach; reviewers judge premium stylised 8.5-9 reachable by dropping/fixing ring+crossette, killing flash spikes, and denser gold glitter, while literal photoreal would need painted/3D assets + volumetric smoke/bloom. Ganesh call: accept 7.4, run one simplification round (drop ring/crossette), or invest in assets.

## Steers for round 4 (Ganesh, after round 3)
- Approved ONE simplification round: drop ring and crossette shells entirely, kill flash spikes, and add clearly more gold glitter (the explicit "glitter more" steer, weakest axis in round 3 at 6.0).
- Mid-loop steer: "make the house realistic - use something else" — replace the flat storybook house rendering. A generated house sprite via the Gemini image helper was attempted first and returned HTTP 429 Too Many Requests (rate limited; provider stopped immediately, no retry), so round 4 uses a richer layered procedural painted house (pre-rendered sprite: siding/shingle texture, side shade plane, brick chimney, curtained windows) instead.

## Round 5 (builder, after round 4 review 7.2)
- House P0 addressed with a generated raster asset via the media image tool (Gemini not retried): `games/lighter/house.webp` (77KB, alpha-extracted from black, night-graded), procedural house kept as load-failure fallback.
- Finale/countdown bursts rebuilt (drooping peony, per-star curl/jitter, origin stacking cap, no traced rim, visible smoke); rocket ribbon, clustered gold glitter with end-card exclusion zones, skyline/moon/balloon shading, quote-band burst suppression. Build l20261230-6, evidence in round-05/evidence/.

## Round 6 (builder, after round 5 review 7.9, final round in this run)
- Black wedges removed from house.webp by position/shape-aware alpha cleanup (roof-line zones, dark+neutral scaling, balloon ellipse protection, decontamination); asset 95,056 bytes, fallback intact.
- Fireworks spoke wheels fixed at the root: persistence tau 0.25 -> 0.105s (trails = outer ~35% of travel), age ramp + wider origin suppression, more curl/tangential/gap variance, gravity up/drag down, coloured cores (lightness cap 67-69, shell-coloured flash). Rocket is a filled tapered deep-gold ribbon; smoke is ring-placed tinted haze; burst light tints the hero via cached source-atop variants. Glitter all deep gold with stronger dust clustering; rooftop traced rim deleted; moon/weights/golden balloon/skyline cheap wins. Build l20261230-7, evidence in round-06/evidence/. Bench avg 910ms headless (round 5: 1,031ms), still not a phone GPU.

## Loop outcome (rounds 4-6, Ganesh-approved continuation)
7.4 -> 7.2 -> 7.9 -> 8.1. Glitter steer delivered (6.0 -> 8.0), house steer delivered via generated raster (5.4 procedural -> 8.4), simpler fireworks shipped (no ring/crossette/spikes, coloured cores). 9+ not reached within the approved max 3 additional rounds. Remaining cap is particle shaping in stills (spoke/beaded trails early in burst, rocket ribbon) plus asset alpha smudges and supporting-cast flatness; reviewer judges these fixable within the current approach, not a ceiling. Phone finale fps and touch feel still need Ganesh's iPhone.
