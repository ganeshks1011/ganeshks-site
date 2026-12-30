// Pixi teardown helpers shared by every component: destroy removed
// children (never bare removeChildren, which leaks Graphics geometry,
// Text textures and listeners), keep shared atlas textures alive, and
// make component destroy() idempotent.
import { PIXI } from "../garden/index";

type PixiContainer = InstanceType<typeof PIXI.Container>;
type PixiChild = PixiContainer["children"][number];

/** Destroy one display object and its children; shared textures stay. */
export function destroyPixiView(view: PixiChild): void {
  if (view.destroyed) return;
  view.parent?.removeChild(view);
  view.destroy({ children: true, texture: false });
}

/**
 * Remove and destroy every child except `keep` (reused views such as
 * the boy). Use instead of container.removeChildren() on rebuild.
 */
export function destroyPixiChildren(
  container: PixiContainer,
  keep: ReadonlySet<PixiChild> = new Set(),
): void {
  for (const child of [...container.children]) {
    if (!keep.has(child)) destroyPixiView(child);
  }
}

/** Idempotent destroy() for a component that owns one view. */
export function makePixiDestroy(view: PixiChild): () => void {
  let destroyed = false;
  return () => {
    if (destroyed) return;
    destroyed = true;
    destroyPixiView(view);
  };
}
