# Slipline car shadow — capped goal loop

Goal: Ganesh: "The car shadow looks fake. Can you make it more realistic"
Mode: capped, max 3 rounds / 90 min, ship gate no P0. Start 2027-01-01 12:56 PST.
Scope frozen: car shadow only (player/police/all cities).

Acceptance:
- Soft contact shadow + ambient occlusion under body/wheels (darkest at contact, fading out)
- Directional cast offset matching buildings/light (world SE, world-locked through turns)
- Penumbra/blur gradient, no hard ellipse edge, opacity falls with distance/height
- Shadow shape follows car silhouette (not generic ellipse), all models incl auto/supercar/police
- Turn stability: no swim/pop; readability (cones/EXIT) held; perf: no shadowBlur per car if costly
- Local verify each round, deploy once at end, verify live once

Current: single radial-gradient ellipse rgba .40->0 offset SE (07-render.js drawCar).
Backlog: (new non-regression findings here)

Score history:
- Round 1: 6.5/10, 2 P0 (no contact grounding, slab), ~4m
- Round 2: 7.8/10, 0 P0 SHIP, ~8m. Backlog P1: white-preview halo, crisp side edge, heading090 rear cap (body lean, Ganesh call); P2 motion/perf iPhone.
