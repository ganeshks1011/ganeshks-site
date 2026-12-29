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
