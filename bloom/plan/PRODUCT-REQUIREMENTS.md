# Bloom — Product Requirements

Status: live at https://ganeshks.com/bloom/ (build `b20261226-31`,
2026-12-26; Gemini-reviewed same day, see
[tech/GEMINI-PRODUCT-REVIEW.md](tech/GEMINI-PRODUCT-REVIEW.md)). This is the single product plan
file. Engineering rules live in [../AGENTS.md](../AGENTS.md) and
[../../AGENTS.md](../../AGENTS.md); the module map lives in
[../ARCHITECTURE.md](../ARCHITECTURE.md). If this file and those
disagree on engineering rules, those win and this file gets fixed.

Every requirement is numbered and testable. "Must" means a release
that breaks it does not ship. Open decisions are listed at the end
and are not silently decided by any requirement above them.

## 1. Vision and users

- PR-001. Bloom is a small Japanese pixel-art garden game in the
  browser: open it, tend it for a minute, leave it bigger.
- PR-002. A new player can state the game in one sentence: plant,
  grow, sell ripe crops, buy another plot, unlock something new.
- PR-003. No account is required to play. No install is required.
- PR-004. Missing a day never punishes the player: nothing wilts,
  dies, expires, or is lost.
- PR-005. Target users are casual mobile-web players who want a calm
  minute; cozy farm-game players who bounce off accounts, energy
  timers, ads, and tutorial walls; families and kids on a phone
  browser; and players arriving from a shared postcard, QR code, or
  link.
- PR-006. Non-targets: competitive players, optimizer-first economy
  players, and anyone needing cross-device accounts on day one.
  Features serving only non-targets do not ship.
- PR-007. Audience assumptions in PR-005 must be replaced with
  observed players after the first real traffic (see section 11).

## 2. Core loop

- PR-010. The one loop is plant → grow → sell → buy plot → unlock.
  Every system must serve this loop or wait.
- PR-011. The player starts with 9 plots and enough coins and ripe
  crops to complete sell → buy → plant in the first session.
- PR-012. Land expands forever by adjacent frontier plots, bought
  only from the BUY PLOT sign. Expansion continues past 100 plots.
- PR-013. Levels 1–8 sit at 9/16/25/36/49/64/81/100 plots. Level
  progress is visible in the HUD and tappable for the milestone path.
- PR-014. New plants unlock from plot count plus growing named
  previous-tier plants. Existing saves are grandfathered when unlock
  rules change; no player loses a plant they could already grow.
- PR-015. Selling always profits: sale price is never below seed
  cost plus one coin, after demand caps, market, and pest effects.
- PR-016. Growth times run from 10 seconds to a 2-day maximum, in
  named tiers. A first session completes a harvest; a next-day return
  still finds something ripe.
- PR-017. Prototype-fast growth is developer-only (`?dev=fast` or a
  local dev flag), never enabled for real players, and excluded from
  analytics.
- PR-018. There is no Today feature, daily cascade, energy timer, or
  appointment mechanic. Market FOMO (PR-040) is the only FOMO.
- PR-019. Every price reduction (demand cap, pest nibble, market)
  is calculated so the final sale price still obeys the PR-015
  floor of seed cost plus one coin. The floor wins over the
  percentage, and the plant sheet shows the floored price.

## 3. Plants, habitats, and science

- PR-020. The internal catalogue covers flowers, vegetables, fruits,
  herbs, trees, and water plants. The catalogue count is internal
  only and is never shown to the player.
- PR-021. Every plant has a unique hand-drawn sprite, Japanese name,
  English gloss, seed cost, sell price, growth tier, condition line,
  and sprout/young/ripe stages. No two plants share a sprite.
- PR-022. Hard habitat requirements exist only where the plant needs
  them: pond, paddy, or irrigation channel. Rice is paddy-only;
  edamame grows on normal soil.
- PR-023. Soft conditions (shade, sun, moisture, spacing, companions)
  give bonuses or slower growth, never failure. Science is shown as
  a plain bonus line, not a lecture.
