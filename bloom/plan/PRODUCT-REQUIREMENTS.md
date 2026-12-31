# Bloom — Product Requirements

Status: live at https://ganeshks.com/bloom/ (build `b20261227-8`,
2026-12-26; Gemini-reviewed same day, see
[tech/GEMINI-PRODUCT-REVIEW.md](tech/GEMINI-PRODUCT-REVIEW.md) and
[tech/GEMINI-UI-GAMEPLAY.md](tech/GEMINI-UI-GAMEPLAY.md)). This is the single product plan
file. Engineering rules live in [../AGENTS.md](../AGENTS.md) and
[../../AGENTS.md](../../AGENTS.md); the module map lives in
[../ARCHITECTURE.md](../ARCHITECTURE.md). If this file and those
disagree on engineering rules, those win and this file gets fixed.

Every requirement is numbered and testable. "Must" means a release
that breaks it does not ship. Open decisions are listed at the end
and are not silently decided by any requirement above them.

Priority (2026-12-26, Ganesh): great gameplay and UX first. Economy
balancing, monetization, coin sinks, and economy simulation are out
of scope for this plan. Coins remain only as the simple progress
token inside plant → grow → sell → buy plot → unlock. Work is judged
by how the game feels and reads: first minute, controls, animation,
clarity, delight, animals, discovery, performance, accessibility,
and visual quality.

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
- PR-006. Non-targets: competitive players, spreadsheet-optimizer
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
- PR-015. Selling always moves the player forward: a harvest never
  leaves the player unable to plant again or soft-locked. Coins are
  a progress token, not an optimization puzzle.
- PR-016. Growth times run from 10 seconds to a 2-day maximum, in
  named tiers. A first session completes a harvest; a next-day return
  still finds something ripe.
- PR-017. Prototype-fast growth is developer-only (`?dev=fast` or a
  local dev flag), never enabled for real players, and excluded from
  analytics.
- PR-018. There is no Today feature, daily cascade, energy timer,
  appointment mechanic, or FOMO pressure. Surprises may delight;
  they never punish absence.
- PR-019. No grind gate. The next plot or unlock must feel reachable
  through normal tending, never through repetitive harvesting of one
  optimal crop. If pacing feels like work in playtesting, simplify
  the gate; do not add sinks, caps, or balancing systems.

## 3. Plants, habitats, and science

- PR-020. The internal catalogue covers flowers, vegetables, fruits,
  herbs, trees, and water plants. The catalogue count is internal
  only and is never shown to the player.
- PR-021. Every plant has a unique hand-drawn sprite, Japanese name,
  English gloss, seed cost, harvest reward, growth tier, condition line,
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
- PR-025. Seed cards show sprite, seed cost, harvest reward, growth time,
  and condition/animal badges, with no plant-name text. Name and
  gloss appear in the selected detail, search, and accessibility
  labels. Cost and reward are readable at a glance; the player is
  never asked to do profit maths to choose a seed.
- PR-026. The seed tray is a four-column bottom sheet with category
  rail, ghost search/filter buttons, and a selected-detail strip.
  Locked plants are findable by search and say what unlocks them.
- PR-027. Variety is encouraged by discovery, beauty, habitats, and
  animals, not by penalties. No demand cap or diminishing-return
  system may make a favourite crop feel like a mistake.
