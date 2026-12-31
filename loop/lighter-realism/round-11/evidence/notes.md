# Lighter round 11 builder notes — l20261231-3 (from l20261231-2)

## Arrival staging (P0)
- Destination gathering shifted left and dock scale cut 0.52 -> 0.40; house docks right of the chair (chairX+90).
- Countdown approach lane runs below the deck and eases up by dockT 0.58; hero shrinks 0.60 -> 0.40 and its balloon cluster crossfades to a faded arrival variant, so guest+chair are never behind balloons (countdown-9/5/2, arrival, climax, end frames).
- Claim timing moved earlier (dockT 0.20-0.58): guest seated by ~countdown 7. Guest height 0.44h, moved toward the table group.
- Hat human-scale: waiting hat 0.060w, on-head 0.052w, transfer arc 0.025h. No giant floating hat in any frame.
- Right/top-right string-light swag removed (bead arc gone); one swag, 8 smaller bulbs. Moon dimmed to 0.22 in countdown/ended.
- Deck bags: row of up to 4 on the deck left of the chair; label pill sits on deck boards below the bag (passive-deck, countdown-5, end).

## Fireworks (P0)
- bursts.webp recoloured in place: magenta -> wine, violet -> plum, cyan -> deep teal, warm-gold grade; gold quadrant kept as reference. 111,002 -> 82,448 bytes.
- Spark jewel caps tightened (magenta sat 30/light 38, violet 35/41, teal 33/41); glow saturation ~60-68%; non-gold sprite alpha 0.47 vs gold 0.86; burst sprite radius 0.62x, max 3 retained, faster fade, trail tau 0.17.
- Protected zones every phase (gathering+lights+heads, story, title, numeral, TO 2027, spot line, tap pill, end card, house+balloons, bag/falling-bag/gold pills, obstacles, floaters, HUD, moon). clearBurstCentre is iterative (bounded 7 shrink attempts, deterministic grid, edge margins) — an earlier recursive version stack-overflowed in mid/reduced shots and was replaced. Sparks/trails dim to 6% inside zones.
- Burst strip: magenta/violet/deep gold/cyan at t=0.15/0.3/0.5/0.7, gathering and numeral clear in every tile.
- Residual: desktop end frame shows one large burst right of the gathering with pale cyan streak tips; it clears gathering/card but is the least jewel-like frame. Phone frames do not show this.

## Supporting cast / P1
- Tower obstacle replaced with feathered crop of the painted skyline asset (water tower/chimneys); fallback uses feathered crop of procedural skyline layer; old flat tower only if both missing.
- Gold balloons smaller (r 15.5), balloon.webp desaturated to matte (0.58x sat); kept balloons r 9.5s.
- Rocket launch lanes inset (0.13-0.16W / 0.84-0.87W), launch y H-56, flame teardrop capped so tail never crops; bright head + spark trail (rocket-390).
- Pill collision solver for weight labels (worry/hurry separate in all frames); golden pill moves above balloon when neighbour is below (hope in story-390); floater solver avoids obstacles/neighbours/gold pills (let go: fear clear in mid-390).
- Cloud lightning: internal pale-blue branching glow inside a smaller cloud, no yellow blob (cloud-390). Still slightly crisp-edged.
- Fallback (webp blocked): chair+hat at deck right end visible in fallback-mid; guest seated with hat in fallback-countdown; warm canvas bags; lit-window marker is now a small amber dot, no white rectangle glyph.
- Glints cut across release/wake/end-card/star/dust paths.
- Caps: sparks 460, glitter 330, smoke 22 (soft emission cap 72%), rockets 8. Persona peaks all below cap (play-log.md).
- Shot states frozen for deterministic evidence. preview.jpg regenerated from the new start composition.

## Honest limits
- Guest still reads slightly separated from the table group in profile; closer than round 10, not fully integrated.
- Fallback figures are simple silhouettes by design (asset-failure path only).
- Bench numbers are headless software raster under load; iPhone touch/fps unverified.
- No name prompt added. Steers unchanged.
