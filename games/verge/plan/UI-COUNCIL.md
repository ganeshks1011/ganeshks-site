# VERGE v2: UI + physics council record (2026-12-28)

Trigger: v20261228-1 shipped and Ganesh playtested on his iPhone.
Verdict: feel good overall, but the ball does not feel like a ball.
Two councils ran before any v2 code: one on UI, one on ball
physics/feel. Ganesh then added his own feedback as an additional
council member (see "Ganesh, council member" below; his explicit
correction at 11:46 PST: "Consider my feedback as part of llm
council. Don't override"). The chairman synthesis at the end is
what v2 implements. Parent agent runs the reviewer loop and ships;
this build does not commit or push.

## UI council

Protocol: 4 Muse members, identical brief plus the same v1
screenshots, stateless, none saw another proposal. Members
researched Stack, Alto's Adventure, Monument Valley, Crossy Road,
Color Switch, Mini Metro, Threes and ZigZag before proposing.

Unanimous diagnosis (all four, independently):

- The ribbon reads as a highway: dashed lane lines plus brown
  shoulders/graze bands make it a road, not a ridge.
- The ready screen is a SaaS form: duplicate brand/domain, a
  how-to card, a stats line, text mode tabs and a stepper stacked
  like settings, not a game poster.
- The score is a pill in the corner, not the hero. Combo and
  progress are effectively invisible during play.
- Game over is accounting: a breakdown table where a verdict and
  a shareable card should be.
- The dot-grid background is dead; the desktop void is empty.
- The dotted trail behind the ball is muddy and reads as debris.

All four proposed the same signature device: a scorch/gold seam
burned into the ribbon along the travelled contact path, cooling
and fading behind the ball, flaring at Perfect turns, never drawn
ahead of the ball.

Stage 2: the Stage 1 agents had closed, so 2 fresh rankers ranked
the anonymized proposals (deviation disclosed, same shape as the
v1 council). Average rank: A = 1.5 (winner), D = 2.0, C = 3.0,
B = 3.5.

Winning UI direction (A, with D/C/B merges): poster score top
centre with combo pips and a progress hairline; kill the road
(no dashes, no brown shoulders; amber edge rails, two-tone rust
sides with strata, soft drop shadow); ready as a poster (big title
overlapping the ribbon, one tagline, icon mode chips, level
stepper merged into Play, first-run hint only); juice at the ball
(Perfect ring, sparks, floating points); game over as a share
card (verdict line, count-up score, icon stats, mini run-path
trace, breakdown behind an info tap); complete screen with arch
ignite, huge level numeral and a 100-dot progress strip; modifier
telegraph glyphs plus a once-ever first-encounter toast; the
scorch seam; colours that change by level (decade biomes,
interpolated per level, parallax ridge silhouettes, dot grid
removed); restrained motion/type (240-320ms card ease, button
press scale, tabular numerals, at most two body sizes).

## Physics / ball-feel council

Protocol: 4 Muse members, identical brief with the exact v1
numbers (speed/width/segment tables, Perfect 0.14 / Clean 0.32
tiles, grace 0.07, lockout 90ms, ball radius, camera anchor 65%).

Diagnosis (convergent):

- No surface rotation: the ball is a gradient disc with a fixed
  highlight; nothing on its surface moves, so it cannot read as
  rolling. This is the root of "does not feel like a ball".
- Instant velocity change with no weight: turns have no banking,
  squash or momentum cue.
- The dotted trail substitutes for contact; contact itself is
  weak (one soft shadow, no dust, no sound of rolling).
- Silent constant speed: no start ease, no tempo ramp, no audio
  tied to speed, so speed is invisible until it kills you.
- Rigid camera: fixed anchor, no lookahead, no kick, so corners
  arrive without anticipation.

Stage 2: 2 fresh rankers again (deviation disclosed). Average
rank: B = 1.5 (winner), A = 2.5, D = 2.5, C = 4.0. C's carve arc
(easing the turn path over an arc) was rejected on fairness: it
changes lane persistence, the core judgement, for a visual gain.

Winning physics direction (B, merges from A/D): rolling crust
(dark spots, one pale spot, a molten seam, orientation integrated
about the axis perpendicular to velocity at true v/r rate reduced
to 0.72-0.85x above 4 tiles/s, orthographic projection, far-side
fade, fixed highlight and terminator; silhouette/centre/radius
unchanged); banking (visual centre lag peaking 0.035 tile toward
the old heading, tau 55ms, tilt 0.22rad decaying tau 90ms, shadow
stays at the true position, disabled while grazing or dying);
velocity-aligned volume-preserving squash (1.08 / 0.926, spring
recovery about 140ms, overshoot at most 2%) plus 2-4% speed
stretch, anchored at the contact point; contact shadow with dark
core and soft outer, dust on contact and turns, graze sparks at
the edge, dotted trail deleted for a short smear plus the seam;
speed feel (start ease 82-85% to 100% over 600-900ms, tempo ramps
150-250ms, Perfect surge / Edge dip about 2% integral-compensated
so distance matches constant speed within 0.005 tile, never
stacking); camera lookahead 16-24px toward heading/next corner
(tau 120-220ms, capped so corners never hide under the HUD), kick
at most 3-4px, Perfect zoom 1.008, anchor easing 65% to 62% by
level; input lockout 90 to 70ms with a 35-70ms tap buffer and a
50-55ms coyote window after support is lost (once per corner,
Edge tier and combo reset, only if the new heading is supported
within grace + 0.04); fall tip about 80ms retaining horizontal
velocity, roll tumble, gravity 16-18 tiles/s^2 on screen, shadow
stays and fades, card at about 450ms, no bounce; rolling filtered
noise audio (gain/bandpass tracking speed, about 400-900Hz, low
ceiling, starts on first tap, mute persists), turn thock, graze
scrape, Perfect pitch ladder; feature-detected haptics only.

Chairman merges before Ganesh's input: UI A + physics B, plus
Ganesh's earlier steer for more colours by level (decade biomes
with per-level interpolation and 800-1200ms cross-fades).

