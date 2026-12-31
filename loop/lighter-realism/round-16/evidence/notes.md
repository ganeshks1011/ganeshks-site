# Round 16 evidence notes — build l20261231-8

Method: headless Chromium (CDP), 390x844 @ DPR2 unless noted, seed
20261230, deterministic `?shot=` states, served over local HTTP.
Console across shots/play/share-real: **[]** (zero). Fallback run's
only console entries are the deliberate 404s from blocking every
WebP. All 24 PNGs distinct md5.

## P0 — destination grounded, no floating slab at any distance

Composition change, not another feather. The scene grows larger
(climax painting 452px wide at 390, shifted left so balloons clear
the sound button and frame top) and the painting's own lower
facade band is extended in code (`drawSceneExtension`, mirrored
facade tiles + deepening city haze) past the bottom edge: at
countdown/arrival/passive the facade exits the frame bottom and
foreground rooftops (`drawCityForeground`, painted skyline strip)
occlude its base, so the building stands in the city. On approach
(far/mid/cloud/story/hint/start) the extension descends into the
skyline and the same foreground rooftop strip occludes the base;
no slab bottom edge in open sky. Painting sky graded to the game
sky, wider feather, no rectangle seam on desktop (end-desktop:
scene column rooted in full-width city, fireworks in side sky).

## Round-15 P1 dispositions

1. Chair readable frame one + approach: scene lifts once play
   starts and hero shrinks (0.80 play / 0.66 title), so chair +
   party hat on the seat sit above the balloon cluster
   (start/hint/mid/cloud/story); rim light on chair back, stronger
   seat glow, hat sprite on the empty seat.
2. Labels: solver now penalises leader-leader crossings (segment
   intersection, 6000/cross) and enforces pill order = bag order;
   two label rows 42px apart. Start/hint/mid/cloud: zero leader
   crossings, zero clipped pills. Hint pills: "Tap to let go"
   inside frame right of first bag, "Steer into hope" outward and
   above the cluster, clear of the house (hint-390). Golden pills
   are glossy gold with dark text (fillStyle bug fixed); golden
   balloons use the glossy painted gold sprite, not the dark-olive
   raster (mid/bottom/hint). Offscreen golden labels suppressed.
3. Bags separated: spacing 46px, bag width 33-38px, sway 3px —
   no touching bags in start/hint/mid/cloud.
4. Passive/arrival bags on the deck boards beside the chair with
   contact shadows, pill on the deck edge (passive-deck-390,
   arrival-390); set down from countdown 8, before the hero fades,
   so no bag hangs from a vanished rope (countdown-9 ropes anchor
   to the visible hero).
5. Hat on the guest's head at painting coordinates, one hat
   (countdown-5/2, passive-deck, end); approach hat on the seat.
6. Climax one composed scene: numeral + TO 2027 in open sky left
   of the balloons, spot line top centre, fireworks in the sky
   corner (finale burst centres restricted to sky, edge-kissing
   allowed), tap pill over the facade/rooftops at the bottom,
   balloons clear frame top and sound button (countdown-9/5/2).
7. Fallback raised + simplified gracefully: same grounded
   geometry (facade extends into foreground city, no hard slab),
   backs-to-us figures with hair variety (short/long/bun), coat
   shading + lantern rim, cottage at human scale (dockScale 0.72),
   arrival bag at deck scale (fallback-mid/countdown/end). Still
   flat/stylised vs paintings — intentional silhouettes, not equal.
8. End card lower/smaller: for-line and sign-off cut (spot said
   once in copy + once on the button), year inline, table/guest/
   worry bag clear above the card (end-390). Share state compacts
   (recipient/signature/personal hidden), link + Copy above Play
   again, guest head clear (share-fallback-390, share-real-*).
9. Moon graded into the painted sky (desaturate/contrast, blue
   night wash, soft edge), smaller (start/mid/cloud).

P2 touched: wine hue 338->350 with deeper jewel cap
(burst-strip row 2); glitter cap 330->300 (peak 297/300 clumsy —
still near cap, honest); desktop seam (above); share order
(above). Altitude HUD kept (2,027m steer).

Preserved: They saved you a spot, no HNY first screen, quotes cut,
no clock, 2,027m, gold glitter, drooping jewel fireworks, clouds/
lightning, sandbags, golden pairs, ballast, tap-to-join countdown,
passive welcomed, no name prompt, reduced motion, caps, house/top
balloons unchanged assets.

Play (play-log.json/md): active 45s released 8 kept 5, clumsy
56.5s released 4 gate stall 6s, passive 75.5s released 0 "They
made room anyway", beat gap <=5.5s, console []. Share proven with
real headless mouse clicks: Send -> compact fallback full link,
Copy -> "Copied ✓" (share-real-*.png/json). Native share sheet
unproven headless.

Known remaining imperfections (honest): mirrored facade
extension chevron is mostly occluded by foreground rooftops but a
faint diagonal repeat survives right of the facade at climax;
countdown corner shells are small by design (sky corner only);
fallback tier is flat vector-style next to paintings; glitter
peak 297/300 leaves little headroom; passive run lengthened to
75.5s; real iPhone touch/fps/safe-area/share-sheet not verified.
