// Animal controller factory: owns runtimeByKind, pending discovery
// timers and the obstacle cache. Pure rules live in attraction.ts,
// obstacles.ts and movement.ts; this module wires them to the game
// context (state, toasts, discovery, analytics) with side effects at
// the edge. registerAnimalController is a thin ctx adapter — every
// ctx method delegates to the one controller instance.
import type { BloomContext, BloomModule } from "../app/index";
import { ControllerBase } from "../core/base";
import { CROPS } from "../plants/index";
import {
  animalMeterText, attractionForCrop, detectTransition, evaluateAttraction,
} from "./attraction";
import { ANIMALS } from "./catalog";
import {
  sakuraPlacement, SAKURA_PORTRAIT_EARLY_ANCHOR_DY, SAKURA_PORTRAIT_EARLY_DX,
  SAKURA_NARROW_PORTRAIT_DX, SAKURA_LANDSCAPE_EARLY_ANCHOR_DY,
  SAKURA_LANDSCAPE_EARLY_DX, track,
} from "../systems/index";
import {
  animalPosAt as sampleAnimalPos, createAnimalRuntime, stepAnimalSpot,
} from "./movement";
import type { MovementEnvironment } from "./movement";
import {
  ObstacleCache, buildSignRects, inSignRect as signRectHit,
  pushOutOfSigns as pushOut, resolveAnimalPos as resolvePos,
} from "./obstacles";
import type {
  AnimalConfig, AnimalFriends, AnimalKind, AnimalPeer, AnimalPresenceMap,
  AnimalRuntime, AnimalSpot, AttractionResult, CollisionBody, DecorItem,
  GardenBounds, Obstacle, SignRect,
} from "./types";

export const DISCOVERY_DELAY_MS = 650;
export const LEAVE_LINGER_MS = 15000;

export interface AnimalController {
  migrateAnimalFriends(force?: boolean): void;
  animalAttraction(cfg: AnimalConfig, now?: number): AttractionResult;
  attractionForCrop(cropKey: string): AnimalConfig[];
  animalHintForCrop(cropKey: string): string;
  animalMeterText(cfg: AnimalConfig, att: AttractionResult): string;
  updateAnimalPresence(now?: number, announce?: boolean): AnimalPresenceMap;
  animalObstacles(decor?: readonly DecorItem[]): Obstacle[];
  animalSignRects(): SignRect[];
  inSignRect(body: CollisionBody, x: number, y: number): boolean;
  pushOutOfSigns(body: CollisionBody, x: number, y: number): [number, number];
  resolveAnimalPos(
    body: CollisionBody,
    pos: { x: number; y: number },
    bounds: GardenBounds,
    decor?: readonly DecorItem[],
    peers?: readonly AnimalPeer[],
  ): { x: number; y: number };
  animalPosAt(
    cfg: AnimalConfig,
    t: number,
    bounds: GardenBounds,
    pondDecor?: DecorItem | null,
    decor?: readonly DecorItem[],
    now?: number,
  ): { x: number; y: number };
  animalSpot(
    cfg: AnimalConfig,
    now: number,
    bounds: GardenBounds,
    pondDecor?: DecorItem | null,
    decor?: readonly DecorItem[],
  ): AnimalSpot;
  /** Controller-owned runtime for a kind, if it has been created. */
  runtimeFor(kind: AnimalKind): AnimalRuntime | undefined;
  resetRuntime(): void;
  destroy(): void;
}

