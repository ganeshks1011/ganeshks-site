# Gemini UI/gameplay review — Bloom

- Date: 2026-12-26
- Model: `gemini-3.5-flash-lite` via the registered Google Gemini API
- Inputs: current `plan/PRODUCT-REQUIREMENTS.md` at review time, build
  `b20261226-31` mobile screenshot, component-gallery seed tray and HUD,
  crop-state strip, boy-state sheet, and animal-state sheet
- Scope: UI/gameplay only. Economy and monetization were explicitly out
  of scope; coins appear only as core-loop feedback.

## Disposition

Gemini was asked for exact px, ms, easing, counts, states, copy, tap
sequence, animation timing, hierarchy, spacing, contrast, and acceptance
thresholds. The useful specifics were adapted into PR-071–PR-079,
PR-087–PR-089, and PR-109 and their tech specs. Numbers in the PRD are
targets to verify on a real phone, not claims about the current build.

Corrections and rejections:

- The mobile screenshot is a mature 100-plot dev garden, not cold
  launch. “Helpers all day” is a discovery card in that state, not proof
  of a first-launch tutorial modal. Applied instead as a stricter rule:
  no discovery card, save prompt, drag hint, market badge, or toast may
  compete with the first action on a fresh garden.
- Scores were returned out of 100 despite the prompt asking for 10:
  UI 7.2, gameplay 8.5, first-action 4.5, visual states 8.8 after
  conversion. Direction is useful; exact scores are noisy.
- Rejected sub-44px targets (36px pills, 40px buttons, 36px Plant,
  10px badge text). Bloom keeps 44px minimum targets and 12px minimum
  badge text.
- Rejected fixed coordinates that do not fit 390px, the 76px seed-card
  width with a category rail, HUD fading to 0.15 during pan, animal
  fade-in teleporting, a hexagonal deterrent aura, and performance
  targets that contradict measured bundle size (256KB critical,
  1.2s first playable). Adapted to feasible exact budgets in PR-088.
- Rejected price-led accessibility labels and session copy. Labels name
  the plant, state, habitat, growth time, and action.
- Kept, with adaptation: one anchored first-action hint, 3s/60s naive
  user thresholds, exact HUD/sheet geometry, drag-close thresholds,
  hit-area priority, one-primary-indicator priority, boy/animal timing
  targets, particle/toast caps, reduced-motion replacements, and
  measurable performance/accessibility acceptance.

## Raw Gemini review

# Bloom:
 Senior Mobile Game UX & Gameplay Review

## 1. Verdict & Scores

- **UI Score:** 72/100
  *Verdict:* High-fidelity pixel assets are drowned out by competing HUD containers, redundant visual badges, and modal overlays that obscure the isometric garden hero.
- **Gameplay Score:** 85/100
  *Verdict:* The core loop (`plant` -> `grow` -> `harvest` -> `sell` -> `buy plot` -> `unlock`) is mechanically sound, highly satisfying, and properly scoped, but lacks immediate spatial feedback during complex multi-plot actions.
- **First-Action Score:** 45/100
  *Verdict:* The weakest link; new players face an unguided field with 9 mature plots and an intrusive bottom-center tutorial dialog ("Helpers all day") that masks actionable gameplay targets.
- **Visual States Score:** 88/100
  *Verdict:* Exceptional sprite variety across 12 distinct life cycles, maintaining isometric base alignment ($x=0, y=+8$), though secondary indicator clutter interferes with the single-primary-indicator rule (PR-063).

---

## 2. First 10 Seconds

### Timeline Progression
- **t = 0.0s (Load Complete):** Application mounts. The canvas renders a 9-plot isometric garden filled with ripe strawberries. The HUD displays the coin pill ($1.1\text{k}$) and Level 8 badge at the top-left, audio toggle and menu at top-right, and the seed/harvest tray at the bottom. **Crucial Failure:** A prominent bottom-center modal (`w: 320px`, `h: 110px`) obscures the lower plots with the copy *"Helpers all day / Helpers work the whole day"* and a large red `"Nice"` button.
- **t = 0.5s:** The service worker finishes initialization in the background. The stationary boy gardener sprite rests near the bottom-left edge holding a watering can. No camera motion occurs.
- **t = 2.0s:** Player scans the screen. The conflict between the bottom-center "Helpers all day" modal and the bottom-right harvest tray (`count: 91`) causes fixation paralysis.
- **t = 5.0s:** Naive player taps the glowing harvest basket icon in the bottom-right tray (`w: 56px`, `h: 56px`, border: `#E8A33D`).
- **t = 10.0s:** Boy transitions from idle to harvest mode, steps toward the nearest plot, and executes the first harvest interaction.

