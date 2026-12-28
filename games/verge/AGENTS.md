# VERGE: project instructions

Inherits `../../AGENTS.md`. Where they conflict, this file wins
for VERGE; the user's word outranks both.

- Stack: plain Canvas 2D + TypeScript strict + Vite, no game
  framework. Decision and revisit triggers in
  `plan/FRAMEWORK.md`. Do not add PixiJS/Phaser without
  re-running that research.
- Council verdict, merges and kill test in `plan/COUNCIL.md`.
  New mechanics go back to Ganesh or a council; tuning numbers
  live only in `src/config/tuning.ts`.
- Save key `verge:save` is a compatibility contract: validate on
  read, never rename fields without a migration.
- Fairness invariants, unit-tested, never regress: first turn
  5 tiles in; no modifier in the first three segments; no two
  hard modifiers adjacent; segment after a hard modifier at
  least 3 tiles; level 100 shortest turn interval at least
  370ms; every surprise telegraphed on the ridge before arrival.
- Build tag `vYYYYMMDD-N` bumps in `src/config/tuning.ts`,
  `src/index.html` meta and footer together, then rebuild.
- Gates before deploy: typecheck, unit, build, build --check,
  e2e, screenshots, reviewer loop (`plan/REVIEW.md`). Stage only
  VERGE paths plus shared-page hunks; never `git add -A` here.
- Feel, tap latency and audio unlock need Ganesh's real iPhone.
  Headless tests never prove feel.
