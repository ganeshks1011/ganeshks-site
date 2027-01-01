// Anchored first-action hint (PR-066/PR-077): on a fresh garden one
// hint names the action and crop and sits next to a pulsing ring on
// the ripe target, instead of the generic top-of-screen line. It
// appears 250ms after the garden is playable, leaves immediately on
// the correct tap (dismissFirstHint from the gesture handler, well
// inside 120ms), and is state-derived: once anything is sold,
// bought or planted it never returns. Returning gardens keep the
// ordinary hint line (PR-089), not this one.

import { cellCentre } from "../index";
import type { BloomContext } from "../app/index";
import type { Cell } from "../types";
import { guideStepFor, GUIDE_COPY, GUIDE_MODE } from "../systems/index";
import type { GuideStep } from "../systems/index";

const SHOW_DELAY_MS = 250;
const HINT_MAX_WIDTH_PX = 280;
const SCREEN_GUTTER_PX = 12;
const HUD_CLEARANCE_PX = 76;
const DOCK_CLEARANCE_PX = 96;
const RING_CLEARANCE_PX = 16;
/** Portrait crops render 1.15x (b20270101-8), so the pill
 *  needs more clearance or it glues to the crop top
 *  (reviewer P1: 0-2px read as contact). */
const PORTRAIT_RING_CLEARANCE_PX = 26;
const TAIL_MIN_INSET_PX = 24;
/** Portrait: pill shifts left of the ring so it covers less of
 *  the torii/lantern; the tail still lands on the ring centre. */
const PORTRAIT_PILL_SHIFT_PX = 26;

let dismissed = false;
let shown = false;
let playableSince = 0;
let frame: ReturnType<typeof setTimeout> | 0 = 0;
let placedAt = "";
let hintSize = { width: 220, height: 52 };

function currentStep(ctx: BloomContext): GuideStep {
  const goal = ctx.S?.goal;
  if (!goal || !ctx.S?.cells || ctx.visitMode) return "done";
  return guideStepFor({
    guideDone: ctx.S.guideDone,
    sold: goal.sold, planted: goal.planted, bought: goal.bought,
    plots: ctx.S.cells.length,
    anyWatered: ctx.S.cells.some((c) => c.watered),
  });
}

function finishGuide(ctx: BloomContext): void {
  if (ctx.S.guideDone === 0) {
    ctx.S.guideDone = 1;
    ctx.save();
  }
  dismissed = true;
  hide();
}

function stepTarget(ctx: BloomContext, step: GuideStep): Cell | null {
  let best: Cell | null = null;
  let bestDistance = Infinity;
  for (const cell of ctx.S.cells as Cell[]) {
    const wanted = step === "harvest"
      ? cell.stage === "ripe" && !!cell.crop
      : step === "plant"
        ? cell.stage === "empty" && !cell.crop &&
          (cell.type || "soil") === "soil"
        : !!cell.crop && !cell.watered &&
          (cell.stage === "sprout" || cell.stage === "young");
    if (!wanted) continue;
    const centre = cellCentre(cell);
    const [sx, sy] = ctx.toScreen(centre[0], centre[1]) as number[];
    if (sx < 40 || sx > ctx.VW - 40) continue;
    if (sy < HUD_CLEARANCE_PX || sy > ctx.VH - DOCK_CLEARANCE_PX) continue;
    const distance = Math.hypot(sx - ctx.VW / 2, sy - ctx.VH / 2);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = cell;
    }
  }
  return best;
}

function hide(): void {
  shown = false;
  placedAt = "";
  document.body.classList.remove("first-hint");
  for (const id of ["firstHint", "firstRing"]) {
    const el = document.getElementById(id);
    el?.classList.remove("show");
    el?.setAttribute("aria-hidden", "true");
  }
  // role=status keeps announcing stale copy if text stays in DOM.
  const text = document.getElementById("firstHintText");
  if (text) text.textContent = "";
  const skip = document.getElementById("guideSkip") as
    HTMLButtonElement | null;
  if (skip) skip.hidden = true;
}

/** Correct tap: the pill leaves at once; the guide advances to
 *  its next step on the following frames. */
export function dismissFirstHint(): void {
  hide();
}

