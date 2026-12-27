# Bloom tech specs

One technical spec per product requirement for PR-001–PR-173 (ids are sparse by design in the PRD). Source: [../PRODUCT-REQUIREMENTS.md](../PRODUCT-REQUIREMENTS.md).

Priority (2026-12-26, Ganesh): great gameplay and UX first. Economy
balancing, monetization, coin sinks, and economy simulation are out
of scope; coins are only the simple progress token in the core loop.
Specs PR-006, PR-015, PR-018, PR-025, PR-027, PR-040, PR-041,
PR-111, PR-140–PR-144, PR-152, PR-155, PR-164, and PR-171 were
reframed in the PRD on 2026-12-26; where a spec below still describes
economy/monetization work, the PRD wins and the spec is to be
reconciled on next touch (several were under concurrent improvement
when the priority changed, so they were not edited here).

Gemini UI/gameplay review: [GEMINI-UI-GAMEPLAY.md](GEMINI-UI-GAMEPLAY.md) (model `gemini-3.5-flash-lite`, disposition included).

Shared context for every spec: [../../AGENTS.md](../../AGENTS.md) (Bloom rules), [../../../AGENTS.md](../../../AGENTS.md) (all ganeshks projects), [../../ARCHITECTURE.md](../../ARCHITECTURE.md) (module map). Component pattern: types first, pure logic with injected time/state, controller-owned runtime, thin adapters, inheritance for domain hierarchy with composition inside Pixi views, clean teardown, e2e + visual test per component.

## 1. Vision and users

- [PR-001](PR-001.md) — Bloom is a small Japanese pixel-art garden game in the browser
- [PR-002](PR-002.md) — A new player can state the game in one sentence
- [PR-003](PR-003.md) — No account is required to play
- [PR-004](PR-004.md) — Missing a day never punishes the player
- [PR-005](PR-005.md) — Target users are casual mobile-web players who want a calm minute
- [PR-006](PR-006.md) — Non-targets
- [PR-007](PR-007.md) — Audience assumptions in PR-005 must be replaced with observed players after the first re…
## 2. Core loop

- [PR-010](PR-010.md) — The one loop is plant → grow → sell → buy plot → unlock
- [PR-011](PR-011.md) — The player starts with 9 plots and enough coins and ripe crops to complete sell → buy → …
- [PR-012](PR-012.md) — Land expands forever by adjacent frontier plots, bought only from the BUY PLOT sign
- [PR-013](PR-013.md) — Levels 1–8 sit at 9/16/25/36/49/64/81/100 plots
- [PR-014](PR-014.md) — New plants unlock from plot count plus growing named previous-tier plants
- [PR-015](PR-015.md) — Selling always moves the player forward
- [PR-016](PR-016.md) — Growth times run from 10 seconds to a 2-day maximum, in named tiers
- [PR-017](PR-017.md) — Prototype-fast growth is developer-only (`?dev=fast` or a local dev flag), never enabled…
- [PR-018](PR-018.md) — There is no Today feature, daily cascade, energy timer, or appointment mechanic
- [PR-019](PR-019.md) — No grind gate
## 3. Plants, habitats, and science

- [PR-020](PR-020.md) — The internal catalogue covers flowers, vegetables, fruits, herbs, trees, and water plants
- [PR-021](PR-021.md) — Every plant has a unique hand-drawn sprite, Japanese name, English gloss, seed cost, sel…
- [PR-022](PR-022.md) — Hard habitat requirements exist only where the plant needs them
- [PR-023](PR-023.md) — Soft conditions (shade, sun, moisture, spacing, companions) give bonuses or slower growt…
- [PR-024](PR-024.md) — Perennials are multi-harvest with visible remaining-harvest pips and a regrow countdown,…
- [PR-025](PR-025.md) — Seed cards show sprite, seed cost, sell price, growth time, and condition/animal badges,…
- [PR-026](PR-026.md) — The seed tray is a four-column bottom sheet with category rail, ghost search/filter butt…
- [PR-027](PR-027.md) — Variety encouraged by discovery, never penalties
## 4. Boy, animals, surprises, and pests

