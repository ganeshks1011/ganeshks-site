// Lifecycle bases, mirroring Bloom/FLIPFALL's component pattern.
// destroy() is idempotent everywhere; every listener/timer a
// component registers is removed there.
export abstract class ControllerBase {
  private cleanups: Array<() => void> = [];
  private destroyed = false;

  protected onCleanup(cleanup: () => void): void {
    this.cleanups.push(cleanup);
  }

  protected listen(
    target: EventTarget,
    type: string,
    handler: EventListener,
    options?: AddEventListenerOptions,
  ): void {
    target.addEventListener(type, handler, options);
    this.onCleanup(() => target.removeEventListener(type, handler, options));
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    for (const cleanup of this.cleanups.splice(0)) cleanup();
  }
}
