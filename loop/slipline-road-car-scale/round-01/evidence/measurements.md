# Measurements at 390x844 gameplay

Camera scale (code): viewScale = max(H/300, W/430) = max(844/300, 390/430)
= 2.813 px per world metre. Camera unchanged by this round.
Raw JSON: measurements-before.json / measurements-after.json
(capture.cjs reads live ROAD_CAR constants after; before values are the
legacy constants in s20270101-6 code).

| measure | before | after |
|---|---|---|
| Major asphalt width | 15.7m = 44.2px | 26.4m = 74.3px |
| Major casing (incl. sidewalk) | 18.6m = 52.3px | 29.6m = 83.3px |
| Major lane width | 3.55m = 10.0px (painted, 4 lanes) | 13.2m = 37.1px (2 lanes, lane = half asphalt) |
| Minor asphalt width | 9.1m = 25.6px | 20.6m = 58.0px |
| Minor casing | 11.0m = 30.9px | 23.6m = 66.4px |
| Minor lane width | 3.7m = 10.4px | 10.3m = 29.0px |
| Player car width x length | 10.6x21m = 29.8x59.1px | 7.9x15.6m = 22.2x43.9px |
| Police car width x length | 11.9x23.1m = 33.4x65.0px | 8.3x16.2m = 23.3x45.6px |
| Player width / major lane | 299% | 60% |
| Police width / major lane | 334% | 63% |
| Player width / minor lane | 287% | 77% |
| Lane centre offset | 1.4m both classes | 6.0m major / 5.0m minor |
| Opposing centre separation (major) | 2.8m = 7.9px | 12.0m = 33.8px |
| Opposing body gap (major) | -23.7px (overlap) | +11.0px |
| Opposing body gap (minor) | -23.7px (overlap) | +5.4px (10.0m sep, 8.1m half-widths) |
| Same-direction abreast separation | 0 (centre-overlap, police redrawn over player) | 10.6m = 29.8px centres, ~7px body gap (policePassShift; capped 9.5m on minor) |

Variants after: Chennai auto 7.1m wide = 20.0px (54% of major lane);
Dubai supercar 8.7m wide = 24.4px on minor-class roads (84% of minor
lane; opposing gap ~3.7px, both bodies fully visible in the staged
shot). Dubai edges are roadClass "secondary", rendered with minor dims.

Screenshot check: Ganesh's iPhone shot shows the police body covering
the player on a major road; before-seattle-abreast-crop.png reproduces
it exactly (player invisible), after-seattle-abreast-crop.png shows
both bodies side-by-side with a gap.
