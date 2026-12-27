import type { Component } from "../../core/component";
export interface SeedTrayProps { label: string }
/** Seed tray shell: the grid SeedCards live in (4 columns, scrolls). */
export function createSeedTray(props: SeedTrayProps): Component<SeedTrayProps> & { grid: HTMLElement } {
  const grid = document.createElement("div");
  grid.className = "pickerGrid seedTray";
  grid.dataset.component = "SeedTray";
  grid.setAttribute("role", "listbox");
  grid.setAttribute("aria-label", props.label);
  return {
    element: grid, grid,
    update: (next) => grid.setAttribute("aria-label", next.label),
    destroy: () => grid.remove(),
  };
}
