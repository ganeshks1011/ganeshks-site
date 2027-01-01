# Slipline 2.5D extrusion stability — capped goal loop

Start: 2027-01-01 11:10 PST. Mode: capped, max 3 rounds / 90 min.
Ship gate: no P0 (not 9+). Scope frozen, ONE defect class.

Goal: 2.5D extrusion is stable and readable in Slipline
(games/slipline/, live s20270101-4 at start; working tree carries
usable uncommitted work from prior loop — preserve it).

Criteria:
1. Cars 2.5D: player + police body/sides/cabin/wheels, stable
   shadow same world direction as buildings, per-city silhouettes
   (taxi/auto/supercar) preserved, readable at 390px.
2. Building facades do not move weirdly on turns: extrusion
   world-locked, scene rotates rigidly, no swimming/popping/rebake
   steps during heading change; walls obvious (20-56px) yet roads,
   cars, sight cones + roadblock, EXIT readable.
3. Gates: npm test in games/slipline green; local verify each round
   (restart local server after edits); deploy once at end, verify
   live once. Evidence: 390px turn-sweep frames + car lineup.

Reviewer round 2+: only prev P0/P1 + regressions; new findings to
backlog below.

## Score history
| Round | Score | P0/P1 | Summary | Elapsed | Commit |
|---|---|---|---|---|---|
| 1 | 5.5 | 1/4 | cars stacked smears, rebake pop 42.6% | ~7m | local |
| 2 | 7.0 | 1/3 | Seattle/police clean, Chennai/Dubai P0, rebake 0.011% | ~20m | local |
| 3 | 8.0 | 0/0 | SHIP no P0, Chennai auto + Dubai fixed | ~42m | s20270101-5 |

## Backlog
- (from prior council loop, out of scope here) cone/meter, city
  tuning parity, bake chunking, retention — separate loops.