### What Must NOT Be Visible at t = 0
1. The bottom-center tutorial/feature modal ("Helpers all day"). It must be stripped entirely from the initial cold-launch flow, as it violates PR-066 (first action obvious within seconds with no tutorial wall).
2. The "Save garden link" pill container floating directly above the Torii gate. It introduces unnecessary meta-UI friction before the core loop is experienced.

### Acceptance Test (5 Naive Users)
- **Condition:** 5 users with zero prior exposure to Bloom open the mobile web build on a 390px viewport.
- **Pass Threshold:** $\ge 4 / 5$ users successfully tap an actionable harvest target or the harvest mode tray icon within **3.0 seconds** of initial load without scrolling or closing modals.

---

## 3. First 60 Seconds Tap Sequence

1. **Tap 1: Harvest Tray Icon** (`x: 320px, y: 790px`, size: $56\times56\text{px}$).
   *Response:* Tray badge pulses (`scale: 1.15`, duration: `150ms`, easing: `cubic-bezier(0.34, 1.56, 0.64, 1)`). Boy switches to harvest mode (basket tool equipped). Latency: $<30\text{ms}$.
2. **Tap 2: Central Strawberry Plot** (`x: 195px, y: 520px`, diamond hit area).
   *Response:* Boy pathfinds to target at $120\text{px/s}$. Contact at `t = 450ms`. Floating coin/harvest particle bursts upward (`dx: 0, dy: -40px`, duration: `600ms`). Coin counter increments with a scale pop (`scale: 1.2 -> 1.0`, `200ms`).
3. **Tap 3: Swipe / Bulk Harvest Action** (Tap swipe tray at `x: 430px, y: 790px`).
   *Response:* Batch-harvests remaining ripe crops within a 3x3 radius. Single audio trigger. Batch save executed in memory (`1` state commit).
4. **Tap 4: Seed Tray Toggle** (`x: 30px, y: 790px`, strawberry seed card).
   *Response:* Seed tray bottom sheet slides up from screen bottom (`duration: 250ms`, easing: `cubic-bezier(0.16, 1, 0.3, 1)`).
5. **Tap 5: Seed Card Selection** (Strawberry card, `x: 70px, y: 720px`).
   *Response:* Selection gold border highlights (`#E8A33D`, width: `3px`). Detail strip updates.
6. **Tap 6: Plant Action Button** (`x: 320px, y: 720px`, copy: `"Plant"`).
   *Response:* Sheet dismisses downward (`200ms`). Boy equips seed packet sprite.
7. **Tap 7: Empty Soil Plot** (`x: 195px, y: 520px`).
   *Response:* Seed drops, soil transitions to "Seeded" state, coin count deducts matching seed cost.

### Failure Recovery (Wrong Tap)
- Tapping an invalid plot (e.g., trying to sow on a mature non-resting crop) triggers a mild haptic pulse (`15ms`) and a subtle red alpha flash (`rgba(220, 50, 50, 0.2)` on the plot diamond for `150ms`). No error dialogs or text toasts appear (satisfying PR-071: "a missed tap never silently does the wrong action").

---

## 4. HUD Hierarchy

### Layout Specifications (390x844px Portrait / Landscape Ref)
- **Top Safe Area Inset:** `max(12px, env(safe-area-inset-top))`
- **Top Bar Z-Order:** `z-index: 100` (Fixed absolute positioning).
- **Top-Left Elements (Coin Pill & Level Badge):**
  - Gap between Coin Pill and Level Badge: `8px`.
  - Coin Pill: width `auto` (min `90px`), height `36px`, border-radius `18px`, background `rgba(30, 45, 30, 0.85)`, border `1px solid rgba(255, 255, 255, 0.15)`.
  - Coin Icon: size `20x20px`, offset left `8px`.
  - Coin Text: Font `14px/1.2 Inter, sans-serif`, weight `700`, color `#F4E4BC`, margin-left `4px`, margin-right `12px`.
  - Level Badge: width `auto` (min `60px`), height `36px`, border-radius `18px`, background `rgba(30, 45, 30, 0.85)`, border `1px solid rgba(255, 255, 255, 0.15)`. Text: `"Lv 8"`, font `13px` bold, color `#F4E4BC`.
