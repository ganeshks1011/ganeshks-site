# Lighter realism — Round 5 independent review

Evidence judged only: start-390, mid-390, countdown-390, quote-390,
end-390, house-390, burst-strip, rocket-390, end-desktop, notes.md.
No code or previous reviews read.

## Scores

| Criterion | Score |
|---|---|
| **Overall** | **7.9 / 10** |
| Fireworks | 7.3 |
| Glitter | 7.8 |
| House realism | 8.3 |
| Lighting / materials | 7.5 |
| Readability | 8.8 |
| Premium | 7.8 |

Movement: up from round 4's 7.2 (and round 3's 7.4). The house is the
whole gain (5.4 → 8.3). Fireworks barely moved (7.1 → 7.3); glitter
roughly held (7.7 → 7.8). Not SHIP: below 9, with P0s open.

## Blunt summary

The raster house finally looks like a real cozy cottage lifted by real
glossy balloons, and it carries every frame. Everything around it still
reads as flat vector/canvas work, and the contrast now exposes it: grey
flat-disc moon, identical flat grey weight ovals, a flat cartoon gold
"family" balloon, flat skyline slabs. The fireworks droop more than
before, especially the pink countdown shell and the end finale, but they
are still wagon wheels: long straight spokes running all the way back to
a common centre, ending in dotted tips, with white cores in the burst
strip. Real peony/willow shells are a shell of short falling streaks,
not lines to a hub. Two black triangular wedges of leftover background
sit behind the balloon cluster in every frame. That is a hero-asset
artefact, not a nitpick.

## Named defects (every missing point)

### Fireworks (−2.7)
1. **Spokes to a hub in every burst.** Mid-390 gold burst, quote-390
   burst, countdown gold burst, burst-strip t=0.3/0.7, end-390 and
   end-desktop finale shells all show straight radial lines converging
   on one centre. Trails are too long and too uniformly radial; droop
   only bends the outer third (countdown pink, end gold).
2. **Dotted tips.** Star heads render as a dotted bead chain at the rim
   (countdown pink rim, strip t=0.3/0.7, desktop blue shell). Reads
   fibre-optic/dandelion, not burning stars.
3. **Blown-white cores remain.** Burst-strip t=0 is a white ball;
   t=0.3 and t=0.7 have white/pale-blue cores. Notes claim "cores stay
   gold/pink/blue in the captures" — false for the strip.
4. **Smoke haze mostly absent where claimed.** End-390 shows at best a
   faint wash at top; no readable smoke around the finale shells.
   Strip t=1.2 smoke is a grey cloud blob at the centre, not lit haze
   around falling trails. Notes' "smoke haze reads in finale frames"
   is not borne out in end-390.
5. **Burst light does not touch the hero.** Pink countdown shell and
   gold finale shells produce no visible colour wash on balloons/roof;
   the house lighting is identical in start, countdown and end frames.
   Diffuse in name, absent in effect.
6. **Rocket trail is not continuous gold.** Rocket-390: faint broken,
   segmented trail behind the labels, near-white head. Countdown-390:
   two vertical white-headed light-sabres. End-390: dotted segmented
   column. Notes' "one continuous tapered gold ribbon… never white"
   does not match any rocket frame.

### Glitter (−2.2)
7. **White/pale glints remain.** Four-point white sparkles in start,
   mid, countdown, quote, end and desktop frames, plus pale ambient
   dots. Notes claim white centres removed; the stills show otherwise.
   Gold is clearly present and stronger than before, but it shares the
   sky with white star-stickers.
8. **Ambient dust is still near-uniform speckle** across the whole sky
   in start/quote/rocket frames; clustering/voids are weak at still
   size. Density variation is claimed more than seen.
9. End-card glitter passes the exclusion test (side columns/corners,
   nothing on eyebrow/title/signature/buttons) but the larger
   four-point stars read as confetti stickers, not glitter.

### House / lighting / materials (−1.7 house, −2.5 lighting)
10. **Black background wedges behind the balloon cluster** — solid
    black triangles left and right between balloons and roof, visible
    in start, mid, countdown, quote, end, house-390 and desktop. The
    border-connected flood fill left enclosed black regions in the
    asset. This is the pasted-on tell: at least P1 by criteria, scored
    P0 here because it is on the hero in every frame. Notes claim "no
    white fringe or sticker outline" and never mention the wedges.
11. **House is lit warmer/brighter than the scene.** Windows and siding
    glow like a product photo against a deep-blue night; no blue
    ambient wrap on the roof/foundation edges, foundation bottom edge
    is crisp-cut. It sits in the scene better than round 4, but it is
    still a lit cutout, not night-integrated.
12. **Moon is a flat grey disc** with minimal limb shading in every
    frame; end-390 shows odd diagonal streaking across it. It reads as
    a grey ball pasted at top-right, unchanged by nearby bursts.
13. **Supporting materials are flat cartoon next to a raster hero:**
    identical grey weight ovals with identical speculars; flat-gradient
    gold "family" balloon (mid/house-390) beside glossy raster
    balloons; thin straight white weight ropes; flat skyline slabs
    with pinprick windows (start/quote/rocket), only partly relieved
    by the receded countdown skyline.
14. **Mid-390 bottom-left artefact:** a clipped purple roof/building
    shape with a bright traced white rim outline under "let go: fear",
    with ghosted falling weights over it and white sparkle burst. It
    breaks the night scene and reintroduces exactly the traced-rim
    look the round claims to have deleted.

