# Bloom tech specs

One detailed engineering spec per product requirement. Coverage: **139/139** PR ids in [../PRODUCT-REQUIREMENTS.md](../PRODUCT-REQUIREMENTS.md) (ids sparse by design), each mapped below to its PRD line and spec file. Detail standard (2026-12-26, Ganesh): boy/plant-level for every component/aspect — exact px/ms/%/states/copy/interfaces/data/errors/tests/acceptance, current-vs-target gaps, alternatives/risks/sources, every number labelled measured/current/target/proposed. Audit build b20261226-31 unless a spec says otherwise.

Priority: great gameplay and UX first. Economy balancing, monetization, coin sinks, and economy simulation are out of scope; coins are only the simple progress token in the core loop. Where an older spec passage conflicts with the PRD, the PRD wins.

Reviews: [GEMINI-UI-GAMEPLAY.md](GEMINI-UI-GAMEPLAY.md), [GEMINI-PRODUCT-REVIEW.md](GEMINI-PRODUCT-REVIEW.md) (economy material superseded). Shared context: [../../AGENTS.md](../../AGENTS.md), [../../../AGENTS.md](../../../AGENTS.md), [../../ARCHITECTURE.md](../../ARCHITECTURE.md). Component pattern: types first, pure logic with injected time/state, controller-owned runtime, thin adapters, inheritance for domain hierarchy with composition inside Pixi views, clean teardown, e2e + visual test per component.

## Coverage matrix (PRD line → spec)

### 1. Vision and users

- [PR-001](PR-001.md) — PRD L26 · spec 154 lines · Bloom is a small Japanese pixel-art garden game in the
- [PR-002](PR-002.md) — PRD L28 · spec 141 lines · A new player can state the game in one sentence: plant,
- [PR-003](PR-003.md) — PRD L30 · spec 148 lines · No account is required to play. No install is required.
- [PR-004](PR-004.md) — PRD L31 · spec 141 lines · Missing a day never punishes the player: nothing wilts,
- [PR-005](PR-005.md) — PRD L33 · spec 145 lines · Target users are casual mobile-web players who want a calm
- [PR-006](PR-006.md) — PRD L38 · spec 141 lines · Non-targets: competitive players, spreadsheet-optimizer
- [PR-007](PR-007.md) — PRD L41 · spec 140 lines · Audience assumptions in PR-005 must be replaced with
### 2. Core loop