- PR-024. Perennials are multi-harvest with visible remaining-harvest
  pips and a regrow countdown, then rest. A resting plot offers
  plant again, choose another seed, and clear soil with undo.
  Clearing preserves plot type (soil, pond, paddy, channel).
- PR-025. Seed cards show sprite, seed cost, sell price, growth time,
  and condition/animal badges, with no plant-name text. Name and
  gloss appear in the selected detail, search, and accessibility
  labels. The detail shows buy → sell and profit before planting.
- PR-026. The seed tray is a four-column bottom sheet with category
  rail, ghost search/filter buttons, and a selected-detail strip.
  Locked plants are findable by search and say what unlocks them.
- PR-027. Demand caps reduce excess sales of one species but never
  below the PR-015 profit floor, and the reduction is explained in
  the harvest result, not hidden.

## 4. Boy, animals, market, and pests

- PR-030. The boy gardener has sow, water, and harvest modes. He
  walks to the target plant, faces travel direction while moving and
  the target while acting, and uses a distinct tool per mode: seed
  packet, watering can, harvest basket.
- PR-031. Mode badges count only actionable targets: empty compatible
  soil for sow, thirsty plants for water, ripe crops for harvest.
  Visible droplets match the water badge. Tapping a droplet in water
  mode waters; in other modes it selects.
- PR-032. Bulk plant/water/harvest actions exist at scale so a large
  garden stays a small number of taps. Bulk actions batch saves: one
  save per action, not per plot.
- PR-033. Animals arrive for favourite plants. The dog is always
  resident, follows the boy sometimes, and deters some pests. Other
  animals stay only while a favourite plant is live growing or ripe.
- PR-034. Animals never walk over plots, signs, decor, or each other:
  collision footprints and steering are required, including sign
  clearance. Animal discovery toasts never clobber a harvest summary.
- PR-035. Boy and animal movement uses acceleration, arrive easing,
  gait synced to speed, and idle behaviours (sniff, graze, sit,
  sleep). No sliding stops, no teleporting except far bulk targets.
- PR-040. Market: one plant at a time, a 20–30 minute deal inside a
  45-minute cycle with a gap. Seed −40% or ripe +50%. The HUD badge
  shows sprite, direction, and a live mm:ss countdown; tapping opens
  a deal sheet with base → deal prices and a plant or harvest
  shortcut. Missing a deal costs nothing.
- PR-041. Pests (rodents, aphids, birds, snails, boar) nibble sale
  value by 10/20/30% over time, at most two active, and never destroy
  a plant. The plant sheet names the pest, the reduced price, and the
  remedy. Fixing before harvest restores value.
- PR-042. Pest fixes are ecological: cat/dog vs rodents, herbs and
  ladybugs vs aphids, scarecrow/deer vs birds, frog vs snails,
  fence/tanuki/dog vs boar. No pesticide mechanic.
- PR-043. A Next sheet lists at most five actionable rows (ripe now,
  ripe soon, tomorrow, next plot, next unlock, animal, request);
  tapping a row jumps to the crop, plot, or level. Requests never
  expire.

## 5. Gardens, sharing, and save

- PR-050. Multiple named gardens are supported, each with independent
  save, name, coins, and plots. Create, rename, duplicate, and delete
  (with confirmation and undo) all work offline.
- PR-051. The garden name shows on a wooden sign in the field, in the
  menu, on the postcard, and in share text. The sign is always
  readable and never behind crops. Names are length-capped and
  sanitized; analytics never records the name.
- PR-052. Save lives on device in `localStorage` JSON. No account, no
  server, $0 infrastructure. Clearing browser site data deletes the
  garden unless exported, and the UI says so plainly where export
  lives.
- PR-053. Save file export downloads or shares a `.bloom.json`
  envelope. Import (file picker, drag/drop, or pasted backup link)
  previews garden name, plots, coins, planted count, and saved date
  before replacing, rejects invalid or non-Bloom files with a plain
  error and untouched state, and keeps an undo/redo of the replaced
  garden across reload. Importing a garden whose name or id
  collides with an existing garden creates a separate garden with a
  uniquified name; it never silently overwrites the existing one.
