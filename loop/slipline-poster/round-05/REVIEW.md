# Slipline poster round 5: home title effect

Goal (Ganesh, 2027-01-02): poster SLIPLINE text effect and font match
the game home title exactly: family, weight, italic, gold gradient,
white glow, shadow. Static poster shown, animated variants kept in
sync.

## Method

Home CSS (`games/slipline/styles.css`): font stack "Avenir Next",
"Segoe UI", system-ui; weight 900; italic; letter-spacing -.015em;
SLIP `linear-gradient(180deg,#ffe98f,#ffc93c 58%,#ff9d2e)` with
`drop-shadow(0 2px 10px rgba(255,176,32,.35))`; LINE `--ink #f2f5fb`;
title `text-shadow:0 4px 28px rgba(0,0,0,.65),
0 0 42px rgba(255,176,32,.14)`. Avenir Next is proprietary and not
installed on this Linux VM (fontconfig falls back to Noto Sans), so
`extract-title-mask.py` segments the exact rendered glyphs from
Ganesh's iPhone home screenshot into SLIP/LINE alpha masks
(633x110, clean P/L split), and `build-poster.py` reapplies the home
effect to those masks at poster scale. Underline rule removed: the
home title has none. Composition otherwise frozen from round 4.

## Reviewer loop (independent, image-based)

- v1: 7.4/10, title match 6.8. P0 gold too candy-bright vs iPhone
  rendering, taxi streak behind LINE, P/L gap (rejected: spacing is
  the exact home spacing). Fixes: gradient mapped over CSS line box,
  glow halved, LINE falloff, dark scrim behind title.
- v2: 8.0/10 title match, no P0. P1 gold still too bright/saturated
  vs home antique gold. Fix: darken/desaturate gradient, soften glow.
- v3: 8.3/10, no P0. P1 overshot: gold too pale/flat, bloom too
  subdued, LINE cream. Fix: deepen/saturate lower third, restore
  moderate bloom, LINE back to neutral.
- v4: 8.8/10, ship, no P0/P1. Residual P2: home lower halves have
  slightly richer metallic amber; indistinguishable at 360px.

Glyphs, weight, italic angle and spacing verified exact against the
home reference in every round. No halo/box/fringe artifacts after
padding glow layers before blur. 360px thumbnail legible throughout.

## Outputs

- `games/slipline/share/slipline-share-1200x630.jpg` (static)
- `games/slipline/share/slipline-share-animated.gif` 480x252, 16 frames
- `games/slipline/share/slipline-share-animated.webp` 640x336, 16 frames
- `games/slipline/share/slipline-thumb-square.jpg` 640x640
- Evidence: `evidence/contact-sheet.jpg` (poster + home title + thumb)

Tests: `npm test` in `games/slipline` 44/44 pass (poster-only change,
no game code touched). External Gemini/ChatGPT review not run; three
independent Muse reviewer rounds instead.
