// Pointer and keyboard parity. Taps land on pointerdown for the
// lowest latency; buttons and links are never game taps.

export interface InputHandlers {
  onTap(nowMs: number): void;
  onPauseToggle(): void;
}

export function attachInput(
  stage: HTMLElement,
  handlers: InputHandlers,
): () => void {
  const onPointerDown = (event: PointerEvent): void => {
    const target = event.target as HTMLElement;
    if (target.closest("button, a, input, select")) return;
    event.preventDefault();
    handlers.onTap(performance.now());
  };
  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.repeat) return;
    if (event.code === "Space" || event.code === "ArrowUp") {
      event.preventDefault();
      handlers.onTap(performance.now());
    } else if (event.code === "KeyP" || event.code === "Escape") {
      handlers.onPauseToggle();
    }
  };
  stage.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("keydown", onKeyDown);
  return () => {
    stage.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("keydown", onKeyDown);
  };
}
