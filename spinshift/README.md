# SpinShift v2

Decide dinner in one spin, from meals the household already likes.
No account, no backend, no tracking. Saved only on the phone.

Loop: rotation of accepted meals -> tonight filters (time, mode,
kid-safe, use-up) -> spin -> one veto -> lock -> cooked-it log.
Week view plans four nights with one shopping list.
Share links hold food words, meal settings, and a date only.
A recipient chooses: keep my meals, or use their meals.

## Structure

- `index.html`, `styles.css` — shell and styles. No build step.
- `src/logic.js` — pure rules: eligibility, no-repeat, veto pool,
  week plan, shopping list. Dates and randomness are injected.
- `src/share.js` — share-link codec. Decoding never throws.
- `src/store.js` — one repository owns localStorage. Schema v2,
  migrates the v1 pantry keys and removes them only after v2
  reads back valid.
- `src/app.js` — DOM wiring only.
- `sw.js` — offline shell. Bump `CACHE` on every release, and the
  `spinshift-build` meta tag in `index.html`.

## Tests

`node --test tests/logic.test.mjs`

## Rules that must not regress

- No free re-roll: once a result exists, the veto is the only
  re-spin. Unlimited re-spin kills the commitment.
- A share link never overwrites saved meals without a tap.
- A malformed hash never blanks the page.
- Copy: short active sentences, no contractions, little text.