- PR-054. Visit, gift, and postcard links work without a server using
  compressed client encoding. A visit link carries a privacy snapshot
  only: garden name, land, crops and stages. It never carries coins,
  current seed, gifts, requests, camera, or analytics.
- PR-055. The postcard is a wide scene (garden hero, surroundings,
  boy, resident dog, present animals, name sign) with a QR code that
  opens the visit link. QR decode is verified for small and
  100-plot gardens, and by a real second-phone scan before the
  format changes (see open decision OD-5).
- PR-056. Existing gardens load unchanged after every deploy, online
  and offline. Save fields are never renamed or removed without a
  migration; unknown legacy fields round-trip.
- PR-057. Save maintainability target: typed `SaveState` with an
  explicit schema version; one repository class owns persistence with
  an injected storage adapter (localStorage in game, memory in
  tests); validation and migrations centralized in one schema module
  that every entering save passes through; state replaced through one
  entry point; explicit named errors with player-readable messages,
  never silent catches; legacy keys migrated and removed only after
  the new store persists and reads back valid, with the legacy copy
  kept as fallback if persisting fails.
- PR-058. If a storage write fails (quota exceeded, private
  browsing, storage denied), the game keeps playing in memory,
  shows a non-blocking warning that progress may not be saved, and
  offers an immediate save-file export. Save failure is never
  silent and never blocks play.

## 6. UX and art

- PR-060. Field only, day only. No sky, sun, moon, mountains, horizon,
  night cycle, or backdrop scenery in the game field.
- PR-061. Japanese-inspired pixel art, warm olive palette, isometric
  ground, upright sprites, flat textured soil, no raised beds.
  Original art only; never copy a reference pack, site, name, copy,
  or design.
- PR-062. No emoji anywhere in the game. Hand-drawn sprites carry
  identity, including icons, badges, favicon, and PWA icon.
- PR-063. The garden is the hero. Icon-first controls, minimal text,
  44px minimum touch targets, bottom sheets over popovers, one
  primary indicator per crop, signs above crops. No two visible
  controls do the same job, and no bulk control is shown disabled
  at zero; it appears when its count is actionable.
- PR-064. Player copy says what to tap, what happens, and when to
  come back. Plain, warm, specific, short. No catalogue counts, no
  system totals, no generic polish, no em dashes in player copy.
- PR-065. Crop bases align to plot centres at every stage for every
  plant; empty soil reads as soil, not decking; soil texture and plot
  edges separate each diamond. Alignment is audited in visual tests
  (base x=0, y=+8 from diamond centre).
- PR-066. First action is obvious within seconds with no tutorial
  wall. A new player on a real iPhone taps the right first thing,
  harvests, buys a plot, and plants again without help. This is the
  next-release acceptance test.
- PR-067. Timers count down live in human format. "Watered" is a
  status pill, not a button. Toasts appear immediately, combine
  during multiple actions, and never queue stale messages.
- PR-068. Zoom supports pinch at the focal point, double-tap, wheel,
  and visible +/− buttons, from whole-garden fit to close crop view.
  Pan reaches every edge; signs stay readable at every zoom.
- PR-069. Reduced motion is respected in game and gallery. Sheets are
  real dialogs: focus trap, Escape closes, focus returns, and
  content behind an open sheet is inert to screen readers and
  keyboard. Pass/fail is checked in the component visual matrix.
- PR-070. Music is an original procedural Japanese loop (WebAudio, no
  audio assets) with a persisted toggle and hidden-tab pause.

## 7. Platform, loading, and offline

- PR-080. Mobile-first web game at ganeshks.com/bloom, playable at
  360/390/430px widths and landscape with no horizontal overflow and
  no clipped HUD, cards, or sheets. PWA standalone mode respects
  safe-area insets (notch, dynamic island, home indicator); no
  control sits under them.
