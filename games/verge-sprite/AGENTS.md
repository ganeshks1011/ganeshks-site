# VERGE Sprite: project instructions

Inherits `../../AGENTS.md`. Where they conflict, this file wins
for VERGE Sprite; the user's word outranks both.

- Fork of games/verge/ (v35, 2026-12-29), independent evolution.
  Never import from ../verge; never edit games/verge/ from this
  lane (true-3D loop runs there in parallel). Unlisted, noindex:
  do not add to games.html/sitemap/home without Ganesh's word.
- Hero is pre-rendered multi-pose sprites (rider-left mirrored
  per heading, lean/skid cross-fade on turns, sad-rear on fall,
  celebrate-rear on finish). No GLB hero load. 3D road/scene
  stays; Canvas 2D is the first-paint/fallback renderer.
- Focus is gameplay: tap feel (latency, buffer, coyote), turn
  readability, pace, difficulty ramp L1-L100, restart speed,
  score/share, hero anchor zero drift (50% x, ~64% y), ?auto=1.
- Save key `verge-sprite:save` is a compatibility contract:
  validate on read, never rename fields without a migration.
  Never reuse VERGE's `verge:save`.
- Fairness invariants, unit-tested, never regress: calm opening
  (first turn 8 tiles), no modifier in the first three segments,
  no two hard modifiers adjacent, segment after a hard modifier
  at least 3 tiles, level 100 shortest turn interval at least
  370ms, every surprise telegraphed before arrival.
- Build tag `vsYYYYMMDD-N` bumps in `src/config/tuning.ts` and
  `src/index.html` meta together, then rebuild.
- Gates before deploy: typecheck, unit, build, build --check,
  e2e, screenshots into loop/verge-sprite-gameplay/, reviewer
  loop. Stage only games/verge-sprite + loop paths explicitly;
  never `git add -A` here.
- Feel, tap latency and audio unlock need Ganesh's real iPhone.
  Headless tests never prove feel.
