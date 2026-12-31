// UI boundary: small DOM components, props in / events out / destroy.
// Icon-first, minimal text, 44px targets; sheets over popovers.
export { createCoinPill, updateCoinPill } from "./components/CoinPill";
export { createLevelBadge, updateLevelBadge } from "./components/LevelBadge";
export { createMarketBadge, updateMarketBadge } from "./components/MarketBadge";
export { createSeedButton, updateSeedButton } from "./components/SeedButton";
export { createModeBelt, updateModeBelt } from "./components/ModeBelt";
export type { BoyMode, ModeCounts, ModeBeltProps } from "./components/ModeBelt";
export { createBulkButton, updateBulkButton } from "./components/BulkButton";
export { createToast, updateToast, toastIconFor, toastPriority } from "./components/Toast";
export { BottomSheet, createBottomSheet, SheetController } from "./components/BottomSheet";
export { SeedCard, createSeedCard } from "./components/SeedCard";
export { SeedDetail, createSeedDetail, renderSeedDetail } from "./components/SeedDetail";
export { createSeedTray } from "./components/SeedTray";
export { createMenuGrid } from "./components/MenuGrid";
export { createZoomControls, updateZoomControls } from "./components/ZoomControls";
export { ModalGuard, modalGuard } from "./modal";
export { startFirstHint, dismissFirstHint, stopFirstHint } from "./firstHint";
export { showTapAck, showWrongTap, hideWrongTapLabel } from "./tapFeedback";
export type SheetId =
  | "picker" | "plant" | "menu" | "gardens" | "market" | "level"
  | "next" | "land" | "postcard" | "load" | "request";

// Orchestration modules extracted from legacy main.ts (b20261226-31):
// register functions on BloomContext, init in order, destroy listeners.
export { registerMarketSheet, initMarketSheet } from "./marketSheet";
export { registerModeHud, initModeHud } from "./modeHud";
export { registerToastMusic, initToastMusic } from "./toastMusic";
export { registerSheets, initSheets } from "./sheets";
export { registerPlantSheet, initPlantSheet } from "./plantSheet";
export { registerLandSheet, initLandSheet } from "./landSheet";
export { registerOrderDaily, initOrderDaily } from "./orderDaily";
export { registerSeedIcons, initSeedIcons } from "./seedIcons";
export { registerSeedPicker, initSeedPicker } from "./seedPicker";
export { TIPS, parseSeen, nextTip, registerTooltips, initTooltips } from "./tooltips";