## Ganesh, council member (2026-12-28 11:45, corrected 11:46)

Ganesh playtested v1 on a real iPhone; the councils did not. His
six points are therefore weighted heavily as player evidence, but
per his correction they are council input to reconcile, not
overrides. Disposition of each point, with reasoning:

1. **Ball just below screen centre, travelling toward the top;
   anchor about 55-58%, not 65%. ADOPTED.** The physics council's
   65% to 62% anchor was theory; the player who held the phone
   wants more route preview above the ball. Anchor is now 57%
   (easing to 55% at high levels where segments shorten), lookahead
   capped so the next corner stays clear of the score. This also
   fixes the UI council's "nothing occludes the route" at the new
   score size.
2. **Less info: no Perfect/Clean/Edge tiers shown. ADOPTED in
   display, MODIFIED in mechanism.** Tier labels, combo pips,
   +25 popups and the pitch ladder are removed; the score poster
   and Best line are the only numbers in play. The tier judgement
   itself stays internal and invisible because three council
   mechanisms need a quality signal the player can feel without
   reading: the subtle turn ring (size/brightness), the 2%
   integral-compensated speed surge/dip, and the seam knot flare.
   Removing the judgement entirely would make turns feel identical
   whether nailed or sloppy, which is the opposite of the ball-feel
   brief. Nothing on screen ever names a tier. The early/late
   millisecond line survives as the single game-over verdict line
   (it was a v1 council merge and is the one piece of feedback
   that teaches the next run); everything else on the card is
   score, best, level and icons.
3. **Current score and highest score both visible in play.
   ADOPTED.** Big current score top centre, small "Best N" under
   it. Best is unambiguous: per-level best in Levels mode (new
   migration-safe `levelBest` map), mode best in Endless/Daily,
   and the challenge target ("Beat N") replaces it on challenge
   links. The UI council wanted combo pips there; the player's
   Best line is more useful and quieter, so pips are cut.
