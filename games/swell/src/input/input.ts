import { ControllerBase } from "../core";

export interface InputHandlers {
  // Return true when the press should also register as a hold
  // (mute/share taps and presses while dying must not).
  onPress(x: number, y: number): boolean;
  onSpacePress(): boolean;
}

// Pointer + Space hold tracking, same behaviour as the original:
// any pointer down or Space held means holding; blur releases
// everything. Press callbacks fire before the hold registers so
// mute/share taps never start a run.
export class Input extends ControllerBase {
  private pointers = new Set<number>();
  private space = false;

  constructor(canvas: HTMLCanvasElement, handlers: InputHandlers) {
    super();

    this.listen(canvas, "pointerdown", (event) => {
      const e = event as PointerEvent;
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      if (handlers.onPress(e.clientX, e.clientY)) {
        this.pointers.add(e.pointerId);
      }
    });
    this.listen(canvas, "pointerup", (event) => {
      const e = event as PointerEvent;
      e.preventDefault();
      this.pointers.delete(e.pointerId);
    });
    this.listen(canvas, "pointercancel", (event) => {
      this.pointers.delete((event as PointerEvent).pointerId);
    });
    this.listen(canvas, "contextmenu", (event) => event.preventDefault());
    this.listen(
      document,
      "touchmove",
      (event) => event.preventDefault(),
      { passive: false },
    );
    this.listen(document, "gesturestart", (event) => event.preventDefault());

    this.listen(window, "keydown", (event) => {
      const e = event as KeyboardEvent;
      if (e.code !== "Space" || e.repeat) return;
      e.preventDefault();
      if (handlers.onSpacePress()) this.space = true;
    });
    this.listen(window, "keyup", (event) => {
      const e = event as KeyboardEvent;
      if (e.code !== "Space") return;
      e.preventDefault();
      this.space = false;
    });
    this.listen(window, "blur", () => {
      this.pointers.clear();
      this.space = false;
    });
  }

  get holding(): boolean {
    return this.space || this.pointers.size > 0;
  }
}
