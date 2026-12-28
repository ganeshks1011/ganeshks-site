import { Container, Graphics } from "./pixi";

// EntityViewBase, mirroring Bloom: compose a Pixi Container, never
// extend it. One reusable Graphics per view, cleared each frame
// instead of leaking children. destroy() is idempotent.
export abstract class EntityViewBase {
  readonly container = new Container();
  protected readonly graphics = new Graphics();
  private destroyed = false;

  protected constructor() {
    this.container.addChild(this.graphics);
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.graphics.destroy();
    this.container.destroy({ children: true });
  }
}