- [PR-030](PR-030.md) — The boy gardener has sow, water, and harvest modes
- [PR-031](PR-031.md) — Mode badges count only actionable targets
- [PR-032](PR-032.md) — Bulk plant/water/harvest actions exist at scale so a large garden stays a small number o…
- [PR-033](PR-033.md) — Animals arrive for favourite plants
- [PR-034](PR-034.md) — Animals never walk over plots, signs, decor, or each other
- [PR-035](PR-035.md) — Boy and animal movement uses acceleration, arrive easing, gait synced to speed, and idle…
- [PR-040](PR-040.md) — Market deal is ambient variety only, no FOMO
- [PR-041](PR-041.md) — Pests are a gentle, readable interruption
- [PR-042](PR-042.md) — Pest fixes are ecological
- [PR-043](PR-043.md) — A Next sheet lists at most five actionable rows (ripe now, ripe soon, tomorrow, next plo…
## 5. Gardens, sharing, and save

- [PR-050](PR-050.md) — Multiple named gardens are supported, each with independent save, name, coins, and plots
- [PR-051](PR-051.md) — The garden name shows on a wooden sign in the field, in the menu, on the postcard, and i…
- [PR-052](PR-052.md) — Save lives on device in `localStorage` JSON
- [PR-053](PR-053.md) — Save file export downloads or shares a `
- [PR-054](PR-054.md) — Visit, gift, and postcard links work without a server using compressed client encoding
- [PR-055](PR-055.md) — The postcard is a wide scene (garden hero, surroundings, boy, resident dog, present anim…
- [PR-056](PR-056.md) — Existing gardens load unchanged after every deploy, online and offline
- [PR-057](PR-057.md) — Save maintainability target
- [PR-058](PR-058.md) — Storage-write failure warns and offers export
## 6. UX and art

- [PR-060](PR-060.md) — Field only, day only
- [PR-061](PR-061.md) — Japanese-inspired pixel art, warm olive palette, isometric ground, upright sprites, flat…
- [PR-062](PR-062.md) — No emoji anywhere in the game
- [PR-063](PR-063.md) — The garden is the hero
- [PR-064](PR-064.md) — Player copy says what to tap, what happens, and when to come back
- [PR-065](PR-065.md) — Crop bases align to plot centres at every stage for every plant
- [PR-066](PR-066.md) — First action is obvious within seconds with no tutorial wall
- [PR-067](PR-067.md) — Timers count down live in human format
- [PR-068](PR-068.md) — Zoom supports pinch at the focal point, double-tap, wheel, and visible +/− buttons, from…
- [PR-069](PR-069.md) — Reduced motion is respected in game and gallery
- [PR-070](PR-070.md) — Music is an original procedural Japanese loop (WebAudio, no audio assets) with a persist…
- [PR-071](PR-071.md) — Controls feel direct
- [PR-072](PR-072.md) — Animation carries game feel
- [PR-073](PR-073.md) — Discovery is the reward
- [PR-074](PR-074.md) — Calm visual hierarchy
- [PR-075](PR-075.md) — Accessibility is UX quality
- [PR-076](PR-076.md) — One-minute session feels complete
- [PR-077](PR-077.md) — First 10 seconds
- [PR-078](PR-078.md) — First 60 seconds tap sequence
- [PR-079](PR-079.md) — Seed tray and sheet geometry
## 7. Platform, loading, and offline

- [PR-080](PR-080.md) — Mobile-first web game at ganeshks
- [PR-081](PR-081.md) — PWA
- [PR-082](PR-082.md) — Offline after first load
- [PR-083](PR-083.md) — Smart loading
- [PR-084](PR-084.md) — No backend and no short-link service until a measured trigger fires
- [PR-085](PR-085.md) — Asset-bundle failure retry/fallback
- [PR-086](PR-086.md) — Performance and memory budget at 100+ plots
- [PR-087](PR-087.md) — Accessibility specifics
- [PR-088](PR-088.md) — Measured performance budgets
- [PR-089](PR-089.md) — One-minute session and return screen
## 8. Technology and component architecture

- [PR-090](PR-090.md) — Stack
- [PR-091](PR-091.md) — AssetPack `preload` bundle is critical (core plus first plant tier)
- [PR-092](PR-092.md) — No `@pixi/ui` (HTML HUD) and no `@pixi/sound` (procedural WebAudio) until a real need ap…
- [PR-093](PR-093.md) — Every small component is separately testable, in this shape
- [PR-094](PR-094.md) — Component contract everywhere
- [PR-095](PR-095.md) — TypeScript inheritance for the domain/component hierarchy
- [PR-096](PR-096.md) — No `any` extraction shims, no `*__raw` aliases, no hidden runtime state on catalogue or …
- [PR-097](PR-097.md) — Clean Code is the working standard
- [PR-098](PR-098.md) — Graphics are reused with `clear()` or destroyed, never leaked through `removeChildren()`
- [PR-099](PR-099.md) — Frontend agent architecture rules in AGENTS
## 9. Testing and quality gates

- [PR-100](PR-100.md) — `npm run typecheck` zero errors, strict, no `@ts-nocheck`, no new `any`
- [PR-101](PR-101.md) — `node build
- [PR-102](PR-102.md) — `npm run test
- [PR-103](PR-103.md) — `npm run test
- [PR-104](PR-104.md) — Unit tests cover pure logic
- [PR-105](PR-105.md) — A full isolated playthrough to 100 plots with no page errors passes before deploy, inclu…
- [PR-106](PR-106.md) — Deploy bumps the build tag everywhere it lives, rebuilds, commits only Bloom files stage…
- [PR-107](PR-107.md) — A real-iPhone check follows renderer, asset, input, or PWA changes
- [PR-108](PR-108.md) — Every council or review recommendation is implemented and verified item by item, or expl…
- [PR-109](PR-109.md) — Visual and human UI/gameplay acceptance
## 10. Current state and known weak points

- [PR-110](PR-110.md) — Shipped and live-verified headlessly
- [PR-111](PR-111.md) — Pacing feel risk, not an economy project
- [PR-112](PR-112.md) — First-action clarity is the weakest scored area in outside reviews
- [PR-113](PR-113.md) — Save state works but PR-057 maintainability is planned or in flight, not landed at build…
- [PR-114](PR-114.md) — Analytics plumbing exists with an empty GA4 measurement id, so nothing is sent
## 11. Metrics

- [PR-120](PR-120.md) — North star
- [PR-121](PR-121.md) — Funnel metrics, in order
- [PR-122](PR-122.md) — Analytics events are typed, opt-out exists in the menu, no personal data, no save data, …
- [PR-123](PR-123.md) — Guardrails
- [PR-124](PR-124.md) — Retention read as cohorts, never appointment mechanics
## 12. Distribution

- [PR-130](PR-130.md) — Home is ganeshks
- [PR-131](PR-131.md) — The sharing loop is the growth loop
- [PR-132](PR-132.md) — Reddit and similar communities are drafts only
- [PR-133](PR-133.md) — Search and social previews use the static preview image and plain human metadata
- [PR-134](PR-134.md) — No paid acquisition, no backend, and no short-link service until share or scan failure i…
## 13. Gameplay and UX quality gates

- [PR-140](PR-140.md) — First minute understood unaided
- [PR-141](PR-141.md) — Controls land where aimed
- [PR-142](PR-142.md) — Animation and delight on a real phone
- [PR-143](PR-143.md) — Clarity and calm, no FOMO or punishment
- [PR-144](PR-144.md) — Performance and access
## 14. Roadmap

- [PR-150](PR-150.md) — Phase 0, stabilize
- [PR-151](PR-151.md) — Phase 1, real device truth
- [PR-152](PR-152.md) — Phase 2, first minute and game feel
- [PR-153](PR-153.md) — Phase 3, distribution test
- [PR-154](PR-154.md) — Phase 4, one retention concept chosen by Ganesh (OD-3) from the council candidates
- [PR-155](PR-155.md) — Phase 5, polish and delight
- [PR-156](PR-156.md) — Always-on
## 15. Risks

- [PR-160](PR-160.md) — First-action confusion kills distribution before depth matters
- [PR-161](PR-161.md) — Save loss through browser data clearing with no account recovery
- [PR-162](PR-162.md) — Service worker and cache staleness on real devices
- [PR-163](PR-163.md) — A rare unreproduced renderer error was seen in two hourly playtest runs
- [PR-164](PR-164.md) — Catalogue breadth without a discovery reason
- [PR-165](PR-165.md) — Scope creep
## 17. Review cadence

- [PR-170](PR-170.md) — After the device checklist, update section 10 and close or carry each item honestly
- [PR-171](PR-171.md) — Record each gameplay/UX playtest
- [PR-172](PR-172.md) — After first real traffic, replace PR-005 assumptions with observed players and set numer…
- [PR-173](PR-173.md) — This file is the only plan document
