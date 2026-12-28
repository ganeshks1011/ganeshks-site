import { iconHTML } from "../../assets";
import { escapeHTML } from "../../core/format";
import { UIComponentBase } from "../../core/base";
import type { Component } from "../../core/component";
export interface SeedDetailProps {
  sprite: string; name: string; priceHTML: string; metaHTML: string;
  extraHTML?: string; favourite: boolean; actionLabel: string; canAct: boolean;
  /** Compact browsing bar: sprite + name + Plant only. The pinned
   *  detail collapses on grid scroll so it stops strangling the
   *  tray (reviewer b20261228-3 P1); Plant stays reachable. */
  collapsed?: boolean;
  /** Short name for the collapsed bar (full name + gloss truncates). */
  compactName?: string;
}
function heartSVG(filled: boolean): string {
  const fill = filled ? "#c73e1d" : "none";
  return `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">` +
    `<path d="M12 20.5C7 16.5 3.5 13.2 3.5 9.3 3.5 6.4 5.7 4.5 8.2 4.5c1.6 0 3 .8 3.8 2.1` +
    `.8-1.3 2.2-2.1 3.8-2.1 2.5 0 4.7 1.9 4.7 4.8 0 3.9-3.5 7.2-8.5 11.2z" ` +
    `fill="${fill}" stroke="#7d3520" stroke-width="2" stroke-linejoin="round"/></svg>`;
}
export interface SeedDetailEvents {
  onFavourite?: () => void; onAction?: () => void; onToggle?: () => void;
}
export function renderSeedDetail(
  root: HTMLElement, props: SeedDetailProps, events: SeedDetailEvents = {},
): void {
  const collapsed = !!props.collapsed;
  root.innerHTML =
    `<span class="icwrap">${iconHTML(props.sprite, 52)}</span>` +
    `<span class="dHead"><b class="fullName">${escapeHTML(props.name)}</b>` +
    `<b class="compactName">${escapeHTML(props.compactName || props.name)}</b>` +
    `<button class="detailToggle" type="button" aria-expanded="${!collapsed}" ` +
    `aria-label="${collapsed ? "Show details" : "Hide details"}">` +
    `${collapsed ? "Details &#8964;" : "&#8963;"}</button></span>` +
    `<span class="detailMore">${props.priceHTML} \u00b7 ${props.metaHTML}` +
    `${props.extraHTML || ""}</span>` +
    `<button class="favBtn" type="button" aria-label="Favourite ${escapeHTML(props.name)}" ` +
    `aria-pressed="${props.favourite}">${heartSVG(props.favourite)}</button>` +
    `<button class="plantBtn${props.canAct ? "" : " cant"}" type="button">${escapeHTML(props.actionLabel)}</button>`;
  root.classList.add("show");
  root.classList.toggle("collapsed", collapsed);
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
      } else if (target.closest(".detailToggle")) {
        event.stopPropagation(); current.onToggle?.();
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
