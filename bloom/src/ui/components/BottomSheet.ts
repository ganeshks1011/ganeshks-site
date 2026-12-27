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
  }
  private renderFn!: (next: BottomSheetProps) => void;
  protected render(next: BottomSheetProps): void { this.renderFn(next); }
}
export function createBottomSheet(
  props: BottomSheetProps, events: { onClose?: () => void } = {},
): BottomSheet {
  return new BottomSheet(props, events);
}
/** Open/close/focus behaviour for the game's existing sheet elements. */
export class SheetController {
  private focusTimers: number[] = [];
  constructor(
    private sheets: HTMLElement[],
    private onOpen: (id: string) => void,
    private onClose: () => void,
  ) {}
  open(id: string): void {
    this.sheets.forEach((el) => el.classList.toggle("open", el.id === id));
    document.body.classList.add("sheet-open");
    const el = this.sheets.find((sheet) => sheet.id === id);
    if (!el) return;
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
  }
  close(): boolean {
    this.clearFocusTimers();
    const openSheet = this.sheets.find((el) => el.classList.contains("open"));
    this.sheets.forEach((el) => el.classList.remove("open"));
    document.body.classList.remove("sheet-open");
    // Releases inert and returns focus to the opener. No-op when a
    // different dialog (the seed picker) is the active modal.
    if (openSheet) modalGuard.close(openSheet);
    this.onClose();
    return !!openSheet;
  }
  get anyOpen(): boolean { return this.sheets.some((el) => el.classList.contains("open")); }
}
