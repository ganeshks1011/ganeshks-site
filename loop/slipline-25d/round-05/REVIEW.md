# Slipline 2.5D — Round 05 fresh review

Build `s20261231-21`, evidence in `round-05/evidence/` only
(390x844 @2x phone frames, 1280x800 desktop, `perf.json`).
Round 04: 8.8. Goal: 9+.

## Score: 8.9 / 10 visual — not 9+ yet

| Area | Score | Basis |
|---|---|---|
| Menu | 9.2 | Title, map pills, taxi, Start chase all read instantly over a rich extruded backdrop; nothing fights. |
| Intro dive (0–5s) | 9.0 | The R04 flat-slab LOD pop is gone: intro-3s roofs carry seams/clutter/parapets, intro-4.5s→5s landing is continuous, HUD fades in cleanly. Seattle reads as a place (Elliott Bay, piers, stadiums, Needle, Wheel). |
| Seattle gameplay (downtown/waterfront/tower) | 9.1 | Varied roofs, shadow-side facades now read (floor lines/windows visible), Pike Place sign and Seattle Art Museum label land, streets/trees/traffic layer well. |
| Landmarks | 8.9 | Wheel is excellent (9.3): rim clears the HUD, pier deck/boats/coping sell it. Needle is finally legible in intro + landmark frame (saucer, warm band, legs, cast shadow), but see P2-1. |
| Chase / HUD readability | 8.8 | SEEN/EXIT LOCKED/CATCH 32% hierarchy is clear, cone direction reads, desktop police heading is fixed (body and cone agree), red X is HUD-scaled. Deductions: P1-2, P1-3. |
| Dense cities (NYC/Tokyo) | 8.2 | The cap on this round. See P1-1. |
| Chennai | 8.7 | Warm palette and auto read as a different city; ground between buildings is still plain. |
| Desktop | 9.0 | Intentional wide framing, HUD centred, no stretched-mobile feel. |

No visual P0. The Seattle core is at/above 9; the round is held
below 9+ by the dense-city frames and a small set of repeatable
edge/HUD defects, not by the extrusion itself.

## P0 — ship blocker, excluded from the visual score

- **P0-1 Device performance unproven.** Per `perf.json`/README:
  intro-mid median 195.2ms CPU raster (up from 128.4 in R04, the
  cost of resident detail), 4x proxy 294.4ms settled / 366.5ms
  turning, Seattle bake 1.84s, composite memory 10.9MB. Gameplay
  frames improved (NYC 64.5, Tokyo 67.1, Chennai 73.2, chase 86.1)
  and extrusion A/B is at parity, but headless CPU raster does not
  prove iPhone fps. **This blocks SHIP regardless of the visual
  score** until a real-device run shows the intro dive and chase
  holding frame rate. Do not claim ship on this evidence.

## P1 — fix before calling 9+

- **P1-1 NYC/Tokyo are voids, not dense cities.**
  `gameplay-nyc-390.png`: roughly half the frame is uninterrupted
  dark-grey ground (entire left third, bottom band); buildings sit
  isolated in it. `gameplay-tokyo-390.png`: same charcoal emptiness
  around every footprint. The claimed empty-lot treatment (surface
  parking / pocket park / plaza) is not visible in either frame.
  Fix: every empty lot above ~40px CSS gets a treatment — parking
  rows with car specks, pocket park with canopy+path, or paved
  plaza with planters — plus ground mottling/seam variation so no
  uninterrupted void exceeds ~80px CSS in a gameplay frame.
  Re-capture both cities; this is the single biggest lever to 9+.
- **P1-2 Sightline edge icons are clipped by the screen edge and
  HUD.** `gameplay-needle-390.png`: WHEEL label is cut at the left
  edge, NEEDLE icon/label is half-hidden behind the speedometer —
  in the frame named for the Needle, the Needle itself is only a
  clipped edge icon. `gameplay-turning-390.png`: MARKET (left) and
  STADIUM (right, behind speedo) likewise clipped. Fix: inset edge
  markers ≥12px CSS from screen edges, flip labels inward, and
  reserve the speedometer corner (markers slide along the edge
  rather than under it).
