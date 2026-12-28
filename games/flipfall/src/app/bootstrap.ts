import { BUILD_TAG, TUNING } from "../config";
import { ControllerBase, computeLayout } from "../core";
import type { Layout } from "../core";
import { GameController } from "../game";
import type { GameEvent } from "../game";
import { InputController } from "../input";
import { GameRenderer } from "../render";
import { SaveRepository } from "../save";
import { SynthAudio, buzz } from "../audio";
import { Hud, Panels, shareScore } from "../ui";
import type { FlipfallContext } from "./context";

const SHARE_LABEL_MS = 1600;
const DEATH_SHAKE = 14;
const ORB_COLOR = "#fde047";
const CLOSE_COLOR = "#fde047";

// Wires the feature modules together and owns the frame loop.
// Game rules live in game/ + systems/; this is translation only.
export class FlipfallApp extends ControllerBase {
  private readonly ctx: FlipfallContext;
  private readonly input: InputController;
  private deadAtMs = 0;
  private deadPanelTimer = 0;
  private shareTimer = 0;
  private isNewBest = false;
  private previousBest = 0;
  private panelPhase: "ready" | "playing" | "paused" | "dead" = "ready";

  private constructor(ctx: FlipfallContext) {
    super();
    this.ctx = ctx;
    this.input = new InputController({
      onTap: () => this.handleTap(),
      onTogglePause: () => this.togglePause(),
      onToggleMute: () => this.toggleMute(),
      onHidden: () => this.pauseIfPlaying(),
    });
    this.listen(window, "resize", () => this.handleResize());
    this.onCleanup(() => {
      window.clearTimeout(this.deadPanelTimer);
      window.clearTimeout(this.shareTimer);
      this.input.destroy();
      this.ctx.hud.destroy();
      this.ctx.panels.destroy();
      this.ctx.audio.destroy();
      this.ctx.renderer.destroy();
    });
  }

  static async create(root: HTMLElement): Promise<FlipfallApp> {
    const layout = computeLayout(window.innerWidth, window.innerHeight);
    const save = new SaveRepository(window.localStorage);
    const audio = new SynthAudio();
    audio.muted = save.snapshot.muted;
    const game = new GameController(layout, Math.random);
    const renderer = new GameRenderer(Math.random);
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    renderer.effects.reducedMotion = reducedMotion;

    // Panels/HUD callbacks need the app; wire through a late
    // binding so construction order stays acyclic.
    let app: FlipfallApp | null = null;
    const hud = new Hud(root, {
      onToggleMute: () => app?.toggleMute(),
      onTogglePause: () => app?.togglePause(),
    });
    const panels = new Panels(root, {
      onStart: () => app?.handleTap(),
      onRetry: () => app?.retryFromButton(),
      onShare: () => void app?.share(),
      onResume: () => app?.resume(),
      onRestart: () => app?.restart(),
    });

    const stage = root.querySelector<HTMLElement>("#stage");
    if (!stage) throw new Error("missing #stage");
    await renderer.init(stage, layout);

    app = new FlipfallApp({
      layout,
      game,
      renderer,
      save,
      audio,
      hud,
      panels,
      reducedMotion,
    });
    app.syncUi();
    renderer.ticker.add((ticker) => app?.frame(ticker.deltaMS));
    return app;
  }

  get build(): string {
    return BUILD_TAG;
  }

  get context(): FlipfallContext {
    return this.ctx;
  }

  // Dev-only entry points (?dev=1 surface in debugSurface.ts).
  debugStart(): void { this.startRun(); }
  debugKill(): void { this.handleEvents(this.ctx.game.devKill()); }

  private frame(deltaMS: number): void {
    const dt = Math.min(TUNING.maxFrameSeconds, deltaMS / 1000);
    const events = this.ctx.game.update(dt);
    this.handleEvents(events);
    this.ctx.renderer.render(
      this.ctx.layout,
      this.ctx.game.snapshot,
      dt,
      this.ctx.game.showFlipHint,
    );
    this.syncHud();
  }

  private handleTap(): void {
    this.ctx.audio.ensure();
    const phase = this.ctx.game.phase;
    if (phase === "ready") this.startRun();
    else if (phase === "playing") this.handleEvents(this.ctx.game.flip());
    else if (phase === "paused") this.resume();
    else if (performance.now() - this.deadAtMs > TUNING.retryGuardMs) {
      this.startRun();
    }
  }

  private retryFromButton(): void {
    this.ctx.audio.ensure();
    if (this.ctx.game.phase === "dead") this.startRun();
  }

  private startRun(): void {
    window.clearTimeout(this.deadPanelTimer);
    this.isNewBest = false;
    this.ctx.save.recordRunStart();
    this.ctx.renderer.setPalette(0, true);
    this.handleEvents(this.ctx.game.start());
    this.syncUi();
  }

