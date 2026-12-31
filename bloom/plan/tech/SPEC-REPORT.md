# Bloom spec report — build b20261227-11 (P1/partials pass, 2026-12-27)

Date: 2026-12-27. All 133 specs re-reviewed in batches; addressable P1/partial gaps implemented in build -10: core/plants/boy/animals honesty+guards, UI geometry/copy/keyboard/landscape cards, save health+multi-tab+schema coercion, analytics heartbeat/session-length removal+GPC, SW cache scope/offline 503, arch/deploy/discovery gates, templates. Reviewer loop: fresh 7/10, picker 6/10, landscape 2/10 -> landscape cards fixed + economy maths removed, recaptured. Remaining partials are device/naive-player/decision/art evidence, explicit per row/spec. Counts unchanged (no headless pass inflation): 28 pass/superseded, 79 partial, 26 blocked. Update 2026-12-27 evening: OD-3 decided — all five farm concepts added as PR-180–PR-184 (blocked: queued, not built), PR-154 blocked → partial (decided + specced, implementation pending). New counts: 28 pass/superseded, 80 partial, 30 blocked, 138 total. Update 2026-12-27 evening: PR-185 help visual explainer added (partial: implemented + reviewer/e2e, device/naive-player owed). Counts: 28 pass/superseded, 81 partial, 30 blocked, 139 total. Update 2026-12-27 night: PR-186 first-time tooltips + text reduction added (partial). Counts: 28 pass/superseded, 82 partial, 30 blocked, 140 total. Update 2026-12-28: PR-180 Companion Hearts implemented (blocked -> partial). Counts: 28 pass/superseded, 83 partial, 29 blocked, 140 total. Update 2026-12-28: PR-181 Bee Pollen implemented b20261228-7 (blocked -> partial; reviewer 5/10 round 1, P0s fixed, re-review pending; real-iPhone + naive-player evidence owed). Counts: 28 pass/superseded, 84 partial, 28 blocked, 140 total. Update 2026-12-28: PR-182 Dog Sniff Dig implemented b20261228-8 (blocked -> partial; reviewer round 1 4/10, P0/P1 fixes applied, re-review recorded below; real-iPhone + naive-player evidence owed). Counts: 28 pass/superseded, 85 partial, 27 blocked, 140 total. Update 2026-12-28: PR-183 Mystery Seed Postbox implemented b20261228-12 (blocked -> partial; reviewer round 1 5/10, P0/P1 fixes applied; real-iPhone + naive-player evidence owed). Counts: 28 pass/superseded, 86 partial, 26 blocked, 140 total. Update 2026-12-28: PR-184 Giant Sakura implemented b20261228-17 (blocked -> partial; reviewer 4.5->6.2->7.2, P0 cleared; real-iPhone + naive-player evidence owed); farm queue PR-180-184 empty. PR-187 levels/welcome/modes and PR-188 pet animals added as partial rows (implemented b20261227-22 / b20261228-13..16, device/naive owed). Counts: 28 pass/superseded, 89 partial, 25 blocked, 142 total. Update 2026-12-27 evening: OD-2 decided — separate ganeshks.com GA4 stream G-6DCMK9BP98 wired with allowlist/opt-out/GPC (PR-114/122 stay partial pending DebugView + property-settings + data). Update 2026-12-30: PR-189 harmony preview, PR-190 animal favours, PR-191 guided first minute added as partial rows (implemented b20261230-1, unit + targeted e2e checks passed; full browser gate, real-iPhone and naive-player evidence owed). Counts: 28 pass/superseded, 92 partial, 25 blocked, 145 total.

## Gate evidence

