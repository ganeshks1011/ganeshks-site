# Bloom product plan

Status: live build `b20261226-30` at https://ganeshks.com/bloom/
Plan written 2026-12-26 from the design, playtest and refactor thread.
Companion docs: [ROADMAP.md](ROADMAP.md),
[ARCHITECTURE-QUALITY.md](ARCHITECTURE-QUALITY.md),
[METRICS-DECISIONS.md](METRICS-DECISIONS.md).
Engineering rules live in [../AGENTS.md](../AGENTS.md); module map in
[../ARCHITECTURE.md](../ARCHITECTURE.md). This folder is product
direction, not a second copy of the engineering rules.

## Vision

A small Japanese pixel-art garden you can open in a browser, tend for
a minute, and leave bigger than you found it. No account, no install
required, no punishment for missing a day. The garden is the hero;
everything else stays quiet.

One sentence for a new player: plant, grow, sell ripe crops, buy
another plot, unlock something new.

## Audience (assumptions to validate)

- Casual mobile-web players who want a calm minute, not a session.
- People who like cozy farm and garden games but bounce off accounts,
  energy timers, ads and tutorial walls.
- Families and kids playing on a phone browser, including on a parent's
  device, where "no account, save on device" matters.
- Players arriving from a shared postcard, QR code or link who must
  understand the first tap within seconds.

Not the audience: competitive players, optimizer-first economy players,
anyone needing cross-device accounts on day one.

## Core loop

1. Plant a seed on empty soil (or pond, paddy, channel where a plant
   needs it).
2. Water it. Growth runs from 10 seconds to a 2 day maximum, so a
   first session completes and a return visit still has something ripe.
3. Sell ripe crops for coins. Always a profit, never a loss.
4. Buy the next plot from the BUY PLOT sign. Land expands forever by
   adjacent frontier plots.
5. New plots plus growing previous-tier plants unlock new plants,
   habitats, animals and milestones. Levels 1 to 8 sit at
   9/16/25/36/49/64/81/100 plots; expansion continues past 100.

Supporting systems, all in service of the loop:

- Boy gardener with sow, water and harvest modes. He walks to the
  plant, faces travel and target, and uses a seed packet, watering
  can or harvest basket. Bulk actions at scale so a big garden stays
  a small number of taps.
- Animals arrive for favourite plants. The dog is always resident and
  deters some pests. Other animals stay only while a favourite plant
  is live. Animals never walk over objects.
- Market: one plant at a time, a 20 to 30 minute deal inside a
  45 minute cycle, seed cheaper or ripe crop worth more. This is the
  one deliberate bit of FOMO Ganesh asked for. Missing it costs
  nothing.
- Pests nibble value down 10/20/30 percent, never destroy a plant,
  and have ecological fixes (cat, dog, herbs and ladybugs, scarecrow,
  frog, fence, tanuki). Sale price never drops below seed cost plus
  one coin.
- Multi-harvest perennials, habitat bonuses that help but never block,
  science shown as plain bonuses, a Next sheet that says what is ripe,
  soon, or worth doing, and requests that never expire.
- Multiple named gardens, garden-name sign in the field, postcard with
  QR code to visit the garden, gift and visit links, save file export
  and import with preview and undo.

## Current state (build 30)

Shipped and live-verified headlessly, real-iPhone feel still owed:

- Full loop playable from 9 plots to 100 and beyond, every milestone,
  every plant on a valid habitat, market and pests, no soft-lock,
  offline reload at 100 plots playable.
- Large internal plant catalogue across flowers, vegetables, fruits,
  herbs, trees and water plants, each with a unique sprite, Japanese
  name, English gloss, condition, prices and growth tier. The count
  is internal only and is never shown to the player.
- Icon-first mobile UI: coin pill, level badge, market badge, seed
  button, boy mode belt, contextual bulk actions, bottom sheets,
  four-column seed tray with no plant-name text on cards.
