import { UIComponentBase } from "../../core/base";
import { modalGuard } from "../modal";
import type { Component } from "../../core/component";
export interface BottomSheetProps { title: string; bodyHTML: string; open: boolean }
export class BottomSheet extends UIComponentBase<BottomSheetProps> {
  constructor(props: BottomSheetProps, events: { onClose?: () => void } = {}) {
    const element = document.createElement("section");
    super(element, props);
  element.className = "sheet bloom-bottom-sheet";
  element.dataset.component = "BottomSheet";
  element.setAttribute("role", "dialog");
  element.setAttribute("aria-modal", "true");
  const render = (next: BottomSheetProps) => {
    element.innerHTML = `<div class="handle"></div><div class="sheetHead"><h3></h3>` +
      `<button type="button" class="xbtn" data-close aria-label="Close">×</button></div>` +
      `<div class="sheetBody">${next.bodyHTML}</div>`;
    element.querySelector("h3")!.textContent = next.title;
    element.setAttribute("aria-label", next.title);
    element.classList.toggle("open", next.open);
  };
  // One delegated listener for the component lifetime; render()
  // replacing innerHTML never adds anonymous close handlers.
  this.listen(element, "click", (event) => {
    if ((event.target as HTMLElement).closest("[data-close]")) events.onClose?.();
  });
  render(props);
  this.renderFn = render;
  this.detachDrag = attachSheetDrag(element, () => events.onClose?.());
  }
  private renderFn!: (next: BottomSheetProps) => void;
  private detachDrag: () => void = () => {};
  protected onDestroy(): void { this.detachDrag(); super.onDestroy(); }
  protected render(next: BottomSheetProps): void { this.renderFn(next); }
}
export function createBottomSheet(
  props: BottomSheetProps, events: { onClose?: () => void } = {},
): BottomSheet {
  return new BottomSheet(props, events);
}

export const SHEET_DRAG_CLOSE_PX = 96;
export const SHEET_DRAG_FLICK_PX_PER_MS = 0.55;
/** Real drag-to-close (OD-9 decided 2026-12-27): handle/header drag
 *  follows the finger, closes past 96px or on a >0.55px/ms downward
 *  flick, otherwise settles back (220ms via sheet transition).
 *  Body drag still scrolls; interactive controls never start a drag. */
export function attachSheetDrag(
  el: HTMLElement, onClose: () => void,
): () => void {
  let drag: { id: number; startY: number; samples: { y: number; at: number }[] } | null = null;
  const down = (e: PointerEvent) => {
    const t = e.target as HTMLElement;
    if (!el.classList.contains("open")) return;
    if (!t.closest(".handle,.sheetHead")) return;
    if (t.closest("button,input,select,textarea,a,[data-close]")) return;
    drag = { id: e.pointerId, startY: e.clientY,
      samples: [{ y: e.clientY, at: performance.now() }] };
    try { el.setPointerCapture(e.pointerId); } catch { /* synthetic */ }
  };
  const move = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dy = Math.max(0, e.clientY - drag.startY);
    drag.samples.push({ y: e.clientY, at: performance.now() });
    drag.samples = drag.samples.filter((s) => performance.now() - s.at < 120);
    el.style.transition = "none";
    el.style.transform = `translateY(${dy}px)`;
    el.classList.add("dragging");
  };
  const end = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dy = e.clientY - drag.startY;
    const first = drag.samples[0];
    const velocity = first && performance.now() > first.at
      ? (e.clientY - first.y) / (performance.now() - first.at) : 0;
    drag = null;
    el.style.transition = "";
    el.style.transform = "";
    el.classList.remove("dragging");
    if (dy > SHEET_DRAG_CLOSE_PX ||
        (dy > 24 && velocity > SHEET_DRAG_FLICK_PX_PER_MS)) onClose();
  };
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", end);
  el.addEventListener("pointercancel", end);
  return () => {
    el.removeEventListener("pointerdown", down);
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerup", end);
    el.removeEventListener("pointercancel", end);
  };
}

