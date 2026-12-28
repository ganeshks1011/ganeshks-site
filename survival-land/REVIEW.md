# Visual review (Dec 27 2026)
Round 1 independent reviewer: 5/10. P0s: player missing, swim on dry sand, USE unexplained, terminal door inactive, plane blocks view, stats drain under modal, conflicting objectives.
Fixes: boy + Cookie bear visible ahead-right; swim spawn in water with chevrons, JUMP/USE hidden swimming; context buttons (EAT/OPEN/TAKE/SLEEP); glowing terminal door + path chevrons; plane camera raised/back, HOLD GAS; meters pause under Part 1 card; coconut marker; Restart demoted; health bar green.
Round 2 reviewer: 6/10, playable guided sequence, still prototype-looking; island arrival screenshot duplicated card (evidence limit). Further fix: avatar smaller/farther, swim chevrons smaller, plane camera above tail.
Rejected with reason: remove Chapters (chapter select required, Bujji uses it); ring counter (rings decorative, objective is island); third-person-only camera (Bujji asked first person in FVM Ch3; avatar beside-ahead is compromise).
External Gemini/ChatGPT review did not run.

## v2 controls fix (Dec 27 2026, Bujji: screen up/down, plane up/down, jump, USE)
Root causes: drag-look only on top-right 55%x62% patch and flight camera ignored pitch; plane climb scaled by speed (invisible at low speed, camera locked to altitude); JUMP hidden in swim, USE hidden except survive (labelled EAT).
Fixes: full-screen raw-touch drag look (HUD pointer-events none, joystick/buttons on top), pitch in flight camera, strong climb/dive with nose pitch + camera altitude lag, joystick UP/DOWN pills, stacked UP-over-DOWN hold buttons, big JUMP (airport/swim splash hop/island, grounded only) + big USE always in Part 1 (terminal door, swim splash, coconut/mat).
Reviewer round: flight 4/10, swim 6/10. Applied: UP above DOWN spatially, dark-pill joystick labels knob cannot cover, shorter banner, plane shrunk 0.72 + camera back, buttons 98px darker with text shadow. Rejected with reason: remove UP/DOWN buttons or hide swim JUMP/USE — Bujji explicitly asked for up/down help, jump, and a USE button; buttons are alternatives, never required together (GAS+joystick is the two-thumb path). Remaining P1: swim character reads standing, sign partly blocked, palm geometry — next visual pass, not controls.
External Gemini/ChatGPT review did not run.

## Day/night v3 review (Dec 27 2026)
Round 1: day 6/10, night 5/10, swim 3/10, arrival 4/10. P0s: duplicated/conflicting timers, stale toast, safe fire/mat not findable, swim not visible, Clark absent.
Fixes: shorter objective, Daytime now/next + Night now/next (both minutes kept, Bujji asked), progress bar, banner cleared on step change, fire/mat light pillars + safe ring, bigger monsters, Clark person+sign at door, swim spawn nearer shore, MAT/CLARK guide arrow HUD.
Round 2: 6/10, objective/minutes/progress/monsters fixed; safe spot still not findable facing away -> guide arrow added after. External Gemini/ChatGPT did not run.

## Quick timers + monsters v4 review (Dec 27 2026)
Reviewer day 6/10 night 5/10. P0 disposition: timer contradiction fixed with "lasts" vs "now left" labels and Monsters: 3 HUD line; timer already pauses on Part 1 card; mat/fire light pillars + guide arrow + safe ring already exist (screenshot player stood at mat looking north, mat behind camera). Rejected: removing both timers (Bujji asked daytime + night amounts), contextual SLEEP/EAT replacing USE (Bujji explicitly asked USE button), RUN button (unasked button, player already much faster than monsters). External Gemini/ChatGPT not run.