4. **Scoring by time: 1 second survived = 1 point; stars on the
   ribbon +1, corner star +4. ADOPTED, replacing tier/combo/graze
   scoring.** This is the synthesis keystone: it makes point 2
   honest (no hidden tier economy), gives the ribbon collectibles
   with a reason to take the precise line (corner star at the
   apex, worth 4x), and makes scores comparable across the
   bends-not-speed difficulty curve (point 6), where distance
   scoring would reward speed the design no longer has. Edge
   sparks convert to stars: regular stars sit on a sane reachable
   lane (never forcing death), corner stars sit at the segment
   apex on the centreline so the precise previous turn collects
   them, collect radius is forgiving, placement is seeded and
   deterministic (separate RNG stream so v1 ridge shapes and
   challenge seeds are unchanged). Graze scoring is removed;
   graze keeps only a subtle edge-heat visual. Finish bonus is
   folded away (no breakdown anywhere). Known tradeoff, accepted:
   a slow tempo pad earns a fraction more time points; the pad is
   telegraphed and the effect is under a point, so it reads as
   mercy, not an exploit. Score scale changes completely, so the
   save migration (schema v2) resets best scores; keeping v1
   bests would leave an unbeatable number on screen forever.
5. **Simple colours for longer play, shadows/depth over
   spectacle. ADOPTED as a dial-back of the biome plan, not a
   cancellation.** The UI council and Ganesh's own earlier steer
   both wanted colour change by level; his playtest says calm
   beats elaborate. Synthesis: ten named decade biomes remain,
   but every palette is low-strain and muted (no neon, no
   ultraviolet saturation; "Ultraviolet" and "Ember Night" are
   renamed and desaturated), per-level interpolation is subtle,
   cross-fades are slow, and contrast budget is spent only on
   ball, edge rails and stars. Depth comes from the ribbon drop
   shadow, side strata, ball contact shadow and faint parallax
   ridges. Biome names are internal/quiet, never shown as copy.
6. **Challenge from bends, not speed. ADOPTED, replacing the
   preserved speed table.** v1 ran 2.6 to 5.4 tiles/s; v2 runs
   2.6 to 3.6 tiles/s at level 100, width narrows mildly
   (1.15 to 0.92), and difficulty comes from segment length
   (4-7 tiles down to 1.9-3.4) so bends arrive more often while
   the shortest turn gap at top speed stays at least 500ms
   (1.9 / 3.6 = 528ms), up from v1's 370ms fairness floor.
   Justification: at 5.4 tiles/s the game tests reaction; at
   3.6 with a bend every ~0.75s it tests rhythm and line, which
   is what time-plus-stars scoring rewards and what a player can
   sustain. Surprises/modifiers keep their unlock levels and
   strengths. Rolling rate and rolling audio follow the new
   speeds (the crust rate reduction above 4 tiles/s now only
   engages on fast tempo pads).

Council elements kept despite Ganesh questioning their family,
with justification: the scorch seam (all four UI members proposed
it independently; kept at low alpha so it is texture, not info);
modifier telegraph glyphs and once-ever toasts (fairness: every
surprise readable before arrival; glyph plus at most three words,
once ever); the mini run-path trace on the game-over card (the
share artifact; it is a picture, not accounting); internal tier
judgement (point 2 above). Council elements cut under his input:
combo pips and multiplier, tier labels/popups/pitch ladder,
graze points, score breakdown, saturated biomes, 65% anchor,
5.4 tiles/s top speed.

## Implementation notes

(appended during the build; bot regression numbers at the end)

### Mascot (Ganesh, council member, 11:55)

"Add a comic character like muse, dance and encourage me in the
top right and sad and curse funny me if I loose soon within 100.
Motive me if I get atleast 100 points, congratulations me if It
is greater than 200."