### Readability (−1.2)
15. Labels, chips, quote, countdown "3 / TO 2027", altitude pill and
    end card are all legible at 390px; nothing clipped except the
    mid-390 artefact above. Quote is clear of bursts, attribution
    legible. Deductions: build tag bottom-right is noise on a premium
    share screen; "let go: fear" chip overlaps the artefact; end-card
    personal line and signature are fine but the card is very tall/
    dense versus the hero, and desktop end card leaves large empty
    sky left/right (acceptable, not premium).

### Performance honesty
16. Notes are honest — bench avg 1,031ms / p95 1,683ms headless,
    worse than round 4's 491ms, adaptive quality shed to 0.45, real
    device undemonstrated. Honesty passes; performance itself is an
    open regression risk, and shedding to 0.45 would presumably cut
    exactly the trails/glitter this loop is buying. Stills at full
    quality may not be what a phone shows.

## What passes

- No clock anywhere; altitude progress (0 → 519 → 877 → 1,022 →
  2,027 m) is the only HUD meter. User steer honoured.
- House/balloons: warm windows, wood siding, snow roof, brick chimney,
  glossy balloons with varied speculars, ropes meeting the foundation.
  Cozy and emotional; the strongest element by far.
- Countdown present and legible; end card says HAPPY NEW YEAR 2027
  with exact signature "May you travel light and carry what matters.",
  personal line, Send to someone / Play again.
- Quote legible with attribution, no burst crossing the text.
- Gold glitter is visibly stronger in stills; end-card glitter stays
  off all text. Ring/crossette/flash-spike shapes are absent.
- Labels/chips readable at 390px in every frame; desktop end is
  coherent, not stretched.
- Performance and fallback/reduced-motion limits stated plainly.

## P0 — blocks ship

- **P0-1 Black wedges in hero asset.** Remove enclosed near-black
  regions (not only border-connected), or regenerate/re-extract so
  the concave areas between balloons and roof are transparent;
  feather the new edges and re-shoot house-390 as proof. Protect dark
  interior detail by masking the house/balloon silhouette, not by
  keeping enclosed black.
- **P0-2 Fireworks still spoke wheels.** Shorten trails to roughly the
  outer 30–40% of shell radius with alpha tapering to zero toward the
  origin, so shells read as falling streaks, not hub lines. Increase
  early gravity/drag so droop starts mid-flight, add angular gaps/
  clustering, shrink and colour star heads to kill dotted rims, and
  cap core additive stacking so t=0–0.7 cores are shell-coloured,
  never white. Acceptance: countdown, end and strip frames all pass,
  not only a chosen t.

## P1 — fix before ship

- **P1-1 Rocket:** continuous tapered gold trail in the actual frames
  (rocket/countdown/end), gold head, no white sabre, no dotted
  segmentation; if persistence stamps break behind labels, draw the
  ribbon over the label layer or route rockets clear of labels.
- **P1-2 Smoke + burst light:** visible lit haze around finale shells
  in end-390 (not a grey centre blob), and a coloured diffuse wash
  that actually tints balloons/roof during countdown/finale.
- **P1-3 Glitter colour:** remove/replace white four-point sparkles
  with small deep-gold glints; strengthen cluster/void contrast so
  ambient dust is not uniform speckle.
- **P1-4 Mid-frame artefact:** remove or fully integrate the clipped
  purple roof shape and its white rim in mid-390; falling weights
  should not ghost over a traced outline.
- **P1-5 Night integration:** cool blue ambient wrap and edge
  feathering on house/foundation, moon with real limb/terminator
  shading and surface variation, gold balloon and weights given
  material shading that does not clash with the raster hero.
- **P1-6 Performance proof:** real-device (or at least GPU) finale
  frame rate at quality ≥0.8, or reduce smoke/star cost until the
  bench regression vs round 4 is recovered. Shipping stills the
  phone sheds away is not shipping this look.

## P2 — polish

- Skyline depth/window variety at low altitude (start/quote frames).
- End-card four-point stars smaller/denser gold; build tag removed or
  hidden on end/share screen.
- Weight ropes slightly warm/dim instead of pure white; vary weight
  speculars.
- Desktop end composition: use side sky (larger hero or wider card).

## Verdict

**ITERATE.** 7.9/10, 2 P0, 6 P1. Not a ceiling: the house proved the
raster route works, and the remaining defects are asset-extraction and
particle-shaping problems with known fixes. What would break toward 9:
clean alpha with no wedges, shells made of short drooping coloured
streaks with coloured cores and lit smoke, a continuous gold rocket,
gold-only glitter, and the flat supporting cast (moon, weights, gold
balloon, skyline) brought within one material step of the hero —
verified at a quality level a real phone sustains.

## What evidence cannot prove

- Motion: trail continuity, droop, glitter shimmer, sway/bob, chimney
  smoke drift and countdown pacing in motion (stills + strip only).
- Real-phone frame rate, touch steering/tap feel, safe areas, audio.
- Fallback procedural house, reduced-motion, share/play-again flows,
  other quotes, and whether burst centres stay clear of quote text
  across seeds — notes assert these; no frames show them.
- Whether full-quality stills match what adaptive shedding shows on a
  phone during the finale.
