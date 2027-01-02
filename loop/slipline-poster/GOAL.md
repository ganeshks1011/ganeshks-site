# Slipline poster loop

Goal: replace the rejected cartoon share poster with a click-worthy,
realistic-feeling game poster. It must show SLIPLINE huge, a taxi under
police pressure, Seattle identity, and EXIT, and read at thumbnail size.
Animated share version plus static 1200x630 JPG. No em dashes in copy.

Mode: capped. Max 3 rounds or 90 minutes. Ship gate: no P0, then
Ganesh picks. Start: 2027-01-02 03:59 UTC. Round 1 produces A/B
variants and a contact sheet only. No deploy, no meta change in round 1.

## Acceptance criteria

1. Title SLIPLINE is the largest element and legible at 300px wide.
2. One promise only: lose the police, reach EXIT unseen. No chips,
   no cartoon icons, no feature inventory, no rain-streak cliche.
3. Imagery is actual current gameplay render (staged scenario capture),
   graded dark and photographic, not flat vector clip art.
4. Taxi and at least one police car are large, close, and in tension.
   Seattle landmark or waterfront identity is visible in frame.
5. EXIT is present as an in-world goal, not a sticker.
6. Static JPG exactly 1200x630. Animated GIF and WebP of the winner
   candidate, subtle motion only (siren glow, light sweep), loop clean.
7. Contact sheet shows variants full size and at thumbnail size.
8. Builder does not score. Fresh reviewer scores round 1 evidence.

## Research principles (Steam capsule / racing key art, original use)

Sources: trapplan.com key art guide, games.gg Steam capsule guide,
3dai.in key art guide. Principles only, no copied composition or art.

- One promise, not inventory: failing capsules show hero, world, logo,
  enemies and HUD at once. Commit to one verb. Here: escape.
- Design smallest first: discovery happens near 231px wide. One focal
  silhouette, high value contrast, 2 to 3 colour palette, logo legible
  at thumbnail or the art is broken where it matters.
- Show the verb mid-action: a frozen moment of consequence (police on
  the taxi bumper, EXIT ahead) reads as gameplay. A posed portrait
  reads as wallpaper.
- Genre signal on purpose: dark night street, red and blue siren wash,
  yellow taxi. Instant police chase before any word is read.
- Text beyond the title dies at thumbnail size. Steam capsule rules
  allow only artwork, game name and subtitle. One short line maximum.
- Push scale: threat bigger and closer than in game is allowed key art
  drama, as long as everything shown exists in the game.
- Light for thumbnail: strong key light, rim separation, background
  darker than subject. Detail flattens, value contrast survives.

## Score history

| Round | Score | P0 | P1 | Summary | Elapsed | Commit |
|---|---|---|---|---|---|---|
| 1 | 5.2 | 4 | 5 | A/B variants, cars small, no Seattle place, EXIT hidden in B. Do not ship. | | |
| 2 | 7.2 | 1 | 4 | Chase fixed at scale, EXIT in frame, Seattle still text-only grey slab. Ship gate fails. | | 8185e90 (review landed with round 3 deploy) |
| 3 | 7.9 | 0 | 4 | Waterfront bay and pier top-right, EXIT on chase diagonal but ring shrunk to about 88px, night grade, deployed. Ship gate passes, Ganesh picks. Final capped round. | about 54 min cumulative | this review commit |

## Backlog

- Winner meta swap (og:image, twitter:image) after Ganesh picks.
- Vertical capsule crop if a store or social surface needs it.

## Round 2 builder note

Inspiration source added at Ganesh's direction: Steam racing
category capsules (https://store.steampowered.com/category/racing),
principles only, original composition. Applied: artwork plus game
name plus one subtitle line, one focal hero subject (the chase) on
a diagonal, logo legible at 231px, genre readable in one second,
design smallest first. Round 2 is one recomposed waterfront poster
(Alaskan Way, zoom 4.55, taxi 202px, police 222px, gap about 49px,
EXIT ring about 145px clear of the title, title 86% of round 1,
lifted grade, red/blue siren wash, animated alternate plus
headlight sweep). Evidence in round-02/evidence with NOTES.md.
No deploy yet. Builder does not score; fresh reviewer next.

## Round 3 builder note (final capped round)

Northbound Alaskan Way waterfront staging: Elliott Bay, shoreline
and pier finger in the top-right, EXIT on the police-taxi diagonal,
cars kept at round-2 scale, night grade, halo and eye badge hidden
in staging, red/blue phases fully alternate. Great Wheel cannot
share the frame at this car scale (66m from 1st Ave, rim capped
54px radius); waterfront alternative used, ceiling recorded in
round-03/evidence/NOTES.md. Deployed to games/slipline/share/
(animated GIF 480x252, WebP 640x336, static 1200x630) with meta
updated. Builder does not score; fresh reviewer next.