- PR-028. Plant look by stage is exact and audited in the gallery
  (world units; one plot diamond is 96x48, crop base anchor x=0,
  y=+8 from diamond centre at every stage, tolerance ±1px). Empty
  soil: tilled furrows, clods, centre mound 30x14px, pale seed dot
  5px. Seeded: 5 cream seeds 5px across inside the centre 24x12px,
  no green yet. Needs water: sprout 24–32px wide, alpha 0.85,
  droplet badge 25px at (+31,−14) as the one primary indicator.
  Watered: soil darkens 12–18%, droplet badge replaced by a 24px
  cream ring with teal droplet and green check at (+30,−18) for
  900ms, then no badge. Sprout: two-leaf silhouette 19–30px plus
  species hint 24–32px, family-tinted, base contact shadow
  28x8px at alpha 0.22. Young: species silhouette 38–48px wide,
  alpha 0.92, pale-green tint, five progress petals at (−29,+13).
  Bud: 46–54px, 3 buds 10px across in species colour at
  (−14,−34), (0,−44), (+14,−34) relative to base, no ripe glow.
  Plant: full foliage 52–58px wide, species colour at 90% strength,
  no fruit shine. Ripe: 58–64px wide (trees 48–56px wide and
  72–88px tall), full colour, gold ground glow ellipse 52x19px at
  y=+8 alpha 0.28 pulsing alpha 0.55–1.00 over 1630ms, one 12px
  spark at (−25,−32). Resting perennial: 44px, alpha 0.55,
  desaturated tint, "z z" 13px at (+24,−26), harvest pips only when
  selected. Pest: ripe/young plant unchanged in size, pest sprite
  34px at (+18,+2), yellow "!" badge 18px at (+32,−34), never a
  second primary indicator. Market: plant unchanged, gold badge
  48x26px at (+14,−40) only in gallery/deal sheet, never covering
  the crop face. Sway is rotation ±0.022rad over 5650ms anchored at
  the base; reduced motion is 0. Category silhouettes differ at a
  glance: flowers read petals-first, vegetables leaf/root mass,
  fruits round fruit clusters, herbs fine many-leaf spray, trees
  trunk plus canopy, water plants flat leaves on water. Habitat
  bases: pond deep teal with lily surface, paddy flooded blue with
  bund edge and seedling rows, irrigation channel pale-blue band
  72x12px across soil. Full tables: plan/tech/PR-028.md.

## 4. Boy, animals, surprises, and pests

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
- PR-036. Boy look by action is exact and audited in the gallery
  (world units at reference zoom; plot diamond 96x48). Proportions:
  sprite 49px wide, 68px tall (51% of plot width), head plus straw
  hat 34% of height, hat brim 38px wide, face warm skin with two
  dark eyes and small smile visible in south/east/west views, black
  hair under the hat, indigo-blue work jacket, dark trousers, brown
  boots. Contact shadow ellipse 40x12px at y=+2, alpha 0.30,
  never flips. Facing flips exactly once: sprite scale.x sign plus
  tool drawn on the facing side; container never flips. Idle:
  empty hands at sides (no watering can), breath bob ±1.5px over
  4400ms, blink 120ms every 3.2–5.0s. Walk east/west: side profile,
  bob 4px, lean 2°, gait phase from distance, arms swing ±6px.
  Walk north: back view, face hidden, hat brim and jacket back
  read, bob 3px. Walk south: front view, both eyes visible, bob
  4px. Sow: seed packet 18x24px centred at facing x=±14, y −46..−22,
  cream with green top band; keyframes raise 0–120ms, shake ±2px
  120–300ms, seed contact 180ms, settle by 420ms. Water: can in
  facing hand, spout toward crop, 5-droplet stream from (±24,−34)
  to (±50,−12), droplet radius 2.6→1.6px, contact 260ms of 520ms.
  Harvest: woven basket 46px wide, 28px tall, centre x=±18, rim
  y=−24, base y=+4, weave lines derived from the same centre;
  pluck contact 200ms of 460ms, crop flies to basket centre
  (±18,−36) and lands by 460ms. Celebrate: both arms up, hop 16px,
  2 hops over 880ms, hat stays on, no tool. Sleep: seated/standing
  slump, head tilt 7°, breath ±1px over 5650ms, "z z" 14px at
  (+24,−62) rising 6px and fading over 2400ms. Tools appear only
  for their action; idle/walk/celebrate/sleep show no packet, can
  stream, or basket. Reduced motion: no bob/hop, tool and contact
  state still shown. Full tables: plan/tech/PR-036.md.
- PR-040. The existing market deal is ambient variety only, not a
  focus or an optimization layer. It must never create countdown
  pressure, dominate the HUD, or gate progress. Missing a deal costs
  nothing and needs no explanation. No market expansion work ships
  ahead of gameplay/UX work.
