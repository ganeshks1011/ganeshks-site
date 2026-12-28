# SpinShift v3

Decide once. One veto. No take-backs.
Generic lists, no account, no backend, no tracking. Saved only on the phone.

Loop: a list everyone accepts -> spin, shuffle, or make teams -> one veto
per decision -> lock -> receipt. Pick mode deals from a fair-round bag:
every active item is picked once before any item repeats. Items can be
marked out without deleting them. Preset packs and paste-a-list import
give a first spin with zero typing.

Share links hold a list name, item words, mode, team count, and a seed.
Every recipient derives the same first result and the same veto result.
A recipient keeps their own lists unless they tap Keep this list.
Oversized lists block sharing with a message. Links never truncate.

## Structure

- `index.html`, `styles.css` — shell and styles. No build step.
- `src/logic.js` — pure rules: lists, bag, seeded permutation, results.
  Dates, ids, and seeds are injected.
- `src/share.js` — share-link codec with version and checksum.
  Decoding never throws. Legacy v1 and v2 links still parse.
- `src/store.js` — one repository owns localStorage. Schema v3 migrates
  v2 meals and v1 pantry words into a saved list, keeps history, and
  removes legacy keys only after v3 reads back valid.
- `src/app.js` — DOM wiring only.
- `sw.js` — offline shell. Bump `CACHE` on every release, and the
  `spinshift-build` meta tag in `index.html`.

## Tests

`node --test tests/logic.test.mjs`

## Rules that must not regress

- No free re-roll: once a result exists, the one veto is the only
  re-spin, and the second result locks.
- A share link never overwrites saved lists without a tap.
- A malformed hash never blanks the page or changes saved data.
- The result is derived from the seed. A link never carries a trusted
  verdict.
- Copy: short active sentences, no contractions, little text.
