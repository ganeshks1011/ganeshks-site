# Lighter round 9 notes (build l20261231-1)

Builder notes only; no self-score. Claims below are tied to the frames and logs in this folder.

## Capture method

Headless Chromium shell via CDP. 390x844 DSF2, seed 20261230, deterministic `?shot=` states for liftoff/story/mid/cloud/bottom/rocket/climax/arrival/countdown/end; start is the plain title load. `house-390.png` is a crop of `mid-390.png`. `burst-strip.png` rows are t=0.15/0.3/0.5/0.7s, columns magenta peony (hue 322), violet peony (282), deep-gold brocade (36), cyan peony (204), burst centre (150,340) at scale 0.95 in the ended phase with the end card hidden and trails pre-faded. `end-desktop.png` is 1280x800 DSF1. `fallback-mid.png`/`fallback-countdown.png` block all four .webp assets; `reduced-mid.png` emulates prefers-reduced-motion. `preview.jpg` is the existing share asset copied in unchanged. Capture runs reported zero console messages.

## P0 fix: arrival visually happens

One geometry source (`destGeom`) drives rooftop, chair, deck and dock. During countdown the house steers (player input bends the approach, settle guaranteed) and shrinks to dock scale 0.55, ending with its foundation on the deck floor immediately right of the chair, overlapping the deck edge: people left, chair centre, house right, all uncropped in `countdown-390.png`, `end-390.png`, `share-fallback-390.png` and `end-desktop.png`. `arrival-390.png` (countdown 5) shows the house mid-settle overlapping the deck edge; `climax-390.png` (9) shows the approach with "Your spot's still there." The party hat is transferred onto the house chimney, the chair seat carries a warm occupied glow, the still-carrying bag sits on the deck left of the chair (a second bag appears if more than two remain), and two string-light swags physically connect house to rooftop left pole and house to chair, lighting in sequence with dock progress and fully lit in countdown/end frames. The waving figure holds a raised lantern glow. Bag fan compresses while docking so still-carrying bags never crop; at countdown <=3 they are set down on the deck. Play log dock check: houseX=dockX=309, chairX=241 in all three personas.

## P1 fixes

- Frame one (`start-390.png`): rooftop is 296 logical px wide and clear of the balloon cluster; people, chair, party hat and string lights read at 390px. Moon sits right of the rooftop, clear of the title, and climbs top-right as you rise. No "Happy New Year" on the first screen. Bag labels are staggered and no longer overlap each other or the button.
- Supporting tier: gold balloons are a pre-rendered painted sprite (mottled latex, seam curves, irregular specular, warm rim, knot) at radius 25, used for pickups and kept balloons (`story-390.png`, `bottom-390.png`, `mid-390.png`). Skyline layers are pre-rendered painterly sprites (gradient walls, parapets, setbacks, water towers, antennas with beacons, curtained lit windows, speckle, haze) pushed darker/softer. Moon is a 256px cratered sprite (maria, 52 rimmed craters, speckle, terminator). Obstacle tower is a pre-rendered painted sprite (brick speckle, curtained windows, shingled snow roof, brick chimney, bottom faded into haze).
- Fireworks: shell gravity up (brocade 82->172, willow 74->138, peony 178->212), stronger curl/tangential bend, trail tau 0.19->0.24. Per-hue jewel caps: gold deep amber (light cap 47), magenta sat 62/light 46, violet 60/48, cyan 54/47. In `burst-strip.png` gold droops into ribbons by t=0.5/0.7 and magenta/violet/cyan read rich, not neon-acid; t=0.15 ignition is visible in all four colours. Finale/countdown burst centres are constrained out of the gathering band, so end/share frames never occlude people/chair/house.
- Rocket (`rocket-390.png`): opaque deep-gold ribbon (source-over, not additive beige), flame-shaped width profile, denser flicker sparks, launched outside the bag fan.
- Glitter: burst/wake particles are round halo+core gold dust with 4-point glints, no streaks or squares; ambient dust 265->330 in three depth layers, still dimmed over text zones (`story-390.png`, `mid-390.png`).
- Personal line lists every kept label (all five when kept five) and never implies kept items were set down: all-dropped ends "The heavy things are down."; still-carrying over three reads "…and a few more, for now." Kept cap is engagement-based (2 + min(3, released)): passive keeps 2, active/clumsy keep 5, balloons beyond the cap drift to neighbours. Passive still finishes with "I brought it all with me. They made room anyway."
- Gate stall trimmed: tow starts earlier and the cap eases faster. Play log: active 50.25s stall 0, clumsy 61.75s stall 8.5s, passive 80s stall 8.5s; longest event gap 10.75s, none over 15s.

## P2 fixes

- Cloud story text has a stronger soft scrim (`cloud-390.png` readable over string lights); lightning glow is warm-centred, not blue lights; the storm cloud shot no longer covers the chair.
- Altitude pill fades to 0.16 in countdown and 0.07 ended; mute fades on the end card. Bag labels de-overlapped frame one.
- Sign-off "— with love" added under the personal line.
- Fallback chair/hat enlarged and brighter; fallback figures/bulbs reduced (`fallback-countdown.png` still cartoon-flat, chair/hat/house-dock readable). Reduced-motion frame captured (`reduced-mid.png`); it reduces particle counts, snow and trail tau in code, which a still only partly shows.
- Neighbour cottages moved in-frame and varied (`story-390.png`).

## Unchanged steers held

"They saved you a spot." story; literary quotes still cut; no clock HUD; altitude caps at 2,027 m; recipient-centred end card and share text; no name prompt added; house and top balloon cluster assets untouched.

## Tests and perf

`?test=full` and `?test=passive` both end at phase=ended, altitude 2,027 m, end card visible, clean share note (exact strings in play-log.md). Capture runs: zero console messages. The persona run logged only Chrome AudioContext autoplay warnings from synthetic `start(true)` with no real gesture; `ensureAudio` now requires `userActivation.hasBeenActive`, and a rerun of `?test=full` plus fallback captures logged zero console messages.

Perf is reported honestly in play-log.md: headless DSF2 finale bench avg 871 ms/frame on VM software raster under contention. That is not a phone GPU measurement and no phone frame-rate, touch-feel, audio, real share-sheet or messenger-preview claim is made from headless evidence. Particle peaks in persona runs stayed within caps (sparks <=820, glitter <=560, smoke 36/36).

## Sizes

`games/lighter/index.html` is 163249 bytes, over the old ~120 KB single-file budget (builder-disclosed; the supporting-tier sprites are procedural, no new asset files). Assets unchanged: house.webp 98,930; rooftop.webp 96,148; preview.jpg 95,801; cloud.webp 41,000; sandbag.webp 17,130 bytes.
