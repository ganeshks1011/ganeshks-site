import type { Mode } from "../core";
import type { GameSnapshot, RunResult } from "../game";
import type { SaveState } from "../save";
import { MODIFIER_REGISTRY, modifierDefinition } from "../systems";

// DOM HUD and panels. Props in, events out through callbacks the
// app layer supplies. Icons over text; words only where an icon
// cannot carry the meaning.

export interface HudCallbacks {
  onModeChange(mode: Mode): void;
  onLevelChange(level: number): void;
  onPauseToggle(): void;
  onMuteToggle(): void;
  onRestart(): void;
  onShare(): void;
  onNextLevel(): void;
  onHome(): void;
  onPlay(): void;
}

function breakdownText(result: RunResult): string {
  const parts = result.breakdown;
  return `Distance ${parts.distance} + Turn bonus ${parts.turns} + `
    + `Edge ${parts.graze} + Sparks ${parts.sparks}`
    + (parts.bonus > 0
      ? ` + ${result.finished ? "Finish bonus" : "Bonus"} ${parts.bonus}`
      : "");
}

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) throw new Error(`Missing element #${id}`);
  return found as T;
}

export class Hud {
  private score = element("score");
  private scoreWrap = element("scoreWrap");
  private comboPill = element("comboPill");
  private levelLabel = element("levelLabel");
  private progressBar = element("progressBar");
  private beatPill = element("beatPill");
  private readyPanel = element("readyPanel");
  private pausedPanel = element("pausedPanel");
  private gameOverPanel = element("gameOverPanel");
  private completePanel = element("completePanel");
  private pauseButton = element<HTMLButtonElement>("pauseButton");
  private muteButton = element<HTMLButtonElement>("muteButton");
  private modeButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-mode]"));
  private levelValue = element("levelValue");
  private levelDown = element<HTMLButtonElement>("levelDown");
  private levelUp = element<HTMLButtonElement>("levelUp");
  private levelStepper = element("levelStepper");
  private bestLine = element("bestLine");
  private challengeLine = element("challengeLine");
  private liveRegion = element("liveRegion");
  private brand = element("brand");
  private playButton = element<HTMLButtonElement>("playButton");
  private howCard = element("howCard");
  private modifierLine = element("modifierLine");
  private lastAnnouncedScore = -1;

  constructor(private callbacks: HudCallbacks) {
    for (const button of this.modeButtons) {
      button.addEventListener("click", () => {
        this.callbacks.onModeChange(button.dataset.mode as Mode);
      });
    }
    this.levelDown.addEventListener("click", () => {
      this.callbacks.onLevelChange(-1);
    });
    this.levelUp.addEventListener("click", () => {
      this.callbacks.onLevelChange(1);
    });
    this.pauseButton.addEventListener("click", () => {
      this.callbacks.onPauseToggle();
    });
    this.muteButton.addEventListener("click", () => {
      this.callbacks.onMuteToggle();
    });
    element("restartButton").addEventListener("click", () => {
      this.callbacks.onRestart();
    });
    element("shareButton").addEventListener("click", () => {
      this.callbacks.onShare();
    });
    element("resumeButton").addEventListener("click", () => {
      this.callbacks.onPauseToggle();
    });
    element("pauseRestartButton").addEventListener("click", () => {
      this.callbacks.onRestart();
    });
    element("pauseHomeButton").addEventListener("click", () => {
      this.callbacks.onHome();
    });
    element("nextLevelButton").addEventListener("click", () => {
      this.callbacks.onNextLevel();
    });
    element("completeShareButton").addEventListener("click", () => {
      this.callbacks.onShare();
    });
    element("completeHomeButton").addEventListener("click", () => {
      this.callbacks.onHome();
    });
    element("gameOverHomeButton").addEventListener("click", () => {
      this.callbacks.onHome();
    });
    this.playButton.addEventListener("click", () => {
      this.callbacks.onPlay();
    });
  }

  setMuted(muted: boolean): void {
    this.muteButton.classList.toggle("is-muted", muted);
    this.muteButton.setAttribute("aria-pressed", String(muted));
    this.muteButton.setAttribute(
      "aria-label", muted ? "Unmute sound" : "Mute sound");
  }

  showReady(
    snapshot: GameSnapshot,
    save: SaveState,
    selectedLevel: number,
  ): void {
    this.readyPanel.classList.remove("is-hidden");
    this.pausedPanel.classList.add("is-hidden");
    this.gameOverPanel.classList.add("is-hidden");
    this.completePanel.classList.add("is-hidden");
    this.pauseButton.classList.add("is-hidden");
    for (const button of this.modeButtons) {
      const active = button.dataset.mode === snapshot.mode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    }
    const isChallenge = snapshot.beatScore !== null;
    document.getElementById("modeSwitch")?.classList.toggle(
      "is-hidden", isChallenge);
    this.levelStepper.classList.toggle(
      "is-hidden", snapshot.mode !== "levels" || isChallenge);
    this.howCard.classList.toggle(
      "is-hidden", save.gamesPlayed > 0 || isChallenge);
    this.playButton.textContent = snapshot.mode === "levels"
      ? `Play Level ${selectedLevel}`
      : snapshot.mode === "daily"
        ? "Play Daily"
        : "Play Endless";
    const newModifier = MODIFIER_REGISTRY.find(
      (entry) => entry.unlockLevel === selectedLevel);
    if (isChallenge) {
      // Legend is set below with the challenge target.
    } else if (snapshot.mode === "levels" && newModifier) {
      this.modifierLine.textContent = `New: ${newModifier.label}`;
      this.modifierLine.classList.remove("is-hidden");
    } else {
      this.modifierLine.classList.add("is-hidden");
    }
    this.levelValue.textContent = `Level ${selectedLevel} of 100`;
    this.levelDown.disabled = selectedLevel <= 1;
    this.levelUp.disabled = selectedLevel >= save.unlockedLevel;
    const best = save.best[snapshot.mode];
    if (snapshot.beatScore !== null) {
      this.bestLine.textContent = `Target ${snapshot.beatScore}`;
      const seen = new Set<string>();
      const rows: Array<{ swatch: string; text: string }> = [
        { swatch: "tap", text: "Tap to turn the ember" },
      ];
      for (const segment of snapshot.track.segments.slice(0, 16)) {
        if (segment.modifier && !seen.has(segment.modifier)) {
          seen.add(segment.modifier);
          const definition = modifierDefinition(segment.modifier);
          rows.push({
            swatch: segment.modifier,
            text: `${definition.label}: ${definition.rule}`,
          });
        }
        if (rows.length >= 4) break;
      }
      if (snapshot.fallTurnFlag !== null) {
        rows.push({
          swatch: "flag",
          text: "Flag: where the sender fell",
        });
      }
      this.modifierLine.replaceChildren(
        ...rows.map((row) => {
          const line = document.createElement("span");
          line.className = "legend-row";
          const swatch = document.createElement("span");
          swatch.className = `legend-swatch swatch-${row.swatch}`;
          const label = document.createElement("span");
          label.textContent = row.text;
          line.append(swatch, label);
          return line;
        }));
      this.modifierLine.classList.remove("is-hidden");
      this.challengeLine.textContent = snapshot.mode === "levels"
        ? `Challenge · Level ${snapshot.level}`
        : "Challenge ridge";
      this.challengeLine.classList.remove("is-hidden");
    } else {
      this.bestLine.textContent = snapshot.mode === "daily"
        ? `Best ${best} · Streak ${save.dailyStreak}`
        : `Best ${best} · Highest level ${save.highestLevel}`;
      this.challengeLine.classList.add("is-hidden");
    }
    this.updateHud(snapshot);
  }

  updateHud(snapshot: GameSnapshot): void {
    this.score.textContent = String(snapshot.score);
    const showScore = snapshot.phase === "playing"
      || snapshot.phase === "falling";
    this.scoreWrap.classList.toggle("is-hidden", !showScore);
    const multiplier = snapshot.combo.multiplier;
    this.comboPill.textContent = `x${multiplier}`;
    this.comboPill.classList.toggle("is-hidden", multiplier <= 1);
    this.levelLabel.textContent = snapshot.mode === "levels"
      ? `L${snapshot.level}`
      : `L${snapshot.difficultyLevel}`;
    this.progressBar.style.width = `${Math.round(snapshot.progress * 100)}%`;
    this.brand.classList.toggle(
      "is-hidden", snapshot.phase !== "ready");
    this.levelLabel.classList.toggle(
      "is-hidden", snapshot.phase === "ready");
    if (snapshot.beatScore !== null && snapshot.phase === "playing") {
      this.beatPill.textContent =
        `${snapshot.score} / ${snapshot.beatScore}`;
      this.beatPill.classList.remove("is-hidden");
    } else {
      this.beatPill.classList.add("is-hidden");
    }
    const playing = snapshot.phase === "playing";
    this.pauseButton.classList.toggle("is-hidden", !playing);
    const modal = snapshot.phase === "paused"
      || snapshot.phase === "gameover" || snapshot.phase === "complete";
    document.getElementById("hudActions")?.classList.toggle(
      "is-hidden", modal);
    this.pauseButton.classList.toggle(
      "is-paused", snapshot.phase === "paused");
    if (snapshot.phase === "playing"
      && snapshot.score !== this.lastAnnouncedScore
      && snapshot.score % 100 === 0 && snapshot.score > 0) {
      this.lastAnnouncedScore = snapshot.score;
      this.liveRegion.textContent = `Score ${snapshot.score}`;
    }
  }

  showPaused(snapshot: GameSnapshot): void {
    this.pausedPanel.classList.remove("is-hidden");
    element("pauseScore").textContent = String(snapshot.score);
    this.updateHud(snapshot);
  }

  hidePaused(): void {
    this.pausedPanel.classList.add("is-hidden");
  }

  showGameOver(
    result: RunResult,
    best: number,
    newBest: boolean,
    beatScore: number | null = null,
    modeLabel: string = "",
  ): void {
    this.readyPanel.classList.add("is-hidden");
    this.pausedPanel.classList.add("is-hidden");
    this.completePanel.classList.add("is-hidden");
    this.gameOverPanel.classList.remove("is-hidden");
    element("finalScore").textContent = String(result.score);
    if (beatScore !== null) {
      element("finalFeedback").textContent = result.score > beatScore
        ? `${result.score} / ${beatScore} · Challenge beaten`
        : `${result.score} / ${beatScore} · Challenge missed`;
      element("finalDetail").textContent =
        `Turn tap: ${result.feedback}`;
    } else {
      element("finalFeedback").textContent = "Off the edge";
      element("finalDetail").textContent =
        result.feedback === "Off the edge"
          ? ""
          : `Turn tap: ${result.feedback}`;
    }
    element("finalBreakdown").textContent = breakdownText(result);
    element("finalStats").textContent =
      `Level ${result.level} · Turns taken ${result.fallTurn} · `
      + `${result.perfects} Perfects · ${result.sparks} sparks`;
    element("finalBest").textContent = beatScore !== null
      ? ""
      : newBest
        ? `New best${modeLabel ? ` on ${modeLabel}` : ""}`
        : `Best ${best}`;
    this.liveRegion.textContent =
      `Game over. Score ${result.score}. ${result.feedback}.`;
  }

  showComplete(
    result: RunResult,
    level: number,
    unlocked: number | null,
  ): void {
    this.readyPanel.classList.add("is-hidden");
    this.pausedPanel.classList.add("is-hidden");
    this.gameOverPanel.classList.add("is-hidden");
    this.completePanel.classList.remove("is-hidden");
    element("completeTitle").textContent = `Level ${level} complete`;
    element("completeScore").textContent = String(result.score);
    element("completeStats").textContent =
      `Turns taken ${result.turns} · ${result.perfects} Perfects`
      + ` · ${result.sparks} sparks`;
    element("completeBreakdown").textContent = breakdownText(result);
    element("completeUnlock").textContent = unlocked !== null
      ? `Level ${unlocked} unlocked`
      : "";
    element<HTMLButtonElement>("nextLevelButton").disabled = level >= 100;
    this.liveRegion.textContent =
      `Level ${level} complete. Score ${result.score}.`;
  }

  showShareFeedback(message: string): void {
    for (const id of ["shareFeedback", "completeShareFeedback"]) {
      const node = document.getElementById(id);
      if (node) node.textContent = message;
    }
  }
}
