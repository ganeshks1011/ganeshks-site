// Inheritance hierarchy for Bloom components/controllers.
//
// Pixi rule preserved: domain classes never extend PIXI.Sprite or
// PIXI.Container for complex objects. They compose a `view` Container
// and inherit lifecycle/state handling from these bases:
//
//   Lifecycle
//   ├── ComponentBase<Props>        update(props) + destroy()
//   │   ├── UIComponentBase<Props>  DOM element + listener/timer registry
//   │   └── EntityViewBase<Props>   Pixi view Container + destroy
//   │       └── CharacterViewBase   facing (-1|1) applied once
//   └── ControllerBase              runtime/timers/listeners + destroy()
//
// Subclasses own their rendering/logic; bases own teardown so no
// subclass can leak listeners, timers or Pixi children by forgetting.
import { destroyPixiView } from "./pixiDestroy";
import type { PIXI } from "../garden/index";

export type PixiContainer = InstanceType<typeof PIXI.Container>;

export abstract class Lifecycle {
  protected destroyed = false;

  get isDestroyed(): boolean {
    return this.destroyed;
  }

  /** Idempotent: second and later calls are no-ops. */
  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.onDestroy();
  }

  protected abstract onDestroy(): void;
}

export abstract class ComponentBase<Props> extends Lifecycle {
  protected props: Props;

  protected constructor(props: Props) {
    super();
    this.props = props;
  }

  update(props: Props): void {
    if (this.destroyed) return;
    this.props = props;
    this.render(props);
  }

  protected abstract render(props: Props): void;
}

/** DOM component: owns its element, listeners and timers. */
export abstract class UIComponentBase<Props> extends ComponentBase<Props> {
  readonly element: HTMLElement;
  private readonly listeners: Array<{
    target: EventTarget;
    type: string;
    handler: EventListener;
    options?: AddEventListenerOptions;
  }> = [];
  private readonly timers = new Set<number>();
  private readonly intervals = new Set<number>();

  protected constructor(element: HTMLElement, props: Props) {
    super(props);
    this.element = element;
  }

  protected listen(
    target: EventTarget,
    type: string,
    handler: EventListener,
    options?: AddEventListenerOptions,
  ): void {
    target.addEventListener(type, handler, options);
    this.listeners.push({ target, type, handler, options });
  }

  protected setTimer(handler: () => void, ms: number): number {
    const id = window.setTimeout(() => {
      this.timers.delete(id);
      if (!this.destroyed) handler();
    }, ms);
    this.timers.add(id);
    return id;
  }

  protected clearTimer(id: number | undefined): void {
    if (id === undefined) return;
    window.clearTimeout(id);
    this.timers.delete(id);
  }

  /** Interval owned by this component; cleared on destroy (PR-094). */
  protected setInterval(handler: () => void, ms: number): number {
    const id = window.setInterval(() => {
      if (!this.destroyed) handler();
    }, ms);
    this.intervals.add(id);
    return id;
  }

  protected clearInterval(id: number | undefined): void {
    if (id === undefined) return;
    window.clearInterval(id);
    this.intervals.delete(id);
  }

  protected onDestroy(): void {
    for (const { target, type, handler, options } of this.listeners) {
      target.removeEventListener(type, handler, options);
    }
    this.listeners.length = 0;
    for (const id of this.timers) window.clearTimeout(id);
    this.timers.clear();
    for (const id of this.intervals) window.clearInterval(id);
    this.intervals.clear();
    this.element.remove();
  }
}

/** Pixi entity view: composes a Container, never extends one. */
export abstract class EntityViewBase<Props = void> extends Lifecycle {
  readonly view: PixiContainer;
  protected props: Props;

  protected constructor(view: PixiContainer, props: Props) {
    super();
    this.view = view;
    this.props = props;
  }

  update(props: Props): void {
    if (this.destroyed) return;
    this.props = props;
    this.render(props);
  }

  protected render(_props: Props): void {
    // Static entities render once in their constructor.
  }

  protected onDestroy(): void {
    destroyPixiView(this.view);
  }
}

export type FaceDirection = -1 | 1;

export function normalizeFace(face: number): FaceDirection {
  return face < 0 ? -1 : 1;
}

/**
 * Character view (boy + animals): facing normalised to -1|1 and
 * applied exactly once per surface by subclasses (sprite scale.x
 * sign and/or tool-side offsets); the view container is never flipped,
 * so there is no double-flip.
 */
export abstract class CharacterViewBase<Props = void>
  extends EntityViewBase<Props> {
  protected currentFace: FaceDirection = 1;

  get face(): FaceDirection {
    return this.currentFace;
  }

  setFace(face: number): FaceDirection {
    this.currentFace = normalizeFace(face);
    if (!this.destroyed) this.applyFace(this.currentFace);
    return this.currentFace;
  }

  protected abstract applyFace(face: FaceDirection): void;
}

/**
 * Controller: owns runtime state, timers and ctx listeners.
 * Subclasses register cleanup via trackTimer/trackCleanup; destroy()
 * clears everything, then the subclass onDestroy hook.
 */
export abstract class ControllerBase extends Lifecycle {
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private readonly intervals = new Set<ReturnType<typeof setInterval>>();
  private readonly cleanups: Array<() => void> = [];

  protected trackTimer(timer: ReturnType<typeof setTimeout>): void {
    this.timers.add(timer);
  }

  protected untrackTimer(timer: ReturnType<typeof setTimeout>): void {
    this.timers.delete(timer);
  }

  protected schedule(handler: () => void, ms: number): void {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      if (!this.destroyed) handler();
    }, ms);
    this.timers.add(timer);
  }

  /** Interval owned by this controller; cleared on destroy (PR-094). */
  protected scheduleInterval(
    handler: () => void, ms: number,
  ): ReturnType<typeof setInterval> {
    const timer = setInterval(() => {
      if (!this.destroyed) handler();
    }, ms);
    this.intervals.add(timer);
    return timer;
  }

  protected cancelInterval(
    timer: ReturnType<typeof setInterval> | undefined,
  ): void {
    if (timer === undefined) return;
    clearInterval(timer);
    this.intervals.delete(timer);
  }

  protected trackCleanup(cleanup: () => void): void {
    this.cleanups.push(cleanup);
  }

  protected clearTimers(): void {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.clear();
    for (const timer of this.intervals) clearInterval(timer);
    this.intervals.clear();
  }

  destroy(): void {
    if (this.destroyed) return;
    this.clearTimers();
    // Every cleanup runs even if one throws; first error surfaces.
    let firstError: unknown;
    for (const cleanup of this.cleanups.splice(0)) {
      try { cleanup(); } catch (error) { firstError ??= error; }
    }
    super.destroy();
    if (firstError !== undefined) throw firstError;
  }

  protected abstract onDestroy(): void;
}