Disposition: ADOPTED with two reconciliations. (1) Less-info:
the bear dances top-right throughout, but the speech bubble
speaks only on events (start, halfway, motivate, celebrate,
loss, finish) for 2.4s, then fades; lines are at most six words,
playful mock-curses, no profanity, no em dashes, six rotating
lines per state. (2) Thresholds: literal 100 motivate / 200
celebrate in Endless and Daily, where time scoring reaches
them; a finite level tops out around 40-80 points (bot median
scores below), so Levels motivates at 35 and celebrates past 60
or the bear would never celebrate there. Loss under the motivate
threshold is sad; loss above it stays motivating/celebrating.
Original inline SVG bear (black fur, tan muzzle/belly/inner
ears, no emoji, no external assets); pause moved top-left so the
mascot owns top-right without covering score/Best; mute sits
under the mascot on ready/pause only. Reduced motion: static
expressions, no dance or confetti. Ready shows encourage,
game-over reuses sad/motivate/celebrate by score.

### What shipped in v20261228-2

- HUD: 60px score poster top centre, Best/Beat under it, 3px
  progress hairline, LV quiet top-left with pause, mute only on
  ready/pause, mascot top-right. Combo pips cut (Ganesh point 3).
- Ribbon: dashes and brown graze bands deleted; amber rails both
  edges (graze side heats white-gold), two-tone rust sides with
  strata and lit lip, gradient top, soft drop shadow, scorch
  seam (2.8px, alpha capped, cools behind, faster past L50,
  Perfect knots flare, never ahead).
- Ready poster: big title over ribbon, "Tap to turn. Ride the
  edge.", first-run hint once (persisted seenHint), icon mode
  chips (flag/infinity/calendar), Play N with chevrons, trophy
  best, tap anywhere starts, 11 visible words first run.
- Game over share card: verdict line (early/late ms kept),
  mini run-path trace with flag, count-up score to 72px, icon
  stats (turns/stars/time), detail behind info tap, Ride again
  primary, Share filled rust, Home icon, tap-outside restart
  after the guard, challenge beaten/missed and new best clear.
- Complete: arch ignites with banner sweep, huge level numeral,
  100-dot strip with decade tints, Next button with next-palette
  chip, unlock tease when a surprise is within 3 levels.
- Telegraphs: glyph above each modifier segment entry; toast
  icon-colour plus label once ever per modifier (seenModifiers).
- Biomes: Paper Dawn, Rose Dusk, Verdigris, Teal Canyon, Slate
  Violet, Plum Ember, Rust Canyon, Amber Peak, Lantern Indigo,
  Ember Dusk. Calm/muted, interpolated per level, renderer
  cross-fade about 1s, three parallax ridge layers at 10-16%
  alpha, dot grid deleted, DOM colours follow palette via CSS
  variables. Contrast at every level: ink/paper at least 11,
  ball/ribbon at least 4.7, rails/ribbon at least 6.1 (unit
  tested). A dark final biome was rejected during build: linear
  cross-fade to dark paper passes through illegible mid-grey;
  Ember Dusk stays warm-light, lantern stretches provide dark.
- Ball: rolling crust (3 dark spots, 1 pale, molten seam,
  quaternion orientation, true v/r reduced to 0.78x at 5.5
  tiles/s, orthographic projection, far-side fade, fixed
  highlight, terminator), banking lag 0.035 tile tau 55ms and
  tilt 0.22rad tau 90ms (off while grazing/falling), squash
  1.08 volume-preserving spring about 140ms overshoot under 2%
  plus 1-4% speed stretch, contact shadow core+outer tightening
  after turns, dust, graze sparks, dotted trail replaced by
  smear plus seam. Silhouette/centre/radius unchanged.
- Speed/input: start ease 84% to 100% over 0.8s (first turn at
  least 1.9s unit-tested), tempo ramp tau 70ms, Perfect surge /
  Edge dip 2% one sine period integral-compensated (distance
  deviation under 0.005 tile unit-tested, never stacks), lockout
  70ms, buffer 35-70ms, coyote 52ms once per corner with Edge
  rescue only inside grace+0.04 (unit + e2e tested), camera
  anchor 57% to 55%, lookahead capped 26px, kick at most 3.5px,
  Perfect zoom 1.008, fall tip 80ms then gravity 17 tiles/s^2,
  card at 450ms, amber flag at exit (no red X).
