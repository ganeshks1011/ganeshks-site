// Save store adapter: GardenRepository (DI storage) owns persistence,
// schema.ts owns validation/migrations. ctx.S is the typed active
// SaveState; replace it only through ctx.replaceState so migrations,
// proto flag and garden identity stay consistent. Save failures are
// explicit: logged, toasted once, never silently swallowed.
import type { BloomContext, BloomModule } from "../app/context";
import { MAX_GARDEN_NAME, sanitizeGardenName, freshState } from "../state/land";
import { trackSafely } from "../analytics/safety";
import type { SaveState } from "../types";
import {
  GARDENS_KEY, GardenRepository, LocalStorageAdapter, MAX_GARDENS,
  newGardenId,
} from "./repository";
import type { GardenEntry, GardenStore, SaveRecovery } from "./repository";
import { STORAGE_SUMMARY_KEY } from "./indexedDb";
import type { PreparedGardenStorage } from "./indexedDb";
import { SaveError, cloneSaveState, normalizeSaveState } from "./schema";

export function registerSaveStore(
  ctx: BloomContext, prepared?: PreparedGardenStorage,
): void {
  const repository = new GardenRepository(
    prepared ?? new LocalStorageAdapter());
  ctx.saveRepository = repository;
  ctx.saveStorage = prepared ?? null;
  ctx.saveStorageBackend = () => prepared?.backend ?? "localstorage";
  ctx.flushSaveStorage = () => prepared?.flush() ?? Promise.resolve();
  ctx.saveRecovery = null;
  ctx.saveHealthy = true;
  let saveFailureShown = false;
  // Multi-tab guard (PR-050): another tab writing the gardens store
  // blocks this tab's saves until the player chooses, so neither
  // tab silently overwrites the other (last-writer-wins data loss).
  let externalChangeBlocked = false;
  let lastWrittenStore: string | null = null;
  function rememberWrittenStore(text: string): void {
    lastWrittenStore = text;
  }
  function showExternalChangeBanner(): void {
    showBanner("saveExternalBanner",
      "This garden changed in another tab. "
        + "Reload to use that copy, or keep this tab's garden.",
      [
        ["Reload", () => { location.reload(); }],
        ["Keep this tab", () => {
          externalChangeBlocked = false;
          hideBanner("saveExternalBanner");
          ctx.save();
        }],
      ]);
  }
  let recoveryShownAt = 0;

  // Non-blocking banners (PR-058/PR-056): real buttons, role=status,
  // focus never moved, no auto-expire. Inline geometry mirrors the
  // visit bar; styles.css is outside this batch.
  function banner(id: string): HTMLElement {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement("div");
      el.id = id;
      el.setAttribute("role", "status");
      el.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);"
        + "top:calc(env(safe-area-inset-top,0px) + 76px);z-index:60;"
        + "width:min(430px,94vw);box-sizing:border-box;padding:12px 16px;"
        + "border-radius:18px;border:3px solid #6e543a;background:#fff8e6;"
        + "color:#3d2c1c;font-size:14px;line-height:1.45;"
        + "box-shadow:0 8px 24px rgba(61,44,28,.25)";
      document.body.appendChild(el);
    }
    return el;
  }

  function bannerButton(label: string, onClick: () => void): HTMLButtonElement {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.style.cssText = "min-height:44px;padding:8px 14px;border-radius:12px;"
      + "border:2px solid #6e543a;background:#fff;font:inherit;font-weight:700";
    button.onclick = onClick;
    return button;
  }

  function showBanner(
    id: string,
    message: string,
    actions: Array<[string, () => void]>,
  ): void {
    const el = banner(id);
    el.textContent = "";
    const text = document.createElement("div");
    text.textContent = message;
    el.appendChild(text);
    const row = document.createElement("div");
    row.style.cssText = "display:flex;gap:8px;margin-top:10px;flex-wrap:wrap";
    for (const [label, onClick] of actions) {
      row.appendChild(bannerButton(label, onClick));
    }
    el.appendChild(row);
    el.style.display = "block";
  }

  function hideBanner(id: string): void {
    const el = document.getElementById(id);
    if (el) el.style.display = "none";
  }

  function downloadRawBackup(recovery: SaveRecovery): void {
    const blob = new Blob([recovery.raw], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "bloom-raw-backup.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function showRecoveryBanner(): void {
    const recovery = ctx.saveRecovery;
    if (!recovery) return;
    recoveryShownAt = Date.now();
    const actions: Array<[string, () => void]> = [
      ["Download raw backup", () => downloadRawBackup(recovery)],
    ];
    if (recovery.blocked && recovery.kind !== "newer-schema") {
      actions.push(["Use this garden", () => { ctx.commitSaveRecovery(); }]);
    }
    actions.push(["Dismiss", () => hideBanner("saveRecoveryBanner")]);
    showBanner("saveRecoveryBanner", recovery.message, actions);
  }

  ctx.commitSaveRecovery = (): boolean => {
    const recovery = ctx.saveRecovery;
    if (!recovery) return true;
    try {
      repository.commitRecovery(recovery, ctx.gardenStore);
    } catch (error) {
      console.error("[bloom] recovery commit failed", error);
      ctx.toast?.("Could not save yet. Keep the raw backup.", "signpost");
      return false;
    }
    ctx.saveRecovery = null;
    hideBanner("saveRecoveryBanner");
    ctx.save();
    void ctx.saveStorage?.finalizeMigration(false);
    ctx.toast?.("Garden saved on this device.", "torii");
    return true;
  };

  function saveBlocked(): boolean {
    if (externalChangeBlocked) return true;
    if (!ctx.saveRecovery?.blocked) return false;
    // Preserved bytes stay untouched until the player chooses.
    if (Date.now() - recoveryShownAt > 10000) showRecoveryBanner();
    return true;
  }

  function reportSaveError(error: unknown): void {
    ctx.saveHealthy = false;
    console.error("[bloom] save failed", error);
    const message = error instanceof Error ? error.message : String(error);
    const copy = /quota|exceeded|full/i.test(message)
      ? "Storage full. This garden is not saving."
      : /denied|blocked|security|private/i.test(message)
        ? "Browser is blocking saving. This garden is not saving."
        : "Could not save. Progress may be lost.";
    const note = document.getElementById("menuNote");
    if (note) note.textContent = "Not saving. Export a save file.";
    if (saveFailureShown) return;
    saveFailureShown = true;
    showBanner("saveFailureBanner", copy, [
      ["Export save file", () => { void ctx.downloadSaveFile?.(); }],
      ["Dismiss", () => hideBanner("saveFailureBanner")],
    ]);
  }

  function reportSaveSuccess(written?: string): void {
    ctx.saveHealthy = true;
    if (written) rememberWrittenStore(written);
    if (!saveFailureShown) return;
    saveFailureShown = false; // next failure episode warns again
    hideBanner("saveFailureBanner");
    const note = document.getElementById("menuNote");
    if (note?.textContent === "Not saving. Export a save file.") {
      note.textContent = "";
    }
  }

  // IndexedDB failure falls back to localStorage inside the adapter;
  // the alarm fires only when the fallback also fails, so a saved
  // garden never gets a false "progress may be lost" warning.
  prepared?.setErrorHandler((error) => reportSaveError(error));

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
  ctx.showSaveRecovery = showRecoveryBanner;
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
  ctx.persistGardens = (): boolean => {
    if (saveBlocked()) return false;
    try {
      reportSaveSuccess(repository.persist(ctx.gardenStore));
      return true;
    } catch (error) {
      reportSaveError(error);
      return false;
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
  ctx.save = (): boolean => {
    if (saveBlocked()) return false;
    if (ctx.visitMode || ctx.bulkDepth) return ctx.saveHealthy;
    if (ctx.saveDepth) {
      ctx.saveDirty = true;
      return ctx.saveHealthy;
    }
    try {
      reportSaveSuccess(repository.saveActive(
        ctx.gardenStore, ctx.activeGardenId, ctx.S));
      return true;
    } catch (error) {
      reportSaveError(error);
      return false;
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
  ctx.uniqueGardenName = (base?: string, excludeId?: string) => {
    const names = new Set(
      (ctx.gardenStore as GardenStore).gardens
        .filter((garden) => garden.id !== excludeId)
        .map((garden) => ctx.gardenName(garden.state)),
    );
    const name = sanitizeGardenName(base);
    if (!names.has(name)) return name;
    for (let i = 2; i < 99; i++) {
      const stem = [...name]
        .slice(0, MAX_GARDEN_NAME - String(i).length - 1)
        .join("").trim();
      const candidate = sanitizeGardenName(`${stem} ${i}`);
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
    trackSafely("garden_create", {
      count: ctx.gardenStore.gardens.length, source: source ?? "new",
    });
    return id;
  };
  ctx.listen(window, "storage", (event: StorageEvent) => {
    if (!event.newValue) return;
    // IndexedDB writes surface cross-tab via the summary key;
    // localStorage fallback writes surface via the gardens key.
    const isSummary = event.key === STORAGE_SUMMARY_KEY;
    if (!isSummary && event.key !== GARDENS_KEY) return;
    if (isSummary && event.newValue === prepared?.lastSummaryText) return;
    if (!isSummary && event.newValue === lastWrittenStore) return;
    externalChangeBlocked = true;
    ctx.saveHealthy = false;
    showExternalChangeBanner();
  });
  ctx.listen(window, "pagehide", () => { void ctx.flushSaveStorage(); });
  ctx.listen(document, "visibilitychange", () => {
    if (document.hidden) void ctx.flushSaveStorage();
  });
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
  ctx.saveRecovery = result.recovery;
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
  if (result.recovery?.blocked) {
    // No boot write over preserved bytes; explicit choice first.
    ctx.showSaveRecovery();
  } else {
    ctx.save();
    if (result.recovery) ctx.showSaveRecovery();
    // OD-6: legacy localStorage keys are removed only after the
    // IndexedDB copy (one record per garden) reads back verified.
    void ctx.saveStorage?.finalizeMigration(false)
      .then((migrated: boolean) => {
        if (migrated) {
          console.info("[bloom] gardens stored in IndexedDB, "
            + "one record per garden");
        }
      })
      .catch((error: unknown) => {
        console.error("[bloom] storage migration check failed", error);
      });
  }
  return { destroy: () => ctx.destroyListeners("save/store") };
}

export { SaveError };