- PR-041. Pests are a gentle, readable interruption, at most two
  active, and never destroy a plant or block the loop. The plant
  sheet names the pest and the ecological remedy in plain words.
  Pest work is judged by clarity and charm, not value maths.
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
- PR-052. Save lives on device in IndexedDB, one record per garden
  (OD-6 decided 2026-12-27), with localStorage as migration source
  and emergency fallback. No account, no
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
  an injected storage adapter (IndexedDB per garden in game,
  localStorage fallback, memory in tests); validation and migrations centralized in one schema module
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
- PR-071. Controls feel direct, with exact timing targets: tap
  acknowledgement (pressed state, ring, or droplet response) within
  50ms at p95 and boy movement starting within 100ms; hit targets are
  at least 44x44px, droplets included; overlap priority is pest or
  droplet, then sign, then crop, then soil, then decor. A tap becomes
  a pan only after 8px movement; double-tap zoom uses a 280ms window,
  1.5x step, and 220ms ease-out. A wrong tap changes no state, shows
  a 120ms outline plus at most five words of specific copy (for
  example "Needs a pond"), and never opens a modal.
- PR-072. Animation carries the game feel with named timing targets:
  sow 420ms with seed contact at 180ms, water 520ms with stream
  contact at 260ms, harvest 460ms with pluck contact at 200ms; boy
  walk speed 120px/s under three tiles and 180px/s beyond, 120ms
  acceleration and 100ms deceleration, no sliding stop; sheet open
  240ms `cubic-bezier(0.16,1,0.3,1)`, close 180ms; particles at most
  8 per plot and 64 on screen, 4–7px, 450–650ms life. Motion never
  blocks the next tap, and reduced motion keeps the same information
  (PR-087).
