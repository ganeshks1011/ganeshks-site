// Dog Sniff Dig controller (PR-182): the resident dog sometimes
// sniffs out one pawprint spot on the grass edge. Tapping it
// sends the boy to dig; the reward (small decoration or free
// unlocked seed) lands at trowel contact, never on tap. Ignoring
// the spot changes nothing: it waits forever, the dog still
// follows and deters pests, and no timer ever runs on it.
import type { BloomContext, BloomModule } from "../app/context";
import { CROPS } from "../plants/index";
import {
  digDayKey, digDecorDef, digSpotDue, digSpotStillValid,
  planDigSpot,
} from "../systems/index";
import type { DigSpot } from "../systems/index";
import { ControllerBase } from "../core/base";

const CHECK_MS = 3000;
const BOY_STAND_OFFSET_X = 42;
const BOY_STAND_OFFSET_Y = 26;
const REVEAL_MS = 4200;

export function registerDigSpot(ctx: BloomContext): void {
  let digging = false;
  let reveal: { x: number; y: number; until: number } | null = null;
  let announcedSpotId: string | null = null;

  const unlockedSeeds = (): string[] =>
    Object.keys(CROPS).filter((key) =>
      !CROPS[key].special && ctx.isUnlocked(key));

  // Signs outrank the dig tap, so the spot must clear both sign
  // footprints or it could never be dug.
  const signPoints = (): (readonly [number, number])[] => {
    const points: (readonly [number, number])[] = [];
    const name = ctx.nameSignWorld || ctx.nameSignPos?.();
    if (name) points.push([name[0], name[1]]);
    const buy = ctx.buySignWorld ||
      (ctx.frontierPos ? [ctx.frontierPos()[0],
        ctx.frontierPos()[1] + 24] : null);
    if (buy) points.push([buy[0], buy[1]]);
    return points;
  };

  const plan = (now: number): DigSpot | null => planDigSpot({
    cells: ctx.S.cells,
    frontier: ctx.frontierCell(),
    blockedPoints: signPoints(),
    unlockedSeeds: unlockedSeeds(),
    ownedDecorIds: (ctx.S.digDecor ?? []).map((item) => item.id),
    digCount: ctx.S.digCount ?? 0,
    gardenSeed: ctx.activeGardenId || "garden",
    now,
  });

  ctx.checkDigSpot = (now: number = Date.now()): void => {
    if (ctx.visitMode || !ctx.S || digging) return;
    const spot = ctx.S.digSpot ?? null;
    if (spot) {
      // Bought over or the BUY sign moved onto it: the dog simply
      // sniffs out the same surprise on the new grass edge. The
      // reward is kept; nothing is ever lost by expanding.
      if (!digSpotStillValid(spot, ctx.S.cells, ctx.frontierCell(),
          signPoints())) {
        const moved = plan(now);
        if (moved) {
          ctx.S.digSpot = { ...moved, id: spot.id, reward: spot.reward,
            foundDay: spot.foundDay };
          ctx.save();
          ctx.draw();
        }
      }
      return;
    }
    const due = digSpotDue({
      hasSpot: false,
      digCount: ctx.S.digCount ?? 0,
      lastDigDay: ctx.S.lastDigDay,
      soldEver: (ctx.S.goal?.sold ?? 0) > 0
        || Object.keys(ctx.S.soldSpecies ?? {}).length > 0,
      now,
    });
    if (!due) return;
    const next = plan(now);
    if (!next) return;
    ctx.S.digSpot = next;
    ctx.save();
    if (announcedSpotId !== next.id) {
      announcedSpotId = next.id;
      ctx.toast("The dog found something", "dog_idle");
    }
    ctx.draw();
  };

  ctx.digSpotState = () => ({
    spot: ctx.S.digSpot ? { ...ctx.S.digSpot } : null,
    digCount: ctx.S.digCount ?? 0,
    digDecor: [...(ctx.S.digDecor ?? [])],
    digging,
    reveal: reveal && Date.now() < reveal.until
      ? { x: reveal.x, y: reveal.y } : null,
  });

  const grantReward = (spot: DigSpot): void => {
    if (spot.reward.kind === "decor") {
      const def = digDecorDef(spot.reward.id);
      ctx.S.digDecor = ctx.S.digDecor ?? [];
      if (def && !ctx.S.digDecor.some((item) => item.id === def.id)) {
        ctx.S.digDecor.push({ id: def.id, x: spot.x, y: spot.y + 6 });
      }
      ctx.toast(`Found ${def?.label ?? "a decoration"}`, "dog_idle");
    } else {
      ctx.S.giftSeeds = ctx.S.giftSeeds ?? {};
      ctx.S.giftSeeds[spot.reward.id] =
        (ctx.S.giftSeeds[spot.reward.id] ?? 0) + 1;
      const name = CROPS[spot.reward.id]?.name ?? "seed";
      ctx.toast(`Found a free ${name} seed`, CROPS[spot.reward.id]?.sprite);
    }
  };

  /** Tap on the pawprints: boy walks over and digs. Coalesced
   *  repeat taps are idempotent; a dropped visit leaves the spot
   *  waiting exactly as it was. */
  ctx.tapDigSpot = (): boolean => {
    const spot = ctx.S.digSpot ?? null;
    if (!spot || ctx.visitMode || digging) return false;
    digging = true;
    const boyX = ctx.boy?.x ?? spot.x - BOY_STAND_OFFSET_X;
    const stand = {
      x: spot.x + (boyX <= spot.x
        ? -BOY_STAND_OFFSET_X : BOY_STAND_OFFSET_X),
      y: spot.y + BOY_STAND_OFFSET_Y,
    };
    ctx.boyVisit(
      { col: spot.col, row: spot.row },
      "dig",
      null,
      {
        target: { x: spot.x, y: spot.y },
        stand,
        validate: () => ctx.S.digSpot?.id === spot.id,
        onContact: () => {
          digging = false;
          if (ctx.S.digSpot?.id !== spot.id) return;
          ctx.S.digSpot = null;
          ctx.S.digCount = (ctx.S.digCount ?? 0) + 1;
          ctx.S.lastDigDay = digDayKey(Date.now());
          grantReward(spot);
          reveal = { x: spot.x, y: spot.y,
            until: Date.now() + REVEAL_MS };
          ctx.burst(spot.x, spot.y - 14, 0xe9b842, 10, false);
          ctx.burst(spot.x, spot.y - 8, 0x9c7448, 7, false);
          ctx.pluck(784);
          ctx.buzz(16);
          ctx.save();
          ctx.draw();
        },
        onDrop: (reason: string) => {
          if (reason !== "coalesced") digging = false;
        },
      },
    );
    return true;
  };
}

class DigSpotController extends ControllerBase {
  constructor(private readonly ctx: BloomContext) {
    super();
    this.scheduleInterval(() => {
      if (!document.hidden) this.ctx.checkDigSpot();
    }, CHECK_MS);
  }

  protected onDestroy(): void {
    this.ctx.destroyListeners("game/digSpot");
  }
}

export function initDigSpot(ctx: BloomContext): BloomModule {
  return new DigSpotController(ctx);
}
