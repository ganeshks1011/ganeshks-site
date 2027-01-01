// Systems boundary: market, pests, growth, audio, analytics.
// Deterministic from state + explicit time; side effects at the edge.
export {
  MARKET_MS, marketHash, marketOfferAt, marketLeft, fmtMarketLeft,
  seedCostFor, marketPremiumFor, sellPriceForCrop, profitFloorFor,
} from "./market";
export type { MarketOffer, MarketKind } from "./market";
export { PEST_DEFS, PEST_GAIT, isPestKind, nibbleLevel, nibbleCut, pestHash, PEST_WINDOW_MS, pestWindow, DOG_DETER_COVERAGE, dogDetersPest } from "./pests";
export type { PestKind, PestDef } from "./pests";
export { GROW_TIERS, GROW_LABELS, growTier, realGrowMs, growLabel, growthProgress, MAX_GROW_MS, cappedGrowMs, isDevFastFlag, devFastActive, growMsFor } from "./growth";
export { ProceduralMusic, PLUCK_SCALE } from "./audio";
export { track, trackScreen } from "./analytics";
export type { AnalyticsEventName } from "./analytics";

// Orchestration modules extracted from legacy main.ts (b20261226-31):
// register functions on BloomContext, init in order, destroy listeners.
export { registerAmbient, initAmbient } from "./ambient";
export { registerPestController, initPestController } from "./pestController";
export { companionFactor, companionNeighbours, evaluateCompanions, pairHeartsVisible, MAX_HEART_PAIRS_DRAWN, COMPANION_BONUS_PER_NEIGHBOUR, COMPANION_BONUS_CAP } from "./companions";
export { harmonyFor, HARMONY_DECOR_RADIUS, HARMONY_DECOR_PER_KIND_PCT, HARMONY_DECOR_CAP_PCT, HARMONY_HABITAT_PCT } from "./harmony";
export type { Harmony, HarmonyInput, HarmonySource, DecorSpot } from "./harmony";
export { favourReward, FAVOUR_FREE_SEED_COUNT } from "./favours";
export type { FavourReward } from "./favours";
export { guideStepFor, GUIDE_COPY, GUIDE_MODE } from "./guide";
export type { GuideStep, GuideState } from "./guide";
export { planPollination, liveBlooms, beeFlightPoint, variantTint, keepsakeTotal, pollinationDayKey } from "./pollination";
export type { PollinationEvent, BeeFlight } from "./pollination";
export {
  DIG_DECOR, digCandidates, digDayKey, digDecorDef, digSpotDue,
  digSpotHit, digSpotStillValid, planDigSpot,
} from "./digSpots";
export type {
  DigCandidate, DigDecorDef, DigDecorItem, DigPlanInput, DigReward,
  DigRewardKind, DigSpot,
} from "./digSpots";
export { PET_NAME_MAX, PET_HEARTS_MAX, PET_COOLDOWN_MS, sanitizePetName, petDayKey, canFeed, canPet, addHearts, petHit } from "./pets";
export type { PetRecord } from "./pets";
export {
  MYSTERY_NEXT_TIER_WEIGHT, MYSTERY_PACING_MS, mysteryPacketDue,
  mysteryPools, mysteryReveal, planMysteryPacket, postboxHit,
} from "./mysterySeed";
export type {
  MysteryPacket, MysteryPlanInput, MysteryPlantDef, MysteryPools,
  MysteryReveal,
} from "./mysterySeed";
export {
  SAKURA_GROWTH_PLOTS, SAKURA_WIDTHS, SAKURA_PALETTE, SAKURA_SPRITES,
  SAKURA_PORTRAIT_EARLY_ANCHOR_DY, SAKURA_PORTRAIT_EARLY_DX,
  SAKURA_NARROW_PORTRAIT_DX, SAKURA_LANDSCAPE_EARLY_ANCHOR_DY,
  SAKURA_LANDSCAPE_EARLY_DX,
  sakuraStep, sakuraStage, sakuraWidth, sakuraHeight, sakuraPlacement,
  sakuraPlacementValid, sakuraRestSpot, sakuraPetalCount,
} from "./sakura";
export type {
  SakuraStage, SakuraBounds, SakuraPlacement, SakuraRect,
} from "./sakura";
