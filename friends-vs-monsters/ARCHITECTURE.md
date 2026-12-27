# ARCHITECTURE.md — Friends Versus Monsters

## Two builds
- v10 (live): `index.html` + `css/game.css` + `js/main.js`, vanilla
  Three.js, Blender GLBs in `assets/`. Stays live until refactor parity.
- Refactor (playtest): `chapter3/`, Vite + strict TypeScript + React
  Three Fiber + drei + Rapier3D (`@react-three/rapier`) + zustand.
  Live at `/friends-vs-monsters/chapter3/`; Chapter 3 plugs in here.
  Source in `chapter3/src/`, built `chapter3/index.html` + `chapter3/assets/`
  committed (bloom precedent), relative base, version guard in build.mjs.

## Module map (chapter3/src)
- `constants.ts` — every named constant: prices, rewards, speeds, paths.
- `save.ts` — save format byte-compatible with v10 (`friends-vs-monsters-v1`),
  sanitize/self-heal, restart. Migration = same key, no conversion.
- `store.ts` — one deterministic zustand store: save, stage, objective,
  toast, hearts, king speech, interactables. Persist on every patch.
- `input.ts` — frame-loop input (joystick/keys/camera) + player position.
- `components/Player.tsx` — Rapier capsule, coyote jump, camera-relative move.
- `components/CameraRig.tsx` — drag look + follow; first-person stages.
- `components/Hud.tsx` — touch joystick/JUMP/USE, title, pause, chapters, restart.
- `components/Pets.tsx` — elephant + owned pets follow formation, no colliders.
- `components/AnimalModel.tsx` — GLB scale/ground normalize, Idle/Walk
  crossfade via useAnimations, procedural breathing when unrigged.
- `components/Model.tsx`, `Terrain.tsx`, `Collectible.tsx` (magnetic),
  `Interactables.tsx` (proximity + USE dispatch + floating label).
- `stages/chapter1.tsx` — world, shop, fight, home, inside, bank.
- `stages/chapter2.tsx` — island, temple, chase, lagoon, museum, boss.
- `stages/scenery.tsx` — trees, signs, wall runs.
- Chapter 3: add `stages/chapter3.tsx` + stage name; design is Bujji's.

## State flow
HUD/keyboard -> input.ts -> Player (Rapier) -> playerPosition ->
camera/pets/interactables/collectibles. Stage components register
interactables and set objective/counter in the store; USE dispatches
the nearest interactable. Save patches persist immediately.

## Assets
`chapter3/public/assets/` copied to build output. Models in
`models/`, animals in `models/animals/`, HDRI in `textures/`.
Every downloaded asset logged in `public/assets/MANIFEST.md`.
1 unit = 1 m; baby elephant 1.2 m shoulder; y=0 at feet;
capsule/box colliders only, never trimesh.
