// Save store adapter: GardenRepository (DI storage) owns persistence,
// schema.ts owns validation/migrations. ctx.S is the typed active
// SaveState; replace it only through ctx.replaceState so migrations,
// proto flag and garden identity stay consistent. Save failures are
// explicit: logged, toasted once, never silently swallowed.
import type { BloomContext, BloomModule } from "../app/context";
import { MAX_GARDEN_NAME, sanitizeGardenName, freshState } from "../state/land";
import { track } from "../systems/analytics";
import type { SaveState } from "../types";
import {
  GARDENS_KEY, GardenRepository, LocalStorageAdapter, MAX_GARDENS,
  newGardenId,
} from "./repository";
import type { GardenEntry, GardenStore } from "./repository";
import { SaveError, cloneSaveState, normalizeSaveState } from "./schema";

export function registerSaveStore(ctx: BloomContext): void {
  const repository = new GardenRepository(new LocalStorageAdapter());
  ctx.saveRepository = repository;
  let saveFailureToasted = false;

  function reportSaveError(error: unknown): void {
    console.error("[bloom] save failed", error);
    if (!saveFailureToasted) {
      saveFailureToasted = true;
      ctx.toast?.("Could not save. Keep a save file.", "signpost");
    }
  }

  function runStateMigrations(): void {
    // Each migration is idempotent; failures surface, never vanish.
    for (const [name, migrate] of [
      ["harvests", ctx.migrateHarvests],
      ["milestones", ctx.migrateMilestones],
      ["animalFriends", () => ctx.migrateAnimalFriends(true)],
      ["clampRipeAt", ctx.clampRipeAt],
    ] as const) {
      try {
        migrate();
      } catch (error) {
        console.error(`[bloom] migration ${name} failed`, error);
      }
    }
  }
  ctx.runStateMigrations = runStateMigrations;

  ctx.newGardenId = () => newGardenId();
  ctx.cloneState = (state: SaveState) => cloneSaveState(state);
  ctx.normalizeState = (state: SaveState) => {
    const normalized = normalizeSaveState(state);
    normalized.proto = Boolean(window.__bloomDev);
    return normalized;
  };
  ctx.replaceState = (state: SaveState) => {
    ctx.S = ctx.normalizeState(state);
    return ctx.S;
  };
  ctx.persistGardens = () => {
    try {
      repository.persist(ctx.gardenStore);
    } catch (error) {
      reportSaveError(error);
    }
  };
  ctx.activeGarden = (): GardenEntry | null =>
    ctx.gardenStore?.gardens.find(
      (garden: GardenEntry) => garden.id === ctx.activeGardenId,
    ) ?? null;
  ctx.withSaveBatch = <T>(fn: () => T): T => {
    ctx.saveDepth++;
    try {
      return fn();
    } finally {
      ctx.saveDepth--;
      if (!ctx.saveDepth && ctx.saveDirty) {
        ctx.saveDirty = false;
        ctx.save();
      }
    }
  };
  ctx.save = () => {
    if (ctx.visitMode || ctx.bulkDepth) return;
    if (ctx.saveDepth) {
      ctx.saveDirty = true;
      return;
    }
    try {
      repository.saveActive(ctx.gardenStore, ctx.activeGardenId, ctx.S);
    } catch (error) {
      reportSaveError(error);
    }
  };
  ctx.activateGarden = (id: string, skipSave = false) => {
    const garden = (ctx.gardenStore as GardenStore).gardens.find(
      (entry) => entry.id === id,
    );
    if (!garden) return false;
    if (!skipSave && !ctx.visitMode) ctx.save();
    ctx.activeGardenId = id;
    ctx.gardenStore.activeId = id;
    ctx.replaceState(cloneSaveState(garden.state));
    ctx.visitMode = false;
    ctx.ownGardenBackup = null;
    ctx.visitNonce = null;
    const visitBar = document.getElementById("visitBar");
    if (visitBar) visitBar.style.display = "none";
    runStateMigrations();
    ctx.S.cells.map((cell) => cell.crop).filter(Boolean)
      .forEach((crop) => ctx.ensureCropAtlas(crop));
    ctx.armedSeed = null;
    ctx.selected = null;
    ctx.chain = { n: 0, at: 0 };
    ctx.particles = [];
    if (ctx.boy) {
      ctx.boy.queue = [];
      ctx.boy.task = null;
      ctx.boy.path = [];
      ctx.boy.action = 0;
      const home = ctx.boyHome();
      ctx.boy.x = home.x;
      ctx.boy.y = home.y;
    }
    ctx.save();
    ctx.frameGarden(false);
    ctx.syncCurrentSeed();
    ctx.syncGardenNameUI();
    ctx.syncArmed();
    ctx.syncMarket();
    ctx.draw();
    document.title = `${ctx.gardenName()} · Bloom`;
    return true;
  };
  ctx.uniqueGardenName = (base?: string) => {
    const names = new Set(
      (ctx.gardenStore as GardenStore).gardens.map(
        (garden) => ctx.gardenName(garden.state),
      ),
    );
    const name = sanitizeGardenName(base);
    if (!names.has(name)) return name;
    for (let i = 2; i < 99; i++) {
      const candidate = sanitizeGardenName(
        `${name.slice(0, MAX_GARDEN_NAME - String(i).length - 1)} ${i}`.trim(),
      );
      if (!names.has(candidate)) return candidate;
    }
    return name;
  };
  ctx.createGarden = (
    state?: SaveState, name?: string, source?: string,
  ) => {
    if (ctx.gardenStore.gardens.length >= MAX_GARDENS) {
      ctx.toast(`${MAX_GARDENS} gardens is plenty`, "signpost");
      return null;
    }
    if (!ctx.visitMode) ctx.save();
    const now = new Date().toISOString();
    const id = newGardenId();
    const next = state ? cloneSaveState(state) : freshState();
    next.gardenName = ctx.uniqueGardenName(
      name ?? (state ? next.gardenName : undefined)
        ?? `Garden ${ctx.gardenStore.gardens.length + 1}`,
    );
    ctx.gardenStore.gardens.push({
      id, createdAt: now, updatedAt: now,
      state: ctx.normalizeState(next),
    });
    ctx.persistGardens();
    ctx.activateGarden(id, true);
    track("garden_create", {
      count: ctx.gardenStore.gardens.length, source: source ?? "new",
    });
    return id;
  };
}

export function initSaveStore(ctx: BloomContext): BloomModule {
  ctx.GARDENS_KEY = GARDENS_KEY;
  ctx.MAX_GARDENS = MAX_GARDENS;
  ctx.gardenJson = new Map();
  const result = ctx.saveRepository.load();
  for (const error of result.errors) {
    console.error("[bloom] save load problem", error);
  }
  ctx.saveLoadErrors = result.errors;
  ctx.gardenStore = result.store;
  ctx.activeGardenId = result.active.id;
  ctx.replaceState(cloneSaveState(result.active.state));
  ctx.visitMode = false;
  ctx.ownGardenBackup = null;
  ctx.bulkDepth = 0;
  ctx.saveDepth = 0;
  ctx.saveDirty = false;
  ctx.panSeenCache = null;
  ctx.runStateMigrations();
  ctx.save();
  return { destroy: () => ctx.destroyListeners("save/store") };
}

export { SaveError };
