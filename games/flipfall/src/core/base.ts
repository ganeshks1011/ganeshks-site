// Lifecycle bases, mirroring Bloom's component pattern.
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

export abstract class UIComponentBase<Props> extends ControllerBase {
  protected constructor(protected readonly root: HTMLElement) {
    super();
  }

  abstract update(props: Props): void;

  protected query<T extends HTMLElement>(selector: string): T {
    const element = this.root.querySelector<T>(selector);
    if (!element) throw new Error(`missing element ${selector}`);
    return element;
  }
}
