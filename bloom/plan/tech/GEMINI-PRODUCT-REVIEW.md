# Gemini product-plan review — Bloom

Reviewed 2026-12-26 with `gemini-3.5-flash-lite` via the registered
Google Gemini API connection. Input: `../PRODUCT-REQUIREMENTS.md`
(build 31 state) with owner hard constraints stated in the prompt.
Raw review below, unedited except this header and the disposition.

## Update 2026-12-26 — gameplay/UX priority (Ganesh)

Economy balancing, monetization, coin sinks, and economy simulation
were removed from the plan after this review. The review's economy
material below (early grind as an economy problem, cosmetic sink,
PR-019 profit floor, PR-152 economy simulation, OD-1) is superseded:
PR-019 is now "no grind gate", pacing is a gameplay-feel question
(PR-111, PR-152), and there is no OD-1. The first-minute/first-action
critique stands and is now the top priority (PR-066, PR-071–PR-076,
PR-140–PR-144).

## Disposition

Applied to PRODUCT-REQUIREMENTS.md:
- New PR-019: price reductions obey the PR-015 profit floor. (Superseded same day: PR-019 is now no grind gate.)
- New PR-058: storage-write failure warns, offers export, never blocks play.
- PR-053: import name/id collision uniquifies, never overwrites.
- PR-063: duplicate/disabled-zero controls defined testably.
- PR-069: sheet inertness is a binary visual-matrix check.
- PR-080: PWA safe-area insets. PR-081: background SW update check.
- New PR-085 asset-bundle failure state; PR-086 performance/memory budget + culling.
- PR-113 updated: save maintainability landed build 31.
- New PR-124 retention cohorts; PR-131 share-link length measured.
- PR-150 first-action clarity pulled into Phase 0. (PR-152 economy
  simulation and cosmetic sink superseded same day: out of scope.)

Rejected / not applied:
- Cut/defer animal attraction and architecture rules: already built
  and owner-directed; removing them saves nothing now.
- Cosmetic coin sink: out of scope entirely after the gameplay/UX
  priority call.
- Daily streaks, push-driven retention, cloud save backend,
  tutorial overlay, early IAP/ads, React Native/Unity rewrite:
  violate owner constraints (Gemini itself flagged these).

---

### 1. Verdict

**Score: 8/10**

This is an exceptionally tight, disciplined product requirements plan that respects hard architectural and operational constraints better than 99% of specs I read. It correctly prioritizes a zero-backend, zero-account, offline-first experience while avoiding exploitative retention traps. Will it produce returning players? Yes, for a niche of casual, puzzle-minded cozy gamers who value zero friction, but *only* if Phase 1 (real-device truth and first-action clarity) aggressively fixes the current interface lag noted in PR-112. The biggest risk is not technical—it is the early-game economy grind (PR-111) coupled with first-action confusion (PR-160), which will cause players to bounce within the first 60 seconds before they ever experience a return loop.

---

### 2. Gaps

1. **Explicit Error States for LocalStorage Quota Exceeded:** PR-052/PR-053 handle saves, but there is no requirement for what happens when a mobile browser denies `localStorage` writes (e.g., private browsing mode or full storage).
2. **Asset Failure Fallbacks:** PR-091 defines AssetPack bundles, but lacks a requirement for rendering a clear, non-crashing UI state if a sprite sheet fails to load on a flaky mobile connection.
3. **PWA Standalone Viewport Edge Cases:** PR-080/PR-081 specify mobile-web views, but do not mandate handling for mobile notch/dynamic island safe-area insets when running in PWA standalone mode.
4. **Export File Collision Handling:** PR-053 details imports, but fails to specify what happens if an imported `.bloom.json` shares a duplicate name or ID with an existing local garden.
5. **Memory Leak Profiling Threshold:** PR-098 mentions graphic reuse, but lacks a measurable memory or garbage collection threshold for long-running sessions or heavy plot expansion (100+ plots).

---

### 3. Contradictions / untestable requirements

* **PR-015 vs PR-041:** PR-015 states "Selling always profits: sale price is never below seed cost plus one coin, after demand caps, market, and pest effects." However, PR-041 states pests "nibble sale value by 10/20/30% over time... and never destroy a plant." If a base plant costs 10 coins, sells for 11 (+1 profit), and a pest applies a 30% reduction, the sale price drops to 7.7 coins, which is *below* seed cost. This is a mathematical contradiction.
* **PR-063:** "one primary indicator per crop, signs above crops, no duplicate or disabled-zero bulk controls." The phrase "no duplicate or disabled-zero bulk controls" is untestable as written because "duplicate" is undefined in this context (e.g., does it mean visual duplication or functional redundancy?).
* **PR-069:** "The screen-reader inert gap behind sheets must close (Phase 1)." This mixes an implementation task with an open-ended phase reference rather than a binary, testable pass/fail condition for a release gate.

---

### 4. Prioritization critique

* **Over-weighted:** 
  * *Architecture and Component Rules (PR-093 through PR-098):* While clean code is great, spending extensive spec real estate on strict TypeScript inheritance hierarchies and component contracts before validating if the core loop hooks players on a real iPhone (PR-151) is premature engineering perfectionism.
  * *Animal Attraction Mechanics (PR-033, PR-034):* Collision footprints and steering for stray dogs and boars are secondary garnish. Cut or defer until the core plant-grow-sell loop feels buttery.
