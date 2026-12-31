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
| 3 | 7.4 | 4 | 11 | Persistence trails land (continuous/drooping/gold) but flash spikes, ring/crossette geometry, sparse white glitter cap it. Note: reviewer P1 "no signature on end card" is wrong, signature is visible in end-390.png | (this commit) |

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
