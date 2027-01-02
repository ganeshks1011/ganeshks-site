# Slipline original SFX — round 02 review

Score: 8.0/10 (round 01: 7.5)
Verdict: ITERATE (no P0; one new P1 from the radio fix, deploy gate still
open — then ship)

Fresh review, scope limited to round-01 P1 fixes + regressions. Read
round-01 REVIEW.md, round-02 evidence/metrics.json (vs round-01 metrics),
and the working-tree diff of `games/slipline/src/04-sim-core.js`. No code
edited. SFX gate test re-run in isolation: pass (1/1).

## P1-1 one-shot levels — FIXED as specified

A per-recipe multiplier table in `playSfx` (horn 2.2, radio 2.4, city 2,
driveby 1.9, glass 1.8, ui 1.7, ignition/brake/drift 1.6, rain 1.4,
door/crash 1.35) — the quietest got the biggest lifts, the already-loudest
(crash/door) the smallest. Measured round-01 → round-02:

| recipe | peak | RMS |
|---|---|---|
| horn | 0.089 → 0.200 (x2.24) | x2.07 |
| radio | 0.029 → 0.070 (x2.40) | x2.22 |
| ignition | 0.072 → 0.114 (x1.59) | x1.55 |
| crash | 0.177 → 0.252 (x1.42) | x1.33 |
| door | 0.121 → 0.156 (x1.29) | x1.33 |
| glass / driveby / ui / city | x1.57–2.03 | x1.62–1.91 |

That is the 1.5–2.5x raise round 01 asked for, applied where it was
needed. No clipping regression: worst realistic stack is busted
(crash 0.8 + radio 0.7 ≈ 0.20 + 0.05 peak) or spotted (horn 0.8 + radio
0.75 ≈ 0.16 + 0.05), plus beds/siren ~0.1, through sfxGain (0.85 default,
1.0 high) → master 0.9 → compressor. Peak-sum stays ~0.35, far under 1.0.
Continuous layers untouched: engine cruise/brakeDrift metrics identical to
round 01, siren kinds/harmonics identical, `_pageErrors: []`.
Caveat unchanged and accepted: still no in-mix or iPhone-speaker proof;
radio/city RMS (0.0033/0.0021, city called at 0.55 scale) remain ambient-
quiet by design. iPhone listen still owed before claiming parity.

## P1-2 radio throttle — FIXED, with one new regression (P1 below)

The seen-transition now requires `G.time - prev.radioAt > 4` and stamps
`radioAt`, so cone-edge flicker can fire radio at most once per 4 s
(round 01 suggested ~6; 4 is acceptable — it also resets the 11 s repeat
branch, so no stacking). Bonus: `playSfx` now also guards
`document.hidden`, closing a round-01 P2.

## P1-3 deploy entanglement — NOT YET DONE (plan only)

The claimed isolated-HEAD 15/15 gate run has no log in round-02 evidence
(only metrics.json/metrics-print.json), so it is unverifiable from here.
The working tree is still entangled exactly as round 01 described:
`04-sim-core.js` and `audio/CREDITS.md` unstaged, the 8 MP3 deletions
unstaged, `tests/gates.test.mjs` MM (staged + unstaged hunks from two
lanes), `index.html` staged by another lane, `MUSIC.md` staged-deleted
with an untracked same-path file present, and CREDITS.md still references
`../MUSIC.md`. Selective staging is planned, not executed; no deploy yet.
This remains a ship gate: stage SFX hunks explicitly, re-run full gates
on the exact staged tree, deploy, verify live. Not SFX-code-caused, but
the GOAL's deploy criterion is unmet until it happens.

## P0

None.

## P1

1. **New regression: radio/horn can be suppressed for most of the next
   level.** `G.time` resets to 0 every level (`06-sim-levels.js`), but
   `sfxPrev.radioAt`/`hornAt` are never reset. Round 01's unthrottled
   transition always fired the first-spotted cue; now, if the previous
   level's last radio fired at t=55, the new level's first spotted
   transition is gated until t>59 — and because the horn is nested inside
   the radio gate, the horn is suppressed too, even when its own 7 s
   throttle has long expired. The load-bearing first-spotted audio cue
   silently vanishes on level restart/next level. One-line fix: in
   `sfxEvents`, when `restarted` is true, reset
   `prev.radioAt = prev.hornAt = prev.crashAt = -99` (and `cityAt = 0`,
   same bug, ambient-only). Add a gate assertion if cheap.
2. **Deploy gate (P1-3 above):** selective staging + full gates on the
   staged tree + deploy + live verify still outstanding; isolated-HEAD
   15/15 claim needs its log saved as evidence to count.

## P2

- Horn nested inside the radio gate: even within one level, a re-seen
  transition inside the 4 s radio window drops the horn for that
  transition entirely (prev.seen updates). Masking-wise harmless; if the
  horn matters as a cue, hoist it out of the radio condition.
- Round-01 P2s otherwise unchanged: dead brake/drift/rain one-shot
  branches (now also amplified, still never called), volume cycle order,
  Effects label covering sirens, no combined crash+glass render, no
  pause-menu screenshot, no capture script beside metrics.json.

## Bottom line

Levels and throttle are genuinely fixed and measured; nothing else
regressed (beds, sirens, mute/sim, no-sample grep all clean). Fix the
cross-level throttle reset, then do the selective-staging deploy with a
saved gate log. iPhone listen remains owed either way.
