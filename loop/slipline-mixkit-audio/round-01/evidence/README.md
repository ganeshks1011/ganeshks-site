# Slipline Mixkit audio — round 01 evidence (s20270101-13)

Licence: Mixkit Sound Effects Free License
(https://mixkit.co/license/modal/sfxFree/), verified 2027-01-01.
Commercial/non-commercial + video games allowed inside a larger End
Product; attribution appreciated, not required (recorded in
games/slipline/audio/CREDITS.md); no standalone redistribution —
samples must be excluded/replaced in any OSS pack. Mixkit music
NOT used (music licence bans games). 8 files hand-picked from
https://mixkit.co/free-sound-effects/car/ (each "Download Free
SFX"), downloaded individually via normal download links, no
scraping/bypass.

Files (mono MP3, trimmed + loudness-normalised, 201,753 B total):
ignition 19,688 (Car engine start 1566) · horn 7,985 (Car double
horn 719) · crash 12,582 (Toy car crash 1555) · glass 13,418 (Car
window breaking 1551) · door 6,313 (Car door slam 1564) · driveby
20,941 (Fast car drive by 1538) · rain 60,413 (Heavy rain on car
glass interior 1248, 10s bed) · city 60,413 (Urban city sounds and
light car traffic 369, 10s bed). No skid sample: procedural tyre
scrub already covers it reactively.

Integration (src/04-sim-core.js only): procedural engine/siren core
unchanged (per-city, distance/pan/duck; siren audibility =
visibility untouched). Samples lazy-load after first gesture,
decode once, any failure = procedural fallback. Events from state
transitions in updateAudio: start/restart ignition, first-seen
horn (7s cooldown), violent speed loss crash+glass (1.4s
throttle), escaped driveby+door, busted crash+door. Rain/city
beds loop under the mix, duck while seen (sampleBedGains pure,
gated). Mute (masterGain) and headless sim respected.

Checks: npm test 14/14 at build time (15/15 with the concurrent
music lane's test in the working tree); audio-graph-test.mjs stub
PASS (8 buffers, 2 loops, ignition/horn/crash/glass/driveby/door
fired, muted/sim zero extra starts, rain bed 0.136 / city 0.1) —
see audio-graph.log. MP3 validity via ffmpeg encode/probe;
Chromium headless-shell would not wait on decodeAudioData promises
for a dump-dom check, so real-browser decode + iPhone listen are
owed (Ganesh's ear is the gate).

Reviewer: no independent reviewer available to this subagent
(depth cap, cannot spawn) — disclosed, not substituted. Builder
self-check found/fixed one P1 (crash detector read post-update
speed). No P0 known. Score: not self-scored; capped loop round
1/3, ship gate = no P0 + gates green.

Deploy: commit contains only this lane's files (plumbing commit,
other lanes' staged/unstaged work preserved; merged index.html +
ASSETS-SEATTLE.md re-staged so the graphics lane's staged state
stays coherent). Space sync: not attempted (site canonical).