function buildAnimalController(ctx: BloomContext): AnimalController {
  const runtimeByKind = new Map<AnimalKind, AnimalRuntime>();
  const presentKinds = new Set<AnimalKind>();
  const pendingTimers = new Set<ReturnType<typeof setTimeout>>();
  const obstacleCache = new ObstacleCache();
  let destroyed = false;

  function runtime(cfg: AnimalConfig, now: number): AnimalRuntime {
    let rt = runtimeByKind.get(cfg.kind);
    if (!rt) {
      rt = createAnimalRuntime(cfg, now);
      runtimeByKind.set(cfg.kind, rt);
    }
    return rt;
  }

  function scheduleDiscovery(
    cfg: AnimalConfig, favouriteName: string, ripe: boolean,
  ): void {
    const timer = setTimeout(() => {
      pendingTimers.delete(timer);
      if (destroyed) return;
      ctx.showDiscovery({
        title: `${cfg.name}!`,
        animal: cfg.kind,
        body: ripe
          ? `Loves ripe ${favouriteName}. Stays nearby.`
          : `Loves growing ${favouriteName}. Stays nearby.`,
        icon: cfg.kind === "dog" ? "dog_idle" : `animal_${cfg.kind}_idle`,
        major: false,
      });
    }, DISCOVERY_DELAY_MS);
    pendingTimers.add(timer);
  }

  /** Snapshot of other present animals for separation/collision. */
  function peersFor(cfg: AnimalConfig): AnimalPeer[] {
    const peers: AnimalPeer[] = [];
    for (const other of ANIMALS) {
      if (other.kind === cfg.kind || !presentKinds.has(other.kind)) continue;
      const smooth = runtimeByKind.get(other.kind)?.smooth;
      if (smooth) {
        peers.push({ kind: other.kind, x: smooth.x, y: smooth.y,
          scale: other.scale });
      }
    }
    return peers;
  }

  function movementEnv(
    cfg: AnimalConfig,
    bounds: GardenBounds,
    pondDecor: DecorItem | null | undefined,
    decor: readonly DecorItem[] | undefined,
    now: number,
  ): MovementEnvironment {
    const landscapeEarly=ctx.VH<=500&&ctx.VW>ctx.VH
      &&ctx.S.cells.length<=18;
    const sakura=sakuraPlacement(bounds, ctx.S.cells.length,
        ctx.VH > ctx.VW && ctx.S.cells.length <= 18
          ? SAKURA_PORTRAIT_EARLY_ANCHOR_DY
          : landscapeEarly
            ? SAKURA_LANDSCAPE_EARLY_ANCHOR_DY : undefined,
        ctx.VH>ctx.VW&&ctx.S.cells.length<=18
    ?(ctx.VW<=370?SAKURA_NARROW_PORTRAIT_DX:SAKURA_PORTRAIT_EARLY_DX)
    :landscapeEarly?SAKURA_LANDSCAPE_EARLY_DX:0);
    return {
      bounds,
      decor: decor ?? ctx.decorList(),
      pondDecor: pondDecor ?? null,
      boy: ctx.boy ? { x: ctx.boy.x, y: ctx.boy.y } : null,
      digSpot: !ctx.visitMode && ctx.S.digSpot
        ? { x: ctx.S.digSpot.x, y: ctx.S.digSpot.y } : null,
      pestActive: ctx.S.cells.some((cell) => !!cell.pest),
      followBoy: !!ctx.S.animalFriends?.[cfg.kind]?.following,
      // Landscape early (b20270101-11): rest spots shift right
      // of the trunk so the dog does not clip the left edge at
      // the ~68.6%-width zoom (rest spot was screen x~0).
      sakura: landscapeEarly?{...sakura,x:sakura.x+26}:sakura,
      attraction: controller.animalAttraction(cfg, now),
      runtime: runtimeByKind.get(cfg.kind),
      now,
      peers: peersFor(cfg),
      resolve: (body, pos, peers) =>
        controller.resolveAnimalPos(body, pos, bounds, decor, peers),
    };
  }

  const controller: AnimalController = {
    migrateAnimalFriends(force = false): void {
      if (ctx.S.animalFriends && !force) return;
      const prev: AnimalFriends = ctx.S.animalFriends ?? {};
      ctx.S.animalFriends = prev;
      // Preserve current residents: anyone already past the old plot
      // unlock has met that animal; it stays a friend on record.
      for (const cfg of ANIMALS) {
        if (ctx.S.cells.length >= cfg.unlock && !prev[cfg.kind]) {
          prev[cfg.kind] = { met: 1, friend: 1, grandfathered: 1 };
        }
      }
    },

    animalAttraction(cfg, now = Date.now()): AttractionResult {
      return evaluateAttraction(cfg, {
        cells: ctx.S.cells,
        bounds: ctx.gardenBounds(),
        leaveUntil: runtimeByKind.get(cfg.kind)?.leaveUntil,
        now,
      });
    },

    attractionForCrop(cropKey): AnimalConfig[] {
      return attractionForCrop(ANIMALS, cropKey);
    },

    animalHintForCrop(cropKey): string {
      return controller.attractionForCrop(cropKey)[0]?.name ?? "";
    },

    animalMeterText(cfg, att): string {
      return animalMeterText(cfg, att);
    },

    updateAnimalPresence(now = Date.now(), announce = false): AnimalPresenceMap {
      const out = {} as AnimalPresenceMap;
      for (const cfg of ANIMALS) {
        // One attraction evaluation per animal per tick, reused for
        // transition detection, prevState and the returned map.
        const att = controller.animalAttraction(cfg, now);
        const rt = runtime(cfg, now);
        if (att.anchor) rt.lastAnchor = att.anchor;
        const prev = rt.prevState;
        if (att.state !== "leaving" && att.present) delete rt.leaveUntil;
        if (announce && !ctx.visitMode) {
          const friends: AnimalFriends = ctx.S.animalFriends ?? {};
          ctx.S.animalFriends = friends;
          const transition = detectTransition(cfg, prev, att, friends[cfg.kind]);
          if (transition?.type === "met" && att.anchorCell?.crop) {
            const record = friends[cfg.kind] ?? {};
            friends[cfg.kind] = record;
            track("animal_visit", { animal: cfg.kind });
            record.met = 1;
            record.friend = 1;
            record.visits = (record.visits ?? 0) + 1;
            ctx.save();
            scheduleDiscovery(cfg,
              CROPS[att.anchorCell.crop].name.toLowerCase(),
              att.anchorCell.stage === "ripe");
          } else if (transition?.type === "curious") {
            const record = friends[cfg.kind] ?? {};
            friends[cfg.kind] = record;
            record.curiousSeen = 1;
            ctx.save();
            ctx.toast(`${cfg.name} curious…`, `animal_${cfg.kind}_idle`);
          } else if (transition?.type === "leaving") {
            rt.leaveUntil = now + LEAVE_LINGER_MS; // gentle goodbye
            ctx.toast(`${cfg.name} leaving`, `animal_${cfg.kind}_idle`);
          }
        }
        rt.prevState = att.state;
        if (att.present) presentKinds.add(cfg.kind);
        else presentKinds.delete(cfg.kind);
        out[cfg.kind] = att;
      }
      return out;
    },

    animalObstacles(decor = ctx.decorList()): Obstacle[] {
      return obstacleCache.get({
        cells: ctx.S.cells,
        frontier: ctx.frontierCell(),
        decor,
      });
    },

    animalSignRects(): SignRect[] {
      return buildSignRects({
        frontierPos: ctx.frontierPos(),
        buySignWorld: ctx.buySignWorld,
        nameSignWorld: ctx.nameSignWorld,
        nameSignPos: ctx.nameSignPos(),
        signWidth: ctx.signWidth(),
        nameSignWidth: ctx.nameSignWidth(),
      });
    },

    inSignRect(body, x, y): boolean {
      return signRectHit(body, x, y, controller.animalSignRects());
    },

    pushOutOfSigns(body, x, y): [number, number] {
      return pushOut(body, x, y, controller.animalSignRects());
    },

    resolveAnimalPos(body, pos, bounds, decor, peers): { x: number; y: number } {
      const cfg = ANIMALS.find((animal) => animal.kind === body.kind);
      return resolvePos(body, pos, {
        obstacles: controller.animalObstacles(decor),
        signRects: controller.animalSignRects(),
        bounds,
        boy: ctx.boy ? { x: ctx.boy.x, y: ctx.boy.y } : null,
        // Default: every other present animal is a footprint.
        peers: peers ?? (cfg ? peersFor(cfg) : []),
      });
    },

    animalPosAt(cfg, t, bounds, pondDecor, decor, now = Date.now()) {
      return sampleAnimalPos(cfg, t, movementEnv(cfg, bounds, pondDecor, decor, now));
    },

    animalSpot(cfg, now, bounds, pondDecor, decor): AnimalSpot {
      presentKinds.add(cfg.kind);
      const rt = runtime(cfg, now);
      return stepAnimalSpot(cfg, rt, now, ctx.reduced,
        movementEnv(cfg, bounds, pondDecor, decor, now));
    },

    runtimeFor(kind): AnimalRuntime | undefined {
      return runtimeByKind.get(kind);
    },

    resetRuntime(): void {
      runtimeByKind.clear();
      presentKinds.clear();
      obstacleCache.clear();
      for (const timer of pendingTimers) clearTimeout(timer);
      pendingTimers.clear();
    },

    destroy(): void {
      destroyed = true;
      controller.resetRuntime();
      ctx.destroyListeners("characters/animalController");
    },
  };

  return controller;
}