function place(ctx: BloomContext, cell: Cell, step: GuideStep): void {
  const hint = document.getElementById("firstHint");
  const ring = document.getElementById("firstRing");
  if (!hint || !ring) return;
  const centre = cellCentre(cell);
  const zoom = ctx.S.cam.z as number;
  const [sx, sy] = ctx.toScreen(centre[0], centre[1] - 16) as number[];
  // The rAF loop runs while the first action is pending; only touch
  // layout when the target actually moved on screen.
  const key = `${Math.round(sx)},${Math.round(sy)},${zoom.toFixed(3)},${cell.crop},${ctx.boyMode},${step}`;
  if (shown && key === placedAt) return;
  placedAt = key;
  // Landscape ring caps smaller so the pill above it keeps
  // 10px clearance without clipping the top edge.
  const ringCap = ctx.VH <= 500 && ctx.VW > ctx.VH ? 72 : 88;
  const ringSize = Math.max(54, Math.min(ringCap, 68 * zoom));
  ring.style.width = `${ringSize}px`;
  ring.style.height = `${ringSize}px`;
  ring.style.left = `${sx}px`;
  ring.style.top = `${sy}px`;
  // The skip button sits inside the pill's right end; unhide it
  // before measuring so the pill width includes its 44px target.
  const skip = document.getElementById("guideSkip") as
    HTMLButtonElement | null;
  if (skip) {
    skip.hidden = false;
    skip.onclick = () => finishGuide(ctx);
  }
  // P0: the prompt must never contradict the selected tool.
  const copy = step === "done" ? "" : GUIDE_COPY[step];
  const text = document.getElementById("firstHintText");
  if (text && text.textContent !== copy) {
    text.textContent = copy;
    hintSize = { width: hint.offsetWidth || 220,
      height: hint.offsetHeight || 52 };
  }
  const hintWidth = Math.min(HINT_MAX_WIDTH_PX, hintSize.width);
  // Anchored just above the ring in every layout (b20): the b19
  // top-grass pill read disconnected from its target (~230px gap,
  // reviewer P1), so the pill returns to the garden's top edge
  // with a tail pointing at the ring centre.
  const portrait = ctx.VH > ctx.VW;
  hint.classList.toggle("compact", portrait);
  const left = Math.max(SCREEN_GUTTER_PX,
    Math.min(ctx.VW - hintWidth - SCREEN_GUTTER_PX,
      sx - hintWidth / 2 -
        (portrait ? PORTRAIT_PILL_SHIFT_PX : 0)));
  hint.style.left = `${left}px`;
  // Short landscape (b20270101-11): the pill anchors above
  // its ring like portrait (10px clearance, tail on the ring
  // centre) instead of floating in the left flank ~400px
  // from the target. The ring sits centre-frame, so the pill
  // clears the corner HUD pills.
  const landscape = ctx.VH <= 500 && ctx.VW > ctx.VH;
  const ringClearance = portrait
    ? PORTRAIT_RING_CLEARANCE_PX
    : landscape ? 10 : RING_CLEARANCE_PX;
  const above = sy - ringSize / 2 - hintSize.height -
    ringClearance;
  const hintTop = above >= (landscape ? 4 : HUD_CLEARANCE_PX)
    ? above
    : sy + ringSize / 2 + ringClearance;
  hint.style.top = `${hintTop}px`;
  const tailX = Math.max(TAIL_MIN_INSET_PX,
    Math.min(hintWidth - TAIL_MIN_INSET_PX, sx - left));
  hint.style.setProperty("--tail-x", `${tailX}px`);
  hint.classList.toggle("tail-up", hintTop > sy);
  if (!shown) {
    shown = true;
    document.body.classList.add("first-hint");
    hint.removeAttribute("aria-hidden");
    ring.removeAttribute("aria-hidden");
    hint.classList.add("show");
    ring.classList.add("show");
  }
}

let announcedStep: GuideStep = "done";

function tick(ctx: BloomContext): void {
  frame = 0;
  if (dismissed) return;
  // One intro at a time, both ways: tooltips defer while the guide
  // pill is up (body.first-hint), and the guide pill yields while a
  // first-time tooltip is open instead of stacking over it.
  const sheetOpen = document.body.classList.contains("sheet-open") ||
    document.body.classList.contains("picker-open") ||
    (typeof ctx.tipNow === "function" && ctx.tipNow() !== null);
  if (!ctx.pixiReady) {
    playableSince = 0;
  } else if (!playableSince) {
    playableSince = performance.now();
  }
  const step = currentStep(ctx);
  if (step === "done") {
    // Guide completed by playing (or never applicable): stamp it
    // done so it never returns, then stop watching.
    if (ctx.S?.guideDone === 0 && ctx.S.goal.sold > 0) finishGuide(ctx);
    else hide();
    if (!dismissed && ctx.S?.guideDone === 0) {
      frame = setTimeout(() => tick(ctx), 200);
    }
    return;
  }
  // On each new step, select its tool once. A deliberate manual
  // switch away after that hides the pill (never instruct against
  // the selected tool) until the player switches back.
  if (step !== announcedStep) {
    announcedStep = step;
    ctx.setBoyMode(GUIDE_MODE[step], true);
  }
  const wrongTool = ctx.boyMode !== GUIDE_MODE[step];
  const target = !sheetOpen && !wrongTool && playableSince &&
    performance.now() - playableSince >= SHOW_DELAY_MS
    ? stepTarget(ctx, step)
    : null;
  if (target) place(ctx, target, step);
  else if (shown) hide();
  frame = setTimeout(() => tick(ctx), 200);
}

/** Start watching for the fresh-garden first action. Idempotent. */
export function startFirstHint(ctx: BloomContext): void {
  if (frame || dismissed) return;
  frame = setTimeout(() => tick(ctx), 200);
}

export function stopFirstHint(): void {
  if (frame) clearTimeout(frame);
  frame = 0;
  hide();
}
