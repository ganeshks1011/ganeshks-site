# Bloom roadmap

Phases are ordered by evidence, not dates. A phase is done when its
acceptance criteria pass on a real device or with real players, not
when code merges. Ganesh's open calls are listed in
[METRICS-DECISIONS.md](METRICS-DECISIONS.md); nothing below silently
decides them.

## Phase 0: Stabilize what shipped (build 30 and in-flight refactor)

Goal: the codebase is safe to change fast.

- Finish the characters and components refactor pattern: typed domain
  types, pure logic separate from runtime, controller factories, thin
  context adapters, no `any` shims, no hidden state on catalog or
  context objects, clean teardown of timers and listeners.
- Base classes and subclasses where they aid maintainability:
  component, controller, entity view, character and animal, UI
  component. Pixi views stay composed inside domain classes; do not
  extend Pixi Sprite or Container for complex objects.
- Apply the same audit everywhere: Graphics reuse and destroy,
  consistent geometry centres, positioned sprites, no unused state,
  strict union types, no double flip or double transform.
- Save state maintainability: typed versioned schema, storage
  repository with injected storage adapter, centralized validation
  and migrations, explicit errors instead of silent catches, old-save
  compatibility tests. Remove or justify the `bloom-v2` mirror safely.
- Root `ganeshks-site/AGENTS.md` carries the shared clean-code and
  component rules for every project under ganeshks; Bloom's AGENTS.md
  inherits and adds game rules.
- Remove legacy atlases and vendored Pixi only after the AssetPack
  build is confirmed on devices.

Acceptance: typecheck zero with no new `any`, e2e and component
visual tests green, 100-plot playthrough clean, existing save loads,
docs match code.

## Phase 1: Real device truth

Goal: replace headless confidence with phone confidence.

- Ganesh playtests build 30 or later on his iPhone: first action,
  droplet watering, pinch and double-tap zoom, sheet scrolling and
  drag behaviour, sign framing, market and pest clarity, garden
  naming keyboard, music volume.
- Postcard share, QR scan from a second phone, save-file share sheet
  and Files-picker load, PWA install, icon and name refresh, offline
  play after first load.
- Fix what the device shows before adding features. Screenshot, fix,
  re-verify on device. Headless passes do not close device bugs.
- Decide sheet drag-to-close: implement it for real or remove the
  handle affordance. Enlarge tiny tab labels without breaking the
  seed tray. Close the screen-reader inert gap behind sheets.

Acceptance: a written device checklist with pass or fail per item,
and no known first-session blocker.

## Phase 2: First minute and economy

Goal: a new player gets it, and the numbers stay interesting.

- First-action clarity: anchored hint, camera framing, HUD hierarchy,
  badge placement, seed-tray hierarchy. Outside reviews score art
  high and interface low; close that gap without adding text.
- Economy decision from Ganesh, then implement only the chosen path:
  - Rebalance: soften the early grind, add a late coin sink that fits
    the garden (decor, helpers, festivals, land shaping), reward
    catalogue variety so optimal play is not a monoculture, make
    market and pest amounts matter at scale.
  - Polish only: keep numbers, spend effort on clarity and feel.
- Either way, show before and after simulation numbers: harvests to
  each plot tier, coins held at 100 plots, distinct plants in optimal
  play.

Acceptance: simulated and played numbers match the chosen design;
no silent rebalance.

## Phase 3: Distribution test

Goal: find out if strangers come and return.

- Turn on measurement first (GA4 decision in METRICS-DECISIONS.md),
  with opt-out and no personal data.
- Ship the share loop as the growth loop: postcard, QR, visit and
  gift links tested end to end on real phones.
- Ganesh posts the prepared Reddit draft himself if he still wants
  to; collect confusion, slowness and breakage reports verbatim.
- Link Bloom plainly from ganeshks.com. No paid acquisition.
- Watch first-loop completion, return next day, share rate and load
  failure before building anything new.

Acceptance: real traffic numbers exist and are labelled verified or
inferred. If nobody returns, fix the first minute, not the catalogue.

## Phase 4: One retention concept, chosen by Ganesh

Goal: depth from one idea, not ten.

Candidate concepts from the farm council, none implemented yet:
Companion Hearts, Bee Pollen Painting, Dog's Dream Dig, drag the
rain cloud, Mystery Seed Postbox, Crop Quilt Postcard, Giant Sakura
Centerpiece, Pest Picnic Corner, Petal Paths, Garden Tea Corner.

Rules for whichever is picked:

- It must deepen plant, grow, sell, buy, unlock. No side game that
  ignores the garden.
- Day only, field only, no emoji, icon-first, minimal text.
- Small components, e2e and visual tests, gallery states.
- No punishment for missing a day. Market FOMO stays the only FOMO.

Acceptance: the concept is playable, tested visually, and a returning
player meets it without a tutorial wall.

## Phase 5: Monetization, only through the gates

Goal: earn without breaking trust, if traction earns it.

- Gates in README.md must all pass first: returning players,
  willingness to pay, zero owner work, promises intact,
  scale-to-zero infrastructure.
- Likely shapes if gates pass: cosmetic garden themes, extra garden
  slots, supporter postcard styles. Never energy, never pay to skip
  punishment, never ads in the field.
- Backend only if a measured need appears: QR scan failure, link
  truncation, gift claiming, cross-device sync. Preferred future
  shape is a small Cloudflare Worker plus D1 with hash-link fallback,
  not the word-games backend. See METRICS-DECISIONS.md.

Acceptance: revenue path runs with no owner operations and no change
to the free core loop.

## Always-on rules

- Every module and component gets e2e and visual test coverage.
- Every council or review recommendation is implemented and verified
  item by item, or explicitly rejected with a reason.
- Stop means stop. Stopped work stays stopped until Ganesh reopens it.
- Costs stay at $0 until real traffic earns otherwise.
