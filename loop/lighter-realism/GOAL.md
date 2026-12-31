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

## Steer for rounds 7-9 (Ganesh iPhone playtest, build l20261230-7, 2026-12-30)
- Praise: "The balloons on top are great. House is great!."
- Ask verbatim: "Can you make the bottom ones and clouds and fireworks realistic as well"
- Interpretation (his verdict outranks reviewer scores): clouds volumetric/painted with realistic branching lightning flash (no flat circles, no cartoon yellow bolt); fireworks trail ribbons/no spokes/beads/spikes judged vs his end-card spiky burst; bottom elements one tier with house: textured sandbag weights (fabric/rope/knot, labels legible), glossy golden pickup balloons, detailed lit skyline with haze/rooftops/antennas, cratered glowing moon. Do not regress house/top balloons, glitter, readability, quotes, ending.
- Reviewer evidence must include storm cloud + moon + skyline frame and weights + golden balloon frame at 390px, with clouds and supporting-cast subscores.
- Steer 2026-12-30: "No need to show happy new year in the first" — start/title screen shows Lighter + "Let go. Rise." + tap to start, no Happy New Year 2027 greeting; greeting reveal only at ending after countdown. Page title/listing/share may keep it. Reviewer evidence: start screen confirms no greeting text.
- Heads-up 2026-12-30: Ganesh says story isn't good; LLM council + Gemini + ChatGPT story review running separately. Visual loop continues; no story/copy changes beyond steers above until story synthesis arrives. If visuals ship first, story revision is a follow-up round.

## Story approval (Ganesh, 2026-12-30): "They saved you a spot"
Full synthesis: ~/workspace/lighter-story-council/STORY-COUNCIL.md (council + ChatGPT + Gemini consensus: no destination/people, metaphor list, quotes cut, card must be recipient-centred). Merged build is top criterion alongside visuals:
- Destination rooftop (string lights, waving figures, empty chair with party hat) visible frame one, grows as you rise. First screen copy "They saved you a spot." / "Your house is too heavy to lift." No Happy New Year until ending.
- Hint "Tap what you don't need to bring."; first drop dissolves to stars lighting a window, remembered for card; golden balloons attach + add string lights.
- Middle turn: cloud stall, lantern wave, "They can see you."; help balloons rise from windows/rooftop, "Let them help."; cloud gate <=3 weights, never hard-fail, passive still finishes; other cottages, "Oh. Everyone's carrying something."
- Climax: rooftop fills screen, chair pat, "Your spot's still there.", settle, group countdown 10..1, door/warm light, fireworks, then greeting.
- Ending card: HAPPY NEW YEAR 2027 / "Some people make the year lighter just by being in it." / "Thank you for being one of them." / signature / personal first-drop+carrying+still-carrying line (variants for dropped/collected nothing). Buttons [Send to someone who saved you a spot] [Play again], recipient-centred share text.
- All quote moments CUT (supersedes earlier quote steer). "compare" -> "comparing". Golden balloons in opposite-side pairs (unchosen to neighbour cottage). Dropping all = wilder steering (ballast tradeoff), no fail.
- Rooftop/figures/chair/other cottages at house's realistic tier, no stick figures. Reviewer adds story subscore; evidence first screen / middle turn / climax / ending card at 390px.
- Audience/ChatGPT mechanical feedback (2026-12-30, ~/workspace/lighter-story-council/AUDIENCE-FEEDBACK.md; ChatGPT judged from descriptions, upload limit): interactions cap (5.5 current, 6.5-7.0 rebuilt). Required: playable recognized arrival (steer into landing spot, people welcome house, still-carrying bag lands beside chair, chair nudged wider, quiet last 10s, string lights connect, tap to join countdown if feasible); first 10s teach through action (try-lift/sag/fail, first release surge, first golden balloon early/easy); soft consequence no fail, active faster/more personal than passive, new beat every 10-15s, distinct phases; HUD declutter (kept balloons attach + string lights, chips secondary/gone, large targets, clean tap-vs-drag); share preview/title "They saved you a spot" + empty chair/rooftop og tags/image, landing matches preview, Send primary; relatability guard for lonely/bereaved, cut theme repetition. Name prompt NOT approved, do not add. Reviewer scores story/visual/interactions separately. Context scores: ChatGPT overall 6.2->7.5, council 6.0->7.8, genuine relatability ~40%->55-60% (80% not reachable).

## Escalation (Ganesh, 2026-12-30): loop till 9+
"do a loop - build it - play the game - review the gameplay and improve till you hit 9+" — supersedes previous round cap. Loop build -> PLAY -> fresh reviewer -> fix until overall 9+/10 no P0/P1 (story/visual/interactions scored separately, overall is gate), or 3 flat rounds / named ceiling reported honestly, never fake 9.
PLAY each round: builder plays active/clumsy/passive full runs headless with human-like input, logs completion time, dropped/still-carrying, caught/missed, stall time, control conflicts/accidental releases, pacing sags >15s, countdown/arrival timing in round evidence. Reviewer also plays (scripted/autoplay + frames) and scores gameplay from play log + frames. Ship each round live, build tag bump, verify 200, explicit staging, immutable evidence, history with story/visual/interactions/overall + play metrics. Name prompt not approved; only report as decision needed if reviewer proves it is the 9 blocker.

