# YOINK y20261230-4 r2 — Independent Review

**Overall: 7.4/10. Deploy for Ganesh iPhone thumb test: NO** (fix P0/P1 first).

Verify facts given to reviewer: 25/25 PASS, 0 console errors, auto eats
12 sweets in order, 16 yanks, bestCombo 7, air-yoink slow-mo capped 0.8s.
Headless fps ~43 SwiftShader, not device.

## Scores

| Category | Score | Reason |
|---|---:|---|
| Readability / teaching | 6.5 | Banner names sweet, almost never teaches verb (drag/stick/stretch/release). |
| Visual quality | 7.5 | Charming harbour, good Miso faces; sweets small vs busy buildings; stretched arm reads yellow rubber band. |
| Animation (inferred) | 7.0 | Strain/flying poses sell motion; arm uniform flat band, hand swallowed by sweet. |
| Simplicity | 8.5 | No timers/lives/menus; one banner, one target, one gesture. |
| Mobile fit | 7.0 | Fits, ~44px buttons; ~21% dead water, play band squeezed middle. |
| **Overall** | **7.4** | Below prior 7.7: teaching clarity down as mechanics up; ghost-hand/cake fixes partial. |

## Five checks

1. Donut first screen: PASS barely — visible, ringed; ghost hand on top-right, dotted arc reads throw trajectory not drag path; banner names goal not action.
2. Ghost hand not hiding sweets: FAIL partial — covers donut quadrant (01), cupcake cherry/top (02), gummy head (03), crate lock + cupcake half-hidden (05), most of cake top (07). Only jar clean.
3. Air-yoink intro: FAIL — banner "Launch! Grab it mid-air!", lollipop big ring + ghost hand on lamp small ring: three signals, no sequence. 08 same reverse + unexplained pink round face under platform.
4. Perfect gold: FAIL — 15 no PERFECT text, gold indistinguishable from normal stretch (10 same); 19 "PERFECT x2" clipped left edge reads "ERFECT x2". Blocks deploy alone.
5. End card: FAIL — "Sweet Legend!" with 2/3 stars; "best combo x3" vs verify bestCombo 7; score 6978 only in HUD pill; Miso half-behind card; Play again overlaps card edge + arm; confetti clipped top.

Word count clean except celebrations: 14 has 7 tokens (COMBO/+250/yum/Clean/AIR-YOINK), banner gone; 19 banner missing during celebration. Dead space bottom ~180px + top ~110px. Materials sticky/bouncy only banner adjectives, no visual tell in stills.

## P0

1. PERFECT clipped: centre reward word x=195, cap width 340, auto-shrink font 44→32 min, 16px side margin. Same clamp AIR-YOINK.
2. No gesture teaching: first sweet only, 13px sub-pill under banner: "Drag Miso's hand to the donut, then let go!" Remove after first successful yoink.

## P1

3. Ghost hand +30px right, −26px up from sweet centre, ~36px, 75% opacity, fingertip at sweet edge; sweet 100% visible; reshoot 01/02/03/05/07.
4. Cake 1.6x, raise 36px clear of barrels; final sweet biggest target.
5. Air-yoink two-step banner: "Grab the lamp, then let go!" (only lamp glows, lollipop 60%) → on launch "Grab the lollipop mid-air!" (only lollipop glows). Wrap: "1. Wrap the post" → "2. Pull the crate", cupcake dimmed till crate moves.
6. Perfect reads: normal arm pink tapered sucker dots, hand on top of sweet; yellow/gold reserved exclusively perfect.
7. End card one truth: stars/title match, "Score 6978" on card, combo label matches verify ("best combo 7" or "combo bonus x3"), Miso fully visible, Play again 16px clear, confetti in safe area.
8. Reward stack max 2 labels: big word + one combined "+300 · Clean"; drop yum when big word; banner stays dimmed 70% during celebrations.
9. Pink face under platform (08): remove or banner names it.

## P2

Dead water shift/crop, HUD pill simplify, banner font consistency, material tells (sticky gloss/drip, bouncy idle squash), arm taper 26→16px pink belly stripe.

## Verdict

Deploy NO. Fix P0 1-2 + P1 3-7 (8-9 in scope), reshoot 01/04/05/07/15/18/19 at 390x844, then thumb test. Core loop/simplicity/12-sweet arc right; teaching + reward presentation fail.