- **P1-3 Bottom pill yield is incomplete.**
  `gameplay-unseen-cone-390.png`: the "4th Ave · fast" pill renders
  *behind* the bottom police car, text partially obscured — the
  exact overlap the yield was meant to remove. Chennai's police
  sits directly on the pill's top edge. Fix: widen the yield zone
  to the pill's full width plus police sprite height, and fade the
  pill to 0 (not just shrink/shift) while a police/exit sprite
  intersects it.
- **P1-4 Turning frame: taxi reads off-road, plaza reads empty.**
  `gameplay-turning-390.png`: the taxi sits over the kerb/tree line
  at the corner, so mid-turn it looks like it left the asphalt;
  the plaza top-centre is bare grey with dotted ghost rectangles.
  Fix: keep the taxi centre on the asphalt arc through the turn
  (visual offset only, never past the kerb line), and give that
  plaza the paving/planter treatment the park plaza got.
- **P1-5 Flat slab roofs and camouflage canopy sheets remain.**
  `intro-5s-390.png`: the large solid-green and solid-brown roofs
  bottom-left/right are flat colour blocks next to detailed
  neighbours. `gameplay-downtown-390.png` top-left and desktop
  right: canopy lots render as mottled green rectangles, not tree
  clusters. Fix: any roof >~70px CSS gets seams + at least one
  clutter/canopy cluster (no exceptions by material), and canopy
  lots get individual shadowed crowns with gaps/path, never a
  filled rectangle.

## P2 — polish

- **P2-1 Needle legs read as a drone.** In intro-0s/landmark frames
  the three splayed legs with round foot pads look like a quadcopter
  over the park; the cast shadow is a hard black blob. Soften:
  smaller/elliptical pads, shadow opacity down ~30% with a blurred
  edge, keep the saucer as the hero.
- **P2-2 Police roof text is clipped** to "OLI" in chase/unseen
  frames (light bar/body crop the word). Shrink the text or drop it;
  the livery already says police.
- **P2-3 Stray white arc** right of the road in
  `gameplay-tower-390.png` (monorail beam) reads as a scratch on
  the frame. Tone it to road-marking luminance or break it at
  junctions.
- **P2-4 Repetition tells:** solar-panel grids repeat identically
  on adjacent roofs (waterfront, tower); the turning frame's
  bottom-right row of identical peach-facade brown houses is
  toy-like next to the detailed blocks. Vary rotation/count/facade
  tone per building.
- **P2-5 Intro fabric quilt:** at intro-0s/1.5s the backdrop fabric
  is a regular brown/grey tile quilt with green blobs; acceptable
  at speed, but a slight value-noise breakup would stop it reading
  as graph paper in stills/share shots.
- **P2-6 Chase cone wash** floods roofs and roads uniformly red,
  flattening the extrusion exactly when the player is reading
  escape routes. Clip the cone more strongly to road/ground or
  drop roof wash opacity ~half.

## Verdict

**Visual: 8.9/10 — iterate once more, targeted.** R04's P0s
(intro LOD pop, Needle identity, shadow facades, Wheel/HUD) are
fixed in evidence. What remains is narrower: P1-1 (NYC/Tokyo
voids) is the difference between 8.9 and 9+; P1-2…P1-5 are
small, mechanical fixes. One round addressing P1-1…P1-5 with
re-captured NYC/Tokyo/needle/turning/unseen frames should clear
9+ if the voids actually fill.

**Ship: NO — blocked by P0-1.** Even at 9+ visual, do not ship
until real-iPhone fps for the intro dive and chase is measured;
the resident-detail intro cost (195ms CPU median) is precisely
the thing headless evidence cannot clear.