## Round 7 outcome (build l20261230-8)
Fresh reviewer: overall 7.6 (story 8.5, visual 7.5, interactions 7.5, fireworks 6.5, glitter 6.5, house 9.0, clouds 7.0, supporting cast 7.5, lighting 8.0, readability 8.0, premium 7.0), 2 P0 / P1s, verdict ITERATE not ceiling. Play: active 55s released 8 kept 5 gap 14s; clumsy 83s gate 49.3s; passive 91.5s brought-it-all variant. P0: finale fireworks still bead/spoke in magenta/purple, burst t=0.15 near-invisible, t=0.5/0.7 acid-yellow thick trails; arrival payoff occluded (countdown numeral covers people, no landing/welcome/chair-pat visible, end card crops house, bag floats by tree not beside hidden chair). P1: frame-one rooftop/chair illegible, moon/title collision, flat gold balloons, identical sandbags/white stick ropes, flat skyline/moon/tower, storm cloud sticker + zigzag bolt, gate stall ~48-49s too long, glitter sparse, rocket thin candle, start pre-teaches, kept balloon repeats + personal line contradiction. Loop continues to round 8.

## Round 8 outcome (build l20261230-9)
Fresh reviewer: overall 7.8 (story 8.5, visual 8.0, interactions 7.5, fireworks 7.0, glitter 7.0, house 9.2, clouds 7.8, supporting 6.8, lighting 8.2, readability 7.8, premium 7.6), 1 P0/7 P1, ITERATE. Play: active 51.75s, clumsy 63.5s stall 11s, passive 79.75s stall 12.75s, gaps <=11s. P0 arrival never visually happens: house floats apart, chair empty in countdown/arrival/end, no landing/chair claim/string-light connection; lonely recipient reads still outside. P1 frame-one chair illegible + moon/title touch, supporting tier (gold orbs, flat skyline/moon), gold firework pale straight spokes + neon acid colours, rocket pale wedge, glitter square confetti, personal line omits kept items, passive keeps same 5 as active. Loop continues round 9: arrival composition first, one-tier supporting assets, gold droop/colour.

## Round 9 outcome (build l20261231-1)
Fresh reviewer: overall 7.4 (story 8.5, house 9.0, visual 7.5, interactions 7.5, lighting 7.5, clouds 7.0, readability 7.0, premium 7.0, glitter 6.5, supporting 6.0, fireworks 5.5), ITERATE. Play active 50.25s kept5, clumsy 61.75s, passive 80s kept2. P0 chair never claimed, hat duplicated (glowing cone on empty chair reads campfire + second hat in balloons). P1 thin neon firework spikes all colours gold pale, bursts occlude countdown text/chair, supporting tier (striped egg gold balloons, flat skyline/tower/moon), rocket orange feather, thick beige ropes + label overlaps, worry bag hangs below deck, string swag through heads, fallback flat. Passes: frame-one destination, house docked beside chair, passive consequence, card/share/no name/clock. Reviewer lever: not ceiling, one art pass to house tier (pre-rendered burst/rocket sprites if procedural can't) + one-hat claimed-chair tableau; more tuning won't fix. Rounds 7-9 scores 7.6/7.8/7.4 flat under tuning approach; round 10 changes approach to pre-rendered art pass per lever, then reassess flat/ceiling honestly.

## Round 10 outcome (build l20261231-2, pre-rendered art pass)
Fresh reviewer: overall 8.1 (story 8.7, visual 8.2, interactions 8.0, fireworks 7.4, glitter 7.8, house 9.4, clouds 7.5, supporting 7.6, lighting 8.6, readability 8.4, premium 8.0), ITERATE not ceiling. Play active 50.25 kept5, clumsy 65.5, passive 82.5 kept2, gaps <=12.25, peaks below caps. P0 arrival staging: guest behind balloons/chair invisible/hat giant floating at countdown 5 and climax 9, guest reads only countdown2/end separated from table hat torso-height. P0 fireworks magenta/violet/cyan neon spikes, bursts cross text/lights/heads/gathering. P1 flat tower, oversized metallic gold balloons, rocket leaf crops bottom, pill overlaps, bead arc, deck bag label in sky, cloud lightning yellow blob, fallback chair invisible + broken glyph, glints frequent, smoke at cap. Lever: restage arrival guest+chair never behind balloons human-scale hat, desaturate non-gold bursts exclusion every phase, repaint tower.
