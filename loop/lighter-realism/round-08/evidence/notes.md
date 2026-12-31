# Lighter round 8 notes (build l20261230-9)

Builder notes only; no self-score. Claims below are tied to the frames and logs in this folder.

## Capture method

Headless Chromium shell via CDP. 390x844 DSF2, seed 20261230, deterministic `?shot=` states for start/liftoff/story/mid/cloud/bottom/rocket/countdown/arrival/climax/end/share-fallback. `house-390.png` is a crop of `mid-390.png`. `burst-strip.png` rows are t=0.15/0.3/0.5/0.7s, columns magenta peony (hue 322), violet peony (282), deep-gold brocade (36), burst centre (292,318) at scale 0.95 in the ended phase with the end card hidden. `end-desktop.png` is 1280x800 DSF1. `fallback-mid.png` blocks all four .webp assets; `reduced-mid.png` emulates prefers-reduced-motion. `preview.jpg` is the existing share asset copied in unchanged. Capture runs and the persona/test runs reported zero console messages.

## P0 fixes

1. Fireworks bead/spoke: `updateFireworks` now substeps into <=1/60s steps, so coarse frame steps still stamp continuous trails; trail persistence tau 0.135 -> 0.19s; stamps overlap the previous segment and are thinner with a softer glow pass. Shells are simpler (peony 118 stars, willow 82, brocade 84, crackle 80) with lower flicker. Gold hue 46 -> 38 (brocade forced 36, finale heart 38), spark cooling lightness lowered, head lightness capped at 63. Early burst: head alpha starts at 0.78 and is full by ~0.045s, trail delay shortened, origin suppression radius 88 -> 64px, ignition flash larger and slower to decay. In `burst-strip.png` all three colours show a visible coloured flash at t=0.15s and continuous tapered drooping ribbons at t=0.3/0.5/0.7s with no beads or dashed spokes; gold reads yellow-gold, deeper than round 7's acid yellow but not amber-brown.
2. Arrival payoff: countdown house target lowered (phase fraction 0.605) leaving a sky gap; the numeral sits in that gap capped at 66px; "TO 2027" is top-centre and "Your spot's still there." appears at top during countdown >= 8. Destination rooftop is 214 logical px wide on frame one, 336 in countdown, 302 ended. Chair has a warm glow and a dashed gold landing ring on the deck in title/countdown/ended and late playing; welcome glow and lantern wave run through countdown/ended; the house-to-rooftop string-light connection is thicker/brighter. End composition: house scales to 0.68 and settles left uncropped, card compacted, still-carrying bag drawn on the deck immediately right of the chair, finale opening bursts moved to the sides. `countdown-390.png`, `arrival-390.png`, `climax-390.png`, `end-390.png` and `end-desktop.png` show people, waving figure, chair with party hat, landing ring and (on end frames) the bag beside the chair, none covered by the numeral or card.

## P1 fixes

- Frame one: rooftop/chair/party hat/ring legible at 390px in `start-390.png`; moon starts left of the subtitle and drifts right with progress, no title collision. Start instruction pill removed; teaching is the in-action "Tap to let go" hint (`liftoff-390.png`). No "Happy New Year" on the first screen; it appears only on the end card.
- Gold balloons: halo shrunk, radius 29, deeper gold, tighter/stronger specular, clipped soft sheen bands, dark terminator (`bottom-390.png`, `mid-390.png`). Improved gloss, but they can still read somewhat orb-like next to the painted cluster; not claimed as painted-tier.
- Sandbags: 8 tint/wear variants, per-label size/rotation variance; ropes thin warm-tan with a faint second strand and sag. Labels sit closer to bags.
- Skyline/tower/neighbours: side-shade gradients, moonlit floor-slab lines, snow parapet, flipped/tinted neighbour cottages. Better shaded and hazier, still flatter than the painted assets.
- Storm cloud: painted cloud feathered with an elliptical alpha mask at load (ambient, band and storm obstacle), storm alpha 0.92, drawn bolt polyline removed; lightning is soft internal branching glow only (`cloud-390.png`). The internal blue glow is still visible and could read slightly like blue lights.
- Gate retime: gate only while progress in [0.52, 0.80) with >3 weights; tow multiplier and a cap easing 0.52 -> 0.80 over gate seconds 3-11 pull the player through the clouds, then normal rise resumes. Help balloons (max 2, magnetised to the house) and a kept cap of 5. Play log: active 51.75s (stall 0s), clumsy 63.5s (stall 11s), passive 79.75s (stall 12.75s); no event gaps over 15s (longest 10.5/9.5/11s). Passive kept 5 unique balloons, same count as active, via help/crossing balloons; active is 28s faster and released all 8.
- Glitter: ambient dust 175 -> 265, release burst 56, collect burst 68, wake emitter faster, cap 560, end-card sparkles 118 with text exclusion zones kept. Denser in sky and end card; the release cluster in `story-390.png`/`mid-390.png` can still look somewhat confetti-like.
- Rocket: launch x at the far edges clear of the bag fan, ribbon 132px long, half-width 9.2px tapering to zero, deep-gold gradient, head radius 3.4 (`rocket-390.png`). Wider and clearly a tapered ribbon, though near-vertical in the still.
- Kept labels: pair/help spawns exclude kept and currently-offered labels; kept unique in all persona runs and both test hooks. Personal line checks the full kept list for "rest", so keeping rest fourth/fifth ends "And I set the others down." (active run). Variants verified: dropped nothing, collected nothing, kept rest.
- Share fallback: clipboard failure shows "Copy the link from your address bar to send it." with no raw URL (`share-fallback-390.png`); clipboard success shows "Copied. Paste it to someone who saved you a spot."
- Vibrate is guarded by `navigator.userActivation?.hasBeenActive`, so synthetic/test runs produce no blocked-vibrate console logs.

## Unchanged steers held

"They saved you a spot." story; literary quotes still cut; no clock HUD; altitude caps at 2,027 m; recipient-centred end card and share text; no name prompt added; house and top balloon cluster assets untouched.

## Tests and perf

`?test=full` and `?test=passive` both end at phase=ended, altitude 2,027 m, end card visible, clean share note (exact strings in play-log.md). Zero console messages in capture, persona and test runs.

Perf is reported honestly in play-log.md: headless DSF2 finale bench avg 1562 ms/frame on VM software raster under contention. That is not a phone GPU measurement and no phone frame-rate, touch-feel, audio, real share-sheet or messenger-preview claim is made from headless evidence. Particle peaks in persona runs stayed within caps (sparks <=820, glitter <=525/560, smoke 36/36).

## Sizes

`games/lighter/index.html` is 148,948 bytes, over the old ~120 KB single-file budget. Assets unchanged: house.webp 98,930; rooftop.webp 96,148; preview.jpg 95,801; cloud.webp 41,000; sandbag.webp 17,130 bytes.
