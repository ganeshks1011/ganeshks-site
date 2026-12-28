// Gallery UI cards (DOM components), split from main.ts by card
// family (PR-093). Pixi cards stay in main.ts; both share the
// card/row/note/animate/log helpers through GalleryDeps.
import { CROPS, displayName, badgeWordFor } from "../plants/catalog";
import { seedBadgeHTML, condIconHTML } from "../ui/seedIcons";
import { iconHTML } from "../assets/atlas";
import { createCoinPill } from "../ui/components/CoinPill";
import { createLevelBadge } from "../ui/components/LevelBadge";
import { createMarketBadge } from "../ui/components/MarketBadge";
import { createSeedButton } from "../ui/components/SeedButton";
import { createModeBelt } from "../ui/components/ModeBelt";
import type { BoyMode } from "../ui/components/ModeBelt";
import { createBulkButton } from "../ui/components/BulkButton";
import { createToast } from "../ui/components/Toast";
import { createBottomSheet } from "../ui/components/BottomSheet";
import { createSeedCard } from "../ui/components/SeedCard";
import { createSeedDetail } from "../ui/components/SeedDetail";
import { createSeedTray } from "../ui/components/SeedTray";
import { createMenuGrid } from "../ui/components/MenuGrid";
import { createZoomControls } from "../ui/components/ZoomControls";
import { GROW_LABELS } from "../systems/growth";
import { PEST_DEFS } from "../systems/pests";
import { encodeVisitSnapshot, decodeVisitSnapshot } from "../save/codec";
import { freshState } from "../state/land";

export interface GalleryDeps {
  card: (title: string, id: string) => HTMLElement;
  row: (parent: HTMLElement, dark?: boolean) => HTMLElement;
  note: (parent: HTMLElement, text: string) => void;
  animate: (fn: (t: number) => void) => void;
  log: (msg: string) => void;
  reduced: boolean;
}