- PR-081. PWA: manifest, pixel icons, animated favicon, service
  worker that checks for a new build in the background and applies
  it on next load (one manual open at most, never mid-session),
  install prompt/instructions, optional one-shot ripe and market
  notifications.
- PR-082. Offline after first load: garden, save, plant, harvest, and
  music work offline, including reload at 100 plots. Sharing,
  install, and notifications may require network or browser support.
- PR-083. Smart loading: garden, save, HUD, ripe crops, boy, and
  current seed load before catalogue, animals, music, menu, and share
  code. Seed sheet tap-to-visible target is under 100ms.
- PR-084. No backend and no short-link service until a measured
  trigger fires: real QR scan failure, share/link truncation, gift
  claiming, or cross-device sync need. Preferred future shape is a
  small Cloudflare Worker plus D1 with hash-link fallback, not the
  word-games backend.
- PR-085. If an asset bundle fails to load on a flaky connection,
  the game shows a plain retry state and keeps the save untouched;
  it never renders a half-broken garden or crashes. Critical-bundle
  failure blocks play with retry; deferred-bundle failure degrades
  to fallback sprites until it loads.
- PR-086. Performance budget at 100+ plots on a mid-range phone:
  off-screen plots are culled from rendering, the ticker allocates
  nothing per frame (PR-098), and a 10-minute session shows no
  growing memory trend in profiling. Frame rate is verified on a
  real device (PR-107), not claimed from headless runs.

## 8. Technology and component architecture

- PR-090. Stack: Vite + TypeScript strict + PixiJS v8 + AssetPack.
  Source in `bloom/src/`, source sprites in `bloom/raw-assets/` with
  `{m}` manifest bundles and `{tps}` atlases. Built output is
  committed for GitHub Pages and is never hand-edited.
- PR-091. AssetPack `preload` bundle is critical (core plus first
  plant tier); `gameplay` is idle-deferred. PNG/WebP/AVIF at 1x and
  0.5x, cache-busted names, Pixi Assets manifest loading. Packer trim
  and rotation stay off so icon slicing and crop alignment keep exact
  frames.
- PR-092. No `@pixi/ui` (HTML HUD) and no `@pixi/sound` (procedural
  WebAudio) until a real need appears. No unused dependencies.
- PR-093. Every small component is separately testable, in this
  shape: `core/` base classes and geometry; `state/` pure game state;
  `plants/` catalogue; `garden/components/` soil, crop, frontier,
  signs, pond, paddy, indicators, decor; `characters/` types,
  attraction, obstacles, movement, controllers, boy and animal views;
  `ui/components/` coin pill, level and market badges, mode belt,
  seed card/tray, bottom sheet, toast, menu, zoom; `systems/` growth,
  market, pests, audio, analytics, ambient; `save/` schema,
  repository, codec, share, postcard, file; `scenes/` GardenScene;
  `app/` bootstrap and wiring; `main.ts` bootstrap only.
- PR-094. Component contract everywhere: typed props in, events out,
  own view, `destroy()` removes listeners, timers, and children, no
  global mutation. Pure logic has no DOM, Pixi, storage, or clock;
  time and state are passed in.
- PR-095. TypeScript inheritance for the domain/component hierarchy:
  base classes own lifecycle, subclasses are the domain objects (boy,
  dog, cat and other animals; soil, crop, sign views; UI components).
  Factories dispatch polymorphically instead of long if/switch chains.
  Composition inside renderer objects: a domain class owns a Pixi
  Container view and never extends Pixi Sprite or Container for
  complex objects. Base classes know nothing of derivatives.
- PR-096. No `any` extraction shims, no `*__raw` aliases, no hidden
  runtime state on catalogue or context objects, no dead always-false
  branches, no barrel self-imports. Runtime state is owned by a
  controller/factory instance; context adapters are thin and delegate.
- PR-097. Clean Code is the working standard: KISS, boy scout rule,
  root-cause fixes, polymorphism over branching where it clarifies,
  dependency injection, Law of Demeter, intention-revealing
  pronounceable searchable names, named constants instead of magic
  numbers, small functions that do one thing, no flag arguments, no
  hidden side effects, comments for why not what, no commented-out
  code, small objects, value objects where they clarify.
