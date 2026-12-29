# SWELL

You are a pufferfish. Hold to inhale and puff up.
Release to exhale and sink. Thread the reef gates
puffed for points, slim to survive.
Puffed up scores. Puffed up pops.

Play: https://ganeshks.com/games/swell/
Challenge a friend: finish a run and tap SHARE CHALLENGE;
the link (`?s=<seed>&beat=<score>`) replays your exact gates.

Source is TypeScript in `src/` (plain Canvas 2D, no
framework; see `plan/FRAMEWORK.md` and `ARCHITECTURE.md`).
Built output (`index.html` + `bundle/`) is committed for
GitHub Pages.

```sh
npm install
npm test   # typecheck + unit + build + check + e2e
```
