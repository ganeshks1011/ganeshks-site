import { iconHTML } from "../../assets";
import type { Component } from "../../core/component";
export interface SeedCardProps {
  key: string; sprite: string; ariaLabel: string; title: string;
  stateClass: string; badgeTopLeftHTML: string; badgeTopRightHTML?: string;
  metaHTML: string;
}
export interface SeedCardEvents { onSelect?: () => void; onDetail?: () => void }
export function createSeedCard(
  props: SeedCardProps, events: SeedCardEvents = {},
): Component<SeedCardProps> & { button: HTMLButtonElement } {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.component = "SeedCard";
  let pressTimer: number | undefined;
  const render = (next: SeedCardProps) => {
    button.dataset.key = next.key;
    button.className = next.stateClass;
    button.setAttribute("aria-label", next.ariaLabel);
    button.title = next.title;
    button.innerHTML =
      `<span class="badgeTL" aria-hidden="true">${next.badgeTopLeftHTML}</span>` +
      (next.badgeTopRightHTML
        ? `<span class="badgeTR" aria-hidden="true"><span class="icwrap">${next.badgeTopRightHTML}</span></span>` : "") +
      `<span class="icwrap">${iconHTML(next.sprite, 56)}</span>` +
      `<span class="metaRow">${next.metaHTML}</span>`;
  };
  const onClick = (event: Event) => { event.stopPropagation(); events.onSelect?.(); };
  const onPointerDown = () => {
    window.clearTimeout(pressTimer);
    pressTimer = window.setTimeout(() => events.onDetail?.(), 450);
  };
  const clearPress = () => window.clearTimeout(pressTimer);
  const onContext = (event: Event) => { event.preventDefault(); events.onDetail?.(); };
  button.addEventListener("click", onClick);
  button.addEventListener("pointerdown", onPointerDown);
  ["pointerup", "pointercancel", "pointerleave"].forEach((name) =>
    button.addEventListener(name, clearPress));
  button.addEventListener("contextmenu", onContext);
  render(props);
  return {
    element: button, button, update: render,
    destroy: () => {
      clearPress();
      button.removeEventListener("click", onClick);
      button.removeEventListener("pointerdown", onPointerDown);
      button.removeEventListener("contextmenu", onContext);
      button.remove();
    },
  };
}
