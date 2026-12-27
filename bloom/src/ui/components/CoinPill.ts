import { iconHTML } from "../../assets";
import { formatCoins } from "../../core/format";
import type { Component } from "../../core/component";

export interface CoinPillProps { coins: number }
export function updateCoinPill(root: HTMLElement, props: CoinPillProps): void {
  const value = root.querySelector<HTMLElement>("[data-coins]") || root.querySelector<HTMLElement>("#coins");
  if (value) value.textContent = formatCoins(props.coins);
  root.setAttribute("aria-label", `${props.coins} coins`);
}
export function createCoinPill(props: CoinPillProps): Component<CoinPillProps> {
  const element = document.createElement("div");
  element.className = "pill bloom-coin-pill";
  element.dataset.component = "CoinPill";
  element.innerHTML = `<span class="coin">${iconHTML("coin", 30)}</span><span data-coins></span>`;
  updateCoinPill(element, props);
  return { element, update: (next) => updateCoinPill(element, next), destroy: () => element.remove() };
}