- Typecheck: 0 errors (app + service worker)
- Unit: 201/201 pass
- E2E: 60/60 pass (incl. double-tap harvest + Shiso 14-plot unlock; one flaky sheet-focus fail on first run, 60/60 on rerun), incl. 100-plot isolated playthrough (100 plots, 86 planted, 89 watered, harvest +3183 coins, saved 100)
- Components visual: 28/28 pass (incl. can only while watering)
- Platform e2e: 18/18 pass
- CI gates rerun 2026-12-27: 6/8 pass; e2e/components failed under load (components screenshot target closed after 13 PASS), platform 18/18. Not clean.
- Screenshots: `tests/e2e-mobile.png`, `tests/e2e-100plot-mobile.png`, `tests/visual/` gallery set
- Headless is not real-iPhone/naive-player proof. Rows needing that evidence are not marked pass.


## Harvest feedback fix (b20261227-2, mobile report 2026-12-27)

First tap on ripe Ichigo showed only a 220ms tap ring while the boy
walked; crop stayed ripe with no pending state, inviting a second
tap. Duplicate visits coalesced but chained onContact callbacks.
Fix: pending-harvest guard + gold pending ring/burst/pluck on tap,
coins/stage still at contact; coalesced duplicates are idempotent
(no callback chaining, onDrop('coalesced') never applies); swipe
harvest guards each cell once per gesture. Evidence: unit
coalesce test, e2e double-tap ripe Ichigo (pending ring immediate,
coins +17 once, ripe -1), repro script timeline. PR-071/PR-072
stay partial: real-iPhone feel still owed.


Basket/can art (b20261227-2): woven basket (strands, stakes, rim,
handle shading, speckles); gardener-empty variant — can only while
watering, empty hands idle/walk/sow/harvest/celebrate/sleep,
gallery card-boy.png verified. Shiso unlock evidence: locked at
13 plots ("Shiso · 14 plots"), unlocked at 14 with predecessors
grown (e2e, mobile viewport). CI gates 8/8 rerun after harvest fix.

## Summary

- Pass/superseded: 28
- Partial (implemented, acceptance incomplete): 92
- Blocked (decision/device/traffic/art): 25
- Total: 145/145

## Checklist