- PR-098. Graphics are reused with `clear()` or destroyed, never
  leaked through `removeChildren()`. Geometry centres are consistent
  constants, sprites get explicit default positions, facing/scale
  flips happen exactly once, strict union types are normalized at the
  boundary. No per-frame allocations in the ticker path.
- PR-099. Frontend agent architecture rules in AGENTS.md bind any
  future agent-facing surface: deterministic backend front door, typed
  streaming events, deterministic client state, scoped context,
  viewport matched to loop, three-tier tool rendering, human approval
  before mutating calls, cancel/inspect controls, trace ids, isolated
  transport and reducer modules. Bloom has no agent endpoint today.

## 9. Testing and quality gates

A change ships only when all of these pass. A new module or component
means a new e2e or visual check in the same change, named for the
behaviour it pins down.

- PR-100. `npm run typecheck` zero errors, strict, no `@ts-nocheck`,
  no new `any`.
- PR-101. `node build.mjs --check` clean; generated files regenerated,
  never hand-edited.
- PR-102. `npm run test:e2e` per-module matrix green: app, game,
  plants, garden alignment and sign depth, characters, UI, market,
  save, audio, analytics, assets, PWA and offline reload. Mobile
  viewport, isolated dev-fast garden, the real save never touched.
- PR-103. `npm run test:components` visual matrix green: component
  gallery at `/bloom/components.html` (noindex, dev only, excluded
  from player precache), every component isolated and animated, crop
  state strip (empty soil → seeded → needs water → watered → sprout →
  young → bud → plant → ripe → resting → pest → market), every plant
  in every state by category and habitat, boy and animal state
  sheets, alignment audit, no overflow at 360/390/430px, reduced
  motion respected.
- PR-104. Unit tests cover pure logic: attraction transitions,
  collision and sign clearance, deterministic time injection, save
  schema and migrations, market and pest determinism. One assert per
  test where practical; readable, fast, independent, repeatable.
- PR-105. A full isolated playthrough to 100 plots with no page
  errors passes before deploy, including milestones, all plants on
  valid habitats, market, and pests.
- PR-106. Deploy bumps the build tag everywhere it lives, rebuilds,
  commits only Bloom files staged explicitly (never `git add -A`),
  pushes, and verifies the live content hash and service worker
  build. Legacy atlases and vendored Pixi are removed only after the
  AssetPack build is confirmed on devices.
- PR-107. A real-iPhone check follows renderer, asset, input, or PWA
  changes. Headless tests do not prove feel, and reports must say so.
- PR-108. Every council or review recommendation is implemented and
  verified item by item, or explicitly rejected with a reason.

## 10. Current state and known weak points

Recorded at build 30 so requirements above are read honestly:

- PR-110. Shipped and live-verified headlessly: full loop 9 → 100+
  plots, every milestone and plant, market, pests, offline reload,
  icon-first UI, PWA, serverless sharing, component gallery, and the
  `main.ts` split to bootstrap-only. Real-iPhone feel is still owed.
- PR-111. Economy inverts: early expansion is a grind (dozens of
  harvests from 9 to 16 plots), late game floods (roughly 300k coins
  at 100 plots against a final plot price under 2k, no sink), optimal
  play grows only about 28–31 distinct plants, and market/pest amounts
  become noise at that scale. Fix path is open decision OD-1; no
  rebalance ships without Ganesh's call and before/after numbers
  (harvests per plot tier, coins at 100 plots, distinct plants in
  optimal play).
- PR-112. First-action clarity is the weakest scored area in outside
  reviews; art scores high, interface lags. Treat review direction as
  real and exact scores as noisy.
- PR-113. Save maintainability (PR-057) landed in build 31: schema
  version 3, repository with injected storage, centralized
  validation/migrations, explicit errors, legacy mirror migrated
  and removed after verified persist.
