# Lighter realism — Round 01 independent review

Build reviewed from evidence only: `l20261230-2` (start/mid/countdown/quote/end at 390px, end-desktop, burst-strip t=0/0.3/0.7/1.2s, notes.md). I did not build this and did not edit game code.

## Scores

**Overall: 7.4 / 10** — cozy, polished, readable storybook game; not yet realistic/premium light. 9+ would need the fireworks and glitter to read as photographed light, not drawn marks.

| Subscore | /10 | One-line judgement |
|---|---:|---|
| Fireworks realism | 6.8 | Correct expansion/droop/fade, wrong mark: uniform straight dashes. |
| Glitter | 6.5 | More particles, but they read as snow/static, not gold light. |
| Lighting / materials | 7.0 | Glossy balloons and warm house; everything else flat vector. |
| Readability (incl. quotes) | 7.8 | Labels and end card excellent; in-game quotes collide with moon/balloons/fireworks. |
| Premium feel | 7.2 | UI and composition are premium; particle rendering is not. |

### What caps the score (one line per missing point)

- −0.7: Firework stars are uniform-length, uniform-width straight line segments with no bright head / tapered tail, so every shell reads as matchsticks, sparklers or falling dashes (worst: cyan/green end shells, pink countdown shell).
- −0.5: Ambient "gold dust" renders mostly white/grey at snow sizes, including large out-of-focus grey bokeh dots in the foreground; the sky reads as snowfall, not glitter.
- −0.4: No visible burst-light response on the hero: balloons and house keep identical flat pastel/cream shading whether a shell bursts beside them or not.
- −0.3: House, moon and skyline are flat shapes (cream rectangle, disc with two crater dots, regular window grids with vertical seam stripes); light is added around them, not on them.
- −0.3: Smoke haze is nearly invisible in stills (a faint grey smudge at t=0.7–1.2s), and crackle micro-pops are not visible at t=1.2s, so two claimed realism systems do not register.
- −0.2: In-game quotes run edge-to-edge over the moon, fireworks and balloon tops; attribution contrast fails where it crosses balloons.
- −0.2: End card is a large flat navy slab with almost no visible glitter (two specks at 390px); the finale moment is the least glittering screen.

Total deducted: 2.6 → 7.4.

## What genuinely works (keep)

- **Burst evolution is physically right.** The strip expands, the centre hollows, streaks tilt and droop by t=0.7s, and by t=1.2s only sparse gold embers remain, falling. That is a firework lifecycle, not a dotted circle. Do not regress the physics; fix the mark.
- **Hot core:** t=0 white-gold flash with bloom is convincing.
- **No clock:** altitude meter (0 → 2,027 m) is clear, thematic, works any time. Countdown "3 / TO 2027" and HAPPY NEW YEAR 2027 ending kept. Criterion 4 passes clean.
- **End signature:** "May you travel light and carry what matters." sits correctly under HAPPY NEW YEAR 2027, legible, elegant serif italic, above the personal line. Criterion 5's ending half passes.
- **Balloons:** specular highlight + dot, shaded body and underside read glossy at 390px. Best material in the game.
- **Readability of play:** weight labels (regret/fear/compare…), hope/courage pills, family balloon and HUD are all legible; glitter does not bury labels.
- **Engineering evidence:** 73,781 bytes single file (well under ~120KB), caps (sparks 1,150 / glitter 260 / smoke 60 / rockets 14), adaptive quality ladder, `?test=full` and passive both reach ended, zero console errors. Criterion 6 passes on paper.

## P0 — blocks the goal

### P0-1. Firework stars render as uniform dashes, not burning stars
Evidence: burst-strip t=0.3s is a dandelion clock of equal white sticks around a perfectly empty centre; countdown pink shell is equal pink dashes; end-390/end-desktop cyan shell is diagonal cyan rain and the green shell is tiny green confetti dashes. Real stars vary in length, brightness and lifetime, have a bright head and a fading tapered tail, and flicker unevenly.
Fix, specifically:
- Draw each star as a tapered trail: bright head dot (radius 1.6–2.4px at 390px width, alpha 0.9–1.0, near-white core) plus a tail along −velocity whose length varies per star (0.5×–1.4× of current, randomised at birth, not uniform), width tapering 1.8px → 0.4px, alpha 0.75 at head → 0 at tail (gradient or 3 stacked segments with falling alpha).
- Per-star brightness/lifetime jitter: ±35% alpha and ±25% life at birth so the shell edge is ragged, not a clean ring; kill the perfectly hollow centre by giving ~15% of stars 0.45×–0.7× speed (inner fill) on peony/brocade.
- Colour cooling must be visible in stills: brocade should be gold (not white) by t=0.3s and deep amber ember by t=1.2s. Currently t=0.3s is still white and t=0.7s pale straw. Shorten the white-hot phase to the first ~12% of life, reach full hue by 30%, ember (lightness ~36%) by 80%.
- Cyan/green shells: raise star count or head radius for saturated hues (they currently read sparse and digital); never let a finale shell be single-hue flat dashes — add a gold/white inner heart or crackle to every finale shell.