- **Top-Right Elements (Audio Toggle & Menu):**
  - Gap between buttons: `8px`. Button dimensions: `40x40px`, border-radius `20px`, background `rgba(30, 45, 30, 0.85)`. Icons: centered, `20x20px`.
- **Bottom Bar Layout:**
  - Pinned to bottom, offset: `max(12px, env(safe-area-inset-bottom))`.
  - Tray background: translucent dark olive pill (`rgba(25, 38, 25, 0.9)`, border-radius `24px`, padding `6px 8px`).
  - Item slots: size `54x54px`, border-radius `16px`, gap `6px`.
  - Badge Max Counts: Numeric indicators on slots (e.g., harvest count `91`) render in top-right corner of the slot as a pill (`min-width: 20px`, height `16px`, background `#D9534F`, text color `#FFFFFF`, font `10px` bold, padding `0 4px`, border-radius `8px`). If count exceeds `99`, display `"99+"`.
- **Contrast Ratios:** All HUD text against background satisfies WCAG AAA (> 7.0:1) with `#F4E4BC` on `#1E2D1E`.
- **Hiding / Fading Rules:** The entire HUD fades to `opacity: 0.15` during active pinch-zoom or pan gestures (`transition: opacity 150ms ease-in`), returning to `1.0` within `100ms` of gesture release.

---

## 5. Seed Tray & Sheets

### Sheet Geometry & Physics
- **Height:** Exactly `48%` of total viewport height in portrait; `80%` in landscape.
- **Border Radius:** `24px 24px 0 0`. Background: `#FAF6ED` (Warm paper tone).
- **Grid Layout:** 4 columns. Card dimensions: width `76px`, height `88px`, gap `8px`, inner padding `6px`.
- **Detail Strip:** Pinned to top of sheet inside the modal. Height: `72px`, background `#F0EAD6`, border-bottom `1px solid #DCD4C0`. Contains selected seed sprite (`48x48px`), Japanese/English gloss, grow time, and primary action button (`width: 72px`, height: `36px`, background: `#C85A32`, text: `"Plant"`, color `#FFFFFF`, border-radius: `18px`).
- **States:**
  - *Selected:* Border `#E8A33D`, width `2px`, background `#FFFDF9`.
  - *Locked:* Greyscale filter (`brightness(0.7) contrast(0.8)`), lock icon badge (`16x16px`) in top-right, tap opens detail strip showing exact unlock requirement (e.g., `"Unlock at Level 4"`).
  - *Invalid (Insufficient Funds):* Card opacity `0.6`, coin cost text color `#C0392B`.
- **Scroll & Drag Physics:**
  - Scroll container uses momentum scrolling (`-webkit-overflow-scrolling: touch`).
  - Sheet dismiss drag handle: `36x4px`, color `#C8BFA8`, border-radius `2px`, centered at top with `12px` vertical padding.
  - Drag-to-close physics: Pulling down $> 100\text{px}$ or flicking down at velocity $> 0.5\text{px/ms}$ triggers slide-down animation (`duration: 220ms`, easing: `cubic-bezier(0.25, 1, 0.5, 1)`).

---

## 6. Garden Tap Model

### Hit Testing & Geometry
- **Plot Hit Area vs Visual Diamond:** Isometric plot visuals occupy a $64\times32\text{px}$ rhombus, but touch target hit areas are expanded uniformly by an invisible bounding box of $80\times48\text{px}$ centered on the plot anchor to prevent fat-finger misses on mobile.
- **Droplet Hit Area:** Thirsty plant indicator droplet (`24x24px` visual) maintains a touch radius of `44x44px`.
- **Special Targets:**
  - *Torii Sign / Frontier Signs:* Bounding box padded to min `44x44px`.
  - *Pond / Paddy tiles:* Water edge hit area matches full isometric tile bounds.
