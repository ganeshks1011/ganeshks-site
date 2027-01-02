# Slipline realism — round 02 fresh review

Reviewer: fresh, evidence only (`round-02/evidence/` +
`capture-report.json`) against `GOAL.md` and round-01 P1-1..5.
BUILDER.md not read. All shots 390x844, capture errors: none.

## Score: 7.4 / 10 (round 01: 6.8)

| Area | /10 | One line |
|---|---|---|
| Tyres / arches / steering | 9.0 | Unchanged, still passes; steer reads on sedan/SUV. |
| Proportions | 7.0 | Long vehicles readable now; bus/truck roofs still white slabs. |
| Materials (paint/glass/chrome/plastic) | 6.8 | Better, but white glass band + white flank ticks remain. |
| Lighting (beam/pool/underglow/shadow) | 7.0 | Real twin pools on sheets; shadow slab only shrunk. |
| Rain reflections / spray | 6.0 | Spray exists at last, but reads as opaque steam, not spray. |
| Roads / buildings | 7.5 | No regression in the Seattle frame. |
| Readability at 390px (guardrail) | 8.5 | Cone, player, HUD, EXIT LOCKED still glanceable, rain incl. |

Verdict: **No P0. Do not ship yet.** P1-3 and P1-5 are fixed;
P1-1, P1-2 and P1-4 are improved but not closed. One round left
under the cap — spend it on those three, nothing new.

## Round-01 P1 disposition

1. **Shadow slab — NOT CLOSED (still P1).** Softer and darker, but
   the shape is still a hard-edged rectangle protruding behind the
   rear bumper: grey slab behind Seattle/Chennai/Toronto police on
   both city sheets, olive slab behind the Seattle player and brown
   behind Toronto player, dark slabs behind bus/truck/fireTruck on
   `long-vehicles.png`, and plainly visible behind both cars in the
   dry Seattle gameplay frame. It still reads as a card the car sits
   on, not a contact shadow, and it is the most sticker-like element
   left. Fix as specified in round 1: soft elliptical shadow under
   the body, offset ≤2px at gameplay scale, feathered edge, darkest
   at the four tyre contact patches, nothing rectangular past the
   rear bumper. Judge it in the Seattle frame, not only on sheets.
2. **Rain spray / reflection — PARTIAL (still P1).** Numbers now
   pass: wet 0.85, speed 32.6, `spray: 95, sprayFans: 4`,
   reflections 14, dry reflections 0 — wet-only rule holds, spray
   anchors behind both cars. Visually it overshoots: the fans are
   large opaque white ellipses (steam/smoke ghosts) that swallow
   the road behind player and police, and no mirrored body/light
   reflection is distinguishable inside them. Fix: cut spray alpha
   and fan size hard (roughly half the current footprint, wispy
   streaks from the rear contact patches, road markings visible
   through it), and make the wet reflection a faint dark/light
   smear under the body, separable from the spray. Keep counts > 0;
   the guardrail already survives, so this is purely realism.
3. **Detached nose ticks / headlight pool — FIXED.** No floating
   bar on any sheet model; `wheel-closeups.png` (Seattle taxi +
   police) and `long-vehicles.png` show twin soft pools attached to
   the headlight housings, fading forward. Residual P2: pools are
   identical hard-edged triangles on every vehicle and barely read
   in the Seattle gameplay frame under the cone; soften pool edges
   if touched again. Bus keeps a small yellow bar at the nose —
   reads as a destination sign, acceptable.
4. **Glass slash / chrome outline — PARTIAL (still P1).** The
   diagonal slash is gone and taxi/auto glass is now dark, but
   Seattle/Toronto/Chennai police windscreens still carry a solid
   white horizontal band, and white pinstripe segments still trace
   taxi hood/trunk edges with white ticks down both flanks, so cars
   still read as outlined stickers at sheet scale. Fix: glass band
   to low-alpha broken sky reflection (no full-width solid white),
   chrome/flank ticks toned below paint highlight and shortened to
   trim segments only.
5. **Long-vehicle wheels/arches — FIXED.** `long-vehicles.png`
   shows both axles' arch cutouts and rim ticks on bus, truck,
   fireTruck and limousine, plus roof seams/vents (truck grid,
   fireTruck ladder, limousine seams). Residual P2: bus/truck roofs
   are still near-blank white and proportions narrow for length;
   backlog under scope freeze.

## What passes (evidence)

- **Tyres/steering unchanged:** all 47 models proud 0.7–1.0px
  (autos 1.1–1.2px, known P2), arches + rim ticks on city sheets,
  traffic sheet and close-ups; sedan/SUV front pairs angled.
- **Readability guardrail:** dry and rain Seattle frames — pink
  cone edge unbroken, yellow player + ring findable at a glance,
  `CATCH 78% · BREAK SIGHT`, `EXIT LOCKED`, HUD legible; spray
  does not hide cone or player. No P0.
- **Roads/buildings:** same Seattle scene, no visible regression.
- **Parked shot added** (`parked.png`), closing that round-01
  evidence gap, though the cars are tiny (see P2).

## P0

None.

## P1 (round 3, final under cap)

1. Contact shadow: kill the rear rectangular slab (P1-1 above).
2. Rain: halve spray footprint/alpha, separable wet reflection
   (P1-2 above).
3. Glass/chrome: no solid white windscreen band, no white outline
   tracing (P1-4 above).

## P2 (backlog, scope freeze)

- Autos still 1.1–1.2px proud; roof TAXI/POLICE placards still
  oversized flat white panels (identity wins ties, unchanged).
- Headlight pools: identical triangular shape on every vehicle,
  weak at gameplay scale.
- Bus/truck white slab roofs, narrow long-vehicle proportions.
- Evidence quality: every contact sheet has a strip of live
  gameplay bleeding in at the bottom (worst on `parked.png`, where
  the parked cars are tiny and half the frame is gameplay);
  `rain-at-speed-spray-390.png` is byte-identical to
  `seattle-chase-rain-390.png` (same MD5), so it is one rain shot,
  not two; traffic-sheet `bus` label still overlaps the vehicle.
  Fix capture framing so round-3 evidence is clean.
- Criterion 5 (`npm test`) still unverifiable from evidence alone:
  report defers to BUILDER.md. State the result in the report.

## Round 3 gate

Recapture same shots with clean sheet framing. Ship gate per GOAL:
no P0 (met) and P1-1/2/4 above fixed or rejected with measured
evidence. Score to beat: 7.4. Shadow and spray realism, not tyres,
decide whether this reaches photographic.
