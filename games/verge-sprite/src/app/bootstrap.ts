import {
  DISTANCE_THEMES, RESTART_GUARD_MS, mixHex, paletteForLevel,
} from "../config";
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
import {
  Hud,
  mascotStateForLoss,
  mascotStateForScore,
  pickMascotLine,
  shareRun,
  type BestContext,
  type MascotState,
} from "../ui";
import {
  AutoplayBot, isSkidTurn, modifierDefinition,
} from "../systems";

// Wiring only: controller, renderer, HUD, input, audio and save
// meet here. Game rules stay in systems/ and game/.

export interface VergeApp {
  game: GameController;
  save: SaveRepository;
  renderer: Renderer;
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

function vibrate(pattern: number): void {
  if ("vibrate" in navigator) navigator.vibrate(pattern);
}

const TOAST_COLORS: Record<string, string> = {
  sparks: "#e8b34b", narrow: "#c05a3a", slick: "#7fb3c8",
  tempo: "#e8b34b", crumbling: "#a8763e", wind: "#8fb8c9",
  fork: "#c05a3a", sliding: "#2a9d8f", portal: "#2a9d8f",
  lantern: "#eec25a",
};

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
  let paletteLevel = -1;
  // ?auto=1 autoplay for screenshot evidence (Ganesh
  // 2026-12-29): bot plays, saves/bests never touched.
  const autoParams = new URLSearchParams(window.location.search);
  const autoplay = autoParams.has("auto")
    ? new AutoplayBot(autoParams.get("s") ?? "auto-1")
    : null;
  let mascotState: MascotState = "encourage";
  let mascotLineIndex = Math.floor(Math.random() * 6);
  let mascotHalfwayShown = false;
  let lastGrazeLabelGameSec = -Infinity;
  let lastGrazeBonusGameSec = -Infinity;

  const setMascot = (state: MascotState, speak: boolean): void => {
    mascotState = state;
    mascotLineIndex += 1;
    renderer.setRiderState(state);
    hud.setMascot(
      state, speak ? pickMascotLine(state, mascotLineIndex) : undefined);
  };

  // DOM colours follow the biome palette so dark decades stay
  // readable; CSS transitions cross-fade them.
  const applyPaletteVars = (level: number): void => {
    if (level === paletteLevel) return;
    paletteLevel = level;
    const palette = paletteForLevel(level);
    const root = document.documentElement.style;
    root.setProperty("--paper", palette.paper);
    root.setProperty("--ink", palette.ink);
    root.setProperty("--accent", palette.accent);
    root.setProperty("--amber", palette.edgeLine);
    root.setProperty(
      "--card", mixHex(palette.paper, palette.ink, 0.04));
    root.setProperty("--hairline", `${palette.ink}2e`);
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", palette.paper);
  };

