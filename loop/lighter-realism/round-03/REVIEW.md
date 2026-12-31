# Lighter realism — Round 3 independent review

Build judged from evidence only: `l20261230-4` (start/mid/countdown/quote/end
at 390, end-desktop, burst-strip, ring-strip, crossette-strip, rocket-390,
notes.md). No code read, no earlier reviews read.

## Score: 7.4 / 10

| Axis | Score |
|---|---|
| Fireworks realism | 7.5 |
| Glitter | 6.0 |
| Lighting / materials | 7.0 |
| Readability | 8.8 |
| Premium feel | 7.2 |

Blunt summary: cozy, readable, emotional, and the persistence trails fixed
the worst sin — brocade/willow trails are now continuous, tapering, drooping
under gravity (burst t=0.7/1.2, start, mid), centres are filled at t=0.3,
gold reads gold by t=0.3, no dotted ellipses in the gold shells. But it is
not yet "real and premium": the flash is still a cartoon star, the ring is
still a hollow dotted donut, the crossette reads as a white snowflake
wreath, and the glitter the user explicitly asked for *more* of is barely
there and mostly reads as white stars. 9+ is not close yet.

## What passes

- No clock HUD anywhere; altitude meter, countdown "2 / TO 2027", and
  HAPPY NEW YEAR 2027 ending all present and legible.
- Quote legible including attribution (LEONARD COHEN), clear of the moon;
  burst stays left of the text block.
- End-card hero fully above the card, not clipped, at 390 and desktop.
- Labels (regret/fear/compare/doubt/worry/hurry/grudges/perfect, hope/
  courage/family) readable in every frame; "let go: fear" toast readable.
- House: warm gradient, window mullions with warm cores, lit ridge.
- Notes: ending reached in full/passive/auto runs, zero console/page
  errors, caps stated (sparks 850, glitter 260, smoke 44, rockets 14),
  single file 94,144 bytes, under the ~120KB budget.

## Missing points (one line each)

- Flash at burst t=0 is a thin-spiked cartoon starburst, spikes crossing the "hope" pill.
- Ring at t=0.7 is a hollow donut with beaded/dotted blue spokes, not a ragged filled ring.
- Crossette at t=0.7 is a near-perfect white wreath of snowflake crosses, not amber irregular crosses.
- Ambient glitter reads as sparse white stars/snow, not visible gold dust.
- End-card glitter is a few faint dots; "glitter more" is not delivered there.
- No signature line is visible on the end card in either end shot.
- Moon is a flat tan disc with minimal limb shading, and burst trails visibly pierce it (countdown, end-390, crossette t=1.0) despite the claimed dimming.
- Burst light does not visibly tint the hero: balloons/house look identical under the pink countdown burst and the gold end bursts.
- Rocket trail is a thin, faint, visibly segmented vertical line — a sparkler stick, not a tapering gold stream.
- Smoke reads as generic horizontal cloud smears behind the house, not multi-lobe burst haze.
- Skyline depth is weak in-frame: one dark mass with tiny window dashes and a large empty lower half (mid, countdown).
- Balloon speculars are near-identical white ovals; balloons read candy/plastic, not glossy latex in night light.
- Quote's first word sits over burst trails ("Ring" in quote-390); readable, but the zone is not fully clear.
- "let go: fear" toast has a rooftop edge line crossing through the text.
- Pink peony centres (countdown, end-390 left) show a dark hollow core with straight uniform spokes, unlike the filled gold brocade.
- Phone performance is not demonstrated: bench avg 805ms on the contended VM, quality shed to 0.45, trailRes 0.75.

## P0 — blocks 9 / blocks calling this realistic

1. **Flash (burst-strip t=0).** Kill the long thin spikes entirely or cap
   spike length at ~0.35x flash radius with soft falloff; a real break is a
   hot soft core plus the first stars, never a 5-point star. Verify no spike
   reaches the kept-pills row.
2. **Ring (ring-strip t=0.7).** Fill or break the donut: raise inner fill
   well above 18% and vary it, kill the beaded trail look (blue spokes read
   as dotted lines — increase stamp overlap/alpha for this shell), and add
   enough radius variance that the rim is ragged, not a circle. If it cannot
   stop reading as a donut, drop the shell; ambient-only placement does not
   save it.
