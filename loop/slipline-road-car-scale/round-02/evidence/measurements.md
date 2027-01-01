# Measurements at 390x844 gameplay — round 02

Camera scale unchanged: 2.813 px per world metre. Raw JSON:
measurements.json (live ROAD_CAR constants via capture.cjs) and
capture-report.json (per-shot staging geometry: sim/drawn centre
separation, heading difference, passShift).

## Minor-road / Dubai gap (round-01 P1)

Changes: minor asphalt 20.6 -> 22.4m (lane 10.3 -> 11.2m, casing
23.6 -> 25.4m, corridor 21.8 -> 23.6m), minor laneOff 5.0 -> 5.85m,
supercar width multiplier 1.1 -> 1.02 (player and police supercar),
passSep 10.6 -> 11.6m (pass-shift cap 1.9x -> 2.0x laneOff).
Major dims untouched.

| measure | round 01 | round 02 |
|---|---|---|
| Player width / major lane | 60% | 59.8% (22.2px / 37.1px) |
| Player width / minor lane | 77% | 70.5% (22.2px / 31.5px) |
| Dubai supercar width | 24.4px, 84% of minor lane | 22.7px, 71.9% of minor lane |
| Minor asphalt / casing | 58.0px / 66.4px | 63.0px / 71.5px |
| Opposing body gap, major player-police | +11.0px | +11.0px |
| Opposing body gap, minor player-police | +5.4px | +10.1px |
| Opposing body gap, Dubai supercars (minor) | ~+3.7px | +10.2px |
| Abreast body gap, minor player-police | ~+7px | +9.9px |
| Abreast body gap, Dubai supercars (minor) | not measured | +10.0px |
| Opposing body gap, Chennai auto-police (major) | not measured | +12.1px |

Gap = centre separation (2 x laneOff opposing, passSep 11.6m
abreast) minus mean body width, at 2.813 px/m. Supercar wheels
protrude ~2.5px past the body each side, so Dubai wheel-to-wheel
gap is ~5.2px opposing / ~5.0px abreast, still a real visible
gap. Outer body edge on minor: laneOff 5.85m + police half-width
4.15m = 10.0m from centreline vs 11.2m asphalt half-width, so
bodies stay on asphalt with ~1.2m (3.4px) to the kerb. Minor casing half-width 12.7m
stays inside the 33m building-clearance rule and below the major
casing (29.6m), so buildings are not newly overlapped; see
dubai-opposing-390.png / menu-390.png.

## Crossing / contact geometry (round-01 P0)

From capture-report.json staging (390x844):

- seattle-crossing: sim centres both exactly on junction node 18
  (Madison Street x 1st Avenue), heading difference 90 degrees,
  passShift 0 (crossing), drawn centres 23.6px apart from the two
  lane offsets. Player drawn last with gold ring + pale outline,
  fully visible on top of the perpendicular police car.
- seattle-contact: sim centre separation 0m, same heading,
  policePassShift forced to 0 in staging only, drawn centre
  separation 0px. Player body (TAXI, ring, outline) covers the
  police body; only a police rim/lightbar sliver peeks out.
  Natural abreast (seattle-abreast) keeps the passShift separation:
  drawn centres 32.6px apart, +9.9px body gap.
- seattle-opposing / chennai-opposing / dubai-opposing: heading
  difference 180 degrees, police staged 9m ahead mid-pass;
  taillights at the top of the police body, headlights at the
  bottom, opposite the player. Head/tail light pills enlarged
  (head 3 -> 4px wide, tail 2.6 -> 3.6px) so the direction reads
  at 390px. Roof words stay counter-rotated screen-up by design
  (existing convention), so heading is carried by lights, nose
  taper, windshield sheen and headlight pool.

## Player legibility (round-01 P1)

- Steady gold identity ring (ellipse 1.12 x body length, 1.48 x
  body width, 1.5px gold over 2.8px dark halo, centred on the
  leaned body top) plus a pale outline halo outside the player's
  dark body stroke. No pulse, no fill, not a threat meter.
- Floating popups: label offset is now half the measured text
  width + 40px beside the player (was fixed 64px centre offset,
  which let "NEAR MISS +100" overlap the taxi), clamped on screen,
  stacked upward for simultaneous popups, raised 42px. See
  seattle-nearmiss-390.png: label fully clear of the player body
  and ring; HUD unchanged.
- Staged shots use patrol police (no FOLLOW pill / eye marker) so
  bodies are unobscured; badge placement code already keeps badges
  clear of the player and is unchanged.
