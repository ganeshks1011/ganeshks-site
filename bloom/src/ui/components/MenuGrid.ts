import type { Component } from "../../core/component";
export interface MenuItem { id: string; labelHTML: string; wide?: boolean; danger?: boolean; head?: string }
export interface MenuGridProps { items: MenuItem[] }
export function createMenuGrid(
  props: MenuGridProps, events: { onItem?: (id: string) => void } = {},
): Component<MenuGridProps> {
  const element = document.createElement("div");
  element.className = "menuGrid bloom-menu-grid";
  element.dataset.component = "MenuGrid";
  const render = (next: MenuGridProps) => {
    element.innerHTML = next.items.map((item) =>
      (item.head ? `<h4 class="menuHead">${item.head}</h4>` : "") +
      `<button type="button" class="ghostbtn${item.wide ? " wide" : ""}" data-menu-id="${item.id}"` +
      `${item.danger ? ` style="color:#964732"` : ""}>${item.labelHTML}</button>`).join("");
  };
  const onClick = (event: Event) => {
    const button = (event.target as HTMLElement).closest<HTMLElement>("[data-menu-id]");
    if (button) events.onItem?.(button.dataset.menuId || "");
  };
  element.addEventListener("click", onClick);
  render(props);
  return {
    element, update: render,
    destroy: () => { element.removeEventListener("click", onClick); element.remove(); },
  };
}
