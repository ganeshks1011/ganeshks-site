import { Synth } from "../audio";
import { TUNING } from "../config";
import { ControllerBase, computeLayout } from "../core";
import type { Layout, Rect } from "../core";
import { GameController } from "../game";
import type { GameEvent } from "../game";
import { Input } from "../input";
import { Renderer } from "../render";
import { SaveRepository, localStorageAdapter } from "../save";
import { shareResult } from "../ui";
import { parseChallenge, randomSeed } from "./context";
import type { SwellContext } from "./context";

function pointInRect(x: number, y: number, rect: Rect | null): boolean {
  return (
    rect !== null &&
    x >= rect.x &&
    x <= rect.x + rect.w &&
    y >= rect.y &&
    y <= rect.y + rect.h
  );
}

// Wiring and frame loop. Translates controller events into
// sound, persistence and share effects.
export class SwellApp extends ControllerBase {
  readonly context: SwellContext;
  private readonly canvas: HTMLCanvasElement;
  private readonly hudCanvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly renderer: Renderer;
  private readonly input: Input;
  private layout: Layout;
  private copiedUntil = 0;
  private wasHolding = false;
  private lastTimestamp = 0;
  private frameId = 0;

  private constructor(canvas: HTMLCanvasElement, hudCanvas: HTMLCanvasElement) {
    super();
    this.canvas = canvas;
    this.hudCanvas = hudCanvas;
    const ctx = hudCanvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D unavailable");
    this.ctx = ctx;

    const challenge = parseChallenge(window.location.search);
    this.layout = computeLayout(window.innerWidth, window.innerHeight);
    const save = new SaveRepository(localStorageAdapter());
    const game = new GameController({
      layout: this.layout,
      seed: challenge.seed ?? randomSeed(Math.random),
      beatTarget: challenge.beatTarget,
      challengeSeed: challenge.seed,
      random: Math.random,
      randomSeed: () => randomSeed(Math.random),
    });
    this.context = {
      game,
      save,
      saveState: save.load(),
      synth: new Synth(),
    };
    this.renderer = new Renderer(canvas, Math.random);
    this.input = new Input(canvas, {
      onPress: (x, y) => this.pressStart(x, y),
      onSpacePress: () => this.spacePress(),
    });
    this.onCleanup(() => {
      cancelAnimationFrame(this.frameId);
      this.input.destroy();
      this.renderer.destroy();
    });

    this.resize();
    this.listen(window, "resize", () => this.resize());
    this.listen(window, "orientationchange", () => {
      setTimeout(() => this.resize(), 60);
    });

    this.lastTimestamp = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(
        (now - this.lastTimestamp) / 1000,
        TUNING.maxFrameSeconds,
      );
      this.lastTimestamp = now;
      let holding = this.input.holding;
      // Auto mode (?auto=1): autopilot for gameplay verification.
      // Steers toward the next gate gap centre, restarts on death.
      if (new URLSearchParams(window.location.search).has("auto")) {
        const snap = game.snapshot;
        if (snap.phase === "ready" || snap.phase === "dead") {
          this.pressStart(this.layout.w / 2, this.layout.h / 2);
        }
        const next = snap.gates.find((g) => !g.passed);
        const targetY = next
          ? next.spec.centerFrac * this.layout.h
          : this.layout.h / 2;
        holding = snap.orb.y > targetY + snap.orb.vy * 0.22;
      }
      if (holding !== this.wasHolding && game.snapshot.phase === "playing") {
        if (holding) this.context.synth.inhale();
        else this.context.synth.exhale();
      }
      this.wasHolding = holding;
      this.handleEvents(game.update(dt, holding));
      this.draw();
      this.frameId = requestAnimationFrame(frame);
    };
    this.frameId = requestAnimationFrame(frame);
  }

  static create(canvas: HTMLCanvasElement, hudCanvas: HTMLCanvasElement): SwellApp {
    return new SwellApp(canvas, hudCanvas);
  }

  private resize(): void {
    this.layout = computeLayout(window.innerWidth, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.style.width = `${this.layout.w}px`;
    this.canvas.style.height = `${this.layout.h}px`;
    this.hudCanvas.width = Math.round(this.layout.w * dpr);
    this.hudCanvas.height = Math.round(this.layout.h * dpr);
    this.hudCanvas.style.width = `${this.layout.w}px`;
    this.hudCanvas.style.height = `${this.layout.h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.renderer.resize(this.layout);
    this.context.game.setLayout(this.layout);
  }

  private draw(): void {
    const { game, saveState, synth } = this.context;
    this.renderer.draw(this.ctx, {
      layout: this.layout,
      snapshot: game.snapshot,
      holding: this.input.holding,
      bestScore: saveState.bestScore,
      dayStreak: saveState.dayStreak,
      muted: synth.muted,
      copied: performance.now() < this.copiedUntil,
    });
  }

  // Returns true when the press should register as a hold.
  private pressStart(x: number, y: number): boolean {
    const { game, synth } = this.context;
    synth.ensure();

    if (pointInRect(x, y, this.renderer.muteRect)) {
      synth.toggleMute();
      return false;
    }
    if (
      game.snapshot.phase === "dead" &&
      pointInRect(x, y, this.renderer.shareRect)
    ) {
      shareResult(game.snapshot, () => {
        this.copiedUntil = performance.now() + 1800;
      });
      return false;
    }
    if (game.snapshot.phase === "dying") return false;

    this.handleEvents(game.press());
    return true;
  }

  private spacePress(): boolean {
    const { game, synth } = this.context;
    synth.ensure();
    if (game.snapshot.phase === "dying") return false;
    this.handleEvents(game.press());
    return true;
  }

  private handleEvents(events: GameEvent[]): void {
    const { game, save, synth } = this.context;
    for (const event of events) {
      switch (event.type) {
        case "runStarted":
          this.context.saveState = save.recordRunStart(new Date());
          break;
        case "gatePassed":
          synth.gateTick(event.streak);
          break;
        case "gemCollected":
          synth.gemPing(event.tier);
          break;
        case "grazed":
          synth.grazePing(event.razor);
          break;
        case "targetBeaten":
          synth.grazePing(true);
          break;
        case "died": {
          synth.pop();
          const result = save.persistResults({
            score: event.death.score,
            bestStreakRun: event.bestStreakRun,
            deathGate: event.death.gate,
            closestGrazeRun: event.closestGrazeRun,
          });
          this.context.saveState = result.state;
          game.setIsNewBest(result.isNewBest);
          break;
        }
      }
    }
  }

  // Test/screenshot hooks, only reachable behind ?dev=1.
  debugStart(): void {
    this.handleEvents(this.context.game.press());
  }

  debugKill(): void {
    const events: GameEvent[] = [];
    this.context.game.devKill(events);
    this.handleEvents(events);
  }
}
