import { iconHTML } from "../../assets";
import { escapeHTML } from "../../core/format";
import { UIComponentBase } from "../../core/base";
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
  // One delegated listener per root for its lifetime; re-rendering
  // only swaps the latest events, never stacks anonymous handlers.
  detailEvents.set(root, events);
  if (!detailWired.has(root)) {
    detailWired.add(root);
    root.addEventListener("click", (event) => {
      const target = event.target as HTMLElement;
      const current = detailEvents.get(root) ?? {};
      if (target.closest(".favBtn")) {
        event.stopPropagation(); current.onFavourite?.();
      } else if (target.closest(".plantBtn")) {
        event.stopPropagation(); current.onAction?.();
      }
    });
  }
}
const detailEvents = new WeakMap<HTMLElement, SeedDetailEvents>();
const detailWired = new WeakSet<HTMLElement>();
export class SeedDetail extends UIComponentBase<SeedDetailProps> {
  private readonly events: SeedDetailEvents;
  constructor(props: SeedDetailProps, events: SeedDetailEvents = {}) {
    const element = document.createElement("div");
    super(element, props);
    element.className = "seedDetail bloom-seed-detail";
    element.dataset.component = "SeedDetail";
    element.setAttribute("role", "status");
    this.events = events;
    this.render(props);
  }
  protected render(next: SeedDetailProps): void {
    renderSeedDetail(this.element, next, this.events);
  }
}
export function createSeedDetail(
  props: SeedDetailProps, events: SeedDetailEvents = {},
): SeedDetail {
  return new SeedDetail(props, events);
}