- PR-114. Analytics plumbing exists with an empty GA4 measurement id,
  so nothing is sent. No traffic or retention number may be invented;
  every number is labelled verified or inferred.

## 11. Metrics

- PR-120. North star: weekly returning gardeners who complete the
  loop (plant or harvest, and buy or unlock something).
- PR-121. Funnel metrics, in order: load (first playable time, load
  failure, device/browser); first minute (first-tap correctness, time
  to first harvest and first plot, first-loop completion); return
  (next-day and 7-day return, ripe-on-return, Next sheet use,
  notification opt-in); depth (plots, distinct plants, animals,
  market and pest use, multiple gardens); sharing (postcard created,
  QR/link arrival, gift claimed, share conversion); health (page
  errors, save load failures, offline reload, service worker update,
  cost per day with a $0 target).
- PR-122. Analytics events are typed, opt-out exists in the menu, no
  personal data, no save data, no garden name, offline queue capped,
  dev-fast excluded. Measurement turns on only after OD-2.
- PR-123. Guardrails: session length is not a goal. A calm one-minute
  visit that returns tomorrow beats a long anxious session. Market
  urgency must not become punishment metrics.
- PR-124. Retention is read as cohorts once measurement is on:
  next-day and 7-day return of first-session players. A weak
  next-day return triggers first-minute and ripe-on-return fixes,
  never appointment mechanics, streaks, or punishment (PR-018).

## 12. Distribution

- PR-130. Home is ganeshks.com/bloom, linked plainly from the
  ganeshks.com games and projects pages. "No account needed to play"
  is the pitch.
- PR-131. The sharing loop is the growth loop: postcard, QR, visit and
  gift links tested end to end on real phones. A shared garden loads
  fast and explains itself. Share-link length is measured for small
  and 100-plot gardens; if links truncate in common messengers,
  tighten client encoding before considering any server (PR-084).
- PR-132. Reddit and similar communities are drafts only; Ganesh
  posts himself. Muse never posts or engages on Reddit.
- PR-133. Search and social previews use the static preview image and
  plain human metadata. No AI-flavoured copy anywhere public.
- PR-134. No paid acquisition, no backend, and no short-link service
  until share or scan failure is measured (PR-084).

## 13. Monetization gates

No monetization before traction. All of these must hold before any
paid feature is built:

- PR-140. Real returning players, measured, not assumed.
- PR-141. A feature players show willingness to pay for.
- PR-142. Zero owner work to sell or operate it: no concierge, no
  manual fulfilment, no support burden by design.
- PR-143. The promises stay intact: no account to play, no punishment
  for missing a day, garden stays the hero. Never energy, never pay
  to skip punishment, never ads in the field.
- PR-144. Infrastructure stays scale-to-zero and $0 until revenue
  earns otherwise. Likely shapes if gates pass: cosmetic themes,
  extra garden slots, supporter postcard styles.

## 14. Roadmap

Phases are ordered by evidence, not dates. A phase is done when its
acceptance criteria pass on a real device or with real players, not
when code merges.

- PR-150. Phase 0, stabilize and onboard: finish the
  characters/components refactor pattern (PR-093–PR-098), save
  maintainability (landed build 31), root AGENTS.md rules for all
  ganeshks projects, legacy assets removed only after device
  confirmation, and first-action clarity work (PR-066) starts here,
  not after refactors: architecture polish never queues ahead of a
  player who cannot start. Acceptance: typecheck zero with no new
  `any`, e2e and visual tests green, 100-plot playthrough clean,
  existing save loads, docs match code.
- PR-151. Phase 1, real device truth: Ganesh playtests on iPhone
  (first action, droplet watering, zoom, sheet scroll/drag, sign
  framing, market/pest clarity, naming keyboard, music), postcard
  share, QR scan from a second phone, save-file share sheet and
  Files-picker load, PWA install/icon/name, offline play. Fix what
  the device shows before adding features. Acceptance: a written
  device checklist, pass or fail per item, no known first-session
  blocker.
