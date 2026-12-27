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
export { createBottomSheet, SheetController } from "./components/BottomSheet";
export { createSeedCard } from "./components/SeedCard";
export { createSeedDetail, renderSeedDetail } from "./components/SeedDetail";
export { createSeedTray } from "./components/SeedTray";
export { createMenuGrid } from "./components/MenuGrid";
export { createZoomControls, updateZoomControls } from "./components/ZoomControls";
export type SheetId =
  | "picker" | "plant" | "menu" | "gardens" | "market" | "level"
  | "next" | "land" | "postcard" | "load" | "request";