- **Mode Switching:** Tapping the mode belt (Sow / Water / Harvest) updates global input state immediately (`<10ms`). Cursor/tool indicator floats above the player touch coordinate during active drags.
- **Bulk Actions:** Tapping a bulk action button (e.g., bulk harvest basket with badge count `91`) initiates an automated sweep across all actionable targets. The boy executes a single teleport-walk transition if distance $> 4\text{ tiles}$, or steps sequentially if adjacent. Total batch execution time capped at `800ms`.
- **Camera Pan/Zoom Constraints:**
  - Zoom range: $0.6\times$ (fit 100 plots) to $2.2\times$ (macro single-plot view).
  - Pinch zoom focal point locked to midpoint of two touch coordinates.
  - Double-tap zooms in/out by $1.5\times$ centered on tap coordinate (`duration: 200ms`, easing: `ease-out`).
  - Pan boundaries clamp strictly to garden outer frontiers; camera cannot drift into empty dead space beyond the boundary stones.

---

## 7. Crop Visual States

Every plant follows an exact 12-stage state progression. Visual indicators adhere to the **one-primary-indicator priority order** (PR-063):

| State | Primary Visual Indicator | Size | Position | Color / Contrast | Animation / Timing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Empty Soil** | Center soil depression / seed dot | $12\times12\text{px}$ | Plot center ($x=0, y=0$) | `#4A3525` on `#8C7355` | Static |
| **2. Seeded** | 3 tiny seed specks | $16\times8\text{px}$ | Plot center ($x=0, y=+4$) | `#D4B28C`, Contrast 4.5:1 | Static |
| **3. Needs Water** | Blue droplet badge with outline | $20\times24\text{px}$ | Top-right of crop ($x=+16, y=-16$) | `#3498DB`, Contrast 5.1:1 | Bobbing float (`y: ±2px`, `1000ms` sine loop) |
| **4. Watered** | Blue droplet with white checkmark | $20\times24\text{px}$ | Top-right of crop ($x=+16, y=-16$) | `#2980B9` + `#FFFFFF` check | Fade out over `300ms` post-tap |
| **5. Sprout** | Twin cotyledon leaves | $24\times20\text{px}$ | Plot center ($x=0, y=+2$) | `#27AE60`, Contrast 6.0:1 | Gentle sway (`rotate: ±3deg`, `800ms`) |
| **6. Young** | Foliage cluster | $32\times28\text{px}$ | Plot center ($x=0, y=-2$) | `#2ECC71`, Contrast 5.8:1 | Static |
| **7. Bud** | Small floral buds / pre-fruit | $36\times32\text{px}$ | Plot center ($x=0, y=-6$) | `#E91E63` / `#27AE60` | Static |
| **8. Plant** | Full canopy vegetative state | $40\times36\text{px}$ | Plot center ($x=0, y=-8$) | Natural palette, Contrast > 4.5:1 | Static |
| **9. Ripe** | Shimmer sparkle + glow ring | $44\times40\text{px}$ | Base ring ($x=0, y=+4$) | `#F1C40F` (Gold ring `#E67E22`) | Pulse ring (`scale: 1.0 -> 1.08`, `1200ms` ease) |
| **10. Resting** | Sleep Zzzs + harvest pips | $24\times16\text{px}$ | Top-right ($x=+12, y=-12$) | `#95A5A6`, Contrast 4.2:1 | Floating `Z` drift upward (`dy: -12px`, `2000ms`) |
| **11. Pest** | Warning exclamation bubble | $20\times20\text{px}$ | Top-right ($x=+16, y=-16$) | `#E74C3C` badge, `#FFF` icon | Flash pulse (`opacity: 0.7 -> 1.0`, `500ms`) |
| **12. Market** | Percentage discount/premium badge | $28\times18\text{px}$ | Top-right ($x=+16, y=-16$) | `#D4AC0D` pill background | Static text, green/red arrow indicator |

*Colorblind Redundancy:* Every state uses shape/symbol redundancy (droplets, checkmarks, exclamation marks, sleep Zs, and gold rings) alongside color so that color-blind players never rely on hue alone (PR-075).

---

## 8. Boy Animation & Gameplay

- **Walk Speed:** Dynamically scaled by distance:
  - Short distance ($< 3\text{ tiles}$): $140\text{px/s}$.
  - Long distance ($> 3\text{ tiles}$): $220\text{px/s}$.
