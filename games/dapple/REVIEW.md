# DAPPLE review log

Separate unlisted fork of SWELL (owner steer 2026-12-28: keep it
separate, fork the UI), renamed DAPPLE later that night.
Halftone dot-matrix pond, top-down koi. Build d20261228-1
(first shipped as SWELL V2 s20261228-1; games/swell-v2/ now
redirects here). Screenshots in ~/workspace/dapple-review/
(before shots copied from ~/workspace/swell-v2-review/).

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

## Rename + vibrancy + reflection (2026-12-28 night)

Renamed SWELL V2 to DAPPLE (owner pick), build d20261228-1,
games/swell-v2/ is now a redirect stub to ../dapple/ preserving
query and hash. Save key dapple.best with swell-v2.best adopted
as migration fallback (legacy removed after verified write).
Still unlisted; original SWELL untouched.

Owner steers applied: colors more vibrant (saturation first, not
a brightness lift, dark dot gaps stay deep); water base deep
green (emerald to forest), turquoise only in light pools and
dapple; pads brighter yellow-green separating from darker green
water; koi orange vivid. Reflection added from a second halftone
reference (autumn canopy over turquoise water, sparkle cluster;
style inspiration only, original art and code): warm amber
canopy shimmer patches and broken streaks wobbling with time and
ripples, white/mint sparkle clusters, koi shadow and warm glow,
pad shadow with reflected green fringe. All painted into the
offscreen scene before the dot pass; no new assets.

Reviewer loop (independent, reference + before/after 390x844):
- Round 1: before closeness 6.5/10, first vibrancy attempt
  5.0/10, readability 7/10, no P0. P1s: neon lime pads, huge
  flat cyan pool, hot magenta lotus near HUD, koi shape.
  Fixed: pads to yellow-green, pools shrunk and softened,
  lotus rose then burgundy-rose, no lotus on edge pads, koi
  longer with stronger tail, dot saturation boost 1.5 to 1.34.
  Rejected with evidence: per-dot luminance noise (breaks the
  color-bucket dot pass, performance), finer dot pitch
  (headless fps already load-bound), dark koi underside row
  (shadow ellipse does this job), HUD distance size claim
  (already 13px/700 with trophy pill).
- Round 2: closeness 7.0/10, readability 8/10, no P0,
  pad-vs-water separation pass. P1s: pool still flat, reflection
  not reading in stills, koi not seated, pad interiors flat.
  Fixed: pools smaller/greener, amber stronger and browner than
  food yellow, sparkles tightened into brighter clusters with
  fewer lone dots, koi shadow/glow up, pad hue variation and
  stronger veins, game-over scrim up.
- Round 3: closeness 7.3/10, readability 8/10, no P0,
  separation pass. Reflection partially reads (amber visible,
  sparkle clusters still subtle in stills; shimmer is a motion
  cue). Remaining P1s accepted for the unlisted owner phone
  test, fix before listing: broader amber shimmer, denser
  sparkle clusters, pad saturation. Food ring enlarged after
  round 3 so it cannot be mistaken for amber or sparkles.

Verification: headless playtest 390x844 all pass (ready, build
tag, title, hold swells/rises, gate scores, release sinks,
collision game over, best saved to dapple.best, tap retries,
legacy best migrates and legacy key removed, swell-v2 redirect
keeps query and hash). Headless fps 12-41 across runs with
machine load; adaptive dot cell unchanged. Real-iPhone feel
and frame rate still owed.
