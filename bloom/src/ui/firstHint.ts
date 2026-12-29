// Anchored first-action hint (PR-066/PR-077): on a fresh garden one
// hint names the action and crop and sits next to a pulsing ring on
// the ripe target, instead of the generic top-of-screen line. It
// appears 250ms after the garden is playable, leaves immediately on
// the correct tap (dismissFirstHint from the gesture handler, well
// inside 120ms), and is state-derived: once anything is sold,
// bought or planted it never returns. Returning gardens keep the
// ordinary hint line (PR-089), not this one.

import { cellCentre } from "../index";
import type { BloomContext } from "../app/context";
import type { Cell } from "../types";

const SHOW_DELAY_MS = 250;
const HINT_MAX_WIDTH_PX = 280;
const SCREEN_GUTTER_PX = 12;
const HUD_CLEARANCE_PX = 76;
const DOCK_CLEARANCE_PX = 96;

let dismissed = false;
let shown = false;
let playableSince = 0;
let frame = 0;
let placedAt = "";
let hintSize = { width: 220, height: 40 };

function isFreshGarden(ctx: BloomContext): boolean {
  const goal = ctx.S?.goal;
  if (!goal || !ctx.S?.cells) return false;
  return goal.sold === 0 && goal.bought === 0 && goal.planted === 0 &&
    ctx.S.cells.length <= 9 && !ctx.visitMode;
}

function ripeTarget(ctx: BloomContext): Cell | null {
  let best: Cell | null = null;
  let bestDistance = Infinity;
  for (const cell of ctx.S.cells as Cell[]) {
    if (cell.stage !== "ripe" || !cell.crop) continue;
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
  const hint = document.getElementById("firstHint");
  if (hint) hint.textContent = "";
}

/** Correct tap: the hint leaves at once, not on the next frame. */
export function dismissFirstHint(): void {
  dismissed = true;
  hide();
}

function place(ctx: BloomContext, cell: Cell): void {
  const hint = document.getElementById("firstHint");
  const ring = document.getElementById("firstRing");
  if (!hint || !ring || !cell.crop) return;
  const centre = cellCentre(cell);
  const zoom = ctx.S.cam.z as number;
  const [sx, sy] = ctx.toScreen(centre[0], centre[1] - 16) as number[];
  // The rAF loop runs while the first action is pending; only touch
  // layout when the target actually moved on screen.
  const key = `${Math.round(sx)},${Math.round(sy)},${zoom.toFixed(3)},${cell.crop},${ctx.boyMode}`;
  if (shown && key === placedAt) return;
  placedAt = key;
  const ringSize = Math.max(54, Math.min(88, 68 * zoom));
  ring.style.width = `${ringSize}px`;
  ring.style.height = `${ringSize}px`;
  ring.style.left = `${sx}px`;
  ring.style.top = `${sy}px`;
  // P0: the prompt must never contradict the selected tool. In
  // Plant/Water mode tapping the ripe crop opens its sheet, so
  // name the Harvest tool first instead of saying "tap to harvest".
  const copy = ctx.boyMode === "harvest"
    ? "Tap to harvest"
    : "Tap Harvest first";
  if (hint.textContent !== copy) {
    hint.textContent = copy;
    hintSize = { width: hint.offsetWidth || 220,
      height: hint.offsetHeight || 40 };
  }
  const hintWidth = Math.min(HINT_MAX_WIDTH_PX, hintSize.width);
  const left = Math.max(SCREEN_GUTTER_PX,
    Math.min(ctx.VW - hintWidth - SCREEN_GUTTER_PX, sx - hintWidth / 2));
  hint.style.left = `${left}px`;
  const above = sy - ringSize / 2 - hintSize.height - 10;
  hint.style.top = above >= HUD_CLEARANCE_PX
    ? `${above}px`
    : `${sy + ringSize / 2 + 10}px`;
  if (!shown) {
    shown = true;
    document.body.classList.add("first-hint");
    hint.removeAttribute("aria-hidden");
    ring.removeAttribute("aria-hidden");
    hint.classList.add("show");
    ring.classList.add("show");
  }
}

function tick(ctx: BloomContext): void {
  frame = 0;
  if (dismissed) return;
  const sheetOpen = document.body.classList.contains("sheet-open") ||
    document.body.classList.contains("picker-open");
  if (!ctx.pixiReady) {
    playableSince = 0;
  } else if (!playableSince) {
    playableSince = performance.now();
  }
  // A deliberate Plant/Water selection outranks the teaching hint:
  // never instruct Harvest while another tool is highlighted
  // (reviewer P0). Switching back to Harvest brings it back.
  const manualOtherTool = ctx.boyModeManual && ctx.boyMode !== "harvest";
  const target = !sheetOpen && !manualOtherTool && playableSince &&
    performance.now() - playableSince >= SHOW_DELAY_MS &&
    isFreshGarden(ctx)
    ? ripeTarget(ctx)
    : null;
  if (target) place(ctx, target);
  else if (shown) hide();
  // Keep tracking while the first action is still pending so the
  // ring follows camera moves; stop for good once the garden is no
  // longer fresh.
  if (isFreshGarden(ctx)) {
    frame = requestAnimationFrame(() => tick(ctx));
  } else {
    hide();
  }
}

/** Start watching for the fresh-garden first action. Idempotent. */
export function startFirstHint(ctx: BloomContext): void {
  if (frame || dismissed) return;
  frame = requestAnimationFrame(() => tick(ctx));
}

export function stopFirstHint(): void {
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  hide();
}