### P0-2. Glitter reads as snow, not gold light
Evidence: every screen is filled with white/grey dots of similar size from top to bottom, plus large soft grey discs (foreground bokeh) in start/mid/quote. Nothing about it says "gold". The user asked "glitter more"; this is "snow more".
Fix, specifically:
- Recolour ambient dust to warm gold (hue ~42–48°, high lightness at flare, mid lightness at rest) and shrink it: 1–2.5px at 390px, alpha 0.25–0.7 twinkling, none larger than 3px except rare flares. Delete or shrink the large grey bokeh discs to ≤4px at alpha ≤0.12, warm-tinted, or remove them entirely.
- Cut count by ~40% (78 → ~45 motes) and spend the budget on brightness variation: most motes dim, ~10% flaring to a small 4-point glint (arm length 5–8px, alpha ≤0.8). Glitter is contrast, not density.
- 4-point glints currently land on the house roof/door in mid-390 as white stickers. Keep glints in the sky and on balloon speculars only; never on flat house surfaces. Cap glint arm at ~7px and alpha 0.7 so they read as light, not decals.

### P0-3. In-game quote attribution is obscured / low contrast
Evidence: mid-390 "ANNE SHIRLEY" sits across the orange/yellow balloon tops and partly disappears; quote text runs into the moon (both quote shots) and the opening quote mark collides with the firework (mid-390). A quote moment that cannot be read cleanly fails criterion 5.
Fix, specifically:
- Constrain quote block to max-width ~300px centred, font ~19–20px at 390px, with a soft dark radial scrim behind it (rgba(8,12,36,0.45) centre → transparent at edges, ~340×110px) so text survives moon/firework/balloons behind it.
- Move the block up so attribution clears the balloon cluster: quote baseline zone should end above ~22% of viewport height, or fade/shrink balloons' top into the scrim. Attribution letterspacing is good; raise its alpha to full and add slight text-shadow (0 1px 8px rgba(0,0,0,0.55)).
- Keep pointer-events none and one-at-a-time (already correct).

## P1 — materially hurts; fix next round

### P1-1. Burst light does not touch the hero
Balloons/house shading is identical in start (small distant burst), countdown (large pink burst) and end (cyan burst overhead). Add a cheap response: per-burst, tint balloon rim/specular and house roof edge toward shell hue with intensity falling by distance, decaying over ~0.6s; a soft coloured wash ellipse over the cluster at alpha 0.10–0.18 is enough. This is the single cheapest "real light" win left.

### P1-2. Smoke and crackle do not register
At t=0.7/1.2s smoke is a barely-there grey smudge; no crackle pops visible at t=1.2s. Raise smoke puff alpha to ~0.10–0.16 with warm tint from the shell, larger radius (60–110px at 390px), slower fade (5–7s), and let successive finale shells accumulate a visible haze layer behind the house. Crackle: micro-pops need a 1-frame white head (2–3px, alpha 1.0) plus 3–5 tiny sparks; if they exist but are sub-visible in stills, they are too small/dim.

### P1-3. Skyline flatness and seam stripes
Countdown/end buildings are tall flat rectangles with mechanically regular window grids and visible vertical purple stripes (layer seams) running the full height. Vary window size/alpha per building, break the grid with dark floors, fade building bases into horizon haze (alpha gradient over bottom 25%), and remove the vertical stripes. Mid-390's foreground building has oversized uniform yellow windows and a confusing roof/chimney shape overlapping the "let go: fear" pill — scale foreground windows down ~40% and keep foreground silhouettes out of the label zone.

### P1-4. Moon is a cartoon disc
Flat cream circle, two crater dots, hard edge. Add limb shading (radial gradient, brighter upper-left), 5–7 soft low-contrast maria blotches (alpha 0.05–0.10), and a slightly irregular terminator-free glow. Keep it quiet; it currently competes with quotes because it is the brightest flat shape on screen. Dim disc lightness ~8% so fireworks outshine it.

