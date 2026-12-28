import { iconHTML } from "../../assets";
import type { Component } from "../../core/component";
export type BoyMode = "sow" | "water" | "harvest";
export interface ModeCounts { sow: number; water: number; harvest: number }
export interface ModeBeltProps {
  mode: BoyMode; suggested: BoyMode; counts: ModeCounts;
  sowLabel: string; waterLabel: string; harvestLabel: string;
  otherEmpty?: { count: number; kind: "pond" | "soil" };
}
const MODES: { mode: BoyMode; icon: string; label: string; sub: string }[] = [
  { mode: "sow", icon: "sakura_sprout", label: "Plant", sub: "tap soil" },
  { mode: "water", icon: "droplet", label: "Water", sub: "tap droplet" },
  { mode: "harvest", icon: "basket", label: "Harvest", sub: "tap ripe" },
];
export function updateModeBelt(root: HTMLElement, props: ModeBeltProps): void {
  const labels = { sow: props.sowLabel, water: props.waterLabel, harvest: props.harvestLabel };
  root.querySelectorAll<HTMLElement>(".modeBtn").forEach((button) => {
    const mode = button.dataset.mode as BoyMode;
    button.classList.toggle("sel", mode === props.mode);
    button.classList.toggle("suggested", mode === props.suggested && mode !== props.mode);
    button.setAttribute("aria-pressed", mode === props.mode ? "true" : "false");
    button.setAttribute("aria-label", labels[mode]);
    const badge = button.querySelector<HTMLElement>(".badge:not(.pondBadge)");
    if (badge) {
      badge.textContent = props.counts[mode] > 99 ? "99+" : String(props.counts[mode]);
      badge.style.display = props.counts[mode] ? "block" : "none";
    }
  });
  const pond = root.querySelector<HTMLElement>(".pondBadge");
  if (pond) {
    const other = props.otherEmpty;
    pond.style.display = other && other.count ? "flex" : "none";
    pond.classList.toggle("solo", !props.counts.sow);
    if (other && other.count) {
      const html = iconHTML(other.kind === "pond" ? "droplet" : "sakura_sprout", 15) +
        (other.count > 99 ? "99+" : other.count);
      if (pond.dataset.html !== html) { pond.dataset.html = html; pond.innerHTML = html; }
    }
  }
}
export function createModeBelt(
  props: ModeBeltProps, events: { onMode?: (mode: BoyMode) => void } = {},
): Component<ModeBeltProps> {
  const element = document.createElement("div");
  element.className = "bloom-mode-belt";
  element.dataset.component = "ModeBelt";
  element.setAttribute("role", "group");
  element.setAttribute("aria-label", "Boy tool");
  element.innerHTML = MODES.map(({ mode, icon, label, sub }) =>
    `<button type="button" class="modeBtn" data-mode="${mode}" aria-label="${label}">` +
    `<span class="modeIcon">${iconHTML(icon, 30)}</span>` +
    `<span class="toolLabel">${label}</span><span class="toolSub">${sub}</span><span class="badge"></span>` +
    (mode === "sow" ? `<span class="badge pondBadge" style="display:none"></span>` : "") +
    `</button>`).join("");
  const onClick = (event: Event) => {
    const button = (event.target as HTMLElement).closest<HTMLElement>(".modeBtn");
    if (button) events.onMode?.(button.dataset.mode as BoyMode);
  };
  element.addEventListener("click", onClick);
  updateModeBelt(element, props);
  return {
    element,
    update: (next) => updateModeBelt(element, next),
    destroy: () => { element.removeEventListener("click", onClick); element.remove(); },
  };
}
