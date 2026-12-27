# AGENTS.md — 3D Game Development Rules

## Tech Stack & Architecture
- **Engine:** Three.js + Rapier3D (Web) OR Godot 4.3+ (Desktop)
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

## Build & Verification Loop
- Implement one feature or system per turn.
- After modifying scene code or importing assets, run the build/lint check and capture a headless browser screenshot (e.g., Playwright) to visually verify lighting, scale, and grounding before finishing.

## Project notes (Friends Versus Monsters, current state Dec 26, 2026)
- Live: https://ganeshks.com/friends-vs-monsters/?v=10 (Three.js vendored locally, no runtime CDN; Blender GLB assets in `assets/`, source in `blender/`).
- Current code is `index.html` + `css/game.css` + `js/main.js`; it does not yet use Rapier3D or the `/src/` + `/public/assets/` layout above. Follow the rules above for new 3D work and refactors; do not break the live game to retrofit in one turn.
- Bujji (8) is the designer: add features only when he and Cookie both like the idea; no full-screen button; no jump scares; no emoji in game UI; do not call him "boss"; do not add buttons he did not ask for.
- Cache: GitHub Pages serves max-age=600. Bump the `?v=` version on every deploy and keep the version guard/self-update check; title screen shows the version.
- Stage files explicitly, never `git add -A` in this repo. Do not touch untracked `assets/media-generation-*.json` or `quoterescue/`.
