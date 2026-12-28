// Mystery Seed Postbox controller (PR-183): one unlabelled
// packet occasionally waits in the postbox beside the garden
// sign. Tapping the postbox opens a bottom sheet with one Plant
// action; planting uses the normal sow flow (boy navigates,
// packet in hand) into the first empty soil plot. Ignoring the
// packet changes nothing: it waits forever, no badge, no timer.
import type { BloomContext, BloomModule } from "../app/context";
import { CROPS } from "../plants/index";
import {
  mysteryPacketDue, mysteryPools, planMysteryPacket,
} from "../systems/index";
import type { MysteryPacket } from "../systems/index";
import { ControllerBase } from "../core/base";

const CHECK_MS = 3000;

export function registerMysterySeed(ctx: BloomContext): void {
  let planting = false;
  let announcedPacketId: string | null = null;

  const emptySoilPlot = () => ctx.S.cells.find((cell) =>
    cell.stage === "empty" && !cell.crop
    && (cell.type ?? "soil") === "soil") ?? null;

  ctx.checkMysterySeed = (now: number = Date.now()): void => {
    if (ctx.visitMode || !ctx.S || planting) return;
    if (ctx.S.mysteryPacket) return; // waiting forever, never reroll
    const due = mysteryPacketDue({
      hasPacket: false,
      mysteryCount: ctx.S.mysteryCount ?? 0,
      lastPlantedAt: ctx.S.mysteryLastPlantedAt,
      soldEver: (ctx.S.goal?.sold ?? 0) > 0
        || Object.keys(ctx.S.soldSpecies ?? {}).length > 0,
      now,
    });
    if (!due) return;
    const packet = planMysteryPacket({
      gardenSeed: ctx.activeGardenId || "garden",
      mysteryCount: ctx.S.mysteryCount ?? 0,
      pools: mysteryPools(CROPS, ctx.S.cells.length,
        (key) => ctx.isUnlocked(key)),
      now,
    });
    if (!packet) return;
    ctx.S.mysteryPacket = packet;
    ctx.save();
    if (announcedPacketId !== packet.id) {
      announcedPacketId = packet.id;
      ctx.toast("A seed packet arrived", "sakura_sprout");
    }
    ctx.draw();
  };

  ctx.mysterySeedState = () => ({
    packet: ctx.S.mysteryPacket ? { ...ctx.S.mysteryPacket } : null,
    mysteryCount: ctx.S.mysteryCount ?? 0,
    planting,
    postbox: ctx.postboxWorld ? { ...ctx.postboxWorld } : null,
  });

  const renderSheet = (): void => {
    const packet = ctx.S.mysteryPacket ?? null;
    const copy = document.getElementById("mysteryCopy");
    const btn = document.getElementById(
      "mysteryPlantBtn") as HTMLButtonElement | null;
    const hero = document.getElementById("mysteryHero");
    if (!copy || !btn || !hero) return;
    hero.classList.toggle("waiting", !!packet);
    if (!packet) {
      copy.textContent = "No packet yet";
      btn.style.display = "none";
      return;
    }
    const plot = emptySoilPlot();
    copy.textContent = plot
      ? "See what grows."
      : "No empty soil plot";
    btn.style.display = "";
    btn.disabled = !plot || planting;
    btn.setAttribute("aria-label", plot
      ? "Plant the mystery seed in an empty soil plot"
      : "No empty soil plot. The packet will wait.");
  };

  ctx.openMysterySheet = (): void => {
    if (ctx.visitMode) return;
    renderSheet();
    ctx.openSheet("mysterySheet");
  };

  /** Plant the waiting packet via the normal sow flow. The
   *  packet is consumed at boy tool contact, never on tap; a
   *  dropped visit leaves it waiting exactly as it was. */
  ctx.plantMysterySeed = (): boolean => {
    const packet: MysteryPacket | null = ctx.S.mysteryPacket ?? null;
    const cell = emptySoilPlot();
    if (!packet || !cell || ctx.visitMode || planting) return false;
    planting = true;
    ctx.closeSheets();
    ctx.boyVisit(cell, "plant", packet.plantId, {
      validate: () => ctx.S.mysteryPacket?.id === packet.id
        && cell.stage === "empty" && !cell.crop,
      onContact: () => {
        planting = false;
        if (ctx.S.mysteryPacket?.id !== packet.id) return;
        const planted = ctx.plantInner(
          cell, packet.plantId, true, true, { mystery: true });
        if (!planted) return; // packet stays waiting, nothing lost
        ctx.S.mysteryPacket = null;
        ctx.S.mysteryCount = (ctx.S.mysteryCount ?? 0) + 1;
        ctx.S.mysteryLastPlantedAt = Date.now();
        ctx.toast("Mystery seed planted", "sakura_sprout");
        ctx.pluck(784);
        ctx.buzz(16);
        ctx.save();
        ctx.draw();
      },
      onDrop: (reason: string) => {
        if (reason !== "coalesced") planting = false;
      },
    });
    return true;
  };

  ctx.tapPostbox = (): boolean => {
    if (ctx.visitMode) return false;
    ctx.openMysterySheet();
    return true;
  };
}

class MysterySeedController extends ControllerBase {
  constructor(private readonly ctx: BloomContext) {
    super();
    const btn = document.getElementById("mysteryPlantBtn");
    if (btn) {
      ctx.listen(btn, "click", () => ctx.plantMysterySeed());
    }
    this.scheduleInterval(() => {
      if (!document.hidden) this.ctx.checkMysterySeed();
    }, CHECK_MS);
  }

  protected onDestroy(): void {
    this.ctx.destroyListeners("game/mysterySeed");
  }
}

export function initMysterySeed(ctx: BloomContext): BloomModule {
  return new MysterySeedController(ctx);
}