- Audio/haptics: rolling pinkish-noise loop, bandpass 400-900Hz
  and gain tracking speed, low ceiling, starts on first tap,
  mute persists; turn thock, graze scrape, star chime, one quiet
  Perfect chime (no ladder). navigator.vibrate feature-detected.
- Scoring/save: 1s = 1 point, stars +1 on sane lanes, corner
  stars +4 at apex centreline, forgiving 0.36 tile collect,
  seeded via a separate RNG stream so v1 ridge shapes and
  challenge seeds are unchanged. Schema v2 migration: bests
  reset (score scale changed), unlocks/streak/mute kept,
  seenHint/seenModifiers/levelBest added, all validated.
- Difficulty: 2.6 to 3.6 tiles/s, width 1.15 to 0.92, segments
  4-7 down to 1.9-3.4 tiles, shortest turn gap 528ms at L100.

### Bot regression (same seeds, Gaussian tap noise, real controller)

300 runs per cell, levels mode, bot taps at apex plus noise.
v1 baseline from a HEAD worktree (v20261228-1), v2 current.
Death = fell before completing the level. Scores are not
comparable across versions (economy changed); survival is.

| Level | sigma | v1 death% | v2 death% | v1 median survival | v2 median survival | v2 median score |
|---|---|---:|---:|---:|---:|---:|
| 1 | 40ms | 58.7 | 19.0 | 26.0s | 37.2s | 59 |
| 1 | 70ms | 81.3 | 66.3 | 16.3s | 24.0s | 37 |
| 10 | 40ms | 79.0 | 35.0 | 18.6s | 40.3s | 70 |
| 10 | 70ms | 92.7 | 79.0 | 10.9s | 19.4s | 29 |
| 50 | 40ms | 99.7 | 86.3 | 6.3s | 21.7s | 42 |
| 50 | 70ms | 100.0 | 98.7 | 3.9s | 9.4s | 16 |
| 100 | 40ms | 100.0 | 95.3 | 3.2s | 12.2s | 33 |
| 100 | 70ms | 100.0 | 100.0 | 1.9s | 5.4s | 9 |

Reading: the intended direction, by a lot. Bends-not-speed plus
coyote/buffer roughly triples median survival at high levels;
level 100 remains a wall for a 70ms-noise bot (human rhythm
play with anticipation is better than this bot, which never
reads ahead). If Ganesh finds L1-L10 too easy on device, the
knob is segment length, not speed. Script:
tests/bot-regression.ts (pass a controller path for baselines).

### Gates

Typecheck clean; 53 unit tests; build + build --check; 27/27
e2e at 390x844 (ready words, score+best, trace, coyote rescue,
dots, persistence, challenge, daily, mascot 100/200, no page
errors); screenshots v2- prefix in ~/workspace/verge-review/
(ready, playing, turned, perfect, graze, paused, gameover,
complete, L37/L85/L100 ready+playing, desktop ready+playing).
Bundle after reviewer rounds: JS 74.4KB (24.3KB gzip), CSS
15.4KB (4.0KB gzip), HTML 11.1KB (2.8KB gzip); total about
31KB gzip, just over the 30KB flag, still well under the
50KB share-link budget.
Thumbnail regenerated 320x320 WebP from the L37 playing shot.
Reviewer loop completed in plan/REVIEW.md (v2 rounds 1-7,
5.0 to 8.1, no P0). Owed: Ganesh real-iPhone feel (crust
read, banking, rolling audio level, mascot size, anchor).

Reviewer round 1 (5.0/10 FIX FIRST) dispositions are recorded
in plan/REVIEW.md; the mascot bubble now speaks only at score
milestones during play, and HUD numerals sit on a solid plate.