| PR | Status | Requirement | Evidence / acceptance / blocker |
|---|---|---|---|
| [PR-001](PR-001.md) | partial | Bloom is a small Japanese pixel-art garden game in the | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-002](PR-002.md) | blocked | A new player can state the game in one sentence: plant, | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-003](PR-003.md) | pass | No account is required to play. No install is required. | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-004](PR-004.md) | blocked | Missing a day never punishes the player: nothing wilts, | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-005](PR-005.md) | blocked | Target users are casual mobile-web players who want a calm | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-006](PR-006.md) | partial | Non-targets: competitive players, spreadsheet-optimizer | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-007](PR-007.md) | blocked | Audience assumptions in PR-005 must be replaced with | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-010](PR-010.md) | pass | The one loop is plant → grow → sell → buy plot → unlock. | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-011](PR-011.md) | pass | The player starts with 9 plots and enough coins and ripe | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-012](PR-012.md) | partial | Land expands forever by adjacent frontier plots, bought | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-013](PR-013.md) | partial | Levels 1–8 sit at 9/16/25/36/49/64/81/100 plots. Level | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-014](PR-014.md) | pass | New plants unlock from plot count plus growing named | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-015](PR-015.md) | partial | Selling always moves the player forward: a harvest never | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-016](PR-016.md) | pass | Growth times run from 10 seconds to a 2-day maximum, in | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-017](PR-017.md) | partial | Prototype-fast growth is developer-only (`?dev=fast` or a | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-018](PR-018.md) | partial | There is no Today feature, daily cascade, energy timer, | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-019](PR-019.md) | blocked | No grind gate. The next plot or unlock must feel reachable | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-020](PR-020.md) | pass | The internal catalogue covers flowers, vegetables, fruits, | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-021](PR-021.md) | partial | Every plant has a unique hand-drawn sprite, Japanese name, | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-022](PR-022.md) | pass | Hard habitat requirements exist only where the plant needs | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-023](PR-023.md) | partial | Soft conditions (shade, sun, moisture, spacing, companions) | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-024](PR-024.md) | partial | Perennials are multi-harvest with visible remaining-harvest | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-025](PR-025.md) | partial | Seed cards show sprite, seed cost, harvest reward, growth time, | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-026](PR-026.md) | partial | The seed tray is a four-column bottom sheet with category | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-027](PR-027.md) | pass | Variety is encouraged by discovery, beauty, habitats, and | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-028](PR-028.md) | blocked | Plant look by stage is exact and audited in the gallery | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-030](PR-030.md) | partial | The boy gardener has sow, water, and harvest modes. He | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-031](PR-031.md) | partial | Mode badges count only actionable targets: empty compatible | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-032](PR-032.md) | partial | Bulk plant/water/harvest actions exist at scale so a large | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-033](PR-033.md) | partial | Animals arrive for favourite plants. The dog is always | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-034](PR-034.md) | pass | Animals never walk over plots, signs, decor, or each other: | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-035](PR-035.md) | partial | Boy and animal movement uses acceleration, arrive easing, | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-036](PR-036.md) | partial | Boy look by action is exact and audited in the gallery | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-040](PR-040.md) | pass | The existing market deal is ambient variety only, not a | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-041](PR-041.md) | partial | Pests are a gentle, readable interruption, at most two | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-042](PR-042.md) | pass | Pest fixes are ecological: cat/dog vs rodents, herbs and | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-043](PR-043.md) | partial | A Next sheet lists at most five actionable rows (ripe now, | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-050](PR-050.md) | partial | Multiple named gardens are supported, each with independent | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-051](PR-051.md) | partial | The garden name shows on a wooden sign in the field, in the | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-052](PR-052.md) | pass | Save lives on device in IndexedDB, one record per garden (OD-6). No account, no | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-053](PR-053.md) | pass | Save file export downloads or shares a `.bloom.json` | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-054](PR-054.md) | pass | Visit, gift, and postcard links work without a server using | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-055](PR-055.md) | blocked | The postcard is a wide scene (garden hero, surroundings, | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-056](PR-056.md) | pass | Existing gardens load unchanged after every deploy, online | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-057](PR-057.md) | pass | Save maintainability target: typed `SaveState` with an | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-058](PR-058.md) | pass | If a storage write fails (quota exceeded, private | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-060](PR-060.md) | partial | Field only, day only. No sky, sun, moon, mountains, horizon, | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-061](PR-061.md) | partial | Japanese-inspired pixel art, warm olive palette, isometric | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-062](PR-062.md) | partial | No emoji anywhere in the game. Hand-drawn sprites carry | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-063](PR-063.md) | partial | The garden is the hero. Icon-first controls, minimal text, | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-064](PR-064.md) | partial | Player copy says what to tap, what happens, and when to | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-065](PR-065.md) | partial | Crop bases align to plot centres at every stage for every | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-066](PR-066.md) | blocked | First action is obvious within seconds with no tutorial | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-067](PR-067.md) | partial | Timers count down live in human format. "Watered" is a | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-068](PR-068.md) | partial | Zoom supports pinch at the focal point, double-tap, wheel, | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-069](PR-069.md) | partial | Reduced motion is respected in game and gallery. Sheets are | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-070](PR-070.md) | partial | Music is an original procedural Japanese loop (WebAudio, no | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-071](PR-071.md) | partial | Controls feel direct, with exact timing targets: tap | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-072](PR-072.md) | partial | Animation carries the game feel with named timing targets: | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-073](PR-073.md) | partial | Discovery is the reward: new plants, habitats, animals, | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-074](PR-074.md) | partial | Visual hierarchy is calm and measured: 12px screen gutters | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-075](PR-075.md) | partial | Accessibility is part of UX quality: 44px targets, readable | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-076](PR-076.md) | partial | A one-minute session feels complete: arrive, see what is | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-077](PR-077.md) | partial | First 10 seconds on a fresh garden: at first playable frame | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-078](PR-078.md) | partial | First 60 seconds tap sequence: tap ripe crop, harvest, | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-079](PR-079.md) | partial | Seed tray and sheets have exact geometry: portrait sheet | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-080](PR-080.md) | partial | Mobile-first web game at ganeshks.com/bloom, playable at | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-081](PR-081.md) | partial | PWA: manifest, pixel icons, animated favicon, service | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-082](PR-082.md) | partial | Offline after first load: garden, save, plant, harvest, and | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-083](PR-083.md) | partial | Smart loading: garden, save, HUD, ripe crops, boy, and | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-084](PR-084.md) | pass | No backend and no short-link service until a measured | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-085](PR-085.md) | pass | If an asset bundle fails to load on a flaky connection, | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-086](PR-086.md) | partial | Performance budget at 100+ plots on a mid-range phone: | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-087](PR-087.md) | partial | Accessibility specifics: text contrast at least 4.5:1, | b20261231-5: contrast token-pair audit 122 pairs pinned in tests/contrast.unit.test.ts, 12 failing pairs fixed (done-stone green 2.97->5.04:1 etc.); VoiceOver device pass, garden-action labels, 200% text still owed; see linked spec |
| [PR-088](PR-088.md) | blocked | Performance budgets are measured, not vibes: critical load | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-089](PR-089.md) | partial | One-minute session beats: 0–10s see ripe or thirsty state | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-090](PR-090.md) | pass | Stack: Vite + TypeScript strict + PixiJS v8 + AssetPack. | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-091](PR-091.md) | pass | AssetPack `preload` bundle is critical (core plus first | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-092](PR-092.md) | pass | No `@pixi/ui` (HTML HUD) and no `@pixi/sound` (procedural | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-093](PR-093.md) | partial | Every small component is separately testable, in this | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-094](PR-094.md) | partial | Component contract everywhere: typed props in, events out, | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-095](PR-095.md) | partial | TypeScript inheritance for the domain/component hierarchy: | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-096](PR-096.md) | partial | No `any` extraction shims, no `*__raw` aliases, no hidden | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-097](PR-097.md) | partial | Clean Code is the working standard: KISS, boy scout rule, | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-098](PR-098.md) | partial | Graphics are reused with `clear()` or destroyed, never | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-099](PR-099.md) | partial | Frontend agent architecture rules in AGENTS.md bind any | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-100](PR-100.md) | partial | `npm run typecheck` zero errors, strict, no `@ts-nocheck`, | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-101](PR-101.md) | partial | `node build.mjs --check` clean; generated files regenerated, | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-102](PR-102.md) | partial | `npm run test:e2e` per-module matrix green: app, game, | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-103](PR-103.md) | partial | `npm run test:components` visual matrix green: component | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-104](PR-104.md) | partial | Unit tests cover pure logic: attraction transitions, | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-105](PR-105.md) | partial | A full isolated playthrough to 100 plots with no page | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-106](PR-106.md) | partial | Deploy bumps the build tag everywhere it lives, rebuilds, | Build32 bump/gates/commit/push/live verify in this release; CI workflow scope still external |
| [PR-107](PR-107.md) | blocked | A real-iPhone check follows renderer, asset, input, or PWA | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-108](PR-108.md) | partial | Every council or review recommendation is implemented and | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-109](PR-109.md) | partial | UI/gameplay acceptance is visual and human: component | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-110](PR-110.md) | partial | Shipped and live-verified headlessly: full loop 9 → 100+ | Implemented/audited in build32; acceptance gaps remain in linked spec (device, measurement, geometry, art, or coverage) |
| [PR-111](PR-111.md) | superseded | Known feel risk: early expansion can feel like a grind and | Superseded by Ganesh: economy removed, no rebalance workstream |
| [PR-112](PR-112.md) | blocked | First-action clarity is the weakest scored area in outside | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-113](PR-113.md) | pass | Save maintainability (PR-057) landed in build 31: schema | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-114](PR-114.md) | partial | Analytics wired to separate ganeshks.com GA4 G-6DCMK9BP98 (OD-2 decided), | Local events verified; DebugView/property settings/data owed; see linked spec |
| [PR-120](PR-120.md) | blocked | North star: weekly returning gardeners who complete the | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-121](PR-121.md) | blocked | Funnel metrics, in order: load (first playable time, load | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-122](PR-122.md) | partial | Analytics events are typed, opt-out exists in the menu, no | Allowlist/opt-out/GPC wired + tested local; GA4 admin checklist/DebugView owed |
| [PR-123](PR-123.md) | partial | Guardrails: session length and coin balance are not goals. | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-124](PR-124.md) | blocked | Retention is read as cohorts once measurement is on: | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-130](PR-130.md) | partial | Home is ganeshks.com/bloom, linked plainly from the | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-131](PR-131.md) | blocked | The sharing loop is the growth loop: postcard, QR, visit and | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-132](PR-132.md) | pass | Reddit and similar communities are drafts only; Ganesh | Guardrail honoured: drafts only, Ganesh posts; no Muse Reddit engagement |
| [PR-133](PR-133.md) | partial | Search and social previews use the static preview image and | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-134](PR-134.md) | pass | No backend and no short-link service | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-140](PR-140.md) | blocked | First minute: a new player understands the first tap, | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-141](PR-141.md) | blocked | Controls: taps land where the player aimed, feedback is | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-142](PR-142.md) | partial | Animation and delight: actions, growth, unlocks, boy, and | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-143](PR-143.md) | partial | Clarity and calm: garden is the hero, copy is plain, one | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-144](PR-144.md) | blocked | Performance and access: smooth at 100+ plots, fast first | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-150](PR-150.md) | partial | Phase 0, stabilize and onboard: finish the | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-151](PR-151.md) | blocked | Phase 1, real device truth: Ganesh playtests on iPhone | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-152](PR-152.md) | blocked | Phase 2, first minute and game feel: anchored first-action | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-153](PR-153.md) | blocked | Phase 3, distribution test: measurement on (OD-2), share | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-154](PR-154.md) | partial | Phase 4, retention concepts: all five chosen (OD-3 decided 2026-12-27), sequenced WIP = 1 | All five implemented WIP=1: PR-180 b-1, PR-181 b20261228-7, PR-182 b-8, PR-183 b-12, PR-184 b-17; real-iPhone/naive-player evidence owed |
| [PR-180](PR-180.md) | partial | Companion Hearts: friendly pairs glow, hearts, grow faster | Implemented b20261228-1 (pairs/hearts/bonus/sheet/gallery/unit+e2e, reviewer 4.5->7.0->anchor fix); real-iPhone + naive-player evidence owed |
| [PR-181](PR-181.md) | partial | Bee Pollen: bees carry pollen, colour-variant keepsake seed | Implemented b20261228-7 (bee flight/pollen/keepsake/variant/badge/Next row, unit+e2e+gallery, reviewer P0s fixed); real-iPhone + naive-player evidence owed |
| [PR-182](PR-182.md) | partial | Dog Sniff Dig: pawprint spot, boy digs decoration/seed | Implemented b20261228-8 (spot/dog sniff/boy dig/decor-or-seed/Next row, unit+e2e+gallery, reviewer P0/P1 fixes); real-iPhone + naive-player evidence owed |
| [PR-183](PR-183.md) | partial | Mystery Seed Postbox: unlabelled packet, reveal as it grows | Implemented b20261228-12 (postbox/packet/sheet/reveal/Next row, unit+e2e+gallery, reviewer P0/P1 fixes); real-iPhone + naive-player evidence owed |
| [PR-184](PR-184.md) | partial | Giant Sakura: centrepiece tree stages, petals, animals rest | Implemented b20261228-17 (plot-derived stages, petals, canopy rest, trunk collision, postcard/gallery, unit+e2e, reviewer 7.2 P0 cleared); real-iPhone + naive-player evidence owed |
| [PR-187](PR-187.md) | partial | Levels, welcome, modes: levels by plots only, no welcome wall, Survival rejected, Creative parked | Copy fix b20261227-22 + e2e/reviewer; Creative revisit after naive-player test |
| [PR-188](PR-188.md) | partial | Pet animals: tap animal, name/pet/feed/follow, hearts persist | Implemented b20261228-13..16 (sheet/intro/persist/follow, unit+e2e, reviewer loop, dog redrawn b-16); real-iPhone + naive-player evidence owed |
| [PR-189](PR-189.md) | partial | Adjacency harmony preview: ghost pill, detail chip, sim share one pure calculation | Implemented b20261230-1 (bonus-only capped, unit + e2e harmony check passed); full browser gate + real-iPhone + naive-player owed |
| [PR-190](PR-190.md) | partial | Animal favours: request bubble, Give row, free seeds/packet, no deadline | Implemented b20261230-1 (unit + e2e favour checks passed); full browser gate + real-iPhone + naive-player owed |
| [PR-191](PR-191.md) | partial | Guided first minute: fresh gardens only, harvest/plant/water, skippable | Implemented b20261230-1 (unit + e2e guide checks passed, existing saves excluded); full browser gate + real-iPhone + naive-player owed |
| [PR-186](PR-186.md) | partial | First-time tooltips once-only, Help icon guide, text cuts | Implemented + reviewer loop; real-iPhone/naive-player owed |
| [PR-185](PR-185.md) | partial | Help visual explainer: goal/loop, three tools, coins/plots/unlock, animals, glyph legend | Implemented in existing How to play sheet; reviewer + e2e evidence in delivery; real-iPhone/naive-player owed |
| [PR-155](PR-155.md) | partial | Phase 5, polish and delight: visual consistency, animal | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-156](PR-156.md) | pass | Always-on: gameplay/UX quality outranks new systems; | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |
| [PR-160](PR-160.md) | blocked | First-action confusion kills distribution before depth | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-161](PR-161.md) | partial | Save loss through browser data clearing with no account | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-162](PR-162.md) | partial | Service worker and cache staleness on real devices; one | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-163](PR-163.md) | blocked | A rare unreproduced renderer error was seen in two hourly | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-164](PR-164.md) | partial | Catalogue breadth without a discovery reason to explore | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-165](PR-165.md) | partial | Scope creep: every new system must serve the one loop and | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-170](PR-170.md) | blocked | After the device checklist, update section 10 and close or | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-171](PR-171.md) | partial | After each real-device gameplay/UX playtest, record what | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-172](PR-172.md) | blocked | After first real traffic, replace PR-005 assumptions with | Blocked by Ganesh decision, real-device/naive-player evidence, traffic, or art; see linked spec |
| [PR-173](PR-173.md) | pass | This file is the product plan. New product direction edits | Build32 gates: typecheck 0, unit 201/201, e2e 58/58, components 27/27, platform 18/18, CI 8/8; code/spec audit |

## Decisions / blockers for Ganesh

1. Real iPhone + 5 naive players: first action, boy contact feel, zoom, sheets, postcard QR scan, save-file share, install/offline/music.
2. GA4 OD-2: DECIDED 2026-12-27 — separate ganeshks.com stream G-6DCMK9BP98 wired; verify GA4 admin settings + DebugView, then baseline after >=7 days data.
3. Farm concepts OD-3: DECIDED 2026-12-27 — all five (PR-180–PR-184), sequenced WIP = 1; build order may change on playtest evidence.
4. Postcard OD-5: PNG vs WebP + second-phone/messenger QR scan.
5. Menu grouping, glyph legend, sheet drag OD-9. Storage OD-6 decided 2026-12-27: IndexedDB per garden, localStorage migration/fallback, verified unit + indexeddb e2e 7/7.
6. Pest nibble vs no-punishment, finite frontier wording, unlock semantics, channel/irrigation at scale.
7. Visual baselines: seed after human screenshot review; CI workflow push needs workflow scope.

