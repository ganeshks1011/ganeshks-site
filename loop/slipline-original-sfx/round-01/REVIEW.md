# Slipline original SFX — round 01 review

Score: 7.5/10
Verdict: ITERATE (no P0; fix/accept P1s, then ship — deploy not yet done)

Independent review of the unstaged diff in `games/slipline/src/04-sim-core.js`,
`games/slipline/tests/gates.test.mjs`, `games/slipline/audio/CREDITS.md`, the
eight deleted MP3s, and `round-01/evidence/metrics.json`. No code edited.
Concurrent lanes (Toronto script, music, graphics, Bloom, Verge) ignored
except where they entangle this lane's deploy (P1-3).

## What is genuinely good

- No samples, provably: all 8 MP3s deleted, `audio/` contains only
  `CREDITS.md`, grep of `src/` + `index.html` + tests finds no `.mp3`,
  `fetch(SAMPLE…)`, `sampleBuffers`, or `loadSamples`. The gate test asserts
  the same. Licence/OSS-exclusion baggage is actually gone, and CREDITS.md
  says so plainly.
- Recipe completeness on paper: ignition, horn, brake, drift, crash, glass,
  door, drive-by, rain, city, radio, UI all synthesized; engine gained
  intake/exhaust/drift/brake/city/cityAir continuous layers plus a brake
  squeal tone; sirens gained per-city character (London/Paris two-tone,
  Mumbai/Delhi/Bengaluru/Chennai/Pondicherry/Tokyo/Sydney fast-wail, Dubai
  yelp, rest wail) with a 2.01x harmonic. Every current city maps to a style.
- Gains cannot clip. Worst measured one-shot peak is crash 0.177; continuous
  layers are each capped ≤0.034 (engine ≤0.044, drift ≤0.03, brake ≤0.022 +
  0.012 tone, city 0.016+0.006, rain ≤0.034+0.018, sirens ≤0.026×1.55
  harmonic-inclusive), all through sfxGain (≤1) → master 0.9 → compressor
  (−18 dB, 8:1). Even a pessimistic peak-sum stays well under 1.0.
- Mute/sim are airtight: `playSfx` guards `muted`, `sfxVolume===0`, and
  `G.sim`; `sfxEvents` guards sim; `updateAudio` zeroes every continuous
  voice (including the new ones and brakeTone) when muted/hidden/not
  playing/sim; delayed door one-shots re-check mute at fire time. Music
  (concurrent lane) correctly bypasses sfxGain, so Effects-off ≠ music-off.
- Volume persistence works: `slipline-sfx-volume` read at load, clamped
  0–1, written on every change; gate test covers the cycle writing
  `0.35` then `0`. SFX gate test passes in isolation
  (`node --test --test-name-pattern='original synthesized SFX'`).
- Node leaks: none found. Persistent voices are created once in
  `ensureAudio` (+6 noise voices, brakeTone, 2 siren harmonics); one-shot
  oscillators/noise sources all get `stop()` scheduled and are unreferenced
  after. City/radio ambience one-shots are throttled (9–19 s / 11 s).
- Siren audibility is approximately preserved at default volume:
  `sirenGainFor` (distance falloff, 230 m radius, engaged floor, duck) is
  untouched. The new sfxGain default 0.85 costs −1.4 dB, roughly repaid by
  the added harmonic (×1.14–1.32 peak). Relative siren-vs-engine balance is
  unchanged since both route through sfxGain.

## P0

None.

## P1

1. **One-shots are far quieter than the samples they replace; "audible" is
   proven only in isolation.** Metrics RMS: horn 0.0051, crash 0.013,
   ignition 0.0053, radio 0.0015, city 0.0011, brake 0.0016, drift 0.0013 —
   against a continuous engine+exhaust+wind bed of comparable or larger
   gain, on an iPhone speaker. The old crash sample played at gain 0.55 of a
   normalised MP3; the synth crash peaks at 0.177. There is ~14 dB of unused
   headroom (see clipping math above). Either raise one-shot peaks roughly
   1.5–2.5x (crash/horn/ignition/door/radio first) or get the owed iPhone
   listen before claiming Mixkit-style parity. Offline peak/RMS per recipe
   does not establish audibility in the mix.
2. **Radio retriggers unthrottled on seen-flicker.** In `sfxEvents`, the
   `seenNow && !prev.seen` transition fires `playSfx("radio",0.75)` with no
   `radioAt` check (the 11 s throttle only guards the repeat branch; horn
   has its 7 s throttle, radio does not). Flickering at a cone edge can
   spam radio squelch, stacked on the horn and the spotted sting, none of
   them ducked — briefly masking the siren direction cue this game treats
   as load-bearing. Gate the transition on `G.time-prev.radioAt>~6` too.
3. **Deploy is entangled with concurrent lanes; full gates are currently
   red.** `node --test tests/gates.test.mjs` fails on the Toronto lane's
   script-list expectation (`07c-toronto.js` expected, absent from
   `index.html`) — not SFX-caused, but the working-tree `gates.test.mjs`
   also carries the music lane's test, and `audio/CREDITS.md` now references
   `../MUSIC.md`, which is untracked while a staged deletion of the old
   `MUSIC.md` exists. Stage SFX hunks explicitly (never the whole test file
   blind), re-run full gates on the exact staged tree, and only then deploy
   + verify live. The GOAL's "deploy" criterion is unmet until that happens.

## P2

- Dead one-shot branches: `playSfx("brake"|"drift"|"rain")` is never called
  (those sounds are continuous voices, which is the better design), yet the
  metrics render the dead branches. Likewise `sfxBedGains().rain` is
  computed and tested but never applied (rain beds use `rainAudioGain`).
  Delete the dead branches or label them test-only; measure the continuous
  brake/drift/rain/city beds in-mix instead.
- Evidence gaps: no combined crash+glass peak, no siren render, no
  capture script beside `metrics.json` (not reproducible), and no
  screenshot of the pause menu with the new "Effects: med" button (a UI
  change; button is inserted classless next to `pauseSoundBtn` — probably
  fine under `.btnRow button` styling, unverified).
- Volume cycle order is odd: med (0.85) → low (0.35) → off → high (1.0) →
  med. First tap always makes it quieter; "high" is reachable only via off.
  Matches the music lane's pattern, but still surprising.
- Effects volume also scales sirens and engine (by design, since they route
  through sfxGain): Effects = low/off silences the siren visibility cue
  while music keeps playing. Acceptable as an explicit user choice, but the
  label "Effects" undersells that it includes sirens. Consider excluding
  sirens from sfxGain, or accept and note it.
- `sfxEvents` runs before the `document.hidden` check in `updateAudio`, so
  transition one-shots (ignition/drive-by/crash) can fire while hidden.
  Pre-existing behaviour from the sample era; cheap to fix now.
- `ensureAudio` failure path: if construction throws midway, `AC=null` but
  `sfxGain`/`masterGain` may dangle non-null and a retry builds a second
  context. Pre-existing pattern, slightly larger surface now.
- Reload persistence of a stored non-default volume, and invalid stored
  values, are handled in code (clamp + isFinite) but not gate-tested.

## Bottom line

The synthesis work itself is clean, complete, licence-free, leak-free, and
safe on gains/mute/sim. What stands between this and SHIP is loudness
confidence in the real mix (P1-1), one spam path (P1-2), and a clean
staged-tree gate run + deploy (P1-3). iPhone listen remains owed either way.