- PR-152. Phase 2, first minute and economy: anchored first-action
  hint, camera framing, HUD and seed-tray hierarchy without adding
  text; economy simulation numbers are produced before Phase 1
  playtest conclusions are drawn (a broken pacing curve makes
  device feedback misleading), and only the economy path chosen in
  OD-1 is implemented, with before/after simulation numbers. A
  cosmetic coin sink is one candidate shape for OD-1, not a
  decided feature. Acceptance: simulated and played
  numbers match the chosen design; no silent rebalance.
- PR-153. Phase 3, distribution test: measurement on (OD-2), share
  loop shipped as growth loop, Ganesh posts the Reddit draft himself
  if he still wants to, plain ganeshks.com link, no paid acquisition.
  Acceptance: real traffic numbers exist, labelled verified or
  inferred. If nobody returns, fix the first minute, not the
  catalogue.
- PR-154. Phase 4, one retention concept chosen by Ganesh (OD-3) from
  the council candidates: Companion Hearts, Bee Pollen Painting,
  Dog's Dream Dig, drag the rain cloud, Mystery Seed Postbox, Crop
  Quilt Postcard, Giant Sakura Centerpiece, Pest Picnic Corner, Petal
  Paths, Garden Tea Corner. It must deepen the one loop, obey
  PR-060–PR-070, ship as small components with e2e/visual tests, and
  add no missing-day punishment. Acceptance: playable, visually
  tested, met by a returning player without a tutorial wall.
- PR-155. Phase 5, monetization only through PR-140–PR-144.
  Acceptance: revenue path runs with no owner operations and no change
  to the free core loop.
- PR-156. Always-on: costs stay $0 until real traffic earns
  otherwise; stopped work stays stopped until Ganesh reopens it; this
  plan does not reopen anything.

## 15. Risks

- PR-160. First-action confusion kills distribution before depth
  matters. Mitigation: PR-066, PR-151, PR-152.
- PR-161. Save loss through browser data clearing with no account
  recovery. Mitigation: export, backup links, plain warnings
  (PR-052, PR-053), not a server by default.
- PR-162. Service worker and cache staleness on real devices; one
  manual open of a new build may be needed before self-update.
  Mitigation: PR-081, PR-106, PR-107.
- PR-163. A rare unreproduced renderer error was seen in two hourly
  playtest runs; trigger not isolated. Watch error reports once
  measurement is on.
- PR-164. Catalogue breadth without an economy reason to explore it.
  Mitigation: OD-1, PR-111.
- PR-165. Scope creep: every new system must serve the one loop or
  wait (PR-010). Cost creep: any always-on infrastructure needs
  Ganesh's explicit word (PR-144).

## 16. Open decisions for Ganesh

- OD-1. Economy: rebalance or polish only (PR-111, PR-152).
- OD-2. GA4: new ganeshks.com stream, merge into the codevu property,
  or stay dark (PR-114, PR-122).
- OD-3. Farm concept pick from the council candidates, or none
  (PR-154).
- OD-4. Menu grouping: many equal actions today; group or keep flat.
- OD-5. Postcard format: large PNG or smaller WebP, after a real QR
  scan and share test on phones (PR-055).
- OD-6. Storage shape: per-garden keys and the `bloom-v2` mirror, as
  the save repository lands (PR-057).
- OD-7. Market gap: show anything in the HUD when no deal is active.
- OD-8. Glyph legend: does icon-first UI need one, against minimal
  text (PR-063).
- OD-9. Sheet drag-to-close: implement it for real or remove the
  handle affordance (PR-069).
- OD-10. Real-iPhone verdict on the current build, item by item
  (PR-151).

## 17. Review cadence

- PR-170. After the device checklist, update section 10 and close or
  carry each item honestly.
- PR-171. After the economy call, record the chosen numbers and
  simulation in this file.
- PR-172. After first real traffic, replace PR-005 assumptions with
  observed players and set numeric targets from real baselines.
- PR-173. This file is the only plan document. New product direction
  edits this file; companion plan docs are not created.
