# Asset manifest — Friends Versus Monsters refactor

Every downloaded asset: source URL, license, author. Approved sources
only (AGENTS.md): Poly Haven, ambientCG, Objaverse/Smithsonian 3D,
ToxSam registry. Textures resized to 1024 with gltf-transform, WebP
texture compression, geometry simplified where noted. No Draco (its
decoder would be a runtime CDN dependency).

## Downloaded realistic animals (Objaverse, CC-BY)
Objaverse dataset: https://huggingface.co/datasets/allenai/objaverse
Original models on Sketchfab by the named authors; CC-BY 4.0 requires
attribution — this file is that attribution.

| File | Model | Author | License | Objaverse UID | Size after optimize | Rigged |
|---|---|---|---|---|---|---|
| models/animals/elephant.glb | Elephant animation | dinomaster | CC-BY | f12b8be631134bbdbbf78abab1f08f86 | 816 KB | Yes, 1 clip (CINEMA_4D_Principal), skin |
| models/animals/cat.glb | Cat v1.0 | rhcreations | CC-BY | 7239efeec7104dc3af46a8842a66aec0 | 1,098 KB (simplified 0.35) | Clip present, no skin; procedural sway used |
| models/animals/dog.glb | Dog V1 L2 Model | Mohan355634gh | CC-BY | 85229c525ded401ca3a1456e1f238758 | 463 KB | No; procedural breathing/hop |
| models/animals/penguin.glb | Black-footed Penguin | crecord | CC-BY | d0007d3494154dcc9f5e3b9e4f602673 | 499 KB (simplified 0.4) | No; procedural |
| models/animals/fish.glb | Fish Animated | Pidele | CC-BY | 665ab73155a44d91908519d84e5fd002 | 271 KB | Yes, 1 clip (Take 001), skin |

Scale: normalized in code to real metres (baby elephant 1.2 m shoulder),
y=0 at feet, capsule colliders in shop pens, no colliders while following.

## No licensed realistic model found (kept best existing, plainly)
- Owl: Objaverse owls are statues/carvings (23-53 MB scans); Poly Haven
  has no animals. Kept existing Blender `models/animals/owl.glb` (114 KB).
- Coati: no coati in Objaverse LVIS / Poly Haven / ToxSam. Procedural
  shaped model in `src/components/ProceduralPet.tsx` (v10 look).
- Dragon: fantasy; no friendly realistic CC0/CC-BY dragon in approved
  sources. Procedural shaped model, sparkle puffs, no fire.
- Turtle: Smithsonian CC0 tortoise is a skeleton specimen (scary for a
  kid, 8 MB). Kept friendly procedural turtle in lagoon/museum.
- Monsters/king/police/hero/house/tree/vault/props: existing Blender
  GLBs from v10 (`friends-vs-monsters/blender/`), copied unchanged.

## Environment
| File | Source | License | Size |
|---|---|---|---|
| textures/sky.hdr | Poly Haven "Kloppenheim 06 Pure Sky" 1k, https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/kloppenheim_06_puresky_1k.hdr | CC0 | 1.2 MB |
| chapter2-keyart.jpg | Generated for this game Dec 25, 2026 (existing asset) | Project-owned | 244 KB |

## Chapter 3 shaped models (Dec 26, 2026)
Sled boat, ice cream truck, Gummy's house, police station, abandoned
building, pine trees, driver/policeman/parents figures: shaped
procedural geometry in `src/stages/chapter3.tsx`. No CC0/CC-BY
realistic model was downloaded for these in this build; Gummy uses
the existing realistic penguin GLB above. Replace with licensed
models when sourced; log them here first.

## Gummy's house textures (Dec 27, 2026, Bujji: "make the house realistic")
Poly Haven photoscanned PBR textures, CC0. Downloaded 1k diffuse /
normal (OpenGL) / roughness JPGs, resized to 512 and converted to
WebP (368 KB total for all 15 maps) in `textures/house/`.
Source pattern: https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/<id>/<id>_<map>_1k.jpg
Asset pages: https://polyhaven.com/a/<id>

| Texture set | Used for |
|---|---|
| weathered_plank_siding | House walls, gables, front door |
| rustic_stone_wall | Foundation, fireplace, chimney |
| red_slate_roof_tiles_01 | Pitched roof |
| snow_02 | Snow roof blanket, snowy ground |
| wood_floor | Interior floors, stairs, porch, table |

House geometry/furniture (sofa, beds, kitchen, fireplace, stairs
railing, chimney smoke) is shaped in `src/stages/gummyHouse.tsx`
with the CC0 materials above; no licensed furniture model was
downloaded in this build. Gameplay colliders/waypoints unchanged.

## Chapter 4 Park Clown props (Dec 28, 2026)
No new downloads. Clown, monsters, cartoon bomb, tunnel, car,
spaceship, kayak, buoys and park play equipment are shaped in
`src/stages/chapter4.tsx` (no licensed model sourced this build,
same plain logging as Chapter 3 truck/sled/house). Elephant and
trees reuse the licensed models above.