/**
 * Thin compatibility adapter: installs ctx delegates to the single
 * controller instance created here. initAnimalController reuses it.
 */
let sharedController: AnimalController | null = null;

export function registerAnimalController(ctx: BloomContext): void {
  const controller = createAnimalController(ctx);
  sharedController = controller;
  ctx.migrateAnimalFriends = (force?: boolean) =>
    controller.migrateAnimalFriends(force);
  ctx.animalAttraction = (cfg: AnimalConfig, now?: number) =>
    controller.animalAttraction(cfg, now);
  ctx.attractionForCrop = (cropKey: string) =>
    controller.attractionForCrop(cropKey);
  ctx.animalHintForCrop = (cropKey: string) =>
    controller.animalHintForCrop(cropKey);
  ctx.animalMeterText = (cfg: AnimalConfig, att: AttractionResult) =>
    controller.animalMeterText(cfg, att);
  ctx.updateAnimalPresence = (now?: number, announce?: boolean) =>
    controller.updateAnimalPresence(now, announce);
  ctx.animalObstacles = (
    _bounds?: GardenBounds,
    decor?: readonly DecorItem[],
  ) => controller.animalObstacles(decor);
  ctx.animalSignRects = () => controller.animalSignRects();
  ctx.inSignRect = (body: CollisionBody, x: number, y: number) =>
    controller.inSignRect(body, x, y);
  ctx.pushOutOfSigns = (body: CollisionBody, x: number, y: number) =>
    controller.pushOutOfSigns(body, x, y);
  ctx.resolveAnimalPos = (
    body: CollisionBody,
    pos: { x: number; y: number },
    bounds: GardenBounds,
    decor?: readonly DecorItem[],
    peers?: readonly AnimalPeer[],
  ) => controller.resolveAnimalPos(body, pos, bounds, decor, peers);
  ctx.animalPosAt = (
    cfg: AnimalConfig,
    t: number,
    bounds: GardenBounds,
    pondDecor?: DecorItem | null,
    decor?: readonly DecorItem[],
  ) => controller.animalPosAt(cfg, t, bounds, pondDecor, decor);
  ctx.animalSpot = (
    cfg: AnimalConfig,
    now: number,
    bounds: GardenBounds,
    pondDecor?: DecorItem | null,
    decor?: readonly DecorItem[],
  ) => controller.animalSpot(cfg, now, bounds, pondDecor, decor);
  ctx.animalRuntime = (kind: AnimalKind) => controller.runtimeFor(kind);
}

