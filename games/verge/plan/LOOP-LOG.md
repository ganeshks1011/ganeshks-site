# VERGE overnight realism loop (Ganesh 2026-12-29 01:30)

"Loop - improve till tomorrow" + autoplay screenshots +
Ride again tested every round. Target:
`imagine_media/verge-teddy-traveling-left.webp`.
Frames: `~/workspace/verge-review/rounds/<round>/`
(auto-5s/12s/22s, both headings, gameover, ride-again).
Stop: closeness >= 7.5, or 3 flat/regressing rounds, or morning.

## Round 0 — v17 Ride-again fix + autoplay (baseline)
- Bug reproduced headless: die on heading v, Ride again ->
  heading u but sad texture mirrored for ride heading, Cookie
  faced up-left on up-right road. Root cause: renderer3d
  `resetCamera()` set `pose="ride"` without restoring texture;
  draw only swaps texture on pose change. Fix: single
  `setPose()` path + full reset (bank, rings, floaters, skids,
  smoke, flag, finish, star pose, rider state) both renderers.
- `?auto=1&s=seed` autoplay: seeded gaussian turn timing
  sigma 40ms, endless, auto start + auto Ride again, save/best
  never written. E2E asserts restart pose/heading + autoplay.
- Council on autoplay frames: 6.4 / 6.1 / 6.1 (avg 6.2),
  facing PASS both headings + ride-again. Consensus fixes:
  rim saturation split (#F6A21E top / #C65312 side), FOV -5deg
  compression, foreground cliff framing, long hero shadow,
  gems -40-50%, ocean turquoise, HUD -20%.

## Rounds 1-5 — v18-v22 composition fixes
- r1 v18: rim split, FOV 45, foreground cliffs, long shadow,
  gems -40%, ocean turquoise. Council 6.3/6.1/6.2 avg 6.2 flat;
  fixes invisible (rim washed, shadow missing).
- Root causes found: shadow blob y 0.012 under road bevel top
  0.03; alphaMap white gradient; waterfall streaks baked into
  tex-ocean.webp; ACES washing rim/side/gems.
- r2-r5 v19-v22: toneMapped off rim/side/gems, shadow map
  texture at y 0.045, plate crop test + plate-off test,
  generated clean seamless ocean texture. Streaks gone,
  shadow visible, rim saturated (judge: oversized neon).
- Council r5: 6.5/6.4/6.0 avg 6.3. Facing PASS all frames
  incl ride-again every round. Ship v22.

## Rounds 6-11 — plateau, stop
- r6 v23 curb thinner/HUD smaller/cliffs bigger: 6.3/6.3/6.3 flat.
- r7-r11 v24-v28 generated portrait backdrop plate, ocean
  plane shortened, plate resized/cropped five ways: plate
  occluded by ocean below horizon, cliffs cropped, then
  framing landed but traded sky/horizon. Council r11:
  6.1/6.3/6.3 avg 6.23, flat/regressing.
- Stop condition met: 3+ flat rounds (6.2/6.2/6.3/6.3/6.23).
  Unshipped v23-v28 reverted; live stays v22 (6.3).
- Ceiling: sprite rider + photo plate/cutouts vs full 3D
  world; environment enclosure is the gap, not tuning.
  Facing PASS both headings + ride-again every round.
