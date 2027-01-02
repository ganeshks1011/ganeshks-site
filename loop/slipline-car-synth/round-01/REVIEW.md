# Slipline car synth — reviewer round 1 (independent, evidence + diff only)

Commit reviewed: `5f1347e`. I did not build this. Headless: I cannot
hear it. Score covers what is provable; blend balance, harshness and
"does it sound like a car" are Ganesh's ears on a real device and are
not scored up on faith.

## Score: 6.5/10 — Verdict: ITERATE (no P0, four P1s)

The integration shape is right: new module after 04, wrapper calls the
original first, pure `carSynthParams`/`carTelemetryFrom` with real
gates, persistent nodes, `setTargetAtTime` everywhere in 04a, honest
harness. What holds it back is telemetry that depends on frame rate, an
A/B that is not as clean as its labels, a query override that silently
becomes permanent, and a "22/22" claim that is false at the commit.

## P0

None. Nothing here breaks the game, silences the siren, or leaks nodes
per frame in the synth graph (harness: same graph objects after 30
frames; the +9 nodes are other lanes' one-shots, printed honestly).

## P1

1. **Brake/ABS/steer telemetry is frame-rate dependent; ABS is nearly
   dead at 60 Hz and dead at 120 Hz.** The wrapper computes
   `accel=(speed-prev)*30` and `turnRate=angDiff*30`, inheriting
   module 4's assumption, but `updateAudio()` runs per rAF with
   variable dt (07-render frame loop). Max player decel is
   `TUNING.playerBrake=44` m/s². In *30 units that reads as -44 at
   30 fps (brake=1, ABS fires), -22 at 60 fps (brake=0.73, ABS
   `accel<-20` barely fires only at maximum braking), -11 at 120 Hz
   ProMotion (brake=0.23, ABS never). Same halving hits steer
   (`turnRate/2.2`), so pan/droop are half-strength on Ganesh's
   iPhone. Fix inside 04a only: track real dt (performance.now delta,
   clamped) and divide by it; leave module 4's own layers alone.
   Add a gate: same physical decel at dt 1/30, 1/60, 1/120 gives the
   same brake/absActive.
2. **`?audio=` override persists itself.** Load path:
   `carAudioMode=carAudioModeFrom(location.search, stored)` then
   `setCarAudioMode(carAudioMode)`, and `setCarAudioMode` always
   writes localStorage. One visit with `?audio=synth` permanently
   overwrites the player's persisted choice. Query must override for
   the session only; only the pause button persists. Split label
   refresh from persistence.
3. **"gates 22/22" is false at this commit.** Clean archive of
   `5f1347e`: 21/22. The failing music test
   (`sandbox.musicIntensityFor is not a function`) is pre-existing —
   it fails identically at `5f1347e^`, because committed 08 has no
   `musicIntensityFor` and no `updateAudio` music wrap at all; both
   exist only in the dirty working tree (+172 lines, another lane).
   So the builder's green run depended on uncommitted work, and the
   module header's "the music lane in 08 wraps this wrapper" is not
   true of the committed tree (composition order will still be
   correct when that lane lands: 08 wraps 04a wraps 04). Coordinator:
   do not deploy this commit claiming tests pass; land the 08 lane
   first or state 21/22 with the pre-existing failure named. My own
   working-tree `npm test` also failed (Chennai bake), again other
   lanes' dirt — the clean-archive numbers above are the verdict.
4. **A/B labels overpromise: the old synth never turns off.** In every
   mode, module 4's synth engine (`engineGain`, 0.3x when samples
   recorded), wind, scrub, drift, brake, brakeTone, intake and
   exhaust layers keep playing. "Synth" = pasted synth + old synth;
   "Samples" = samples + old synth (that one is honestly "existing
   behaviour"). Ganesh cannot A/B his pasted engine cleanly, and
   drift/brake stack three sources (old drift ≤0.030 + skid sample
   ≤0.072xmode + new drift ≤0.050xmode; brake similar). Either gate
   the old car layers by mode (synth mode: old engine/drift/brake
   off) or relabel and document the stack. Ear-check will decide if
   the stack is fat or harsh, but the label fix is provable now.

## P2

- Gain math in the header is directionally sane but not proven:
  sample base max is 0.155 (`0.05+0.075+0.03`, sqrt crossfade), synth
  engine 0.040–0.095 is post osc pre-gains 0.75 saw + 0.5 tri, sample
  buffer RMS is unknown, and old-synth layers (P1.4) are excluded from
  the "roughly constant" sums. Blend plausibly ≈ samples level;
  synth-only plausibly quieter. Siren chase base 0.026 was already
  under the sample engine; duck 0.6 on synth engine/road helps, but
  drift/whistle/brake are not ducked while seen — duck them too.
- Drift gate comment is wrong in units: smoothstep starts at
  slipNorm 0.22 = |slip| 0.099 rad, half the render drift onset
  (0.2 rad), i.e. screech begins in hard cornering, reaching ~30% at
  true drift onset. May even sound right; fix the comment or the gate.
- Harness "redline" (7500 rpm, 197 Hz) is unreachable: engineParams
  redline is 6200, so rpmNorm caps ~0.81, fundamental ~165 Hz. Fine,
  but evidence should show the reachable ceiling.
- Sample-loop rewire is a hard disconnect/connect: if a loop is
  audible when first rewired (async load mid-drive), level steps
  1→0.7 (blend) instantly — one click, once. Ramp via the mode gain
  or rewire only while loop gain is 0.
- `ensureCarSynth` partial failure: catch sets `carSynth=null` but
  already-created nodes stay connected (master gain 0, so silent) and
  every frame retries, leaking a graph per frame if the failure is
  persistent. Latch a failed flag. Same silent-failure shape if
  `sharedNoiseBuf` is null: modes do nothing, samples play full.
- Pause screenshot (390px): "Car sound: Synth" button fits, copy is
  clear, grouping Sound/Music/Effects/Car sound/Rain is right. The
  translucent menu bleed-through behind it is pre-existing, not this
  commit. Screenshot shows Synth, not the Blend default — fine as
  cycle evidence.
- Smart quotes: none. File is ASCII except `·`/`—` in comments.
- Inactive silence verified by reading + harness: active predicate
  matches module 4 exactly (`!muted && !hidden && phase==="playing"
  && !sim`), so menu/paused/escaped/busted/G-null all zero master and
  every chain; sample mode gain stays at scale but module 4 zeroes
  the loop gains themselves. No engine idling in menu. Muted also
  zeroes masterGain upstream. Good.
- Per-frame allocation claim holds for 04a itself (preallocated
  telemetry/params/scales, no closures/objects in the update path);
  module 4's own per-frame allocations are pre-existing and out of
  scope. ABS proxy is honestly documented as a proxy in code and
  GOAL.md — keep that wording anywhere player-facing (it isn't).
- Version tag: 04a ships as `?v=s20270101-28` like its siblings;
  deploy must bump the whole set as usual.

## Ear-check remainder (Ganesh, real device, before default-blend ships)

Blend vs samples vs synth at idle/cruise/drift/panic-brake; whether
drift triple-stack screeches or sings; brake hiss + ABS pulse
audibility after the dt fix; pan direction vs turn direction on
screen; siren still cuts through in blend while seen (duck);
idle fundamental 32.5 Hz on phone speakers (likely felt as buzz or
nothing — samples carry idle in blend, synth-only idle may vanish).

## Ship gate

No P0, so this may ship after P1.1–P1.3 are fixed and re-gated, P1.4
is fixed or explicitly accepted by Ganesh, and he has heard the blend.
Deploy once at loop end with the version bump, per GOAL.md.

REVIEW.md left uncommitted for the coordinator.
