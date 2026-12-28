# FLIPFALL

One tap. Flip gravity. Don't die.

Play: https://ganeshks.com/games/flipfall/
(The old https://ganeshks.com/flipfall.html redirects here.)

Tap, click or press Space to flip between floor and ceiling.
Dodge the blocks, grab the orbs, cut it close for bonus
points. P pauses, M mutes. Best score lives on your device.

## Develop

Vite + TypeScript (strict) + PixiJS v8, same stack as Bloom.
Edit `src/`; `index.html` + `bundle/` at this folder's root
are built output committed for GitHub Pages.

```sh
npm install
npm run build        # vite build -> dist/ -> deploy root
npm run check        # verify committed output matches src/
npm run typecheck
npm run test:unit    # bun
npm run test:e2e     # Playwright, isolated profile
node tests/screenshots.cjs   # 390x844 + desktop review shots
```

See `AGENTS.md` for rules and `ARCHITECTURE.md` for the
module map.
