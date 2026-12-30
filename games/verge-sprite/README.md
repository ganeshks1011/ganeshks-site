# VERGE Sprite

Fork of VERGE (games/verge/ at v20261228-35, 2026-12-29) where the
hero is pre-rendered multi-pose Cookie-on-Vespa sprites instead of
the TRELLIS 3D GLB hero. The 3D road/scene, gameplay systems,
levels, modifiers, share links and autoplay are forked code that
now evolves independently: no import from ../verge. Unlisted and
noindex while the gameplay loop runs.

Live: https://ganeshks.com/games/verge-sprite/

Hero poses (src/assets/rider-*.webp, forked assets):
- rider-left: rear ride pose, mirrored per heading
- rider-lean / rider-skid: cross-faded through the turn arc
- rider-sad-rear: fall / game over
- rider-celebrate-rear: finish / star
Canvas fallback uses rider-ride / rider-sad / rider-celebrate.

Identifiers are distinct from VERGE: build tag vsYYYYMMDD-N,
save key verge-sprite:save, canonical/og/share URLs point at
/games/verge-sprite/, debug surface window.__vergeSprite.

## Develop

```sh
npm install
npm run typecheck
npm run test:unit   # bun test
npm run build       # vite -> dist -> index.html + bundle/
npm run check       # fail if committed output is stale
npm run test:e2e    # Playwright, 390x844
node tests/screenshots.cjs <outDir> <prefix>
```

Edit src/ only. Built index.html + bundle/ are committed because
GitHub Pages serves the folder directly. dist/ and node_modules/
are gitignored. The shared three-perf kit
(../../../../shared/three-perf) is still imported, as in VERGE;
it is not part of games/verge/.

Goal loop evidence: ../../loop/verge-sprite-gameplay/
