# AGENTS.md — 3D Game Development Rules

## Tech Stack & Architecture
- **Chosen stack (web):** Three.js + React Three Fiber (R3F) + Rapier3D (`@react-three/rapier`, WASM). Instant play in any browser via URL, no downloads; R3F declarative components (`<Player />`, `<Collectible />`, `<Terrain />`) keep AI-agent edits isolated instead of one massive script.
- **Desktop alternative:** Godot 4.3+ (GDScript or C#), Godot/Jolt physics, `CharacterBody3D`, built-in `WorldEnvironment`, Godot CLI headless screenshots. Only if a native build is explicitly wanted.
- **Helpers:** `@react-three/drei` for `.glb` loading, HDRI skies (`<Environment />`), camera bounds. Post-processing via `@react-three/postprocessing` (Bloom, SMAA, tone mapping). Audio via Howler.js or Web Audio API spatial sound.
- **First-person controls:** PointerLockControls + custom capsule collider on desktop; Rapier capsule prevents kids getting stuck on geometry. Add forgiving coyote time (jump slightly after leaving a ledge) and magnetic item pickups.
- **Controls & accessibility:** WASD + arrow keys, Spacebar jump, click-and-drag camera fallback if a child struggles with Pointer Lock. Touch is primary for this project (Bujji plays on iPad): hold-drag joystick, big JUMP/USE targets, drag-to-aim; never require pointer lock on touch devices.
- **Color & lighting:** warm, vibrant Poly Haven HDRIs with `ACESFilmicToneMapping` so realistic textures look inviting and bright, never dark or gritty.
- **Asset optimization:** run `gltf-transform` or use `useGLTF` with Draco compression so realistic models load in under 2 seconds.
- **Asset Format:** `.glb` / `.gltf` with embedded PBR textures (Albedo, Normal, Roughness, Metalness) and `.hdr` / `.exr` environment maps.
- **Directory Structure:**
  - `/src/` — Core game loop, physics, input, and entity controllers
  - `/public/assets/models/` — Downloaded open-source 3D models
  - `/public/assets/textures/` — PBR texture sets and HDRIs
  - `/public/assets/MANIFEST.md` — Log every downloaded asset, source URL, and license

## Realistic Asset Rules (Strict)
1. **No Primitive Placeholders:** Never build characters, vehicles, foliage, or architecture out of raw boxes/spheres unless explicitly asked for a blockout.
2. **Open-Source Realistic Sources Only:** When an asset is needed, search and download CC0 / permissive open-source PBR assets from:
   - **Poly Haven** (`polyhaven.com`) — Photoscanned 3D models, PBR materials, and HDRI skies (CC0)
   - **ambientCG** (`ambientcg.com`) — Seamless PBR surface textures (CC0)
   - **Objaverse / Smithsonian 3D** — High-detail scanned real-world objects (CC0 / CC-BY)
   - **ToxSam Open-Source 3D Registry** (`github.com/ToxSam/open-source-3D-assets`) — Agent-indexed CC0 GLB registry
3. **Rendering & Realism Standards:**
   - Enable tone mapping (`ACESFilmicToneMapping`), physically correct lighting, and soft shadow maps.
   - Apply an `.hdr` environment map for realistic reflections and ambient lighting.
   - Verify model scale (1 unit = 1 meter) and normalize origin points to the base of each mesh before adding colliders.

## Realistic Animal & Character Rules
1. **Format & Compression:** Always store animals as `.glb` in `/public/assets/models/animals/`. Compress large textures (>2K) using `gltf-transform resize --width 1024 --height 1024` so kids' browsers load fast.
2. **Real-World Scale (1 unit = 1 meter):**
   - Adult African Elephant: ~`3.2m` shoulder height
   - Baby Elephant: ~`1.2m` shoulder height
   - Normalize bounding box so `y = 0` sits directly at the bottom of the feet.
3. **Animation & Rigging (`@react-three/drei`):**
   - Inspect embedded `animations` clips via `useAnimations(animations, group)` on load.
   - Default to smooth cross-faded `Idle` and `Walk` loops (`fadeIn(0.3)`), and play `Eat` or `Trumpet` when the player interacts.
   - If a realistic `.glb` is static (unrigged), add subtle procedural breathing/head-sway motion via `useFrame` or auto-rig it before import.
4. **Kid-Friendly Colliders:** Use a simplified capsule or box collider (`@react-three/rapier`) around the animal's torso rather than a heavy trimesh collider so the first-person player never snags on tusks or ears.

## Build & Verification Loop
- Implement one feature or system per turn.
- After modifying scene code or importing assets, run the build/lint check and capture a headless browser screenshot (e.g., Playwright) to visually verify lighting, scale, and grounding before finishing.

## Project notes (Friends Versus Monsters, current state Dec 26, 2026)
- Live: https://ganeshks.com/friends-vs-monsters/?v=10 (Three.js vendored locally, no runtime CDN; Blender GLB assets in `assets/`, source in `blender/`).
- Current code is `index.html` + `css/game.css` + `js/main.js`; it does not yet use Rapier3D or the `/src/` + `/public/assets/` layout above. Follow the rules above for new 3D work and refactors; do not break the live game to retrofit in one turn.
- Bujji (8) is the designer: add features only when he and Cookie both like the idea; no full-screen button; no jump scares; no emoji in game UI; do not call him "boss"; do not add buttons he did not ask for.
- Cache: GitHub Pages serves max-age=600. Bump the `?v=` version on every deploy and keep the version guard/self-update check; title screen shows the version.
- Stage files explicitly, never `git add -A` in this repo. Do not touch untracked `assets/media-generation-*.json` or `quoterescue/`.

## Coding Principles (refactor, Dec 26, 2026)
- Strict TypeScript: `strict`, `noUncheckedIndexedAccess`, no `any` (lint-enforced).
- Small single-purpose components/functions; descriptive pronounceable names; named constants, no magic numbers; no flag arguments; explain in code, no redundant comments; no commented-out code.
- Deterministic state: one zustand store (`chapter3/src/store.ts`); frame-loop input in `input.ts`; save format byte-compatible with v10 (same localStorage key).
- One feature per module: stages in `src/stages/`, shared pieces in `src/components/`.
- Gate before deploy: `npm run typecheck && npm run lint && npm run build && npm run test:e2e` in `chapter3/`, plus headless screenshot per stage.
- v10 stays live at `/friends-vs-monsters/` until the refactor passes parity + touch tests at `/friends-vs-monsters/chapter3/` and Bujji playtests it. Only then swap the main URL.