- **Acceleration / Deceleration:** Linear ramp-up over `80ms`, constant run velocity, snap-to-stop over `60ms` with `cubic-bezier(0.4, 0, 0.2, 1)` easing. No sliding stops (PR-035).
- **Turn Anticipation:** When changing direction by $> 90^\circ$, character sprite flashes single-frame orientation anticipation (`40ms` pre-rotation).
- **Tool Contact Frame Timing (per action cycle, total `400ms`):**
  - *Sow:* Frames 1-2 reach (0–120ms); Frame 3 seed drop contact point at `180ms`; Frames 4-5 recovery (240–400ms).
  - *Water:* Frames 1-2 raise can (0–100ms); Frame 3 water stream contact point at `150ms`; Frames 4-5 lower can (250–400ms).
  - *Harvest:* Frames 1-2 reach basket (0–100ms); Frame 3 crop pluck contact point at `160ms`; Frames 4-5 stow crop in basket (260–400ms).
- **Queue Behavior:** Maximum queued action target batch: `50` plots. If user taps faster than animation execution, targets are buffered in an immutable FIFO queue; boy processes them sequentially without stuttering.
- **Celebration Trigger & Duration:** Triggered upon completing a milestone level unlock or selling a large batch ($> 50$ crops). Duration: `1200ms` (Boy lifts watering can / straw hat in triumph, sparkle particles spawn overhead).
- **Idle / Sleep Timing:** If player provides zero input for `45,000ms` ($45\text{s}$), boy transitions to sleep state (`Zzz` animation active, breathing scale cycle `1500ms`). Wakes up instantly on any touch input.

---

## 9. Animal Animation & Gameplay

- **Arrival / Departure Timing:** Animals spawn at garden perimeter edges (`+40px` outside boundary) when a favourite live plant is present. Fade-in duration: `500ms`. Departure fade-out: `400ms`.
- **Speed & Gait:**
  - Walk: $60\text{px/s}$ (gentle bobbing, 4-frame walk cycle).
  - Run (when startled by pest/predator): $140\text{px/s}$ (lowered body pitch).
- **Idle State Probabilities & Durations:**
  - Sniff: $30\%$ chance, duration `2500ms`.
  - Graze/Sit: $40\%$ chance, duration `4000ms`.
  - Sleep: $30\%$ chance, duration `8000ms`.
- **Follow Distance & Lag:** Resident dog follows the boy at a fixed lag distance of `48px` behind the boy's heading vector, easing with a spring coefficient of `k = 0.12`.
- **Collision Clearance:** Strict bounding exclusion zones (`PR-034`). Animals maintain a minimum clearance radius of `24px` from plot tile centers, signs, lanterns, and the Torii gate. Steering behaviors prevent overlapping with other animals.
- **Discovery Moment & Toast Timing:**
  - When a rare animal (e.g., Tanuki or Coati) arrives for a favourite plant for the first time, a toast slides down from the top.
  - Toast dimensions: width `280px`, height `48px`, background `rgba(40, 55, 40, 0.95)`, border-radius `24px`, text color `#F4E4BC`, font `13px` medium. Copy: `"A curious tanuki arrived for the hydrangeas."`
  - Duration: `3000ms`. **Combining Rule:** Toast queues behind active harvest summaries; never clobbers a harvest tally (PR-034).
- **Deterrent Feedback:** When a pest appears, the resident dog or cat moves to intercept within `1500ms`, displaying a deterrent aura (green hexagonal perimeter ring, `radius: 36px`, `stroke: 2px #27AE60`) that resolves the pest within `2000ms`.

---

## 10. Feedback & Juice

- **Tap Acknowledgement:** Visual ripples or particle spawns trigger within `<= 16ms` (1 frame at 60fps) of touchstart.
- **Particle Specifications:**
  - *Harvest Burst:* Count: `8` particles per plot. Size: `6x6px` square pixels. Lifetime: `500ms`. Velocity vector: radial outward with upward gravity (`vy: -60px/s`, `gravity: +120px/s^2`). Colors: gold (`#F1C40F`) and leaf green (`#2ECC71`).
- **Coin / Ripe / Buy Animation Timing:**
  - Coin increment numbers tween from old value to new value using linear interpolation over `300ms` with a scaling pulse (`scale: 1.15` at `100ms`, `1.0` at `300ms`).
- **Haptic Patterns (Navigator.vibrate supported devices):**
  - *Standard Tap:* `10ms` pulse.
  - *Harvest Success:* `20ms, 40ms, 20ms` rhythmic pattern.
  - *Wrong Action / Error:* `50ms` sharp buzz.
