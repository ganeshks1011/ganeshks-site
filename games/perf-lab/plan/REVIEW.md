# PERF LAB reviewer loop

Independent reviewer subagents, screenshots at 390×844 (2× capture)
+ desktop 1024×640. Headless SwiftShader fps (~1) ignored by
reviewers; layout/readability judged. External Gemini/ChatGPT
review not attempted (unlisted owner proof page).

## Round 1 — 6.5/10, no P0
P1s: stress slider unlabeled; C/B/F cryptic; tier chip wasting a
row; FPS not hero / split attention; unexplained red dot;
foreground clouds washing out road/ball; wordy hint.
Fixes: STRESS label + 28px thumb; AUTO/CINE/BAL/FAST segmented;
tier pill into title row with HOLDING/DROPPING status; FPS accent
border; cloud opacity 0.5→0.2, smaller; hint shortened +
auto-hide on first drag; stat labels 11px; build tag darkened;
safe-area max().

## Round 2 — 7.2/10, no P0
P1s remaining: DROPPING misleading in manual tier; FPS still not
hero (border only). P2s: hint wrap, foreground cloud, title-row
geometry, buttons 43px.
Fixes: manual = LOCKED amber, AUTO = HOLDING/DROPPING colored
status word; FPS chip flex 1.35, 30px value, amber label; hint
nowrap; buttons 46px; cloud opacity 0.14; pills equal height.

## Round 3 — 7.9/10, no P0, no confirmed P1. Ship for iPhone test.
Both P1s verified fixed in captures (LOCKED amber in manual;
FPS hero chip). AUTO HOLDING/DROPPING states not captured
(code-trusted); worst case CINEMATIC + DROPPING pill width
guarded with nowrap/flex-shrink and tighter status spacing.
P2 cosmetics: build-id separator, foreground cloud edge at 0.14
opacity accepted.

## Owed real-device check
Ganesh's iPhone: actual fps per tier, governor stepping under
stress 3×, safe areas (Dynamic Island / home indicator), slider
thumb feel. Headless numbers prove draw calls/DPR/triangles only.