- [PR-010](PR-010.md) — PRD L46 · spec 155 lines · The one loop is plant → grow → sell → buy plot → unlock.
- [PR-011](PR-011.md) — PRD L48 · spec 155 lines · The player starts with 9 plots and enough coins and ripe
- [PR-012](PR-012.md) — PRD L50 · spec 154 lines · Land expands forever by adjacent frontier plots, bought
- [PR-013](PR-013.md) — PRD L52 · spec 144 lines · Levels 1–8 sit at 9/16/25/36/49/64/81/100 plots. Level
- [PR-014](PR-014.md) — PRD L54 · spec 159 lines · New plants unlock from plot count plus growing named
- [PR-015](PR-015.md) — PRD L57 · spec 152 lines · Selling always moves the player forward: a harvest never
- [PR-016](PR-016.md) — PRD L60 · spec 151 lines · Growth times run from 10 seconds to a 2-day maximum, in
- [PR-017](PR-017.md) — PRD L63 · spec 141 lines · Prototype-fast growth is developer-only (`?dev=fast` or a
- [PR-018](PR-018.md) — PRD L66 · spec 146 lines · There is no Today feature, daily cascade, energy timer,
- [PR-019](PR-019.md) — PRD L69 · spec 241 lines · No grind gate. The next plot or unlock must feel reachable
### 3. Plants, habitats, and science

- [PR-020](PR-020.md) — PRD L76 · spec 207 lines · The internal catalogue covers flowers, vegetables, fruits,
- [PR-021](PR-021.md) — PRD L79 · spec 196 lines · Every plant has a unique hand-drawn sprite, Japanese name,
- [PR-022](PR-022.md) — PRD L82 · spec 223 lines · Hard habitat requirements exist only where the plant needs
- [PR-023](PR-023.md) — PRD L85 · spec 232 lines · Soft conditions (shade, sun, moisture, spacing, companions)
- [PR-024](PR-024.md) — PRD L88 · spec 225 lines · Perennials are multi-harvest with visible remaining-harvest
- [PR-025](PR-025.md) — PRD L92 · spec 222 lines · Seed cards show sprite, seed cost, harvest reward, growth time,
- [PR-026](PR-026.md) — PRD L97 · spec 212 lines · The seed tray is a four-column bottom sheet with category
- [PR-027](PR-027.md) — PRD L100 · spec 202 lines · Variety is encouraged by discovery, beauty, habitats, and
- [PR-028](PR-028.md) — PRD L103 · spec 246 lines · Plant look by stage is exact and audited in the gallery
### 4. Boy, animals, surprises, and pests

- [PR-030](PR-030.md) — PRD L139 · spec 122 lines · The boy gardener has sow, water, and harvest modes. He
- [PR-031](PR-031.md) — PRD L143 · spec 118 lines · Mode badges count only actionable targets: empty compatible
- [PR-032](PR-032.md) — PRD L147 · spec 116 lines · Bulk plant/water/harvest actions exist at scale so a large
- [PR-033](PR-033.md) — PRD L150 · spec 118 lines · Animals arrive for favourite plants. The dog is always
- [PR-034](PR-034.md) — PRD L153 · spec 112 lines · Animals never walk over plots, signs, decor, or each other:
- [PR-035](PR-035.md) — PRD L156 · spec 110 lines · Boy and animal movement uses acceleration, arrive easing,
- [PR-036](PR-036.md) — PRD L159 · spec 192 lines · Boy look by action is exact and audited in the gallery
- [PR-040](PR-040.md) — PRD L188 · spec 110 lines · The existing market deal is ambient variety only, not a
- [PR-041](PR-041.md) — PRD L193 · spec 110 lines · Pests are a gentle, readable interruption, at most two
- [PR-042](PR-042.md) — PRD L197 · spec 110 lines · Pest fixes are ecological: cat/dog vs rodents, herbs and
- [PR-043](PR-043.md) — PRD L200 · spec 106 lines · A Next sheet lists at most five actionable rows (ripe now,
### 5. Gardens, sharing, and save

- [PR-050](PR-050.md) — PRD L207 · spec 270 lines · Multiple named gardens are supported, each with independent
- [PR-051](PR-051.md) — PRD L210 · spec 235 lines · The garden name shows on a wooden sign in the field, in the
- [PR-052](PR-052.md) — PRD L214 · spec 258 lines · Save lives on device in `localStorage` JSON. No account, no
- [PR-053](PR-053.md) — PRD L218 · spec 279 lines · Save file export downloads or shares a `.bloom.json`
- [PR-054](PR-054.md) — PRD L226 · spec 261 lines · Visit, gift, and postcard links work without a server using
- [PR-055](PR-055.md) — PRD L230 · spec 242 lines · The postcard is a wide scene (garden hero, surroundings,
- [PR-056](PR-056.md) — PRD L235 · spec 273 lines · Existing gardens load unchanged after every deploy, online
- [PR-057](PR-057.md) — PRD L238 · spec 278 lines · Save maintainability target: typed `SaveState` with an
- [PR-058](PR-058.md) — PRD L247 · spec 327 lines · If a storage write fails (quota exceeded, private
### 6. UX and art

- [PR-060](PR-060.md) — PRD L255 · spec 198 lines · Field only, day only. No sky, sun, moon, mountains, horizon,
- [PR-061](PR-061.md) — PRD L257 · spec 200 lines · Japanese-inspired pixel art, warm olive palette, isometric
- [PR-062](PR-062.md) — PRD L261 · spec 178 lines · No emoji anywhere in the game. Hand-drawn sprites carry
- [PR-063](PR-063.md) — PRD L263 · spec 207 lines · The garden is the hero. Icon-first controls, minimal text,
- [PR-064](PR-064.md) — PRD L268 · spec 189 lines · Player copy says what to tap, what happens, and when to
- [PR-065](PR-065.md) — PRD L271 · spec 188 lines · Crop bases align to plot centres at every stage for every
- [PR-066](PR-066.md) — PRD L275 · spec 207 lines · First action is obvious within seconds with no tutorial
- [PR-067](PR-067.md) — PRD L279 · spec 198 lines · Timers count down live in human format. "Watered" is a
- [PR-068](PR-068.md) — PRD L282 · spec 202 lines · Zoom supports pinch at the focal point, double-tap, wheel,
- [PR-069](PR-069.md) — PRD L285 · spec 225 lines · Reduced motion is respected in game and gallery. Sheets are
- [PR-070](PR-070.md) — PRD L289 · spec 208 lines · Music is an original procedural Japanese loop (WebAudio, no
- [PR-071](PR-071.md) — PRD L291 · spec 209 lines · Controls feel direct, with exact timing targets: tap
- [PR-072](PR-072.md) — PRD L300 · spec 204 lines · Animation carries the game feel with named timing targets:
- [PR-073](PR-073.md) — PRD L309 · spec 194 lines · Discovery is the reward: new plants, habitats, animals,
- [PR-074](PR-074.md) — PRD L317 · spec 194 lines · Visual hierarchy is calm and measured: 12px screen gutters
- [PR-075](PR-075.md) — PRD L326 · spec 197 lines · Accessibility is part of UX quality: 44px targets, readable
- [PR-076](PR-076.md) — PRD L332 · spec 185 lines · A one-minute session feels complete: arrive, see what is
- [PR-077](PR-077.md) — PRD L337 · spec 181 lines · First 10 seconds on a fresh garden: at first playable frame
- [PR-078](PR-078.md) — PRD L348 · spec 185 lines · First 60 seconds tap sequence: tap ripe crop, harvest,
- [PR-079](PR-079.md) — PRD L356 · spec 198 lines · Seed tray and sheets have exact geometry: portrait sheet
### 7. Platform, loading, and offline

- [PR-080](PR-080.md) — PRD L370 · spec 182 lines · Mobile-first web game at ganeshks.com/bloom, playable at
- [PR-081](PR-081.md) — PRD L375 · spec 194 lines · PWA: manifest, pixel icons, animated favicon, service
- [PR-082](PR-082.md) — PRD L380 · spec 172 lines · Offline after first load: garden, save, plant, harvest, and
- [PR-083](PR-083.md) — PRD L383 · spec 162 lines · Smart loading: garden, save, HUD, ripe crops, boy, and
- [PR-084](PR-084.md) — PRD L386 · spec 150 lines · No backend and no short-link service until a measured
- [PR-085](PR-085.md) — PRD L391 · spec 172 lines · If an asset bundle fails to load on a flaky connection,
- [PR-086](PR-086.md) — PRD L396 · spec 162 lines · Performance budget at 100+ plots on a mid-range phone:
- [PR-087](PR-087.md) — PRD L401 · spec 158 lines · Accessibility specifics: text contrast at least 4.5:1,
- [PR-088](PR-088.md) — PRD L412 · spec 157 lines · Performance budgets are measured, not vibes: critical load
- [PR-089](PR-089.md) — PRD L422 · spec 158 lines · One-minute session beats: 0–10s see ripe or thirsty state
### 8. Technology and component architecture

- [PR-090](PR-090.md) — PRD L434 · spec 167 lines · Stack: Vite + TypeScript strict + PixiJS v8 + AssetPack.
- [PR-091](PR-091.md) — PRD L438 · spec 169 lines · AssetPack `preload` bundle is critical (core plus first
- [PR-092](PR-092.md) — PRD L443 · spec 153 lines · No `@pixi/ui` (HTML HUD) and no `@pixi/sound` (procedural
- [PR-093](PR-093.md) — PRD L445 · spec 153 lines · Every small component is separately testable, in this
- [PR-094](PR-094.md) — PRD L455 · spec 187 lines · Component contract everywhere: typed props in, events out,
- [PR-095](PR-095.md) — PRD L459 · spec 158 lines · TypeScript inheritance for the domain/component hierarchy:
- [PR-096](PR-096.md) — PRD L466 · spec 161 lines · No `any` extraction shims, no `*__raw` aliases, no hidden
- [PR-097](PR-097.md) — PRD L470 · spec 151 lines · Clean Code is the working standard: KISS, boy scout rule,
- [PR-098](PR-098.md) — PRD L477 · spec 158 lines · Graphics are reused with `clear()` or destroyed, never
- [PR-099](PR-099.md) — PRD L482 · spec 168 lines · Frontend agent architecture rules in AGENTS.md bind any
### 9. Testing and quality gates

- [PR-100](PR-100.md) — PRD L495 · spec 141 lines · `npm run typecheck` zero errors, strict, no `@ts-nocheck`,
- [PR-101](PR-101.md) — PRD L497 · spec 140 lines · `node build.mjs --check` clean; generated files regenerated,
- [PR-102](PR-102.md) — PRD L499 · spec 148 lines · `npm run test:e2e` per-module matrix green: app, game,
- [PR-103](PR-103.md) — PRD L503 · spec 176 lines · `npm run test:components` visual matrix green: component
- [PR-104](PR-104.md) — PRD L511 · spec 157 lines · Unit tests cover pure logic: attraction transitions,
- [PR-105](PR-105.md) — PRD L515 · spec 158 lines · A full isolated playthrough to 100 plots with no page
- [PR-106](PR-106.md) — PRD L518 · spec 141 lines · Deploy bumps the build tag everywhere it lives, rebuilds,
- [PR-107](PR-107.md) — PRD L523 · spec 135 lines · A real-iPhone check follows renderer, asset, input, or PWA
- [PR-108](PR-108.md) — PRD L525 · spec 147 lines · Every council or review recommendation is implemented and
- [PR-109](PR-109.md) — PRD L527 · spec 187 lines · UI/gameplay acceptance is visual and human: component
### 10. Current state and known weak points

- [PR-110](PR-110.md) — PRD L539 · spec 141 lines · Shipped and live-verified headlessly: full loop 9 → 100+
- [PR-111](PR-111.md) — PRD L543 · spec 198 lines · Known feel risk: early expansion can feel like a grind and
- [PR-112](PR-112.md) — PRD L548 · spec 138 lines · First-action clarity is the weakest scored area in outside
- [PR-113](PR-113.md) — PRD L551 · spec 145 lines · Save maintainability (PR-057) landed in build 31: schema
- [PR-114](PR-114.md) — PRD L555 · spec 152 lines · Analytics plumbing exists with an empty GA4 measurement id,
### 11. Metrics

- [PR-120](PR-120.md) — PRD L561 · spec 122 lines · North star: weekly returning gardeners who complete the
- [PR-121](PR-121.md) — PRD L563 · spec 125 lines · Funnel metrics, in order: load (first playable time, load
- [PR-122](PR-122.md) — PRD L573 · spec 130 lines · Analytics events are typed, opt-out exists in the menu, no
- [PR-123](PR-123.md) — PRD L576 · spec 126 lines · Guardrails: session length and coin balance are not goals.
- [PR-124](PR-124.md) — PRD L579 · spec 280 lines · Retention is read as cohorts once measurement is on:
### 12. Distribution

- [PR-130](PR-130.md) — PRD L586 · spec 111 lines · Home is ganeshks.com/bloom, linked plainly from the
- [PR-131](PR-131.md) — PRD L589 · spec 125 lines · The sharing loop is the growth loop: postcard, QR, visit and
- [PR-132](PR-132.md) — PRD L594 · spec 113 lines · Reddit and similar communities are drafts only; Ganesh
- [PR-133](PR-133.md) — PRD L596 · spec 116 lines · Search and social previews use the static preview image and
- [PR-134](PR-134.md) — PRD L598 · spec 117 lines · No backend and no short-link service
### 13. Gameplay and UX quality gates

- [PR-140](PR-140.md) — PRD L606 · spec 114 lines · First minute: a new player understands the first tap,
- [PR-141](PR-141.md) — PRD L608 · spec 114 lines · Controls: taps land where the player aimed, feedback is
- [PR-142](PR-142.md) — PRD L611 · spec 114 lines · Animation and delight: actions, growth, unlocks, boy, and
- [PR-143](PR-143.md) — PRD L614 · spec 114 lines · Clarity and calm: garden is the hero, copy is plain, one
- [PR-144](PR-144.md) — PRD L617 · spec 114 lines · Performance and access: smooth at 100+ plots, fast first
### 14. Roadmap

- [PR-150](PR-150.md) — PRD L627 · spec 125 lines · Phase 0, stabilize and onboard: finish the
- [PR-151](PR-151.md) — PRD L636 · spec 124 lines · Phase 1, real device truth: Ganesh playtests on iPhone
- [PR-152](PR-152.md) — PRD L644 · spec 133 lines · Phase 2, first minute and game feel: anchored first-action
- [PR-153](PR-153.md) — PRD L650 · spec 120 lines · Phase 3, distribution test: measurement on (OD-2), share
- [PR-154](PR-154.md) — PRD L657 · spec 121 lines · Phase 4, retention concepts: all five chosen by Ganesh (OD-3 decided 2026-12-27), sequenced WIP = 1
- [PR-180](PR-180.md) — PRD L671 · spec 114 lines · Companion Hearts: friendly neighbouring pairs glow, hearts, grow faster
- [PR-181](PR-181.md) — PRD L676 · spec 112 lines · Bee Pollen: bees carry pollen, colour-variant keepsake seed
- [PR-182](PR-182.md) — PRD L680 · spec 112 lines · Dog Sniff Dig: pawprint spot, boy digs decoration/seed, waits patiently
- [PR-183](PR-183.md) — PRD L684 · spec 112 lines · Mystery Seed Postbox: unlabelled packet by sign, reveal as it grows
- [PR-184](PR-184.md) — PRD L688 · spec 112 lines · Giant Sakura: centrepiece tree stages, petals, animals rest beneath
- [PR-186](PR-186.md) — First-time tooltips once-only + text reduction, Help icon guide from catalogue
- [PR-185](PR-185.md) — PRD L696 · spec 86 lines · Help visual explainer: goal/loop, three tools, coins/plots/unlock, animals, glyph legend
- [PR-188](PR-188.md) — Pet animals: tap to name/pet/feed/follow, icon-only sheet, intro card once
- [PR-189](PR-189.md) — Adjacency harmony preview: one pure calculation, ghost pill + detail chip + sim, bonus only
- [PR-190](PR-190.md) — Animal favours: request bubble + Give row, free seeds/packet, no deadline
- [PR-191](PR-191.md) — Guided first minute: fresh gardens only, harvest/plant/water, skippable
- [PR-155](PR-155.md) — PRD L700 · spec 114 lines · Phase 5, polish and delight: visual consistency, animal
- [PR-156](PR-156.md) — PRD L705 · spec 117 lines · Always-on: gameplay/UX quality outranks new systems;
### 15. Risks

- [PR-160](PR-160.md) — PRD L711 · spec 118 lines · First-action confusion kills distribution before depth
- [PR-161](PR-161.md) — PRD L713 · spec 122 lines · Save loss through browser data clearing with no account
- [PR-162](PR-162.md) — PRD L716 · spec 123 lines · Service worker and cache staleness on real devices; one
- [PR-163](PR-163.md) — PRD L719 · spec 123 lines · A rare unreproduced renderer error was seen in two hourly
- [PR-164](PR-164.md) — PRD L722 · spec 127 lines · Catalogue breadth without a discovery reason to explore
- [PR-165](PR-165.md) — PRD L725 · spec 120 lines · Scope creep: every new system must serve the one loop and
### 17. Review cadence

- [PR-170](PR-170.md) — PRD L752 · spec 115 lines · After the device checklist, update section 10 and close or
- [PR-171](PR-171.md) — PRD L754 · spec 121 lines · After each real-device gameplay/UX playtest, record what
- [PR-172](PR-172.md) — PRD L756 · spec 115 lines · After first real traffic, replace PR-005 assumptions with
- [PR-173](PR-173.md) — PRD L758 · spec 117 lines · This file is the product plan. New product direction edits
