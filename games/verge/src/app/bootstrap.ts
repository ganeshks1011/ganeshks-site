import { RESTART_GUARD_MS } from "../config";
import {
  dailySeed,
  levelSeed,
  randomSeed,
  type Mode,
  type RunRequest,
} from "../core";
import { createGameController, type GameController } from "../game";
import { attachInput } from "../input";
import { Renderer } from "../render";
import { SaveRepository } from "../save";
import { Synth } from "../audio";
import { Hud, shareRun } from "../ui";

// Wiring only: controller, renderer, HUD, input, audio and save
// meet here. Game rules stay in systems/ and game/.

export interface VergeApp {
  game: GameController;
  save: SaveRepository;
  restart(): void;
  home(): void;
}

function parseChallenge(): RunRequest | null {
  const params = new URLSearchParams(window.location.search);
  const seed = params.get("s");
  if (!seed) return null;
  const beat = Number(params.get("beat"));
  const fallTurn = Number(params.get("d"));
  const level = Number(params.get("l"));
  const mode: Mode = params.has("daily")
    ? "daily"
    : params.has("endless")
      ? "endless"
      : "levels";
  return {
    mode,
    level: Number.isFinite(level) && level >= 1
      ? Math.min(100, Math.round(level))
      : 1,
    seed,
    beatScore: Number.isFinite(beat) && beat > 0 ? Math.round(beat) : null,
    fallTurn: Number.isFinite(fallTurn) && fallTurn > 0
      ? Math.round(fallTurn)
      : null,
  };
}

function dateKey(date: Date): string {
  return dailySeed(date).replace("daily-", "");
}

