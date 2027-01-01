import type { Component } from "../../core/component";
export interface LevelBadgeProps {
  level: number; plots: number; nextPlots: number; seals: boolean[]; progress: number;
}
export function updateLevelBadge(root: HTMLElement, props: LevelBadgeProps): void {
  const num = root.querySelector<HTMLElement>(".lvNum");
  // Petals + number at every width; "Lv 1" wrapped at 390px but
  // not 360px, so the badge changed shape between phones.
  if (num) num.textContent = `${props.level}`;
  root.querySelectorAll<HTMLElement>(".petals i").forEach((el, i) =>
    el.classList.toggle("on", !!props.seals[i]));
  const bar = root.querySelector<HTMLElement>("#levelProg i, .levelProg i");
  if (bar) bar.style.width = `${Math.round(props.progress * 100)}%`;
  root.setAttribute("aria-label",
    `Level ${props.level}, ${props.plots} of ${props.nextPlots} plots, tap for milestones`);
}
export function createLevelBadge(
  props: LevelBadgeProps, events: { onTap?: () => void } = {},
): Component<LevelBadgeProps> {
  const element = document.createElement("button");
  element.type = "button";
  element.className = "bloom-level-badge";
  element.dataset.component = "LevelBadge";
  element.innerHTML = `<span class="petals"><i></i><i></i><i></i><i></i></span>` +
    `<span class="lvNum"></span><span class="levelProg"><i></i></span>`;
  const onClick = () => events.onTap?.();
  element.addEventListener("click", onClick);
  updateLevelBadge(element, props);
  return {
    element,
    update: (next) => updateLevelBadge(element, next),
    destroy: () => { element.removeEventListener("click", onClick); element.remove(); },
  };
}
