import { iconHTML } from "../../assets";
import { escapeHTML } from "../../core/format";
import type { Component } from "../../core/component";
export interface ToastProps { text: string; icon: string; ariaLabel?: string; shown: boolean }
export function toastIconFor(text: string): string {
  const x = text.toLowerCase();
  const animal = ["coati", "cat", "frog", "tanuki", "rabbit", "deer"].find((a) => x.includes(a));
  if (animal) return "animal_" + animal + "_idle";
  if (/water|droplet|pond|koi|fish/.test(x)) return "droplet";
  if (/bee|pollen|flower|bloom/.test(x)) return "flowers";
  if (/sold|harvest|basket|festival|ripe/.test(x)) return "basket";
  if (/link|copied|visit|home screen/.test(x)) return "signpost";
  if (/plot|soil/.test(x)) return "soil_a";
  if (/seed|plant|sprout|packet/.test(x)) return "sakura_sprout";
  if (/coin|free|wildflower/.test(x)) return "coin";
  return "sakura_sprout";
}
export function toastPriority(text: string): "high" | "normal" | "low" {
  if (/failed|did not|not a |no |keep one|plenty|wrong|too big|unavailable|already|full|needs|visiting|locked|undo|deleted|loaded|restored|copied|is back|replaces/i.test(text)) return "high";
  if (/ ripe$|ripe ·|curious|leaving|welcome back/i.test(text)) return "low";
  return "normal";
}
export function updateToast(root: HTMLElement, props: ToastProps): void {
  root.innerHTML = `<span class="tIcon">${iconHTML(props.icon, 24)}</span><span>${escapeHTML(props.text)}</span>`;
  root.setAttribute("aria-label", props.ariaLabel || props.text);
  root.classList.toggle("show", props.shown);
}
export function createToast(props: ToastProps): Component<ToastProps> {
  const element = document.createElement("div");
  element.className = "bloom-toast";
  element.dataset.component = "Toast";
  element.setAttribute("role", "status");
  element.setAttribute("aria-live", "polite");
  updateToast(element, props);
  return { element, update: (next) => updateToast(element, next), destroy: () => element.remove() };
}