  private restart(): void {
    this.ctx.audio.ensure();
    this.startRun();
  }

  private togglePause(): void {
    if (this.ctx.game.phase === "playing") this.pauseIfPlaying();
    else if (this.ctx.game.phase === "paused") this.resume();
  }

  private pauseIfPlaying(): void {
    if (this.ctx.game.pause()) this.syncUi();
  }

  private resume(): void {
    this.ctx.audio.ensure();
    if (this.ctx.game.resume()) {
      this.ctx.audio.click();
      this.syncUi();
    }
  }

  private toggleMute(): void {
    this.ctx.audio.ensure();
    const muted = !this.ctx.save.snapshot.muted;
    this.ctx.save.setMuted(muted);
    this.ctx.audio.muted = muted;
    if (!muted) this.ctx.audio.click();
    this.syncHud();
  }

  private async share(): Promise<void> {
    const { score } = this.ctx.game.snapshot;
    const outcome = await shareScore(score, this.ctx.save.snapshot.best);
    if (outcome === "copied") this.flashShareLabel("Copied");
    else if (outcome === "failed") this.flashShareLabel("Copy failed");
  }

  private flashShareLabel(label: string): void {
    this.ctx.panels.setShareLabel(label);
    window.clearTimeout(this.shareTimer);
    this.shareTimer = window.setTimeout(() => {
      this.ctx.panels.setShareLabel("SHARE");
    }, SHARE_LABEL_MS);
  }

  private handleEvents(events: GameEvent[]): void {
    const { audio, renderer, layout } = this.ctx;
    const palette = renderer.paletteColors;
    for (const event of events) {
      switch (event.type) {
        case "flip":
          renderer.effects.ring(event.x, event.y, palette.a);
          audio.flip();
          break;
        case "land":
          renderer.effects.burst(event.x, event.y, "rgba(255,255,255,0.8)", 5, 110);
          break;
        case "orb":
          renderer.effects.burst(event.x, event.y, ORB_COLOR, 10, 170);
          renderer.effects.floater(event.x, event.y - 26, "+1", ORB_COLOR, layout.scale);
          audio.orb(event.streak);
          break;
        case "closeCall":
          renderer.effects.floater(event.x, event.y, "CLOSE! +1", CLOSE_COLOR, layout.scale);
          audio.closeCall();
          buzz(12);
          break;
        case "milestone":
          this.ctx.hud.showMilestone(event.text);
          break;
        case "palette":
          renderer.setPalette(event.index);
          break;
        case "die":
          this.onDie(event);
          break;
        case "score":
        case "streakExpired":
          break;
      }
    }
  }

  private onDie(event: { x: number; y: number; score: number }): void {
    const { audio, renderer, save, hud } = this.ctx;
    this.deadAtMs = performance.now();
    renderer.effects.shake(DEATH_SHAKE);
    renderer.effects.burst(event.x, event.y, renderer.paletteColors.a, 42, 380);
    renderer.effects.burst(event.x, event.y, "#ffffff", 18, 240);
    audio.die();
    buzz(70);
    this.previousBest = save.snapshot.best;
    this.isNewBest = save.recordScore(event.score);
    hud.announce(
      this.isNewBest && event.score > 0
        ? `Game over. New best ${event.score}.`
        : `Game over. Score ${event.score}. Best ${save.snapshot.best}.`,
    );
    // Let the burst play before the card lands.
    window.clearTimeout(this.deadPanelTimer);
    this.deadPanelTimer = window.setTimeout(() => {
      this.syncUi();
      if (this.isNewBest && event.score > 0) audio.newBest();
    }, TUNING.deadPanelDelayMs);
    this.syncHud();
  }

  private handleResize(): void {
    const layout: Layout = computeLayout(window.innerWidth, window.innerHeight);
    this.ctx.layout = layout;
    this.ctx.game.resize(layout);
    this.ctx.renderer.resize(layout);
  }

  private syncHud(): void {
    const snapshot = this.ctx.game.snapshot;
    this.ctx.hud.update({
      phase: snapshot.phase,
      score: snapshot.score,
      best: this.ctx.save.snapshot.best,
      streak: snapshot.streak,
      muted: this.ctx.save.snapshot.muted,
    });
    if (snapshot.phase !== this.panelPhase && snapshot.phase !== "dead") {
      this.syncUi();
    }
  }

  private syncUi(): void {
    const snapshot = this.ctx.game.snapshot;
    this.panelPhase = snapshot.phase;
    this.ctx.panels.update({
      phase: snapshot.phase,
      score: snapshot.score,
      best: this.ctx.save.snapshot.best,
      games: this.ctx.save.snapshot.games,
      isNewBest: this.isNewBest,
      previousBest: this.previousBest,
      stats: snapshot.stats,
    });
    this.syncHud();
  }
}
