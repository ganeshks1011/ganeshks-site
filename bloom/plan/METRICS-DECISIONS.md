# Bloom metrics, decisions and pending calls

## Measurement state

Analytics plumbing shipped with an empty GA4 measurement id, so
nothing is sent yet. Events are typed, opt-out exists in the menu,
no personal data, no save data, no garden name, offline queue capped.
Dev-fast sessions are excluded.

Open decision for Ganesh: create a ganeshks.com GA4 web stream, or
explicitly approve merging Bloom into the existing codevu property.
Until then, traffic and retention numbers do not exist and must not
be invented. Label every number verified or inferred.

## Metrics that matter

North star: weekly returning gardeners who complete the loop
(plant or harvest and buy or unlock something).

Funnel, in order:

1. Load: first playable time, load failure rate, device and browser.
2. First minute: first tap correctness, time to first harvest, time
   to first plot purchase, first-loop completion rate.
3. Return: next-day and 7-day return, ripe-on-return rate, Next sheet
   use, notification opt-in and usefulness.
4. Depth: plots per garden, distinct plants grown, animals attracted,
   market deal use, pest fix use, multiple gardens created.
5. Sharing: postcard created, QR or link visit arrival, gift claimed,
   share-to-new-player conversion.
6. Health: page errors, save load failures, offline reload success,
   service worker update success, cost per day (target $0).

Guardrails: session length is not a goal by itself. A calm one-minute
visit that returns tomorrow beats a long anxious session. Market
urgency must not turn into punishment metrics.

## Economy evidence (why a decision is pending)

From the hourly playtest loop, builds 17 to 26:

- Early expansion is heavy: dozens of harvests to grow from 9 to 16
  plots, then very few to reach the next tiers.
- Late game floods: roughly three hundred thousand coins held at
  100 plots against a final plot price under two thousand, with no
  sink.
- Optimal play grows only about 28 to 31 distinct plants from the
  full catalogue, so most content is decoration for optimizers.
- Market and pest amounts become noise at that coin scale.

Options: rebalance (soften early grind, add a garden-fitting late
sink, reward variety, scale market and pest stakes) or polish only.
No rebalance ships without Ganesh's call and before/after numbers.

## Decisions already made

- One loop only: plant, grow, sell, buy plot, unlock. No Today
  feature, no daily cascade.
- Field only, day only, no emoji, original art, garden is the hero.
- No account to play, save on device, offline after first load.
- Market FOMO in minutes is wanted; all other FOMO is not.
- Growth from 10 seconds to 2 days maximum; prototype-fast is
  developer-only.
- Animals by favourite plant; dog always resident; collision required.
- No backend for short links now. Client encoding first: compressed
  visit and backup links, postcard QR. The word-games backend is
  feasible but couples cost and abuse to another product; preferred
  future shape is Cloudflare Worker plus D1 with hash-link fallback,
  only if scan failure, link truncation, gift claiming or sync need
  is measured.
- No monetization before traction; willingness to pay and zero owner
  work are hard gates.
- Reddit is drafts only; Ganesh posts himself.
- Component architecture, inheritance for domain hierarchy,
  composition inside Pixi views, clean code, e2e and visual tests per
  component. Rules in AGENTS.md, root and Bloom.

## Pending calls for Ganesh

1. Economy: rebalance or polish only.
2. GA4: new ganeshks.com stream, merge into codevu, or stay dark.
3. Farm concept pick from the council top ten, or none.
4. Menu grouping: many equal actions today; group or keep flat.
5. Postcard format: large PNG or smaller WebP, after a real QR scan
   and share test on phones.
6. Storage shape: per-garden keys and the `bloom-v2` mirror, as the
   save repository lands.
7. Market gap: show anything in the HUD when no deal is active.
8. Glyph legend: does icon-first UI need one, against minimal text.
9. Sheet drag-to-close: implement or remove the handle.
10. Real-iPhone verdict on build 30 or later, item by item.

## Risks

- First-action confusion kills distribution before depth matters.
  Outside reviews score interface well below art; treat direction as
  real and exact scores as noisy.
- Save loss through browser data clearing, with no account recovery.
  Mitigation is export, backup links and plain warnings, not a server
  by default.
- Service worker and cache staleness on real devices; one manual open
  of a new build may be needed before self-update takes over.
- Rare unreproduced renderer error seen in two hourly runs; trigger
  not isolated. Watch error reports once measurement is on.
- Catalogue breadth without economy reason to explore it.
- Scope creep: every new system must serve the one loop or wait.
- Cost creep: any always-on infrastructure breaks the $0 rule and
  needs Ganesh's explicit word.

## Review cadence

- After the device checklist: update README current state and close
  or carry each item honestly.
- After the economy call: record chosen numbers and simulation here.
- After first real traffic: replace assumptions in README audience
  with observed players, and set numeric targets from real baselines.
- A stopped thread stays stopped until Ganesh reopens it; this plan
  does not reopen anything.
