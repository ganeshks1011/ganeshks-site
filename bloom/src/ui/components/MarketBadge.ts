import { iconHTML } from "../../assets";
import type { Component } from "../../core/component";
export interface MarketBadgeProps {
  sprite: string; kind: "discount" | "premium"; timeLeft: string;
  ariaLabel: string; urgent: boolean;
}
export function updateMarketBadge(root: HTMLElement, props: MarketBadgeProps | null): void {
  if (!props) { root.style.display = "none"; root.classList.remove("urgent"); return; }
  root.style.display = "flex";
  root.dataset.kind = props.kind;
  root.classList.toggle("urgent", props.urgent);
  const key = `${props.sprite}|${props.kind}`;
  if (root.dataset.marketKey !== key) {
    root.dataset.marketKey = key;
    root.innerHTML = iconHTML(props.sprite, 26, true) +
      `<span class="mDeal">${props.kind === "discount" ? "Seeds −40%" : "Sell +50%"}</span>` +
      `<span class="mTime"></span>`;
  }
  const time = root.querySelector<HTMLElement>(".mTime");
  if (time && time.textContent !== props.timeLeft) time.textContent = props.timeLeft;
  if (root.getAttribute("aria-label") !== props.ariaLabel) {
    root.setAttribute("aria-label", props.ariaLabel);
    root.title = props.ariaLabel;
  }
}
export function createMarketBadge(
  props: MarketBadgeProps | null, events: { onTap?: () => void } = {},
): Component<MarketBadgeProps | null> {
  const element = document.createElement("button");
  element.type = "button";
  element.className = "bloom-market-badge";
  element.dataset.component = "MarketBadge";
  const onClick = () => events.onTap?.();
  element.addEventListener("click", onClick);
  updateMarketBadge(element, props);
  return {
    element,
    update: (next) => updateMarketBadge(element, next),
    destroy: () => { element.removeEventListener("click", onClick); element.remove(); },
  };
}