// ---------- UI components (DOM) ----------
export function buildUICards(deps: GalleryDeps): void {
  const { card, row, note, animate, log, reduced } = deps;
  const hud = card("CoinPill · LevelBadge · MarketBadge", "hud");
  const hudRow = row(hud, true);
  const coins = createCoinPill({ coins: 60 });
  hudRow.appendChild(coins.element);
  const level = createLevelBadge(
    { level: 3, plots: 25, nextPlots: 36, seals: [true, true, false, false], progress: .45 },
    { onTap: () => log("LevelBadge tapped") },
  );
  hudRow.appendChild(level.element);
  const market = createMarketBadge(
    { sprite: CROPS.ichigo.sprite, kind: "discount", timeLeft: "12:34 left",
      ariaLabel: "Market: Ichigo seeds 40% off", urgent: false },
    { onTap: () => log("MarketBadge tapped") },
  );
  hudRow.appendChild(market.element);
  const premium = createMarketBadge(
    { sprite: CROPS.kabocha.sprite, kind: "premium", timeLeft: "2:59 left",
      ariaLabel: "Market: Kabocha ripe sells 50% more", urgent: true },
    { onTap: () => log("MarketBadge premium tapped") },
  );
  hudRow.appendChild(premium.element);
  animate((t) => {
    coins.update({ coins: 60 + Math.floor(t / 900) % 40 });
    market.update({ sprite: CROPS.ichigo.sprite, kind: "discount",
      timeLeft: "12:" + String(59 - Math.floor(t / 1000) % 60).padStart(2, "0"),
      ariaLabel: "Market: Ichigo seeds 40% off", urgent: false });
    premium.element.style.transform = reduced ? "" :
      `scale(${1 + Math.sin(t / 180) * .04})`;
  });

  const dock = card("SeedButton · ModeBelt · BulkButton · ZoomControls", "dock");
  const dockRow = row(dock, true);
  dockRow.appendChild(createSeedButton(
    { sprite: CROPS.ichigo.sprite, name: "Ichigo", costLabel: String(CROPS.ichigo.cost) },
    { onTap: () => log("SeedButton tapped") },
  ).element);
  let mode: BoyMode = "sow";
  const belt = createModeBelt(
    { mode, suggested: "water", counts: { sow: 3, water: 2, harvest: 1 },
      sowLabel: "Sow", waterLabel: "Water", harvestLabel: "Harvest",
      otherEmpty: { count: 1, kind: "pond" } },
    { onMode: (next) => { mode = next; log("Mode " + next);
      belt.update({ mode, suggested: "water", counts: { sow: 3, water: 2, harvest: 1 },
        sowLabel: "Sow", waterLabel: "Water", harvestLabel: "Harvest",
        otherEmpty: { count: 1, kind: "pond" } }); } },
  );
  dockRow.appendChild(belt.element);
  dockRow.appendChild(createBulkButton(
    { icon: "basket", label: "All", visible: true, ariaLabel: "Harvest all" },
    { onTap: () => log("BulkButton tapped") },
  ).element);
  // Zoom lives at the garden corner in the game, not in the dock;
  // its own row keeps the dock representative at 390.
  const zoomRow = row(dock, true);
  zoomRow.classList.add("zoomRow");
  const zoom = createZoomControls(
    { canZoomIn: true, canZoomOut: false },
    { onZoomIn: () => log("Zoom in"), onZoomOut: () => log("Zoom out") },
  );
  zoomRow.appendChild(zoom.element);
  note(zoomRow, "ZoomControls \u00b7 garden corner");

  const toastCard = card("Toast", "toast");
  const toast = createToast({ text: "Ichigo ripe", icon: "ichigo", shown: true });
  toastCard.appendChild(toast.element);
  const toast2 = createToast({ text: "+24 coins", icon: "coin", shown: true });
  toastCard.appendChild(toast2.element);
  animate((t) => {
    const phase = Math.floor(t / 1600) % 2;
    toast.update({ text: "Ichigo ripe", icon: "ichigo", shown: phase === 0 });
    toast2.update({ text: "+24 coins", icon: "coin", shown: phase === 1 });
  });

  const sheetCard = card("BottomSheet", "sheet");
  const sheet = createBottomSheet(
    { title: "Seeds", open: true, bodyHTML: "<p class='note'>Sheet body. Tap close, then reopen.</p>" },
    { onClose: () => { sheet.element.classList.add("closed"); log("Sheet closed"); } },
  );
  sheet.element.classList.add("sheetDemo");
  sheetCard.appendChild(sheet.element);
  const reopen = document.createElement("button");
  reopen.className = "toggle";
  reopen.textContent = "Reopen sheet";
  reopen.onclick = () => { sheet.element.classList.remove("closed"); log("Sheet open"); };
  sheetCard.appendChild(reopen);

  const trayCard = card("SeedTray \u00b7 SeedCard \u00b7 SeedDetail", "seed-tray");
  // Representative of the game sheet (reviewer b20261228-3): real
  // badge words, locked/current/bonus cards, detail expanded and
  // collapsed-to-Plant-bar, catalogue prices.
  const ichigo = CROPS.ichigo;
  const detail = createSeedDetail(
    { sprite: ichigo.sprite, name: displayName("ichigo"),
      compactName: ichigo.name,
      priceHTML: iconHTML("coin", 16, true) + ` ${ichigo.cost} \u2192 ` +
        iconHTML("coin", 16, true) +
        ` ${ichigo.sell} per harvest \u00d7${ichigo.harvests} = ` +
        iconHTML("coin", 16, true) + ` ${ichigo.sell * (ichigo.harvests || 1)}`,
      metaHTML: "Ready in 10s" +
        `<span class="detailChips"><span class="detailChip">${condIconHTML(ichigo.cond || 'moist')} moist \u00b7 faster here</span>` +
        `<span class="detailChip">${iconHTML("coin", 20, true)} Market bonus \u00b7 sells +50%</span>` +
        `<span class="detailChip">${iconHTML(CROPS.ajisai.sprite, 20, true)} +10% with Ajisai</span></span>`,
      favourite: false, canAct: true, actionLabel: "Plant on soil" },
    { onFavourite: () => log("Favourite toggled"),
      onAction: () => log("Plant tapped"),
      onToggle: () => log("Detail hide") },
  );
  trayCard.appendChild(detail.element);
  const collapsedDetail = createSeedDetail(
    { sprite: CROPS.kabocha.sprite, name: displayName("kabocha"),
      priceHTML: "", metaHTML: "", favourite: false, canAct: true,
      actionLabel: "Plant on soil", collapsed: true,
      compactName: CROPS.kabocha.name },
    { onAction: () => log("Plant tapped (collapsed)"),
      onToggle: () => log("Detail expand") },
  );
  collapsedDetail.element.style.marginTop = "8px";
  trayCard.appendChild(collapsedDetail.element);
  // Locked collapsed bar (reviewer b20261228-4 P1): CTA carries the
  // actual plot threshold, never a bare disabled-looking "Grow".
  const lockedDetail = createSeedDetail(
    { sprite: CROPS.lotus.sprite, name: displayName("lotus"),
      priceHTML: "", metaHTML: "", favourite: false, canAct: false,
      actionLabel: `${CROPS.lotus.unlock} plots to unlock`,
      collapsed: true, compactName: CROPS.lotus.name },
    { onAction: () => log("Locked CTA tapped (threshold)"),
      onToggle: () => log("Detail expand") },
  );
  lockedDetail.element.style.marginTop = "8px";
  trayCard.appendChild(lockedDetail.element);
  note(trayCard, "Detail collapses on scroll; Plant stays. Locked CTA names its plot threshold. One badge per card: glyph + word; market bonus explains itself in the detail chips.");
  const tray = createSeedTray({ label: "Seeds" });
  tray.grid.classList.add("seedGrid");
  tray.grid.style.marginTop = "8px";
  trayCard.appendChild(tray.element);
  const trayStates: Array<[string, string]> = [
    ["wildflower", ""], ["ajisai", " bonus"], ["kabocha", ""],
    ["ichigo", " current"], ["lotus", " locked"], ["rice", " locked"],
    ["wasabi", " locked"], ["sakura_crop", " locked"],
  ];
  for (const [key, state] of trayStates) {
    const crop = CROPS[key];
    if (!crop) continue;
    const locked = state.includes("locked");
    const seedCard = createSeedCard(
      { key, sprite: crop.sprite, ariaLabel: displayName(key),
        stateClass: "seedCard" + (locked ? " locked" : state.includes("current") ? " current" : ""),
        badgeHTML: seedBadgeHTML(crop, badgeWordFor(crop)),
        metaHTML: locked
          ? iconHTML("lock", 16, true) + `<span>${crop.unlock} plots</span>`
          : iconHTML("coin", 12, true) +
            `<span class="priceTxt">${crop.cost}\u2192${crop.sell} \u00d7${crop.harvests}</span>` +
            (state.includes("bonus") ? `<span class="marketBadge">bonus</span>` : "") },
      { onSelect: () => log("Seed " + key),
        onDetail: () => log("Seed detail " + key) },
    );
    tray.grid.appendChild(seedCard.element);
  }

  const menuCard = card("MenuGrid", "menu");
  const menu = createMenuGrid(
    { items: [
      { id: "gardens", head: "Garden", labelHTML: iconHTML("torii", 26) + "Gardens" },
      { id: "postcard", head: "Share", labelHTML: iconHTML("sakura_sprout", 26) + "Postcard" },
      { id: "music", head: "Settings", labelHTML: iconHTML("lantern", 26) + "Music" },
      { id: "save", head: "Save", labelHTML: iconHTML("signpost", 26) + "Save file" },
    ] },
    { onItem: (id) => log("Menu " + id) },
  );
  menu.element.classList.add("menuGrid");
  menuCard.appendChild(menu.element);

  const systems = card("Systems: growth · pests · save codec", "systems");
  note(systems, "Growth: " + GROW_LABELS.join(" · "));
  note(systems, "Pests: " + Object.values(PEST_DEFS).map((p) => p.name).join(" · "));
  const snapshot = {
    v: 4, name: "Gallery garden", n: "gallery", land: 9, species: 3,
    cells: freshState(0).cells.map((c) =>
      [c.col, c.row, c.crop, c.stage, "soil"] as [number, number, string | null, string, string]),
  };
  const encoded = encodeVisitSnapshot(snapshot);
  const decoded = decodeVisitSnapshot(encoded);
  note(systems, `Visit link payload ${encoded.length} chars · roundtrip ${decoded?.name === snapshot.name ? "ok" : "FAILED"}`);
}

