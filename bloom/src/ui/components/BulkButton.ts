import { iconHTML } from "../../assets";
import type { Component } from "../../core/component";
export interface BulkButtonProps {
  icon: string; label: string; ariaLabel: string; visible: boolean; reserved?: boolean;
}
export function updateBulkButton(root: HTMLElement, props: BulkButtonProps): void {
  root.style.display = props.visible || props.reserved ? "block" : "none";
  root.style.visibility = props.reserved && !props.visible ? "hidden" : "";
  if (props.reserved && !props.visible) {
    root.setAttribute("aria-hidden", "true");
    (root as HTMLButtonElement).tabIndex = -1;
  } else {
    root.removeAttribute("aria-hidden");
    (root as HTMLButtonElement).tabIndex = 0;
  }
  if (props.visible) {
    const html = `<span class="toolArt">${iconHTML(props.icon, 28)}</span>` +
      `<span class="toolLabel">${props.label}</span>`;
    if (root.dataset.html !== html) { root.dataset.html = html; root.innerHTML = html; }
    root.setAttribute("aria-label", props.ariaLabel);
  }
}
export function createBulkButton(
  props: BulkButtonProps, events: { onTap?: () => void } = {},
): Component<BulkButtonProps> {
  const element = document.createElement("button");
  element.type = "button";
  element.className = "bulkBtn bloom-bulk-button";
  element.dataset.component = "BulkButton";
  const onClick = () => events.onTap?.();
  element.addEventListener("click", onClick);
  updateBulkButton(element, props);
  return {
    element,
    update: (next) => updateBulkButton(element, next),
    destroy: () => { element.removeEventListener("click", onClick); element.remove(); },
  };
}