- PR-073. Discovery is the reward: new plants, habitats, animals,
  milestones, and garden moments are presented as small celebrations
  the player can understand without a tutorial. One discovery card at
  a time, never during the first action (PR-077), never clobbering a
  harvest summary; animal discovery appears 600ms after the animal is
  visible, with copy naming animal and plant (for example "A tanuki
  came for the hydrangea"). The Next sheet and unlock path answer
  "what lovely thing is close?" not "what is optimal?"
- PR-074. Visual hierarchy is calm and measured: 12px screen gutters
  plus safe-area insets, 8px gaps between HUD groups, every HUD
  control at least 44px tall, bottom dock slots 56x56px with 6px
  gaps, badges at least 22px with 12px text capped at "99+", body
  text at least 13px, text contrast at least 4.5:1 and icon contrast
  at least 3:1. Garden first, one primary indicator per crop, signs
  readable, sheets uncluttered at 360/390/430px and landscape; during
  pan or pinch the HUD may fade only to 0.35 opacity after 120ms and
  returns within 120ms, never fading a focused or pressed control.
- PR-075. Accessibility is part of UX quality: 44px targets, readable
  contrast, screen-reader labels for icon controls and seed cards,
  keyboard focus that is visible and trapped correctly in sheets,
  and no information carried by colour alone. Exact labels, focus
  order, reduced-motion replacements, and text-scaling limits are in
  PR-087.
- PR-076. A one-minute session feels complete: arrive, see what is
  ripe or thirsty, tend it, enjoy one visible change, and leave
  knowing what will be ready next time. Exact session beats, Next
  sheet order, and return-screen state are in PR-089. No session ends
  in a wall of timers, prices, or unfinished chores.
- PR-077. First 10 seconds on a fresh garden: at first playable frame
  the garden, boy, one ripe target, and dock are visible; no discovery
  card, save prompt, drag hint, market badge, toast, or modal competes
  for the first 10 seconds or until the first harvest, whichever ends
  first. One anchored hint appears 250ms after playable, at most
  280px wide, 14px/20px text, 8px by 12px padding, copy naming the
  action and crop (for example "Tap the ripe strawberries"), with a
  pulsing ring on the target (1200ms period, scale 1.00 to 1.08).
  The hint leaves within 120ms of the correct tap. Acceptance: at
  least 4 of 5 naive players tap a ripe crop or harvest control
  within 3.0s, and 5 of 5 harvest within 15s, unaided.
- PR-078. First 60 seconds tap sequence: tap ripe crop, harvest,
  tap BUY PLOT sign, confirm the new plot, open seed tray, choose a
  seed, plant the empty plot, water if the droplet shows. Each step
  acknowledges within 50ms (p95), sheets paint within 100ms, selected
  seed detail updates within 50ms, and the boy's tool contact matches
  PR-072 timing. Acceptance: at least 4 of 5 naive players finish the
  sequence within 60s with at most one wrong tap each; a wrong tap
  follows PR-071 and the sequence remains completable without reload.
- PR-079. Seed tray and sheets have exact geometry: portrait sheet
  height 56–64dvh (maximum 72dvh), landscape maximum 86dvh, top radius
  24px, handle visual 44x5px with a 44px hit area; drag closes after
  96px or a downward flick faster than 0.55px/ms, settling in 220ms
  `cubic-bezier(0.25,1,0.5,1)`. Seed grid is four columns with 8px
  gaps, cards at least 92px tall, detail strip at least 72px, Plant
  at least 88x48px, favourite/search/filter/close/category targets at
  least 44px. Selected is a 3px outline plus a check mark; locked
  shows an 18px lock and the exact unlock line in detail; invalid
  habitat shows an icon plus words, never opacity or colour alone.
  At 390x844 at least 12 seed cards are visible without scrolling.

## 7. Platform, loading, and offline

- PR-080. Mobile-first web game at ganeshks.com/bloom, playable at
  360/390/430px widths and landscape with no horizontal overflow and
  no clipped HUD, cards, or sheets. PWA standalone mode respects
  safe-area insets (notch, dynamic island, home indicator); no
  control sits under them.
- PR-081. PWA: manifest, pixel icons, animated favicon, service
  worker that checks for a new build in the background and applies
  it on next load (one manual open at most, never mid-session),
  install prompt/instructions, optional one-shot ripe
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
- PR-087. Accessibility specifics: text contrast at least 4.5:1,
  large text and icons at least 3:1, focus outline 3px with 2px
  offset, focus order top HUD, garden actions, bottom dock, then open
  sheet; labels name action, plant, state, habitat, and growth time
  (for example "Strawberry seed, ripe in 3 minutes, plant on soil",
  "Harvest, 6 ripe", "Strawberry plot, ripe, tap to harvest").
  Reduced motion: particles off, sheet and camera transitions 0ms,
  crop/animal bob and sway off, state changes shown by icon and copy.
  Layout survives 200% text scaling at 390px and landscape without
  clipped controls; every crop state has a shape or symbol cue, not
  colour alone.
- PR-088. Performance budgets are measured, not vibes: critical load
  at most 650KB gzip, first playable at most 3.0s on emulated Slow 4G
  with 4x CPU throttling, tap acknowledgement p95 at most 50ms, seed
  sheet first paint at most 100ms, frame time p95 at most 33.3ms sustained at
  100+ plots on a mid-range phone (16.7ms target), no frame over
  100ms in normal play, no main-thread task over 50ms from
  a tap, at most 64 particles, and under 10MB heap growth across a
  10-minute session. Off-screen plots are culled and the ticker
  allocates nothing per frame (PR-098). Real-device frame rate is
  verified under PR-107, not claimed from headless runs.
- PR-089. One-minute session beats: 0–10s see ripe or thirsty state
  and take the first action; 10–30s tend ripe/thirsty crops; 30–45s
  plant or buy one plot; 45–60s see one visible change (animal,
  unlock, growth stage, or Next row) and what is ready next. Next
  sheet shows at most five rows in order ripe now, ripe soon, animal
  or discovery, next plot, next unlock, each row at least 52px tall
  with one action. On return, the first screen shows the garden state
  before any card or toast; at most one hint, naming the ripest or
  thirstiest action.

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
  schema and migrations, growth timing, and pest clarity. One assert per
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
- PR-109. UI/gameplay acceptance is visual and human: component
  gallery screenshots at 360/390/430px and landscape for HUD, seed
  tray, sheets, crop states, boy tools in both facings, and animal
  states; animated-frame checks prove motion differs between frames;
  five naive players meet PR-077 and PR-078 thresholds on a real
  phone before first-action work is called done. Review scores alone
  never pass a change.

## 10. Current state and known weak points

Recorded at build 32 so requirements above are read honestly:

- PR-110. Shipped and live-verified headlessly: full loop 9 → 100+
  plots, every milestone and plant, market, pests, offline reload,
  icon-first UI, PWA, serverless sharing, component gallery, and the
  `main.ts` split to bootstrap-only. Real-iPhone feel is still owed.
- PR-111. Known feel risk: early expansion can feel like a grind and
  late-game coins stop meaning anything. Per the 2026-12-26 priority
  call this is not an economy project: the fix, if playtesting shows
  it, is simpler pacing and clearer delight (PR-019, PR-071–PR-076),
  not rebalancing, sinks, caps, or simulation.
- PR-112. First-action clarity is the weakest scored area in outside
  reviews; art scores high, interface lags. Treat review direction as
  real and exact scores as noisy.
- PR-113. Save maintainability (PR-057) landed in build 31 and
  held through build 32: schema
  version 3, repository with injected storage, centralized
  validation/migrations, explicit errors, legacy mirror migrated
  and removed after verified persist.
- PR-114. Analytics plumbing is wired to the separate ganeshks.com
  GA4 stream `G-6DCMK9BP98` (OD-2 decided 2026-12-27; not codevu).
  No traffic or retention number may be invented; every number is
  labelled verified or inferred, and none exists until data lands.

## 11. Metrics

- PR-120. North star: weekly returning gardeners who complete the
  loop (plant or harvest, and buy or unlock something).
- PR-121. Funnel metrics, in order: load (first playable time, load
  failure, device/browser); first minute (first-tap correctness, time
  to first harvest and first plot, first-loop completion); return
  (next-day and 7-day return, ripe-on-return, Next sheet use);
  feel (tap success, mode confusion, sheet abandonment, animation
  jank reports); depth (plots, distinct plants, animals, multiple
  gardens); sharing (postcard created,
  QR/link arrival, gift claimed, share conversion); health (page
  errors, save load failures, offline reload, service worker update,
  cost per day with a $0 target).
- PR-122. Analytics events are typed, opt-out exists in the menu, no
  personal data, no save data, no garden name, offline queue capped,
  dev-fast excluded, GPC honoured as opt-out unless the menu was
  explicitly turned on. Measurement is on (OD-2 decided).
- PR-123. Guardrails: session length and coin balance are not goals.
  A calm one-minute visit that returns tomorrow beats a long anxious
  session. No metric may reward pressure, grind, or FOMO.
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
- PR-134. No backend and no short-link service
  until share or scan failure is measured (PR-084).

## 13. Gameplay and UX quality gates

A feature ships only if it makes the game feel or read better.
All of these must hold:

- PR-140. First minute: a new player understands the first tap,
  harvests, buys a plot, and plants again without help (PR-066).
- PR-141. Controls: taps land where the player aimed, feedback is
  immediate, and no control duplicates another or sits disabled at
  zero (PR-063, PR-071).
- PR-142. Animation and delight: actions, growth, unlocks, boy, and
  animals move with clear cause and effect on a real phone
  (PR-072), with reduced-motion parity (PR-069).
- PR-143. Clarity and calm: garden is the hero, copy is plain, one
  primary indicator per crop, no FOMO, no punishment for missing a
  day, no account to play (PR-004, PR-018, PR-063, PR-064).
- PR-144. Performance and access: smooth at 100+ plots, fast first
  playable frame, offline after first load, readable contrast,
  labels, and focus behaviour (PR-075, PR-080–PR-086).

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
- PR-152. Phase 2, first minute and game feel: anchored first-action
  hint, camera framing, HUD and seed-tray hierarchy without adding
  text, tap accuracy, animation polish, and pacing that never feels
  like a grind gate (PR-019). Acceptance: a new player completes
  sell → buy → plant unaided on a real phone and can say what to do
  next; no economy simulation or rebalance is part of this phase.
- PR-153. Phase 3, distribution test: measurement on (OD-2), share
  loop shipped as growth loop, Ganesh posts the Reddit draft himself
  if he still wants to, plain ganeshks.com link.
  Acceptance: real traffic numbers exist, labelled verified or
  inferred. If nobody returns, fix the first minute, not the
  catalogue.
- PR-154. Phase 4, retention concepts: Ganesh decided OD-3 on
  2026-12-27 — build all five of Companion Hearts (PR-180), Bee
  Pollen (PR-181), Dog Sniff Dig (PR-182), Mystery Seed Postbox
  (PR-183), and Giant Sakura (PR-184), sequenced one at a time
  (WIP = 1, in that order unless playtest evidence reorders them).
  The other council candidates (drag the rain cloud, Crop Quilt
  Postcard, Pest Picnic Corner, Petal Paths, Garden Tea Corner)
  stay parked. Each concept must deepen the one loop, obey
  PR-060–PR-070, ship as small components with e2e/visual tests and
  the reviewer loop, and add no missing-day punishment, streak,
  energy, new currency, or new screen. Acceptance per concept:
  playable, visually tested, met by a returning player without a
  tutorial wall; the next concept starts only after the previous
  one passes its acceptance or is cut on evidence.
- PR-180. Companion Hearts: friendly neighbouring plant pairs glow
  softly, show small hand-drawn hearts, and grow a little faster.
  Zero new screens; the pair is discoverable by sight and named in
  the plant sheet in plain words. Bonus only, never a penalty for
  planting alone.
- PR-181. Bee Pollen: bees carry coloured pollen between two
  blooms and can leave a colour-variant seed of one parent plant.
  The variant is a keepsake seed the player may plant or ignore;
  it never replaces or blocks normal seeds.
- PR-182. Dog Sniff Dig: the resident dog sometimes sniffs out a
  spot marked by pawprints; tapping it, the boy digs up a small
  decoration or seed. The spot waits patiently — no timer, no
  expiry, no missing-day loss.
- PR-183. Mystery Seed Postbox: an animal visitor occasionally
  leaves an unlabelled seed packet by the garden sign. Planting it
  is a surprise that reveals itself as it grows. No daily claim,
  no streak; an unopened packet simply waits.
- PR-184. Giant Sakura: one centrepiece sakura tree grows with the
  garden through visible stages, petals drift in the field, and
  animals rest beneath it. Field only, day only; it decorates and
  anchors the garden, it is not a plot, currency, or gate.
- PR-185. Help visual explainer: the menu How to play sheet explains
  the goal and loop visually with hand-drawn sprites (no emoji):
  plant → water → harvest → coins → new plot; the three boy tools
  (sow, water, harvest) and what to tap for each; coins buy plots,
  plots unlock plants, plants invite animals; who may visit; come
  back any time, nothing wilts; and the OD-8 glyph legend. Simple,
  clear, engaging, one idea per card, readable by a new player
  without a tutorial wall (PR-063/PR-064).
- PR-186. First-time tooltips, less text: the first time a control
  is visible, one small popup names it and says what it does, once
  only per device (persisted), one at a time, dismiss on tap, Skip
  tips marks all seen, long-press replays. After that the meaning
  lives in Help > Icon guide, generated from the same catalogue.
  Visible labels that repeat icon/number/title are cut; aria-labels
  keep full names. Reviewer loop per screen (PR-063/PR-185).
- PR-187. Levels, welcome, modes (2026-12-27): no welcome screen or
  tutorial wall; first screen is the garden with one anchored hint,
  one-time tooltips (PR-186), Help explainer (PR-185). Level sheet
  states the truth: next level at N plots (levels advance by plots,
  PR-013); the four seals are garden goals, not level gates. At
  Level 8 (100 plots) say top level, garden keeps growing past 100
  (PR-012); never show a Level 9. Level-up toast names the level.
  Modes: no survival mode (no hunger/death/FOMO, PR-018). A separate
  Creative garden (unlimited coins/seeds/plots, no unlocks) is parked
  as a possible later garden type, never a toggle on a normal garden,
  so progression, postcards and analytics stay honest.
- PR-188. Pet animals (2026-12-28): tap dog or any visiting
  animal for an icon-only sheet: name, pet (+1 heart), feed a
  daily treat (+2), paw toggles following the boy. First open
  shows one intro card, then icons only. No hunger or decay.
- PR-189. Adjacency harmony preview (2026-12-30): one pure
  harmony calculation feeds the ghost-placement pill, seed-detail
  chip, and growth sim, so the % shown is the % the plant gets.
  Bonus only, capped; a plain tile never grows slower.
- PR-190. Animal favours (2026-12-30): a visiting animal's
  request shows as a bubble over it and a Give row in the pet
  sheet; reward is free seeds or a seed packet. No deadline.
- PR-191. Guided first minute (2026-12-30): fresh gardens only,
  harvest then plant then water, one ring and one verb at a time,
  skippable; existing saves never see it. No welcome wall.
- PR-155. Phase 5, polish and delight: visual consistency, animal
  and boy life, discovery moments, postcard beauty, and performance
  headroom, all through the PR-140–PR-144 quality gates.
  Acceptance: the game feels better in side-by-side play, not merely
  bigger.
- PR-156. Always-on: gameplay/UX quality outranks new systems;
  stopped work stays stopped until Ganesh reopens it; this plan does
  not reopen anything.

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
- PR-164. Catalogue breadth without a discovery reason to explore
  it. Mitigation: habitats, animals, beauty, and the Next sheet
  (PR-073), never penalties or optimal-crop pressure (PR-027).
- PR-165. Scope creep: every new system must serve the one loop and
  pass PR-140–PR-144, or wait (PR-010). Economy, monetization, and
  balancing systems are out of scope until Ganesh reopens them.

## 16. Open decisions for Ganesh

- OD-2. GA4 — DECIDED 2026-12-27: separate ganeshks.com property/
  stream `G-6DCMK9BP98`, America/Los_Angeles, USD; not merged into
  codevu. Opt-out menu model + GPC + allowlist (PR-114, PR-122).
  Property settings (Signals/ads/enhanced measurement/retention/
  internal traffic) still to verify in GA4 admin; no numbers yet.
- OD-3. Farm concept pick — DECIDED 2026-12-27: build all five
  (Companion Hearts, Bee Pollen, Dog Sniff Dig, Mystery Seed
  Postbox, Giant Sakura), sequenced one at a time (PR-154,
  PR-180–PR-184). Remaining choice is only build order if playtest
  evidence argues for reordering.
- OD-4. Menu grouping — DECIDED 2026-12-27 (option C): keep one flat
  grid, reorder by use, garden options first, visual group labels
  Garden / Share / Save / Settings inside the flat grid; no tabs,
  no nested screens. Start over stays last, outside the grid.
- OD-5. Postcard format: large PNG or smaller WebP, after a real QR
  scan and share test on phones (PR-055).
- OD-6. Storage shape — DECIDED 2026-12-27 by Ganesh: IndexedDB,
  one record per garden plus meta (active/order) and slots
  (undo/delete/quarantine). localStorage `bloom-gardens-v1` /
  `bloom-v2` / `bloom-sprites-v1` migrate in with no data loss;
  legacy keys are removed only after IndexedDB readback verifies;
  any IndexedDB failure falls back to localStorage and surfaces.
  A tiny `bloom-storage-v1` summary (active, count, crops, revision)
  stays in localStorage for smart-load and multi-tab detection.
  Multiple gardens fully supported (PR-050/PR-052/PR-057).
- OD-8. Glyph legend — DECIDED 2026-12-27: small legend inside the
  menu (droplet/coin/sprout/basket/lock/cat, one short label each);
  legend lives on the How to play sheet opened from the menu
  Garden group. Upgraded 2026-12-27 to the PR-185 visual
  explainer: goal/loop, three tools, coins/plots/unlock, animals,
  come back/nothing wilts, plus the legend. No tutorial wall,
  minimal text kept (PR-063).
- OD-9. Sheet drag-to-close: DECIDED 2026-12-27 by Ganesh, implement
  it for real on all sheets (handle/header drag, >96px or flick
  >0.55px/ms closes, settle 220ms; PR-069/PR-079).
- OD-10. Real-iPhone verdict on the current build, item by item
  (PR-151).

## 17. Review cadence

- PR-170. After the device checklist, update section 10 and close or
  carry each item honestly.
- PR-171. After each real-device gameplay/UX playtest, record what
  felt good, what confused, and what changed in this file.
- PR-172. After first real traffic, replace PR-005 assumptions with
  observed players and set numeric targets from real baselines.
- PR-173. This file is the product plan. New product direction edits
  this file first; `plan/tech/` holds per-requirement technical
  specs derived from it and must not contradict it.