/** Open/close/focus behaviour for the game's existing sheet elements. */
export class SheetController {
  private focusTimers: number[] = [];
  private dragCleanups: (() => void)[] = [];
  constructor(
    private sheets: HTMLElement[],
    private onOpen: (id: string) => void,
    private onClose: () => void,
  ) {
    this.sheets.filter(Boolean).forEach((el) => {
      if (!el.querySelector(":scope > .sheetFeedback")) {
        const slot = document.createElement("p");
        slot.className = "sheetFeedback";
        slot.setAttribute("role", "status");
        const head = el.querySelector(":scope > .sheetHead");
        if (head) head.after(slot); else el.prepend(slot);
      }
      if (!el.querySelector(":scope > .handle")) {
        const handle = document.createElement("div");
        handle.className = "handle";
        handle.setAttribute("aria-hidden", "true");
        el.prepend(handle);
      }
      this.dragCleanups.push(attachSheetDrag(el, () => this.close()));
    });
  }
  open(id: string): void {
    this.sheets.forEach((el) => el.classList.toggle("open", el.id === id));
    document.body.classList.add("sheet-open");
    const el = this.sheets.find((sheet) => sheet.id === id);
    if (!el) return;
    // A toast written into a previous open must not leak into
    // this one; feedback starts empty every open.
    const feedback = el.querySelector<HTMLElement>(":scope > .sheetFeedback");
    if (feedback) feedback.textContent = "";
    // Inert background, focus into the sheet, focus return on close
    // (PR-069). The timers below stay as a safety net for sheets
    // whose content re-renders after open.
    modalGuard.open(el);
    const title = el.querySelector("h3");
    if (title?.textContent) el.setAttribute("aria-label", title.textContent);
    const close = el.querySelector<HTMLElement>("[data-close]");
    this.clearFocusTimers();
    if (close) [320, 650, 1050].forEach((ms) => {
      this.focusTimers.push(window.setTimeout(() => {
        if (el.classList.contains("open") && !el.contains(document.activeElement)) {
          close.focus({ preventScroll: true });
        }
      }, ms));
    });
    this.onOpen(id);
  }
  private clearFocusTimers(): void {
    this.focusTimers.forEach((id) => window.clearTimeout(id));
    this.focusTimers = [];
  }
  destroy(): void {
    this.clearFocusTimers();
    this.dragCleanups.forEach((fn) => fn());
    this.dragCleanups = [];
  }
  close(): boolean {
    this.clearFocusTimers();
    const openSheet = this.sheets.find((el) => el.classList.contains("open"));
    this.sheets.forEach((el) => el.classList.remove("open"));
    document.body.classList.remove("sheet-open");
    // Releases inert and returns focus to the opener. No-op when a
    // different dialog (the seed picker) is the active modal.
    if (openSheet) modalGuard.close(openSheet);
    // iOS Safari can leave the visual viewport scrolled after a
    // full-height sheet (Help) closes, pushing the HUD off-screen.
    // #wrap is overflow:hidden but still scrollable by focus/scroll
    // chaining; a scrolled wrap shifts the absolute HUD up with it
    // (measured hudTop=-35 at wrap.scrollTop=47), so pin it too.
    const repin = () => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      const wrap = document.getElementById("wrap");
      if (wrap) { wrap.scrollTop = 0; wrap.scrollLeft = 0; }
      window.dispatchEvent(new Event("resize"));
    };
    repin();
    requestAnimationFrame(repin);
    // Focus return / visual-viewport settle can re-scroll after the
    // sheet transition; pin once more when it has finished.
    window.setTimeout(repin, 360);
    this.onClose();
    return !!openSheet;
  }
  get anyOpen(): boolean { return this.sheets.some((el) => el.classList.contains("open")); }
}
