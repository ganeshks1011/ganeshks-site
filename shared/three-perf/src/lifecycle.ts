// Browser lifecycle guards every phone game needs: pause when the
// tab hides (battery + thermal), respect reduced motion, and
// survive WebGL context loss (iOS reclaims GPU contexts under
// memory pressure; without a handler the canvas freezes black).

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export interface LifecycleHandlers {
  onPause(): void;
  onResume(): void;
}

/** Pause on hidden tab / window blur. Returns a cleanup function. */
export function watchVisibility(handlers: LifecycleHandlers): () => void {
  const onVisibility = (): void => {
    if (document.hidden) handlers.onPause();
    else handlers.onResume();
  };
  const onBlur = (): void => handlers.onPause();
  const onFocus = (): void => {
    if (!document.hidden) handlers.onResume();
  };
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("blur", onBlur);
  window.addEventListener("focus", onFocus);
  return () => {
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("blur", onBlur);
    window.removeEventListener("focus", onFocus);
  };
}

export interface ContextLossHandlers {
  onLost(): void;
  onRestored(): void;
}

/**
 * Handle webglcontextlost/restored. preventDefault on the lost
 * event is what allows the browser to restore the context at all.
 * On restore, Three re-uploads resources on next render; games
 * with render targets should rebuild them in onRestored.
 */
export function watchContextLoss(
  canvas: HTMLCanvasElement,
  handlers: ContextLossHandlers,
): () => void {
  const onLost = (event: Event): void => {
    event.preventDefault();
    handlers.onLost();
  };
  const onRestored = (): void => handlers.onRestored();
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  return () => {
    canvas.removeEventListener("webglcontextlost", onLost);
    canvas.removeEventListener("webglcontextrestored", onRestored);
  };
}
