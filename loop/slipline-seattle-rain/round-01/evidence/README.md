# Round-01 evidence — Seattle rain

Run: `node capture.cjs` (OUT=/tmp/dir for a baseline run).
0 page errors. Version s20270101-12, local only.

- `01-contact-sheet-large.png` / `02-contact-sheet-390.png` —
  the game's own rain painter (`__SLIPLINE__.rain.drawSample`):
  streaks, puddles + ripples, tyre spray, wet sheen, headlight
  reflection, siren reflection, cone in rain, reduced motion.
- `03-dry-chase-390.png` vs `04-rain-chase-390.png` — identical
  staged chase (Spring Street, SEEN / EXIT LOCKED, catch 78%,
  police 39m, player 36 m/s), weather toggled off -> on.
  Rain frame counts: 87 streaks, 23 puddles, 46 ripples,
  11 splashes, 56 spray particles, 14 reflection streaks;
  caps 96 / 72 / 36 / 128 / 14 at quality 1.
- `05-rain-reduced-motion-390.png` — prefers-reduced-motion:
  18 streaks (cap 20), 0 spray particles (2 static fans),
  0 splashes, static puddle rings, sheen/puddles remain.
- `06-pause-rain-toggle-390.png` — pause menu Rain button;
  capture cycles auto -> on -> off -> auto, label follows,
  choice persists to localStorage `slipline-rain`.
- `capture-report.json` — staged state, rain/reduced state with
  counts+caps, seeded-auto samples (2027-01-01..07 x L1/L3/L5:
  Seattle rain/drizzle/dry/heavy mix, Toronto always dry),
  audio gains (dry 0; rain body 0.0316 / patter 0.0174 at
  36 m/s; ducked 0.0196 / 0.0108 while seen), perf snapshot.

Headless proves state and stills, not feel: rain audio balance,
streak speed at 60fps and iPhone frame rate still need a real
device. Headless draw-cost bench was too noisy to tune against
(dry draw itself swung 143-188ms in software canvas); particle
caps + adaptive quality are the guard.