export function bootstrap(): VergeApp {
  const stage = document.getElementById("stage")!;
  const canvas = document.getElementById(
    "gameCanvas") as HTMLCanvasElement;
  const game = createGameController();
  const renderer = new Renderer(canvas);
  const save = new SaveRepository(window.localStorage);
  const synth = new Synth();
  synth.setMuted(save.snapshot.muted);

  let selectedLevel = Math.min(
    save.snapshot.unlockedLevel, save.snapshot.highestLevel);
  let mode: Mode = "levels";
  let endedAtMs = 0;
  let resultRecorded = false;
  let grazeEvents = 0;

  const requestFor = (
    nextMode: Mode,
    level: number,
    freshSeed: boolean,
  ): RunRequest => {
    if (nextMode === "levels") {
      return {
        mode: nextMode, level, seed: levelSeed(level),
        beatScore: null, fallTurn: null,
      };
    }
    if (nextMode === "daily") {
      return {
        mode: nextMode, level: 1, seed: dailySeed(new Date()),
        beatScore: null, fallTurn: null,
      };
    }
    return {
      mode: nextMode,
      level: 1,
      seed: freshSeed ? randomSeed() : game.currentRequest.seed,
      beatScore: null,
      fallTurn: null,
    };
  };

  const load = (request: RunRequest): void => {
    mode = request.mode;
    if (request.mode === "levels") selectedLevel = request.level;
    resultRecorded = false;
    game.loadRun(request);
    renderer.resetCamera();
    hud.showReady(game.snapshot(), save.snapshot, selectedLevel);
    hud.showShareFeedback("");
  };

  const restart = (): void => {
    const current = game.currentRequest;
    // Challenge and daily restarts ride the identical ridge.
    // Endless restarts get a fresh seed. Levels are seeded by
    // level, so a retry is the same ridge to master.
    if (current.beatScore !== null || current.mode !== "endless") {
      load(current);
    } else {
      load(requestFor("endless", 1, true));
    }
    startRun();
  };

  const home = (): void => {
    load(requestFor(mode, selectedLevel, false));
  };

  const startRun = (): void => {
    synth.unlock();
    save.recordGameStarted();
    if (mode === "daily") {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);
      save.recordDailyPlayed(dateKey(today), dateKey(yesterday));
    }
    game.start();
    hud.hidePaused();
    document.getElementById("readyPanel")?.classList.add("is-hidden");
    document.getElementById("gameOverPanel")?.classList.add("is-hidden");
    document.getElementById("completePanel")?.classList.add("is-hidden");
  };

  const hud = new Hud({
    onModeChange: (nextMode) => {
      load(requestFor(nextMode, selectedLevel, true));
    },
    onLevelChange: (delta) => {
      const next = Math.min(
        save.snapshot.unlockedLevel,
        Math.max(1, selectedLevel + delta),
      );
      load(requestFor("levels", next, false));
    },
    onPauseToggle: () => {
      const phase = game.currentPhase;
      if (phase === "playing") {
        game.pause();
        hud.showPaused(game.snapshot());
      } else if (phase === "paused") {
        game.resume();
        hud.hidePaused();
      }
    },
    onMuteToggle: () => {
      const muted = !save.snapshot.muted;
      save.setMuted(muted);
      synth.setMuted(muted);
      hud.setMuted(muted);
    },
    onRestart: restart,
    onShare: () => {
      const result = game.snapshot().result;
      if (!result) return;
      void shareRun(game.currentRequest, result).then((outcome) => {
        hud.showShareFeedback(
          outcome === "copied"
            ? "Challenge copied. Send it to a friend."
            : outcome === "failed"
              ? "Share failed. Copy the address bar link."
              : "");
      });
    },
    onNextLevel: () => {
      const next = Math.min(100, selectedLevel + 1);
      load(requestFor("levels", next, false));
      startRun();
    },
    onHome: home,
    onPlay: () => {
      if (game.currentPhase === "ready") startRun();
    },
  });
  hud.setMuted(save.snapshot.muted);

  game.on((event) => {
    const snapshot = game.snapshot();
    if (event.type === "turn") {
      synth.turn(event.multiplier, event.tier === "perfect");
      if (event.tier === "perfect") {
        renderer.burst(event.at, "#f59e0b", 12);
        renderer.floatText(event.at, "PERFECT", "#c2410c");
      }
    } else if (event.type === "spark") {
      synth.spark();
      renderer.burst(event.at, "#14b8a6", 10);
      renderer.floatText(event.at, `+${event.points}`, "#0f766e");
    } else if (event.type === "graze") {
      renderer.burst(event.at, "#fbbf24", 3);
      grazeEvents += 1;
      if (grazeEvents % 6 === 1) {
        renderer.floatText(event.at, "+Edge", "#b45309");
      }
    } else if (event.type === "portal") {
      synth.portal();
      renderer.burst(event.at, "#14b8a6", 22);
      renderer.floatText(event.at, "PORTAL", "#0f766e");
    } else if (event.type === "levelUp") {
      renderer.floatText(snapshot.ball, `LEVEL ${event.level}`, "#c2410c");
    } else if (event.type === "fell") {
      synth.fall();
      renderer.burst(event.at, "#a83c2a", 18);
      endedAtMs = performance.now();
    } else if (event.type === "finished") {
      synth.finish();
      renderer.burst(snapshot.ball, "#f59e0b", 30);
      endedAtMs = performance.now();
      recordResult();
    }
  });

  const recordResult = (): void => {
    if (resultRecorded) return;
    const snapshot = game.snapshot();
    const result = snapshot.result;
    if (!result) return;
    resultRecorded = true;
    const finishedLevel = result.finished ? snapshot.level : null;
    const outcome = save.recordResult(
      snapshot.mode, result.score, result.level, finishedLevel);
    if (result.finished) {
      hud.showComplete(result, snapshot.level, outcome.unlocked);
    } else {
      hud.showGameOver(
        result,
        save.snapshot.best[snapshot.mode],
        outcome.newBest,
        snapshot.beatScore,
        snapshot.mode === "levels"
          ? `Level ${snapshot.level}`
          : snapshot.mode === "daily"
            ? "Daily"
            : "Endless");
    }
  };

  attachInput(stage, {
    onTap: (nowMs) => {
      synth.unlock();
      const phase = game.currentPhase;
      if (phase === "ready") {
        startRun();
        return;
      }
      if (phase === "playing") {
        game.tap(nowMs);
        return;
      }
      if ((phase === "gameover" || phase === "complete")
        && nowMs - endedAtMs > RESTART_GUARD_MS) {
        restart();
      }
      // Paused, falling and the restart guard window swallow taps:
      // a resume tap or death tap must never turn or restart.
    },
    onPauseToggle: () => {
      const phase = game.currentPhase;
      if (phase === "playing") {
        game.pause();
        hud.showPaused(game.snapshot());
      } else if (phase === "paused") {
        game.resume();
        hud.hidePaused();
      }
    },
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && game.currentPhase === "playing") {
      game.pause();
      hud.showPaused(game.snapshot());
    }
  });
  window.addEventListener("blur", () => {
    if (game.currentPhase === "playing") {
      game.pause();
      hud.showPaused(game.snapshot());
    }
  });
  window.addEventListener("resize", () => renderer.resize());

  const challenge = parseChallenge();
  load(challenge ?? requestFor("levels", selectedLevel, false));

  let lastMs = performance.now();
  const frame = (nowMs: number): void => {
    const dt = Math.min(0.05, (nowMs - lastMs) / 1000);
    lastMs = nowMs;
    const before = game.currentPhase;
    game.update(dt);
    const snapshot = game.snapshot();
    if (before === "falling" && snapshot.phase === "gameover") {
      recordResult();
    }
    renderer.draw(snapshot, dt, nowMs / 1000);
    hud.updateHud(snapshot);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  return { game, save, restart, home };
}
