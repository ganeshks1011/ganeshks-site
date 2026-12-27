import type { Component } from "../../core/component";
export interface ZoomControlsProps { canZoomIn: boolean; canZoomOut: boolean }
export function updateZoomControls(root: HTMLElement, props: ZoomControlsProps): void {
  const buttons = root.querySelectorAll<HTMLButtonElement>("button");
  if (buttons[0]) buttons[0].disabled = !props.canZoomIn;
  if (buttons[1]) buttons[1].disabled = !props.canZoomOut;
}
export function createZoomControls(
  props: ZoomControlsProps,
  events: { onZoomIn?: () => void; onZoomOut?: () => void } = {},
): Component<ZoomControlsProps> {
  const element = document.createElement("div");
  element.className = "bloom-zoom-controls";
  element.dataset.component = "ZoomControls";
  element.innerHTML =
    `<button type="button" aria-label="Zoom in">+</button>` +
    `<button type="button" aria-label="Zoom out">−</button>`;
  const [zoomIn, zoomOut] = element.querySelectorAll("button");
  const onIn = () => events.onZoomIn?.();
  const onOut = () => events.onZoomOut?.();
  zoomIn.addEventListener("click", onIn);
  zoomOut.addEventListener("click", onOut);
  updateZoomControls(element, props);
  return {
    element,
    update: (next) => updateZoomControls(element, next),
    destroy: () => {
      zoomIn.removeEventListener("click", onIn);
      zoomOut.removeEventListener("click", onOut);
      element.remove();
    },
  };
}