3. **Glitter (all frames, end card worst).** Make it gold and present:
   warmer hue and larger/brighter motes in the sky (not white 1px stars),
   and end-card glitter that is unmistakably gold sparkle around 2027 at
   390px, not faint green-yellow dots. This is an explicit user steer
   ("glitter more") and currently the weakest axis.
4. **Crossette (crossette-strip t=0.7/1.0).** Break the wreath: randomize
   parent radius/angle/split time so crosses do not sit on a perfect circle,
   hold amber from the split (t=0.7 is white), and shrink arms so t=1.0 is
   crosses, not a tangled spiderweb over the moon and pills.

## P1 — exact fixes

1. Moon: deepen limb shading, drop disc brightness further, and actually
   occlude/dim trails crossing it — countdown and end-390 show bright
   streaks across the disc.
2. Burst light: make the tint legible in a still — pink burst should pink
   the facing balloons/house edge (countdown shows no change). Raise wash
   or rim effect until a reviewer can see it without notes.
3. Rocket: thicken and brighten the gold stream, remove visible segment
   breaks and the dotted ghost below the head (rocket-390).
4. Pink/coloured peony: apply the brocade's filled-centre treatment;
   countdown/end pink shells still have dark hollow cores and ruler-straight
   spokes. Add per-star speed/life variance so edges go ragged.
5. Smoke: tie lobes to burst positions with irregular silhouettes; remove
   the uniform horizontal cloud bands behind the house.
6. Skyline: make the three layers distinguishable in-frame (value steps,
   window scale) and reduce the dead empty lower third in mid/countdown.
7. Balloons: vary specular size/angle/alpha visibly per balloon and cool
   the white ovals toward each balloon's hue; identical highlights are the
   main "plastic sticker" tell.
8. End card: add the missing signature line, or state in notes where it is.
9. Quote zone: keep burst centres/trails out from behind the first line,
   not just the band centre.
10. Toast: keep rooftop obstacle edges from crossing toast text (mid-390).
11. Perf: demonstrate quality >= 0.8 held through the finale on a real
    phone-class device, or state the shed behaviour as the shipped look —
    at quality 0.45 the glitter/trails judged here are not what ships.

## P2

- House remains a flat icon (thick white roof slab, uniform wall); a side
  shade plane and softer eaves would lift premium feel cheaply.
- Build tag bottom-right is legible in every shot; fine for review, confirm
  it is intended for the shared end card.
- Start-screen willow overlaps the "Happy" title; readable, slightly untidy.
- Weight orbs are uniform grey ellipses; slight per-orb value variation
  would stop them reading as copy-paste.

## Verdict: ITERATE

Remaining gap is **tuning, not a ceiling** — with one honest caveat. The
P0s (flash shape, ring fill, glitter colour/density, crossette regularity)
are all parameter and placement problems inside the current 2D canvas
approach; the persistence-trail layer already proves continuous drooping
trails are achievable here. The caveat: the hero is a flat storybook icon
with candy balloons, so *photographic* realism is capped by design. If the
target is premium stylised realism (real-feeling fireworks and glitter
around a cozy illustrated house), 8.5-9 is reachable by fixing the P0/P1
list. If the target is literal photorealism of the whole frame, that is a
ceiling of this approach and the breaker would be painted/3D hero assets
plus volumetric smoke and bloom — a different build, not a tuning pass.

## What the evidence cannot prove

- Motion: trail continuity, twinkle, crackle, droop timing, and whether
  glitter sparkles or sits still — stills only, strips are frozen steps.
- Real-phone frame rate and whether adaptive shedding degrades the look
  (bench is a contended headless VM; quality shed to 0.45).
- Touch feel, steering, tap targets in use, audio, share flow.
- Shell variety beyond the three strips (peony/willow/crackle not isolated;
  crackle not evidenced at all).
- Whether quotes other than the one shown stay clear of bursts/moon.
- Live/deployed state — notes say not committed; nothing here proves the
  shared URL serves this build.
