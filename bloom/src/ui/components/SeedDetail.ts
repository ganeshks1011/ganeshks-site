import { iconHTML } from "../../assets";
import { escapeHTML } from "../../core/format";
import type { Component } from "../../core/component";
export interface SeedDetailProps {
  sprite: string; name: string; priceHTML: string; metaHTML: string;
  extraHTML?: string; favourite: boolean; actionLabel: string; canAct: boolean;
}
export interface SeedDetailEvents { onFavourite?: () => void; onAction?: () => void }
export function renderSeedDetail(
  root: HTMLElement, props: SeedDetailProps, events: SeedDetailEvents = {},
): void {
  root.innerHTML =
    `<span class="icwrap">${iconHTML(props.sprite, 52)}</span>` +
    `<span class="dText"><b>${escapeHTML(props.name)}</b><br>${props.priceHTML}<br>${props.metaHTML}` +
    `${props.extraHTML || ""}</span>` +
    `<button class="favBtn" type="button" aria-label="Favourite ${escapeHTML(props.name)}" ` +
    `aria-pressed="${props.favourite}">${props.favourite ? "♥" : "♡"}</button>` +
    `<button class="plantBtn${props.canAct ? "" : " cant"}" type="button">${escapeHTML(props.actionLabel)}</button>`;
  root.classList.add("show");
  root.querySelector(".favBtn")?.addEventListener("click", (event) => {
    event.stopPropagation(); events.onFavourite?.();
  });
  root.querySelector(".plantBtn")?.addEventListener("click", (event) => {
    event.stopPropagation(); events.onAction?.();
  });
}
export function createSeedDetail(
  props: SeedDetailProps, events: SeedDetailEvents = {},
): Component<SeedDetailProps> {
  const element = document.createElement("div");
  element.className = "seedDetail bloom-seed-detail";
  element.dataset.component = "SeedDetail";
  element.setAttribute("role", "status");
  renderSeedDetail(element, props, events);
  return {
    element,
    update: (next) => renderSeedDetail(element, next, events),
    destroy: () => element.remove(),
  };
}