- **Sound Timing & Volume:** WebAudio procedural chimes play on exact contact frames (e.g., harvest pluck sound triggers at `160ms` into the harvest animation). Master volume capped at `-6dB`, fully muted when tab is hidden (PR-070).
- **Toast Notifications:** Standardized size `320px` max width, height `auto` (min `44px`), padding `10px 16px`, background `rgba(30, 45, 30, 0.92)`, border `1px solid rgba(255, 255, 255, 0.2)`, border-radius `22px`. Slide-in from top (`duration: 200ms`, easing `cubic-bezier(0, 0, 0.2, 1)`), display for `2500ms`, slide-out (`150ms`). Multiple toasts combine into a single summed line (e.g., `+91 Strawberries harvested`).

---

## 11. Discovery & Session Loop

### Exact 1-Minute Session Beats
- **0s – 10s:** Arrive in garden. Scan visual state. Notice 3 thirsty plants and 6 ripe strawberries. Tap harvest tray badge.
- **10s – 30s:** Execute bulk harvest / manual harvest of ripe crops. Watch coin pill increment. Experience immediate visual satisfaction.
- **30s – 45s:** Open seed tray. Select new seed tier unlocked via recent plot expansion. Plant empty soil plots.
- **45s – 60s:** Check Next sheet or animal visitor. Observe one live change (animal resting near favourite plant). Leave knowing exactly what will be ready on return (PR-076).

### Next Sheet Row Count & Order (Max 5 Rows)
1. **Ripe Now:** `"6 strawberries ready to harvest"` (Action: jump to crop).
2. **Ripe Soon:** `"Hydrangeas ready in 4m 12s"` (Action: view timer).
3. **Next Plot:** `"Buy adjacent frontier plot (Cost: 150 coins)"` (Action: pan to sign).
4. **Next Unlock:** `"Unlock Pumpkin at Level 3"` (Action: open milestone view).
5. **Visitor:** `"Coati resting near sweet potatoes"` (Action: pan to animal).

*Copy Rule:* Plain, warm, specific, short. No em dashes, no system totals (PR-064).

---

## 12. Accessibility

- **Contrast Ratios:** All text elements meet WCAG AAA (> 7.0:1) against their backgrounds. UI panel backgrounds maintain a minimum opacity of `0.92`.
- **Target Sizes:** Absolute minimum interactive touch target: `44x44px` (exceeding Apple/Google guidelines).
- **Focus Order:** Logical DOM tab-index flow: Top bar controls -> Garden canvas plots (navigable via arrow keys) -> Bottom HUD tray -> Open bottom sheets.
- **Screen-Reader Labels (ARIA):**
  - Seed card: `aria-label="Strawberry seed, cost 12 coins, sell price 34 coins, grows in 3 minutes"`
  - Harvest Tray: `aria-label="Harvest tray, 91 items ready"`
  - Plot: `aria-label="Plot 12, Strawberry, Ripe, ready to harvest"`
- **Reduced Motion (PR-069):** When `prefers-reduced-motion: reduce` is active:
  - Particle emitters are disabled entirely.
  - Tray slide and sheet transitions snap instantly (`duration: 0ms`).
  - Bobbing and swaying animations on crops and animals are disabled, rendering static sprites.
- **Colorblind Cues:** As specified in Section 7, states include distinct geometric iconography (droplets, checkmarks, exclamation marks, sleep Zs, and gold rings) alongside color.
- **Text Scaling & Landscape:** Layout utilizes flexible CSS Grid/Flexbox with viewport units (`vw`/`vh`), supporting up to `200%` text scaling without clipping HUD containers or breaking landscape orientation on 360/390/430px mobile viewports.

---

## 13. Performance

- **First Playable Time:** $< 1.2\text{seconds}$ on a 4G mobile connection (critical asset bundle size $< 256\text{KB}$).
- **Tap-to-Feedback Latency:** $\le 16\text{ms}$ (1 frame at 60fps).
- **Sheet Open Latency:** $< 50\text{ms}$ from tap to first paint of bottom sheet.
- **Frame Budget:** Strict $16.6\text{ms}$ per frame at 100+ active plots. Off-screen isometric tiles are culled from PixiJS rendering tree via viewport bounding checks.
- **Animation & Particle Caps:**
  - Maximum concurrent active particles: `120`.
  - Maximum animated crop sway elements rendered simultaneously: `100`.
