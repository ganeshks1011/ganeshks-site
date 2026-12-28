// Bee Pollen controller (PR-181): watches for two ripe blooms,
// flies one bee between them (drawn by the ambient layer from
// ctx.beeFlight), then leaves one keepsake seed for the day.
// The plan is captured at flight start, so harvesting a bloom
// mid-flight never loses the seed. Ignoring the keepsake is
// always fine: it never expires and never blocks normal seeds.
import type { BloomContext, BloomModule } from "../app/context";
import { CROPS } from "../plants/index";
import { devFastActive, planPollination } from "../systems/index";
import type { BeeFlight } from "../systems/index";
import { ControllerBase } from "../core/base";

const CHECK_MS = 1500;
const FLIGHT_MS = 7000;
const FLIGHT_DEV_MS = 2500;

export function registerPollination(ctx: BloomContext): void {
  let flight: BeeFlight | null = null;
  ctx.beeFlight = null;

  ctx.keepsakeCount = (key: string): number =>
    Math.max(0, Math.floor(ctx.S.keepsakeSeeds?.[key] ?? 0));

  ctx.checkPollination = (now: number = Date.now()): void => {
    if (ctx.visitMode || !ctx.S) return;
    if (flight) {
      if (now - flight.startedAt < flight.durationMs) return;
      const { event } = flight;
      flight = null;
      ctx.beeFlight = null;
      ctx.S.keepsakeSeeds = ctx.S.keepsakeSeeds ?? {};
      ctx.S.keepsakeSeeds[event.variantOf] =
        (ctx.S.keepsakeSeeds[event.variantOf] ?? 0) + 1;
      ctx.S.keepsakeDay = event.day;
      ctx.save();
      ctx.toast("Keepsake seed +1 \u00b7 in Seed tray", "flowers");
      ctx.draw();
      return;
    }
    const event = planPollination(
      ctx.S.cells, CROPS, now, ctx.S.keepsakeDay,
      ctx.activeGardenId || "garden");
    if (!event) return;
    flight = {
      event,
      startedAt: now,
      durationMs: devFastActive() ? FLIGHT_DEV_MS : FLIGHT_MS,
    };
    ctx.beeFlight = flight;
  };

  ctx.pollinationState = () => ({
    flying: !!flight,
    variantOf: flight?.event.variantOf ?? null,
    keepsakeSeeds: { ...(ctx.S.keepsakeSeeds ?? {}) },
    keepsakeDay: ctx.S.keepsakeDay ?? null,
  });
}

class PollinationController extends ControllerBase {
  constructor(private readonly ctx: BloomContext) {
    super();
    this.scheduleInterval(() => {
      if (!document.hidden) this.ctx.checkPollination();
    }, CHECK_MS);
  }

  protected onDestroy(): void {
    this.ctx.beeFlight = null;
    this.ctx.destroyListeners("game/pollination");
  }
}

export function initPollination(ctx: BloomContext): BloomModule {
  return new PollinationController(ctx);
}
