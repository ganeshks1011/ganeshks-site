import { ControllerBase } from "../core";

export interface InputEvents {
  // Tap / click / Space: start, flip, retry or resume by phase.
  onTap(): void;
  onTogglePause(): void;
  onToggleMute(): void;
  onHidden(): void;
}

const TAP_KEYS = new Set(["Space", "ArrowUp", "ArrowDown", "KeyW", "Enter"]);

// Pointer + keyboard parity, pause when the tab hides or the
// window blurs. Buttons and links keep their native behaviour.
export class InputController extends ControllerBase {
  constructor(events: InputEvents) {
    super();
    this.listen(
      window,
      "pointerdown",
      (event) => {
        const target = event.target as HTMLElement | null;
        if (target?.closest("button, a")) return;
        event.preventDefault();
        events.onTap();
      },
      { passive: false },
    );
    this.listen(window, "keydown", (event) => {
      const key = event as KeyboardEvent;
      if (key.code === "KeyP" || key.code === "Escape") {
        events.onTogglePause();
        return;
      }
      if (key.code === "KeyM") {
        events.onToggleMute();
        return;
      }
      if (!TAP_KEYS.has(key.code) || key.repeat) return;
      const target = key.target as HTMLElement | null;
      // A focused button handles Space/Enter natively; do not
      // also flip, or retry would start and instantly flip twice.
      if (target?.closest("button, a")) return;
      key.preventDefault();
      events.onTap();
    });
    this.listen(
      document,
      "touchmove",
      (event) => event.preventDefault(),
      { passive: false },
    );
    this.listen(document, "visibilitychange", () => {
      if (document.hidden) events.onHidden();
    });
    this.listen(window, "blur", () => events.onHidden());
  }
}