- **Memory & Session Thresholds:** Zero heap allocation in the PixiJS ticker render loop (pre-allocated reusable object pools for particles and floating text). Garbage collection pauses must not exceed `8ms` during a 10-minute continuous session.
- **Measurement Method:** Verified via Chrome DevTools Performance Profiler (CPU throttling $4\times$, Memory heap snapshot delta between minute 1 and minute 10).

---

## 14. Prioritized Implementation List

| Priority | Change Description | Exact Specification | PRD IDs Affected | Test Type | Acceptance Threshold |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **P0** | **Remove Initial Tutorial Modal** | Completely strip "Helpers all day" modal from cold-launch boot sequence. | PR-066, PR-140 | E2E / Visual | Modal is absent at t=0; first harvest action is unobstructed. |
| **P0** | **Enforce Crop Base Alignment** | Audit all crop sprites to align exactly to $x=0, y=+8$ from plot diamond center. | PR-065, PR-103 | Visual Matrix | Zero pixel drift across all 12 states in component gallery. |
| **P1** | **Implement 4-Column Seed Tray** | Rebuild seed tray bottom sheet to exact 4-column grid with detail strip and no plant names on cards. | PR-025, PR-026 | Visual Matrix | 4-column layout matches spec at 360/390/430px widths. |
| **P1** | **Standardize HUD Pill Top Bar** | Implement coin pill and level badge with exact widths, 8px gaps, and `#1E2D1E` container. | PR-063, PR-074 | Visual Matrix | Contrast ratio > 7:1; correct padding and border radii. |
| **P1** | **Add One-Primary-Indicator Rule** | Ensure only one active indicator badge appears per crop (priority: pest > needs water > market > ripe). | PR-063, PR-074 | E2E Test | No overlapping status badges on any single plot. |
| **P2** | **Reduced Motion CSS/Pixi Toggle** | Respect `prefers-reduced-motion` by killing particle emitters and snap-animating sheets. | PR-069, PR-142 | Component Test | Zero animation frames rendered when reduced motion is enabled. |
| **P2** | **Animal Collision Footprint Guard** | Enforce strict 24px exclusion zone around plots and signs for all animal pathfinding. | PR-034, PR-104 | Unit / E2E | Animals never overlap plots, lanterns, or Torii gates. |
| **P2** | **Batch Save Execution for Bulk Actions** | Ensure bulk actions (harvest/water/plant) commit exactly one save state per batch. | PR-032, PR-057 | Unit Test | `localStorage` write count equals 1 per bulk action trigger. |
| **P2** | **Toast Combining & Queue Rule** | Combine rapid notifications into single summary line and queue behind harvest summaries. | PR-034, PR-067 | E2E Test | Max 1 active toast banner visible; no clobbering of harvest tally. |

---

## 15. Reject List

- **React / Unity Rewrite:** Rejected. PixiJS v8 + HTML HUD/sheets already meets the performance budget and asset pipeline requirements (PR-090).
- **Economy Balancing / Monetization Systems:** Rejected by owner explicit constraint and PR-019/PR-165. No pricing, coin sinks, ad networks, IAP, or complex economic inflation models will be added.
- **Cloud Backend & Accounts:** Rejected per PR-003, PR-052, and PR-084. Save data remains strictly client-side (`localStorage` + `.bloom.json` export/import) with $0 infrastructure.
- **Tutorial Overlays / Arrow Pointers:** Rejected per PR-066 and PR-140. First-action clarity must come from inherent spatial design and clean UI affordances, not intrusive tutorial modal walls.
- **Energy Timers & Appointment Mechanics:** Rejected per PR-004, PR-018, and PR-123. Missing a day must never punish the player; no energy meters or push notifications will gate play.
- **Dynamic Sky / Day-Night Cycle / Background Scenery:** Rejected per PR-060. The game field is strictly day-only, garden-only, with no sky or horizon backdrop.
- **Plant Name Text on Seed Cards:** Rejected per PR-025. Seed cards must remain icon-first with cost/reward/time data; names appear only in selected detail strips and accessibility labels.
- **Complex Complex Pathfinding Grid Libraries:** Rejected per PR-092. Lightweight custom steering and collision boxes for boy and animals are sufficient without heavyweight pathfinding dependencies.