### P1-5. End card glitter and flatness
The finale card is a big flat navy rectangle; CSS sparkles are effectively invisible. Add ~25 gold sparkle points inside the card (1.5–3px, alpha 0.35–0.85, twinkling, denser near the 2027 numerals), a subtle top-edge gold gradient border, and a very soft radial glow behind "2027". Keep text contrast untouched. Desktop end card is better composed but has the same flatness.

### P1-6. Finale composition at 390px
In end-390 the cyan shell bursts directly behind/through the balloons and its dashes cross the strings and roof, muddying the hero silhouette at the emotional peak. Bias finale burst centres to the upper corners/sides (x < 28% or x > 72% of width, y < 30% height) and keep a clear halo around the cluster. Desktop already does this well; match it on phone.

### P1-7. House material
Cream flat fill, flat red roof, flat yellow windows. Add: vertical wall gradient (warm top → deeper amber base), roof gradient with a lit ridge line, window inner glow gradient with brighter core, and a soft contact shadow/pool of light under the house (notes claim a pool exists; in stills it is a dark ellipse, reading as shadow, not light). Small changes, large coziness gain.

## P2 — polish

- Balloon underside shade has a hard oval edge; feather it (gradient alpha) and add a faint warm rim on the moon side.
- Weight orbs are flat grey ellipses with a hard outline; add top-left highlight and bottom shade so they read as heavy stone/iron, contrasting the glossy balloons.
- Falling "regret/fear" labels in mid-390 rotate and overlap each other/building; fade released labels faster (gone within ~0.8s) and cap rotation at ~12°.
- "let go: fear" pill overlaps the foreground roof; give toast pills the same soft scrim treatment as quotes and a fixed safe zone.
- Altitude pill and sound button are good; the progress bar inside the pill is thin but legible. Keep.
- Build tag bottom-right is faint and unobtrusive. Keep.
- Start screen: title, house, weights and CTA hierarchy is strong; the small white willow at left is the weakest element (see P0-1). Once stars taper, this screen likely becomes the best one.

## Criterion-by-criterion

1. **Real fireworks — partial.** Physics, shell variety (per notes), hot core, bloom flash: present. Rendering mark, colour cooling speed, smoke, crackle visibility, burst-light on hero: not yet real. No flat dotted circles or cartoon starbursts — that bar is cleared; the dash bar is not.
2. **Glitter more — quantity yes, quality no.** More particles everywhere, labels still readable, but it reads as snow/static with sticker glints. Needs gold, smaller, higher contrast, fewer.
3. **Light/materials — partial.** Glossy balloons, house spill halo, skyline depth on start, moon glow, vignette: present. Flat house/moon/skyline and no burst-light response cap it at storybook, not realistic light.
4. **No clock — pass.** Altitude/rise progress, countdown and greeting kept, no time-of-day copy in any screenshot.
5. **Quotes — ending pass, in-game partial.** Signature exact and elegant. In-game quotes elegant in type but collide with moon/fireworks/balloons; attribution contrast fails in mid-390.
6. **Gameplay/perf — pass on evidence.** Playthrough and passive both reach ending, zero console errors, caps + adaptive quality documented, 73.8KB single file. Frame-rate evidence is inconclusive (below).

## What evidence cannot prove

- **Motion:** rocket trail flicker/wobble, star flicker/twinkle, glitter drift, quote fade timing, countdown pacing and finale cadence cannot be judged from stills. The burst strip proves lifecycle shape, not feel.
- **Phone fps:** headless software-raster numbers (best avg 67.6ms, later 180–448ms under VM contention) say nothing about a real iPhone GPU. Peak sparks hitting the 1,150 cap in the opening volley means the finale will shed quality on weaker devices; whether that shedding is visible needs a real-device check.
- **Shell variety in play:** ring/crossette/willow shapes are claimed in notes but only brocade/willow-like and peony-like bursts appear in screenshots; ring and crossette are unverified visually.
- **Audio, touch feel, safe areas:** not in evidence.

## Verdict

**ITERATE.** Not a ceiling: the physics, composition, UI and engineering are already strong, and every P0 is a rendering-mark fix (tapered star trails, gold smaller glitter, quote scrim/placement), not an architecture change. Fix P0-1 to P0-3 plus P1-1/P1-2, recapture the same seven shots plus a ring and a crossette strip, and this should be re-scored. Real-iPhone fps/feel check still owed before any ship claim.
