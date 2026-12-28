// First-time tooltips (PR-186): the first time a control is visible,
// one small popup names it and says what it does. Each tip shows once
// per device (persisted), one at a time, never a tutorial wall. After
// that the meaning lives in Help > Icon guide, which is generated
// from this same catalogue so the two can never drift.
import type { BloomContext, BloomModule } from "../app/index";
import { iconHTML } from "../assets";

export interface Tip {
  id: string;
  selector: string;
  icon: string;
  title: string;
  body: string;
}

export const TIPS: Tip[] = [
  { id: "coins", selector: "#coinPill", icon: "coin", title: "Coins",
    body: "Sell ripe crops. Spend coins on new plots." },
  { id: "level", selector: "#levelBtn", icon: "sakura_pink",
    title: "Level", body: "Tap to see what unlocks next." },
  { id: "market", selector: "#marketBtn", icon: "basket",
    title: "Market", body: "One crop sells for more, or seeds cost less." },
  { id: "music", selector: "#musicBtn", icon: "lantern",
    title: "Music", body: "Turn the garden music on or off." },
  { id: "menu", selector: "#menuBtn", icon: "torii", title: "Menu",
    body: "Help, sharing, saves and settings live here." },
  { id: "seed", selector: "#seedsBtn", icon: "sakura_sprout",
    title: "Seed", body: "Your current seed. Tap to choose another." },
  { id: "sow", selector: ".modeBtn[data-mode='sow']",
    icon: "sakura_sprout", title: "Sow",
    body: "Tap empty soil to plant. Number = empty plots." },
  { id: "water", selector: ".modeBtn[data-mode='water']",
    icon: "droplet", title: "Water",
    body: "Tap a droplet crop. Number = thirsty crops." },
  { id: "harvest", selector: ".modeBtn[data-mode='harvest']",
    icon: "basket", title: "Harvest",
    body: "Tap a ripe crop to sell it. Number = ripe crops." },
  { id: "bulk", selector: ".bulkBtn:not([style*='display: none'])",
    icon: "basket", title: "All at once",
    body: "Does this job for every matching crop." },
  { id: "zoom", selector: "#zoomBtns", icon: "signpost",
    title: "Zoom", body: "Pinch, double-tap, or use + and −." },
  { id: "home", selector: "#homeBtn", icon: "torii",
    title: "Garden map", body: "Tap to jump back to your garden." },
  { id: "seed-tabs", selector: ".groupTabs", icon: "flowers",
    title: "Seed groups", body: "Can plant first, then flowers, veg, fruit…" },
  { id: "seed-search", selector: ".searchToggle", icon: "tuft",
    title: "Search", body: "Find a seed by name." },
  { id: "seed-filter", selector: ".filterToggle", icon: "tuft",
    title: "Filter", body: "Favourites, recent, soil, bonus…" },
  { id: "seed-card", selector: ".seedCard", icon: "ichigo",
    title: "Seed card", body: "Price → sell price, and how long it takes." },
  { id: "seed-fav", selector: ".favBtn", icon: "sakura_pink",
    title: "Favourite", body: "Heart a seed to find it fast." },
  { id: "next", selector: "#tomorrowBtn", icon: "kosumosu",
    title: "Next", body: "What is ripe, soon, or ready to unlock." },
  { id: "request", selector: "#requestBtn", icon: "animal_cat_idle",
    title: "Animal wants", body: "Grow what a visitor asks for." },
  { id: "visit", selector: "#visitBtn", icon: "torii",
    title: "Share garden", body: "Friends can look. They cannot change it." },
  { id: "backup", selector: "#backupBtn", icon: "lock",
    title: "Private backup", body: "Do not share. Anyone with it can restore your garden." },
  { id: "analytics", selector: "#analyticsBtn", icon: "lantern",
    title: "Analytics", body: "Counts visits only. No name, no garden contents." },
  { id: "season", selector: "#seasonBtn", icon: "momiji",
    title: "Season", body: "Preview spring, summer, autumn or winter." },
  { id: "ripe-alert", selector: "#notifyBtn", icon: "droplet",
    title: "Ripe ping", body: "One gentle ping when a crop is ripe." },
  { id: "plant-chips", selector: "#plantChips", icon: "ichigo",
    title: "Crop facts", body: "Time left, sell price, bonus, visitors." },
  { id: "clear-plot", selector: "#clearPlotBtn", icon: "soil_a",
    title: "Clear soil", body: "Removes this crop. Undo is in the menu." },
  { id: "land-buy", selector: "#buyBtn", icon: "signpost",
    title: "Buy plot", body: "Pick a direction, then buy. New plots unlock plants." },
  { id: "postcard-share", selector: "#postcardShareBtn",
    icon: "flowers", title: "Postcard",
    body: "Share the picture. The QR opens your garden." },
  { id: "load-replace", selector: "#loadReplaceBtn", icon: "basket",
    title: "Load", body: "Replace this garden, or load as a new one. Undo after." },
  { id: "gardens-new", selector: "#newGardenBtn", icon: "sakura_sprout",
    title: "Gardens", body: "Keep several gardens. Each saves on its own." },
  { id: "seed-badge", selector: ".seedCard .badgeTL", icon: "droplet",
    title: "Seed badge", body: "Sun, shade, water or spacing bonus. Tap a seed for words." },
  { id: "animal-badge", selector: ".seedCard .badgeTR",
    icon: "animal_cat_idle", title: "Animal badge",
    body: "This plant attracts that animal." },
  { id: "locked-seed", selector: ".seedCard.locked", icon: "lock",
    title: "Locked seed", body: "Number = plots needed to unlock." },
  { id: "gift", selector: "#giftBtn", icon: "sakura_sprout",
    title: "Send seed", body: "Send a free seed to a friend." },
  { id: "home-screen", selector: "#installBtn", icon: "torii",
    title: "Add to phone", body: "Add Bloom to your home screen." },
  { id: "level-seals", selector: ".sealRow", icon: "sakura_pink",
    title: "Level seals", body: "Plots, plants, habitats, animals." },
];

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
  if (rect.bottom < 0 || rect.top > innerHeight) return false;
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
    `<button type="button" class="tipOk">Got it</button>` +
    `<button type="button" class="tipSkip">Skip tips</button>`;
  document.body.appendChild(pop);
  const okBtn = pop.querySelector<HTMLButtonElement>(".tipOk")!;
  const skipBtn = pop.querySelector<HTMLButtonElement>(".tipSkip")!;

  // Help icon guide is generated from the catalogue: every tooltip
  // meaning stays findable after the popup is gone.
  const legend = document.getElementById("glyphLegend");
  if (legend) {
    legend.innerHTML = TIPS.map((tip) =>
      `<span>${iconHTML(tip.icon, 26, true)}<span><b>${tip.title}</b>` +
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
    const width = Math.min(280, innerWidth - GUTTER_PX * 2);
    pop.style.width = `${width}px`;
    const left = Math.max(GUTTER_PX,
      Math.min(innerWidth - width - GUTTER_PX,
        rect.left + rect.width / 2 - width / 2));
    pop.style.left = `${left}px`;
    const height = pop.offsetHeight || 76;
    const below = rect.bottom + 10;
    pop.style.top = below + height <= innerHeight - GUTTER_PX
      ? `${below}px`
      : `${Math.max(GUTTER_PX, rect.top - height - 10)}px`;
    pop.dataset.side = below + height <= innerHeight - GUTTER_PX
      ? "below" : "above";
  }

  function hide(): void {
    document.querySelectorAll(".tipTarget")
      .forEach((el) => el.classList.remove("tipTarget"));
    pop.hidden = true;
    current = null;
  }

  function show(tip: Tip, target: HTMLElement): void {
    current = tip;
    seen.add(tip.id);
    persist();
    pop.querySelector(".tipIcon")!.innerHTML = iconHTML(tip.icon, 34, true);
    pop.querySelector(".tipText b")!.textContent = tip.title;
    pop.querySelector(".tipText span")!.textContent = tip.body;
    pop.setAttribute("aria-label", `${tip.title}. ${tip.body}`);
    target.classList.add("tipTarget");
    pop.hidden = false;
    place(target);
    okBtn.focus({ preventScroll: true });
  }

  function scan(): void {
    if (destroyed || current || document.getElementById("loading")) return;
    if ((window as any).__bloomDev) return; // dev-fast: no tips in tests
    if (document.body.classList.contains("first-hint")) return;
    const tip = nextTip(seen, (candidate) =>
      isVisible(document.querySelector(candidate.selector)));
    if (!tip) return;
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
    if (!tip) return;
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
  schedule(SHOW_DELAY_MS);
  ctx.tipNow = () => current?.id ?? null;

  return {
    destroy: () => {
      destroyed = true;
      clearTimeout(timer);
      observer?.disconnect();
      removeEventListener("resize", onResize);
      pop.remove();
    },
  };
}
