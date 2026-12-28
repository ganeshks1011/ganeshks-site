import { ControllerBase } from "../core";

// A canvas view: composes its drawing, owns no game state.
// Views read a snapshot each frame and never mutate it.
export abstract class CanvasViewBase<Props> extends ControllerBase {
  abstract draw(ctx: CanvasRenderingContext2D, props: Props): void;
}
