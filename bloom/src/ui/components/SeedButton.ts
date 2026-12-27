import { iconHTML } from "../../assets";
import type { Component } from "../../core/component";
export interface SeedButtonProps { sprite: string; name: string; costLabel: string }
export function updateSeedButton(root: HTMLElement, props: SeedButtonProps): void {
  const key = `${props.sprite}|${props.costLabel}`;
  if (root.dataset.seedKey !== key) {
    root.dataset.seedKey = key;
    root.innerHTML = iconHTML(props.sprite, 38) +
      `<span class="costBadge">${props.costLabel}</span>`;
  }
  root.setAttribute("aria-label",
    `Choose seed, ${props.name}, ${props.costLabel === "FREE" ? "free" : props.costLabel + " coins"}`);
}
export function createSeedButton(
  props: SeedButtonProps, events: { onTap?: () => void } = {},
): Component<SeedButtonProps> {
  const element = document.createElement("button");
  element.type = "button";
  element.className = "bloom-seed-button";
  element.dataset.component = "SeedButton";
  const onClick = () => events.onTap?.();
  element.addEventListener("click", onClick);
  updateSeedButton(element, props);
  return {
    element,
    update: (next) => updateSeedButton(element, next),
    destroy: () => { element.removeEventListener("click", onClick); element.remove(); },
  };
}
