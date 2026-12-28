// Gallery UI cards (DOM components), split from main.ts by card
// family (PR-093). Pixi cards stay in main.ts; both share the
// card/row/note/animate/log helpers through GalleryDeps.
import { CROPS, displayName } from "../plants/catalog";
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
    { sprite: CROPS.ichigo.sprite, kind: "discount", timeLeft: "12:34",
      ariaLabel: "Market: Ichigo seeds 40% off", urgent: false },
    { onTap: () => log("MarketBadge tapped") },
  );
  hudRow.appendChild(market.element);
  const premium = createMarketBadge(
    { sprite: CROPS.kabocha.sprite, kind: "premium", timeLeft: "2:59",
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
    { sprite: CROPS.ichigo.sprite, name: "Ichigo", costLabel: "12" },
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
  const zoom = createZoomControls(
    { canZoomIn: true, canZoomOut: false },
    { onZoomIn: () => log("Zoom in"), onZoomOut: () => log("Zoom out") },
  );
  dockRow.appendChild(zoom.element);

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

  const trayCard = card("SeedTray · SeedCard · SeedDetail", "seed-tray");
  const detail = createSeedDetail(
    { sprite: CROPS.ichigo.sprite, name: displayName("ichigo"),
      priceHTML: "12 → 34", metaHTML: "Ripe 3m", favourite: true,
      canAct: true, actionLabel: "Plant" },
    { onFavourite: () => log("Favourite toggled"),
      onAction: () => log("Plant tapped") },
  );
  trayCard.appendChild(detail.element);
  const tray = createSeedTray({ label: "Seeds" });
  tray.grid.classList.add("seedGrid");
  trayCard.appendChild(tray.element);
  for (const key of ["ichigo", "ajisai", "kabocha", "wildflower", "lotus", "rice", "sakura_crop", "mikan"]) {
    const crop = CROPS[key];
    if (!crop) continue;
    const seedCard = createSeedCard(
      { key, sprite: crop.sprite, ariaLabel: displayName(key),
        stateClass: "seedCard" + (key === "ichigo" ? " current" : ""),
        badgeTopLeftHTML: iconHTML("droplet", 15, true),
        metaHTML: iconHTML("coin", 12, true) + `<span>${crop.cost}→${crop.sell}</span>` },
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

