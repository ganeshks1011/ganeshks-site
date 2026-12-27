import { iconHTML } from "../../assets";
import { UIComponentBase } from "../../core/base";
import type { Component } from "../../core/component";
export interface SeedCardProps {
  key: string; sprite: string; ariaLabel: string;
  stateClass: string; badgeTopLeftHTML: string; badgeTopRightHTML?: string;
  metaHTML: string;
}
export interface SeedCardEvents { onSelect?: () => void; onDetail?: () => void }
export class SeedCard extends UIComponentBase<SeedCardProps> {
  readonly button: HTMLButtonElement;
  constructor(props: SeedCardProps, events: SeedCardEvents = {}) {
    const button = document.createElement("button");
    super(button, props);
    this.button = button;
  button.type = "button";
  button.dataset.component = "SeedCard";
  let pressTimer: number | undefined;
  const render = (next: SeedCardProps) => {
    button.dataset.key = next.key;
    button.className = next.stateClass;
    button.setAttribute("aria-label", next.ariaLabel);
    // No title attribute: hover text would leak the plant name on
    // the card (PR-025); name lives in aria-label + detail only.
    button.removeAttribute("title");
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
  this.listen(button, "click", onClick);
  this.listen(button, "pointerdown", onPointerDown);
  ["pointerup", "pointercancel", "pointerleave"].forEach((name) =>
    this.listen(button, name, clearPress));
  this.listen(button, "contextmenu", onContext);
  render(props);
  this.renderFn = render;
  this.clearPressFn = clearPress;
  }
  private renderFn!: (next: SeedCardProps) => void;
  private clearPressFn!: () => void;
  protected render(next: SeedCardProps): void { this.renderFn(next); }
  protected onDestroy(): void {
    this.clearPressFn();
    super.onDestroy(); // removes every registered listener + element
  }
}
export function createSeedCard(
  props: SeedCardProps, events: SeedCardEvents = {},
): SeedCard {
  return new SeedCard(props, events);
}