  const bestContext = (): BestContext => {
    const snapshot = game.snapshot();
    if (snapshot.beatScore !== null) {
      return { label: "Beat", value: snapshot.beatScore };
    }
    if (snapshot.mode === "levels") {
      return {
        label: "Best",
        value: save.snapshot.levelBest[String(snapshot.level)] ?? 0,
      };
    }
    return { label: "Best", value: save.snapshot.best[snapshot.mode] };
  };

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
    applyPaletteVars(game.snapshot().difficultyLevel);
    mascotHalfwayShown = false;
    setMascot("encourage", false);
    hud.showReady(
      game.snapshot(), save.snapshot, selectedLevel, bestContext());
    hud.showShareFeedback("");
  };

  const restart = (): void => {
    const current = game.currentRequest;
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
    if (!autoplay) {
      save.recordGameStarted();
      save.markHintSeen();
    }
    if (!autoplay && mode === "daily") {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);
      save.recordDailyPlayed(dateKey(today), dateKey(yesterday));
    }
    game.start();
    setMascot("encourage", false);
    hud.hidePaused();
    document.getElementById("readyPanel")?.classList.add("is-hidden");
    document.getElementById("gameOverPanel")?.classList.add("is-hidden");
    document.getElementById("completePanel")?.classList.add("is-hidden");
  };

  // vs2: the ~700ms restart guard also covers the card
  // buttons, not only stage taps, so the death tap landing
  // where Ride again rises cannot restart (house pattern).
  // Pause-menu restart is not an ended phase and stays fast.
  const endedGuardActive = (): boolean =>
    (game.currentPhase === "gameover"
      || game.currentPhase === "complete")
    && performance.now() - endedAtMs <= RESTART_GUARD_MS;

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
        synth.setRolling(0);
        hud.showPaused(game.snapshot());
        hud.updateHud(game.snapshot(), bestContext());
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
    onRestart: () => {
      if (!endedGuardActive()) restart();
    },
    onShare: () => {
      if (endedGuardActive()) return;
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
      if (endedGuardActive()) return;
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
      if (isSkidTurn(snapshot.speed, event.tier)) synth.skid();
      else synth.turn(event.tier);
      renderer.onTurn(
        event.tier, event.at, event.heading, snapshot.speed);
      if (event.tier === "perfect") {
        hud.popScore();
        // vs2: named feedback at the rider, readable ~0.9s
        // (reviewer P1: perfect was invisible in its shot).
        renderer.floatText(
          event.at,
          event.streak > 1
            ? `Perfect x${event.streak} +${event.bonus}`
            : `Perfect +${event.bonus}`,
          "#b44a24", 1.15);
        vibrate(10);
      }
    } else if (event.type === "star") {
      synth.star(event.corner);
      renderer.burst(event.at, "#f2c14e", event.corner ? 16 : 9);
      renderer.onStar();
      renderer.floatText(
        event.at, `+${event.points}`,
        event.corner ? "#b44a24" : "#8a6d1f");
    } else if (event.type === "graze") {
      synth.graze();
      renderer.grazeSparks(event.at, event.side);
      // Throttled label on the game clock (wall clock let an
      // unpaid label replace "Graze +1" under slow frames).
      // A paid graze second always labels, with its points,
      // and suppresses unpaid labels for 1.4 game-seconds.
      const gameSec = snapshot.timeSeconds;
      if (event.bonus > 0) lastGrazeBonusGameSec = gameSec;
      if (event.bonus > 0
        || (gameSec - lastGrazeLabelGameSec > 1.4
          && gameSec - lastGrazeBonusGameSec > 1.4)) {
        lastGrazeLabelGameSec = gameSec;
        renderer.floatText(
          event.at,
          event.bonus > 0
            ? (event.streak > 1
              ? `Graze x${event.streak} +${event.bonus}`
              : `Graze +${event.bonus}`)
            : "Graze",
          "#8a6d1f", 1.0);
      }
    } else if (event.type === "portal") {
      synth.portal();
      renderer.burst(event.at, "#2a9d8f", 22);
    } else if (event.type === "distanceMilestone") {
      const theme = DISTANCE_THEMES[event.themeIndex]!;
      hud.showToast(`${event.metres}m`, theme.curbTop);
      synth.star(true);
    } else if (event.type === "levelUp") {
      applyPaletteVars(event.level);
    } else if (event.type === "fell") {
      setMascot(
        mascotStateForLoss(snapshot.score, snapshot.mode), true);
      synth.fall();
      renderer.burst(event.at, "#a8503a", 16);
      vibrate(35);
      // Guard clock starts when the card rises
      // (recordResult), not at the fall: the death tap
      // lands on the card, ~650ms after the fall begins.
    } else if (event.type === "finished") {
      // vs2: finishing always celebrates (pose + line), even
      // under the score threshold (reviewer P0: celebrate
      // pose was never seen on the complete card).
      setMascot("celebrate", true);
      synth.finish();
      renderer.onFinish(snapshot.ball);
      vibrate(20);
      endedAtMs = performance.now();
      recordResult();
    }
  });

  const recordResult = (): void => {
    if (resultRecorded) return;
    endedAtMs = performance.now();
    const snapshot = game.snapshot();
    const result = snapshot.result;
    if (!result) return;
    resultRecorded = true;
    const finishedLevel = result.finished ? snapshot.level : null;
    const previousBest = bestContext().value;
    // Autoplay shows the card but never writes the save.
    const outcome = autoplay
      ? { unlocked: save.snapshot.unlockedLevel }
      : save.recordResult(
        snapshot.mode, result.score, result.level, finishedLevel);
    const newBest = !autoplay && snapshot.beatScore === null
      && previousBest > 0 && result.score > previousBest;
    if (result.finished) {
      hud.showComplete(result, snapshot.level, outcome.unlocked);
    } else {
      hud.showGameOver(
        result,
        bestContext().value,
        newBest,
        snapshot.beatScore,
        snapshot.mode === "levels"
          ? `Level ${snapshot.level}`
          : snapshot.mode === "daily"
            ? "Daily"
            : "Endless",
        snapshot.trace);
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
        game.tap();
        return;
      }
      if ((phase === "gameover" || phase === "complete")
        && nowMs - endedAtMs > RESTART_GUARD_MS) {
        restart();
      }
    },
    onPauseToggle: () => {
      const phase = game.currentPhase;
      if (phase === "playing") {
        game.pause();
        synth.setRolling(0);
        hud.showPaused(game.snapshot());
        hud.updateHud(game.snapshot(), bestContext());
      } else if (phase === "paused") {
        game.resume();
        hud.hidePaused();
      }
    },
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && game.currentPhase === "playing") {
      game.pause();
      synth.setRolling(0);
      hud.showPaused(game.snapshot());
      hud.updateHud(game.snapshot(), bestContext());
    }
  });
  window.addEventListener("blur", () => {
    if (game.currentPhase === "playing") {
      game.pause();
      synth.setRolling(0);
      hud.showPaused(game.snapshot());
      hud.updateHud(game.snapshot(), bestContext());
    }
  });
  window.addEventListener("resize", () => renderer.resize());

  const challenge = parseChallenge();
  if (autoplay) {
    load({
      mode: "endless", level: 1,
      seed: autoParams.get("s") ?? "auto-1",
      beatScore: null, fallTurn: null,
    });
  } else {
    load(challenge ?? requestFor("levels", selectedLevel, false));
  }

  // First-encounter modifier toast: icon colour plus at most
  // three words, once ever per modifier, persisted in the save.
  const checkModifierToast = (): void => {
    const snapshot = game.snapshot();
    if (snapshot.phase !== "playing") return;
    for (let i = snapshot.segmentIndex + 1;
      i <= snapshot.segmentIndex + 2; i += 1) {
      const segment = snapshot.track.segments[i];
      if (!segment?.modifier) continue;
      if (save.snapshot.seenModifiers.includes(segment.modifier)) {
        continue;
      }
      const definition = modifierDefinition(segment.modifier);
      hud.showToast(
        definition.label, TOAST_COLORS[segment.modifier] ?? "#e8b34b");
      if (!autoplay) save.markModifierSeen(segment.modifier);
      return;
    }
  };

  let lastMs = performance.now();
  let lastScoreShown = -1;
  // Fixed-timestep simulation (v27 smoothness): game state
  // advances in exact 1/120s steps from an accumulator, so
  // motion per real second is identical at 60Hz, 120Hz and
  // under frame hitches; variable dt made speed and camera
  // lag breathe with frame rate. Frame time is clamped to
  // 100ms so a hitch slows briefly instead of teleporting.
  const STEP_SECONDS = 1 / 120;
  let accumulator = 0;
  const frame = (nowMs: number): void => {
    const dt = Math.min(0.1, Math.max(0, (nowMs - lastMs) / 1000));
    lastMs = nowMs;
    const before = game.currentPhase;
    if (autoplay && before === "ready") startRun();
    else if (autoplay
      && (before === "gameover" || before === "complete")
      && nowMs - endedAtMs > RESTART_GUARD_MS + 100) restart();
    accumulator += dt;
    while (accumulator >= STEP_SECONDS) {
      // Bot drives the same paths a player does, checked per
      // simulation step: tap to turn, Ride again after the
      // guard. Restart direction is exercised every death.
      if (autoplay && game.currentPhase === "playing"
        && autoplay.shouldTap(game.snapshot())) game.tap();
      game.update(STEP_SECONDS);
      accumulator -= STEP_SECONDS;
    }
    const snapshot = game.snapshot();
    if (before === "falling" && snapshot.phase === "gameover") {
      recordResult();
    }
    checkModifierToast();
    if (snapshot.phase === "playing") {
      const nextState = mascotStateForScore(
        snapshot.score, snapshot.mode);
      if (nextState !== mascotState
        && (nextState === "motivate" || nextState === "celebrate")) {
        // v26 declutter: bubble only on celebrate, not motivate.
        setMascot(nextState, nextState === "celebrate");
        if (nextState === "celebrate") {
          renderer.burst(snapshot.ball, "#f2c14e", 24);
        }
      } else if (!mascotHalfwayShown && snapshot.progress >= 0.5) {
        mascotHalfwayShown = true;
      }
    }
    synth.setRolling(
      snapshot.phase === "playing" ? snapshot.speed : 0);
    if (snapshot.phase === "playing"
      && snapshot.score !== lastScoreShown) {
      lastScoreShown = snapshot.score;
      hud.popScore();
    }
    renderer.draw(snapshot, dt, nowMs / 1000);
    hud.positionBubble(renderer.riderBubbleAnchor());
    hud.updateHud(snapshot, bestContext());
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  return { game, save, renderer, restart, home };
}
