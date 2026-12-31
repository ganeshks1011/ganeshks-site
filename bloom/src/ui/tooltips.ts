// First-time tooltips (PR-186): the first time a control is visible,
// one small popup names it and says what it does. Each tip shows once
// per device (persisted), one at a time, never a tutorial wall. After
// that the meaning lives in Help > Icon guide, which is generated
// from this same catalogue so the two can never drift.
import type { BloomContext, BloomModule } from "../app/index";
import { iconHTML } from "../assets/index";

export interface Tip {
  id: string;
  selector: string;
  icon: string;
  title: string;
  body: string;
}

export const TIPS: Tip[] = [
  { id: "coins", selector: "#coinPill", icon: "coin", title: "Coins",
    body: "Sell ripe crops. Spend coins on plots and plants." },
  { id: "level", selector: "#levelBtn", icon: "sakura_pink",
    title: "Level", body: "Tap to see what unlocks next." },
  { id: "market", selector: "#marketBtn", icon: "basket",
    title: "Market", body: "One crop sells for more, or seeds cost less." },
  { id: "music", selector: "#musicBtn", icon: "svg:music",
    title: "Music", body: "Turn the garden music on or off." },
  { id: "menu", selector: "#menuBtn", icon: "svg:menu", title: "Menu",
    body: "Help, sharing, saves and settings live here." },
  { id: "seed", selector: "#seedsBtn", icon: "ichigo",
    title: "Seed", body: "Your current seed. Tap to choose another." },
  { id: "sow", selector: ".modeBtn[data-mode='sow']",
    icon: "sakura_sprout", title: "Plant",
    body: "Tap empty soil. Badge = empty plots." },
  { id: "water", selector: ".modeBtn[data-mode='water']",
    icon: "droplet", title: "Water",
    body: "Tap a droplet crop. Badge = thirsty crops." },
  { id: "harvest", selector: ".modeBtn[data-mode='harvest']",
    icon: "basket", title: "Harvest",
    body: "Tap a ripe crop to sell it. Badge = ripe crops." },
  { id: "bulk", selector: ".bulkBtn:not([style*='display: none'])",
    icon: "basket", title: "All at once",
    body: "Does this job for every matching crop." },
  { id: "zoom", selector: "#zoomBtns", icon: "svg:zoom",
    title: "Zoom", body: "Pinch, double-tap, or use + and −." },
  { id: "home", selector: "#homeBtn", icon: "torii",
    title: "Garden map", body: "Tap to jump back to your garden." },
  { id: "seed-tabs", selector: ".groupTabs", icon: "svg:grid",
    title: "Seed groups", body: "Can plant first, then flowers, veg, fruit…" },
  { id: "seed-search", selector: ".searchToggle", icon: "svg:search",
    title: "Search", body: "Find a seed by name." },
  { id: "seed-filter", selector: ".filterToggle", icon: "svg:filter",
    title: "Filter", body: "Favourites, recent, soil, bonus…" },
  { id: "seed-card", selector: ".seedCard", icon: "ichigo",
    title: "Seed card", body: "Coin cost → sell price. Sun/moon = time to ripe." },
  { id: "seed-fav", selector: ".favBtn", icon: "svg:heart",
    title: "Favourite", body: "Heart a seed to find it fast." },
  { id: "next", selector: "#tomorrowBtn", icon: "svg:target",
    title: "Goals", body: "What to do next, and what it gives." },
  { id: "request", selector: "#requestBtn", icon: "animal_cat_idle",
    title: "Animal wants", body: "Grow what an animal asks for." },
  { id: "visit", selector: "#visitBtn", icon: "torii",
    title: "Share garden", body: "Friends can look. They cannot change it." },
  { id: "backup", selector: "#backupBtn", icon: "lock",
    title: "Private backup", body: "Do not share. Anyone with it can restore your garden." },
  { id: "analytics", selector: "#analyticsBtn", icon: "svg:chart",
    title: "Analytics", body: "Google Analytics counts visits and actions. No name or garden contents." },
  { id: "season", selector: "#seasonBtn", icon: "momiji",
    title: "Season", body: "Preview spring, summer, autumn or winter." },
  { id: "ripe-alert", selector: "#notifyBtn", icon: "svg:bell",
    title: "Ripe ping", body: "One gentle ping when a crop is ripe." },
  { id: "plant-chips", selector: "#plantChips", icon: "ichigo",
    title: "About this crop", body: "Time left, sell price, bonus, animals." },
  { id: "clear-plot", selector: "#clearPlotBtn", icon: "soil_a",
    title: "Clear soil", body: "Removes this crop. Undo is in the menu." },
  { id: "land-buy", selector: "#buyBtn", icon: "signpost",
    title: "Buy plot", body: "Pick a direction, then buy. New plots unlock plants." },
  { id: "postcard-share", selector: "#postcardShareBtn",
    icon: "flowers", title: "Postcard",
    body: "Share the picture. The QR opens your garden." },
  { id: "load-replace", selector: "#loadReplaceBtn", icon: "svg:upload",
    title: "Load save", body: "Replace this garden, or load as a new one. Undo after." },
  { id: "gardens-new", selector: "#newGardenBtn", icon: "sakura_tree",
    title: "Switch garden", body: "Keep several gardens. Each saves on its own." },
  { id: "seed-badge", selector: ".seedCard .badgeTL", icon: "droplet",
    title: "Seed badge", body: "The word says where it grows faster." },
  { id: "locked-seed", selector: ".seedCard.locked", icon: "lock",
    title: "Locked seed", body: "Lock + number = plots needed to unlock." },
  { id: "gift", selector: "#giftBtn", icon: "sakura_sprout",
    title: "Send seed", body: "Send a free seed to a friend." },
  { id: "home-screen", selector: "#installBtn", icon: "svg:phone",
    title: "Add to phone", body: "Add Bloom to your home screen." },
  { id: "mystery-plant", selector: "#mysteryPlantBtn",
    icon: "sakura_sprout", title: "Mystery seed",
    body: "Plant the packet. See what grows. It waits for you." },
  { id: "favour", selector: "#petFavour", icon: "animal_cat_idle",
    title: "A favour",
    body: "Grow the bubble plant. No deadline. Free seeds." },
  { id: "harmony", selector: ".harmonyChip", icon: "flowers",
    title: "Faster here",
    body: "Friends, water and pretty things nearby help it grow faster." },
  { id: "level-seals", selector: ".sealRow", icon: "sakura_pink",
    title: "Level goals", body: "Plots, plant kinds, water kinds, animals." },
];

