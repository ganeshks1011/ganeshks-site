# Goal: Seattle realistic top-view gameplay + 5s zoom intro 9+/10
Criteria: realism (satellite-style top view, materials, shoreline, landmarks in scene), identity (recognisable Seattle 3s), readability (cones/EXIT/car/HUD glanceable 390px), intro (5s whole-city dive to car, no skip, smooth).
Baseline: reviewer 6.2 (realism5 identity7.5 readability7 intro6) s20261231-12.
| Round | Score | P0/P1 | Summary | Commit |
|---|---|---|---|---|
| 01 | 7.4 | P0x2 P1x7 | seam wedge, pursuer/cone, HUD flash, roofs, landmarks | c3d6001 |
| 02 | 7.9 | P0x1 P1x6 | s20261231-14: feather/margin seam fix, cone edge + pursuer ring, HUD instant-hide, roof variation, landmark structures + market in frame, chase HUD staging, unseen cone, landing motion | a4941c2 |
| 03 | 8.2 | P0x0 P1x7 | s20261231-15: unseen cone readable fully on-screen, Pike sign scale, intro seam fade, waterfront promenade/boats, roof depth/alleys, chase HUD restraint, HUD-flash rAF proof | a6bb489 |
| 04 | 8.3 CEILING | P0x0 P1x8 | s20261231-16: material pass - procedural noise roof/ground/water/fabric, Pike arcade volumes+clock, pier timber/fenders/boats, ground fill, HVAC clustering/terraces/crown, intro taxi lock + ghost root-cause fix, monorail + sightline form-icons. Reviewer: CEILING 8.3/10, not 9+; flat top-down procedural canvas is the paradigm ceiling (more detail = 8.4-8.5 max). Ship as stylised map game; lever to 9 is 2.5D extrusion or baked aerial texture, a renderer change. | 8bdcdaa |

Score history: baseline 6.2 (s20261231-12) -> 01: 7.4 -> 02: 7.9 -> 03: 8.2 -> 04: 8.3 CEILING. 9+ not reached. Ceiling build s20261231-16 shipped live (ganeshks.com/games/slipline/).
