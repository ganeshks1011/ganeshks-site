# Visual baselines (PR-103)

Committed baseline PNGs for `tests/visual-diff.mjs` live here.
Seed/refresh only after a human reviews `tests/visual/` screenshots
from `npm run test:components`:

    node tests/visual-diff.mjs --update

Then commit the PNGs with the change that moved the visuals.
Until seeded, the diff gate needs `--allow-missing` and is advisory.