* **Under-weighted:** 
  * *First-Minute Friction (PR-066, PR-160):* Acknowledged as the weakest area (PR-112), but sequenced behind foundational refactors (PR-150). Fix the onboarding UX *first*; dead architecture is worthless if nobody gets past plot 1.
* **Sequencing Errors:** 
  * Phase 2 places the economy rebalance *after* stability. If the economy inverts (PR-111) and late-game progression breaks, playtesting on real devices (Phase 1) will yield false negatives because the economic pacing is fundamentally broken.

---

### 5. Economy / retention / distribution / metrics critique

* **Economy Inversion (PR-111):** The transition from a painful early-game grind (dozens of harvests to go from 9 to 16 plots) to an infinite late-game money printer (300k coins, zero sinks at 100 plots) will cause churn. *Experiment:* Introduce a cosmetic or land-shaping coin sink (e.g., decorative bridges, stone pathways, or plot tier upgrades) that scales exponentially without breaking the $0 backend rule.
* **Retention Without Notifications:** Relying solely on market FOMO (PR-040) and organic return for a game with 2-day max growth times (PR-016) is a high-churn strategy for casual mobile users. *Experiment:* Track 1-day retention cohorts immediately upon turning GA4 on (OD-2); if 1-day return is under 15%, the lack of appointment mechanics means the game fails to form a daily habit loop.
* **Distribution Bottleneck:** Relying entirely on user-generated Reddit posts and local QR code scans (PR-131, PR-132) without a short-link infrastructure means viral loops will break on character limits in text messaging. *Experiment:* Measure raw clipboard-copy length for share strings; if it exceeds standard SMS length limits, force compressed client encoding tightening.

---

### 6. Tech quality critique

* **LocalStorage Reliability (PR-052):** Relying strictly on raw `localStorage` JSON without a transaction wrapper or corruption check leaves saves vulnerable to partial writes if a mobile browser crashes mid-save. 
* **Asset Loading & Caching (PR-091, PR-106):** AssetPack managing multi-resolution atlases (`{m}` manifests) is solid, but relying on manual service worker updates via "one manual open of a new build" (PR-162) is a poor user experience for PWA return visitors who might hit stale cached code bases.
* **Rendering Performance:** PixiJS v8 with thousands of objects at 100+ plots requires strict avoidance of scene-graph thrashing. PR-098 correctly targets zero per-frame allocations, but lack of a spatial culling requirement for off-screen plots will eventually cause mobile frame drops.

---

### 7. Specific edits

#### ADD
- **New PR suggestion: PR-019**
  - **Wording:** Pest value reductions (PR-041) must calculate against the crop's net profit margin, ensuring the final sale price never violates the absolute PR-015 profit floor.
  - **Rationale:** Resolves the mathematical contradiction between pest penalties and the guaranteed profit floor.

#### ADD
- **New PR suggestion: PR-058**
  - **Wording:** If `localStorage` write throws a quota or security exception, the app must display a non-blocking toast warning and offer an immediate backup file download (.bloom.json).
  - **Rationale:** Prevents silent save failures on restricted mobile browser sessions.

#### EDIT
- **Target PR id: PR-063**
  - **Wording:** The garden is the hero. Icon-first controls, minimal text, 44px minimum touch targets, bottom sheets over popovers, one primary indicator per crop, and signs above crops.
  - **Rationale:** Removes the vague and untestable phrase about bulk controls.

#### EDIT
- **Target PR id: PR-150**
  - **Wording:** Phase 0, stabilize and onboard: finish characters/components refactor, land PR-057 save maintainability, and fix first-action clarity (PR-066). Acceptance: typecheck zero, tests green, 100-plot playthrough clean.
  - **Rationale:** Pulls first-action clarity forward into Phase 0 so engineers don't polish broken onboarding.

#### EDIT
- **Target PR id: PR-162**
  - **Wording:** Service worker cache staleness: service worker must perform background validation checks to prompt or auto-apply updates without requiring a manual second reload where possible.
  - **Rationale:** Eliminates reliance on clumsy user behavior to clear stale asset caches.

---

### 8. Generic advice to reject

* *"You need to add daily login streaks and push notifications to drive retention."* — **Reject.** Violates the hard constraint: no missing-day punishment, no energy/ads, and breaks the calm vibe.
* *"Move your save data to a cloud backend (Firebase/Supabase) so players don't lose progress."* — **Reject.** Violates the hard constraint: $0/scale-to-zero and no backend until measured triggers. Local export/import is sufficient.
* *"Add an interactive tutorial overlay with blinking arrows pointing at the first plot."* — **Reject.** Violates PR-066 and PR-112 intent; the game must teach itself implicitly through spatial design and clear UI affordances without a lecture.
* *"Incorporate in-app purchases or rewarded video ads early to test monetization appetite."* — **Reject.** Violates hard constraints: monetization only after traction + willingness to pay + zero owner work, and never ads in the field.
* *"Rewrite your PixiJS game using React Native or Unity for better cross-platform deployment."* — **Reject.** Massive scope creep; Vite + TypeScript + PixiJS meets the zero-install, browser-first constraint perfectly.
