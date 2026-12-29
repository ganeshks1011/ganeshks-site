# SWELL V2 review log

Separate unlisted fork of SWELL (owner steer 2026-12-28: keep it
separate, fork the UI). Halftone dot-matrix pond, top-down koi.
Build s20261228-1. Screenshots in ~/workspace/swell-v2-review/.

## Reviewer loop

Round 1 (independent reviewer, reference + intro/playing/game-over
390x844 + desktop): closeness 5/10, readability 4/10, UI 4/10.
P0s: gate pads read as broccoli columns, gap unframed, food tiny
orange specks, game over duplicated HUD and cut-off koi, intro HUD
clutter with no start affordance.
Fixes: gates rebuilt as one big lip pad + shoulders + edge fillers
with dark rim, bright lip edge, radial veins; light pool frames the
gap; food is now a white-core yellow ring with dark halo and pulse;
HUD hidden on intro/game over, koi frozen inside, dark overlay;
brand and state words deleted, trophy pill for best, x2 badge when
fat; koi proportions, quieter ambient koi, calmer dapple.
Rejected with reason: retry pill button (owner steer is plain
"Tap anywhere to retry" text), 176px gap (too tight for the
forgiving phone tuning; gap starts ~318px and squeezes).

Round 2 (fresh independent reviewer): closeness 6/10, readability
6/10, UI 7/10. No P0 for the owner's unlisted phone test.
P1s addressed after: food enlarged again, fat girth increased,
lotus desaturated and shrunk, phone pads slightly smaller, intro
pads lifted, game-over copy de-duplicated, HUD contrast up.
Remaining P2: koi elegance, desktop right-side emptiness in forced
shots (real play has gates across the width), title wording.

## Verification

Headless playtest (390x844): hold starts/swells/rises, gate pass
scores (food +2, gate +1 slim), release sinks/slims, collision
ends run, best persists under swell-v2.best, tap retries after
guard. No page errors. Headless fps varies 18-52 with machine load
and mobile emulation; plain-viewport run measured 51fps. Adaptive
dot size grows the cell if frames run long.
Real-iPhone feel and frame rate still owed: owner's verdict next.
