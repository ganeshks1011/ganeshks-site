# VERGE

One tap turns a rolling ember along a folding ridge. Ride the
edge for points, or fall trying.

Live: https://ganeshks.com/games/verge/

- Levels: 100 finite seeded ridges with a finish arch. Completing
  a level unlocks the next. Surprises unlock as levels rise:
  edge sparks, narrow spine, slick stone, tempo pads, crumbling
  ridge, wind, fork, sliding bridge, portal pair, lantern dark.
- Endless: difficulty rises one level every three turns, to 100.
- Daily: one shared seed per date, local streak.
- Share: every run carries its seed. A challenge link loads the
  identical ridge, the score to beat, and a flag where the sender
  fell.

Stack: plain Canvas 2D + TypeScript strict + Vite, no game
framework (see `plan/FRAMEWORK.md`). Council record in
`plan/COUNCIL.md`, reviewer loop in `plan/REVIEW.md`.

## Develop

```sh
npm run typecheck
npm run test:unit   # bun test
npm run build       # vite -> dist -> index.html + bundle/
npm run check       # fail if committed output is stale
npm run test:e2e    # Playwright, 390x844
node tests/screenshots.cjs
```

Edit `src/` only. Built `index.html` + `bundle/` are committed
because GitHub Pages serves the folder directly. `dist/` and
`node_modules/` are gitignored.

## Architecture

- `src/config/` tuning numbers, decade palettes, build tag.
- `src/core/` types, seeded RNG, math.
- `src/systems/` pure rules: levels, modifier registry, track
  generation, support physics, scoring. No DOM, canvas, clock or
  storage; RNG and dt are injected. Unit-tested.
- `src/game/` controller state machine, typed events.
- `src/render/` Canvas isometric renderer; reads a snapshot,
  owns camera, particles, trail, palette easing.
- `src/ui/` DOM HUD, panels, share links.
- `src/input/`, `src/audio/` pointer/keyboard parity, procedural
  WebAudio.
- `src/save/` schema-versioned, validated localStorage record.
- `src/app/` wiring and the `?dev=1` test surface.

Adding a surprise: one entry in `src/systems/modifiers.ts`
(unlock, weight, fairness class, physics hooks) plus its render
case in `src/render/renderer.ts`. Generation fairness rules pick
it up from the registry.