- PWA: manifest, pixel icons, animated favicon, service worker,
  install prompt, optional ripe and market notifications, offline
  after first load.
- Sharing without a server: compressed visit and backup links,
  postcard QR, save files. No backend, $0 infrastructure.
- Analytics plumbing exists but sends nothing until a GA4 property
  decision is made (see METRICS-DECISIONS.md).
- Ten hourly playtest runs (builds 17 to 26) plus component and
  main.ts refactors (builds 27 to 30). Typecheck zero, per-module
  e2e and component visual tests green at build 30.

Known weak points, stated plainly:

- Economy inverts. Early expansion is a grind, later coins flood with
  no sink, and optimal play uses only a fraction of the catalogue.
  Rebalance or polish-only is Ganesh's open call.
- First-action clarity is the weakest scored area in outside reviews.
  Art scores high; interface scores lag.
- Real iPhone verification is still owed: smoothness, first load,
  pinch and double-tap zoom, sheet feel, droplet watering, sign
  framing, install and icon refresh, postcard share and QR scan from
  another phone, save-file share sheet, music volume, offline play.
- Save state works but is not yet maintainable enough: typed schema,
  versioning, a storage repository and centralized migrations are
  planned or in flight, not landed at build 30.

## UX and art rules (do not regress)

- Field only, day only. No sky, sun, moon, mountains, horizon, night
  cycle or backdrop scenery in the game field.
- Japanese-inspired pixel art, warm olive palette, isometric ground,
  upright sprites, flat soil with texture, no raised beds. Original
  art only; never copy a reference pack or site.
- No emoji anywhere. Hand-drawn sprites carry identity.
- Garden is the hero. Icon-first controls, minimal text, 44px touch
  targets, bottom sheets over popovers, one primary indicator per
  crop, signs always readable and never behind crops.
- Player copy says what to tap, what happens, and when to come back.
  Plain, warm, specific, short. No system counts, no catalogue totals,
  no generic polish, no em dashes in player copy.
- Seed cards carry no plant-name text; the unique sprite is the
  identity. Name and gloss live in the selected detail, search and
  accessibility labels.
- Crop bases align to plot centres at every stage. Empty soil must
  read as soil, not decking. Alignment is audited in visual tests.
- Easy to play, hard to master. First action obvious within seconds,
  no tutorial wall. Missing a day never punishes.
- Prototype-fast growth is developer-only, never for real players.

## Distribution

- Home: ganeshks.com/bloom, linked from the ganeshks.com games and
  projects pages. No account needed to play is the pitch.
- Sharing loop first: postcard with QR, visit links, gift links.
  A shared garden must load fast and explain itself.
- Reddit and similar communities: drafts only, Ganesh posts himself.
  Muse never posts or engages on Reddit.
- Search and social previews: static preview image and plain metadata
  already shipped; keep titles human, never AI-flavoured.
- Measure before spending: no paid acquisition, no backend, no
  short-link service until share or scan failure is measured.

## Monetization gates

No monetization before traction. All of these must hold before any
paid feature is built:

1. Real returning players, measured, not assumed.
2. A feature players show willingness to pay for.
3. Zero owner work to sell or operate it. No concierge, no manual
   fulfilment, no support burden by design.
4. It does not break the promises: no account to play, no punishment
   for missing a day, garden stays the hero.
5. Infrastructure stays scale-to-zero until revenue earns otherwise.

Until then the product job is distribution and retention, not more
surface area.

## Acceptance criteria for the next release

- A new player on a real iPhone taps the right first thing without
  help, harvests, buys a plot, and plants again.
- Existing gardens load unchanged after the update, online and offline.
- Typecheck, build check, per-module e2e and component visual tests
  pass; live build verified after deploy.
- No player-facing copy mentions catalogue counts or system totals.
- Any economy change is Ganesh-approved and shown with before and
  after numbers, not slipped in as polish.