const TIP_SVG: Record<string, string> = {
  music: '<path d="M9 18V6l10-2v11" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="6.5" cy="18" r="2.8" fill="currentColor"/><circle cx="16.5" cy="15" r="2.8" fill="currentColor"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  zoom: '<circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="13" y="4" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="4" y="13" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="13" y="13" width="7" height="7" rx="1.5" fill="currentColor"/>',
  search: '<circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M16 16l5 5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  filter: '<path d="M4 5h16l-6.2 7.2V19l-3.6-2v-4.8L4 5z" fill="currentColor"/>',
  heart: '<path d="M12 20.5C7 16.5 3.5 13.2 3.5 9.3 3.5 6.4 5.7 4.5 8.2 4.5c1.6 0 3 .8 3.8 2.1.8-1.3 2.2-2.1 3.8-2.1 2.5 0 4.7 1.9 4.7 4.8 0 3.9-3.5 7.2-8.5 11.2z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
  target: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="3.4" fill="currentColor"/>',
  chart: '<path d="M5 20V10M12 20V4M19 20v-7" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15zM10 21h4" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>',
  upload: '<path d="M12 15V5m0 0 5 5m-5-5-5 5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M10.5 18h3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
};
export function tipIconHTML(icon: string, size: number): string {
  if (icon.startsWith("svg:")) {
    const name = icon.slice(4);
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${TIP_SVG[name] || TIP_SVG.target}</svg>`;
  }
  return iconHTML(icon, size, true);
}

export const TIPS_KEY = "bloom-tips-v1";

export function parseSeen(raw: string | null): Set<string> {
  try {
    const value = raw ? JSON.parse(raw) : null;
    const seen = Array.isArray(value?.seen) ? value.seen : [];
    return new Set(seen.filter((id: unknown) =>
      typeof id === "string" && TIPS.some((tip) => tip.id === id)));
  } catch {
    return new Set();
  }
}

export function nextTip(seen: Set<string>,
  visible: (tip: Tip) => boolean): Tip | null {
  return TIPS.find((tip) => !seen.has(tip.id) && visible(tip)) ?? null;
}

const SHOW_DELAY_MS = 900;
const BETWEEN_TIPS_MS = 500;
const GUTTER_PX = 12;

function isVisible(el: Element | null): el is HTMLElement {
  if (!(el instanceof HTMLElement)) return false;
  const rect = el.getBoundingClientRect();
  if (rect.width < 8 || rect.height < 8) return false;
  const vv = window.visualViewport;
  const viewTop = vv?.offsetTop ?? 0;
  const viewBottom = viewTop + (vv?.height ?? innerHeight);
  if (rect.bottom <= viewTop || rect.top >= viewBottom) return false;
  const sheet = el.closest(".sheet, #picker");
  if (sheet && !sheet.classList.contains("open")) return false;
  const style = getComputedStyle(el);
  return style.display !== "none" && style.visibility !== "hidden" &&
    Number(style.opacity) > 0.05;
}

export function registerTooltips(ctx: BloomContext): void {
  ctx.tipsSeen = () => [...parseSeen(localStorage.getItem(TIPS_KEY))];
}

export function initTooltips(ctx: BloomContext): BloomModule {
  let seen: Set<string>;
  try { seen = parseSeen(localStorage.getItem(TIPS_KEY)); }
  catch { seen = new Set(); }
  let current: Tip | null = null;
  let timer = 0;
  let observer: MutationObserver | null = null;
  let destroyed = false;

  const pop = document.createElement("div");
  pop.id = "tipPop";
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-label", "Tip");
  pop.hidden = true;
  pop.innerHTML =
    `<span class="tipIcon" aria-hidden="true"></span>` +
    `<span class="tipText"><b></b><span></span></span>` +
    `<span class="tipActions"><button type="button" class="tipOk">Got it</button>` +
    `<button type="button" class="tipSkip">Skip tips</button></span>`;
  document.body.appendChild(pop);
  const okBtn = pop.querySelector<HTMLButtonElement>(".tipOk")!;
  const skipBtn = pop.querySelector<HTMLButtonElement>(".tipSkip")!;

  // Help icon guide is generated from the catalogue: every tooltip
  // meaning stays findable after the popup is gone.
  const legend = document.getElementById("glyphLegend");
  if (legend) {
    legend.innerHTML = TIPS.map((tip) =>
      `<span><span class="legendIcon">${tipIconHTML(tip.icon, 26)}</span><span><b>${tip.title}</b>` +
      `<small>${tip.body}</small></span></span>`).join("");
  }

  function persist(): void {
    try {
      localStorage.setItem(TIPS_KEY,
        JSON.stringify({ v: 1, seen: [...seen] }));
    } catch { /* private mode: tips may repeat, game still works */ }
  }

  function place(target: HTMLElement): void {
    const rect = target.getBoundingClientRect();
    const vv = window.visualViewport;
    const viewTop = vv?.offsetTop ?? 0;
    const viewLeft = vv?.offsetLeft ?? 0;
    const viewWidth = vv?.width ?? innerWidth;
    const viewHeight = vv?.height ?? innerHeight;
    const width = Math.min(340, viewWidth - GUTTER_PX * 2);
    pop.style.width = `${width}px`;
    const left = Math.max(viewLeft + GUTTER_PX,
      Math.min(viewLeft + viewWidth - width - GUTTER_PX,
        rect.left + rect.width / 2 - width / 2));
    pop.style.left = `${left}px`;
    const height = pop.offsetHeight || 120;
    const below = rect.bottom + 10;
    const above = rect.top - height - 10;
    const fitsBelow = below + height <= viewTop + viewHeight - GUTTER_PX;
    const fitsAbove = above >= viewTop + GUTTER_PX;
    // Never cover the target/menu control: prefer a side that fits;
    // if neither fits, use the larger space and clamp in viewport.
    const useBelow = fitsBelow || (!fitsAbove &&
      viewTop + viewHeight - rect.bottom >= rect.top - viewTop);
    // HUD/dock tips dock away from their bar so Skip/Got it never
    // cover the menu or neighbouring controls.
    const top = rect.top - viewTop < 140
      ? viewTop + viewHeight - height - 128
      : viewTop + viewHeight - rect.bottom < 140
        ? viewTop + 76
        : useBelow ? below : above;
    pop.style.top = `${Math.max(viewTop + GUTTER_PX,
      Math.min(viewTop + viewHeight - height - GUTTER_PX, top))}px`;
    pop.dataset.side = useBelow ? "below" : "above";
  }

  function hide(): void {
    document.querySelectorAll(".tipTarget")
      .forEach((el) => el.classList.remove("tipTarget"));
    pop.hidden = true;
    document.body.classList.remove("tip-open");
    current = null;
  }

  function show(tip: Tip, target: HTMLElement): void {
    current = tip;
    seen.add(tip.id);
    persist();
    pop.querySelector(".tipIcon")!.innerHTML = tipIconHTML(tip.icon, 34);
    pop.querySelector(".tipText b")!.textContent = tip.title;
    pop.querySelector(".tipText span")!.textContent = tip.body;
    pop.setAttribute("aria-label", `${tip.title}. ${tip.body}`);
    target.classList.add("tipTarget");
    pop.hidden = false;
    document.body.classList.add("tip-open");
    place(target);
    requestAnimationFrame(() => { if (current === tip) place(target); });
    okBtn.focus({ preventScroll: true });
  }

  function scan(): void {
    if (destroyed || current) return;
    if (document.getElementById("loading")) { schedule(600); return; }
    if (window.__bloomDev) return; // dev-fast: no tips in tests
    if (document.body.classList.contains("first-hint")) { schedule(600); return; }
    const tip = nextTip(seen, (candidate) =>
      isVisible(document.querySelector(candidate.selector)));
    if (!tip) { schedule(900); return; }
    const target = document.querySelector(tip.selector);
    if (isVisible(target)) show(tip, target);
  }

  function schedule(delay: number): void {
    clearTimeout(timer);
    timer = window.setTimeout(scan, delay);
  }

  okBtn.onclick = () => { hide(); schedule(BETWEEN_TIPS_MS); };
  skipBtn.onclick = () => {
    TIPS.forEach((tip) => seen.add(tip.id));
    persist();
    hide();
  };
  const replayBtn = document.getElementById("replayTipsBtn");
  if (replayBtn) replayBtn.onclick = () => {
    seen.clear();
    persist();
    hide();
    ctx.closeSheets?.();
    schedule(600);
  };
  document.addEventListener("pointerdown", (event) => {
    if (current && !pop.contains(event.target as Node)) {
      hide(); schedule(BETWEEN_TIPS_MS);
    }
  }, true);
  let pressTimer = 0;
  let suppressClickUntil = 0;
  document.addEventListener("pointerdown", (event) => {
    const target = event.target as Element;
    const tip = TIPS.find((candidate) =>
      target.closest(candidate.selector));
    if (!tip) { schedule(900); return; }
    pressTimer = window.setTimeout(() => {
      const el = document.querySelector(tip.selector);
      if (isVisible(el)) { suppressClickUntil = Date.now() + 400; hide(); show(tip, el); }
    }, 650);
  }, true);
  document.addEventListener("click", (event) => {
    if (Date.now() < suppressClickUntil) {
      event.preventDefault(); event.stopPropagation();
    }
  }, true);
  const cancelPress = () => clearTimeout(pressTimer);
  document.addEventListener("pointerup", cancelPress, true);
  document.addEventListener("pointercancel", cancelPress, true);
  pop.addEventListener("keydown", (event) => {
    if (event.key === "Escape") { hide(); schedule(BETWEEN_TIPS_MS); }
  });

  observer = new MutationObserver(() => schedule(250));
  observer.observe(document.body,
    { childList: true, subtree: true, attributes: true,
      attributeFilter: ["class", "style", "hidden"] });
  const onResize = () => { if (current) hide(); schedule(250); };
  addEventListener("resize", onResize);
  window.visualViewport?.addEventListener("resize", onResize);
  window.visualViewport?.addEventListener("scroll", onResize);
  schedule(SHOW_DELAY_MS);
  ctx.tipNow = () => current?.id ?? null;

  return {
    destroy: () => {
      destroyed = true;
      clearTimeout(timer);
      observer?.disconnect();
      removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("scroll", onResize);
      pop.remove();
    },
  };
}