export function initAnimalController(ctx: BloomContext): BloomModule {
  const controller = sharedController ?? createAnimalController(ctx);
  sharedController = controller;
  controller.migrateAnimalFriends();
  return {
    destroy: () => {
      controller.destroy();
      if (sharedController === controller) sharedController = null;
    },
  };
}

/**
 * Controller subclass: lifecycle (timers/cleanup/destroy) from
 * ControllerBase, animal rules composed from the pure modules.
 * Dependencies are injected (ctx boundary), never reached for globally.
 */
export class AnimalControllerImpl extends ControllerBase
  implements AnimalController {
  private readonly inner: AnimalController;

  constructor(ctx: BloomContext) {
    super();
    this.inner = buildAnimalController(ctx);
    this.trackCleanup(() => this.inner.destroy());
  }

  migrateAnimalFriends(force?: boolean): void {
    this.inner.migrateAnimalFriends(force);
  }
  animalAttraction(cfg: AnimalConfig, now?: number): AttractionResult {
    return this.inner.animalAttraction(cfg, now);
  }
  attractionForCrop(cropKey: string): AnimalConfig[] {
    return this.inner.attractionForCrop(cropKey);
  }
  animalHintForCrop(cropKey: string): string {
    return this.inner.animalHintForCrop(cropKey);
  }
  animalMeterText(cfg: AnimalConfig, att: AttractionResult): string {
    return this.inner.animalMeterText(cfg, att);
  }
  updateAnimalPresence(now?: number, announce?: boolean): AnimalPresenceMap {
    return this.inner.updateAnimalPresence(now, announce);
  }
  animalObstacles(decor?: readonly DecorItem[]): Obstacle[] {
    return this.inner.animalObstacles(decor);
  }
  animalSignRects(): SignRect[] {
    return this.inner.animalSignRects();
  }
  inSignRect(body: CollisionBody, x: number, y: number): boolean {
    return this.inner.inSignRect(body, x, y);
  }
  pushOutOfSigns(body: CollisionBody, x: number, y: number): [number, number] {
    return this.inner.pushOutOfSigns(body, x, y);
  }
  resolveAnimalPos(
    body: CollisionBody,
    pos: { x: number; y: number },
    bounds: GardenBounds,
    decor?: readonly DecorItem[],
    peers?: readonly AnimalPeer[],
  ): { x: number; y: number } {
    return this.inner.resolveAnimalPos(body, pos, bounds, decor, peers);
  }
  animalPosAt(
    cfg: AnimalConfig,
    t: number,
    bounds: GardenBounds,
    pondDecor?: DecorItem | null,
    decor?: readonly DecorItem[],
    now?: number,
  ): { x: number; y: number } {
    return this.inner.animalPosAt(cfg, t, bounds, pondDecor, decor, now);
  }
  animalSpot(
    cfg: AnimalConfig,
    now: number,
    bounds: GardenBounds,
    pondDecor?: DecorItem | null,
    decor?: readonly DecorItem[],
  ): AnimalSpot {
    return this.inner.animalSpot(cfg, now, bounds, pondDecor, decor);
  }
  runtimeFor(kind: AnimalKind): AnimalRuntime | undefined {
    return this.inner.runtimeFor(kind);
  }
  resetRuntime(): void {
    this.inner.resetRuntime();
  }
  protected onDestroy(): void {
    // Inner controller teardown runs via trackCleanup in constructor.
  }
}

export function createAnimalController(ctx: BloomContext): AnimalControllerImpl {
  return new AnimalControllerImpl(ctx);
}
