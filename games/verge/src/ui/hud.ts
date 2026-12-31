import {
  DECADE_PALETTES,
  paletteForLevel,
} from "../config";
import type { Mode, Vec } from "../core";
import type { GameSnapshot, RunResult } from "../game";
import type { SaveState } from "../save";
import { MODIFIER_REGISTRY, modifierDefinition } from "../systems";
import type { MascotState } from "./mascot";

// DOM HUD and panels. Props in, events out through callbacks the
// app layer supplies. Icons over text; the score and Best are the
// only numbers in play, tiers are never named.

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
  onAutoplayToggle(): void;
}

export interface BestContext {
  label: string;
  value: number;
}

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) throw new Error(`Missing element #${id}`);
  return found as T;
}

// Legend chips mirror the in-world badges: same dark disc,
// same glyph, same unique colour per modifier.
const MODIFIER_GLYPHS: Record<string, { glyph: string; color: string }> = {
  tap: { glyph: "\u25cf", color: "#e8930c" },
  sparks: { glyph: "\u2605", color: "#e8b34b" },
  narrow: { glyph: "><", color: "#e06a4a" },
  slick: { glyph: "\u224b", color: "#5b9bd5" },
  tempo: { glyph: "\u00bb", color: "#f0a832" },
  crumbling: { glyph: "\u2301", color: "#c49a6c" },
  wind: { glyph: "\u2261", color: "#cfe8f2" },
  fork: { glyph: "Y", color: "#d98a3d" },
  sliding: { glyph: "\u2194", color: "#2a9d8f" },
  portal: { glyph: "\u25ce", color: "#9a8fe0" },
  lantern: { glyph: "\u263e", color: "#f2d06b" },
  flag: { glyph: "\u2691", color: "#e06a4a" },
};

function legendSwatch(kind: string): HTMLSpanElement {
  const swatch = document.createElement("span");
  swatch.className = "legend-swatch";
  const entry = MODIFIER_GLYPHS[kind];
  if (entry) {
    swatch.style.color = entry.color;
    if (kind === "crumbling") {
      // Same branching crack as the in-world badge; a text
      // glyph rendered as an illegible speck at this size.
      swatch.innerHTML = '<svg viewBox="-10 -10 20 20" width="17" '
        + 'height="17" aria-hidden="true"><path d="M-8 -5 L-2 -1 '
        + 'L-4 6 M-2 -1 L3 2 L2 7 M3 2 L8 -3" fill="none" '
        + 'stroke="currentColor" stroke-width="2.2" '
        + 'stroke-linecap="round" stroke-linejoin="round"/></svg>';
    } else {
      swatch.textContent = entry.glyph;
    }
  }
  return swatch;
}

const ICONS = {
  trophy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5H4a3 3 0 0 0 3.2 4M17 5h3a3 3 0 0 1-3.2 4M12 14v3M8.5 20h7M12 17l-2 3h4z" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  turn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 L12 12 L19 5" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="2.4"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke-width="2.1"/><path d="M12 7.5V12l3 2" fill="none" stroke-width="2.1" stroke-linecap="round"/></svg>',
};

export class Hud {
  private score = element("score");
  private scoreWrap = element("scoreWrap");
  private bestPlay = element("bestPlay");
  private distancePlay = element("distancePlay");
  private progressBar = element("progressBar");
  private readyPanel = element("readyPanel");
  private pausedPanel = element("pausedPanel");
  private gameOverPanel = element("gameOverPanel");
  private completePanel = element("completePanel");
  private pauseButton = element<HTMLButtonElement>("pauseButton");
  private muteButton = element<HTMLButtonElement>("muteButton");
  private autoButton = element<HTMLButtonElement>("autoButton");
  private modeButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-mode]"));
  private levelDown = element<HTMLButtonElement>("levelDown");
  private levelUp = element<HTMLButtonElement>("levelUp");
  private bestLine = element("bestLine");
  private challengeLine = element("challengeLine");
  private hintLine = element("hintLine");
  private liveRegion = element("liveRegion");
  private playButton = element<HTMLButtonElement>("playButton");
  private modifierLine = element("modifierLine");
  private toast = element("modifierToast");
  private toastTimer = 0;
  private lastAnnouncedScore = -1;
  private hudCache = new Map<string, string>();
  private bubbleWidth = 0;
  private reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)").matches;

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
    this.autoButton.addEventListener("click", () => {
      this.callbacks.onAutoplayToggle();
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
    element("gameOverDailyButton").addEventListener("click", () => {
      this.callbacks.onModeChange("daily");
    });
    element("gameOverLevelsButton").addEventListener("click", () => {
      this.callbacks.onModeChange("levels");
    });
    this.playButton.addEventListener("click", () => {
      this.callbacks.onPlay();
    });
    const infoButton = element<HTMLButtonElement>("finalInfoButton");
    infoButton.addEventListener("click", () => {
      const detail = element("finalDetail");
      const open = detail.classList.toggle("is-hidden");
      infoButton.setAttribute("aria-expanded", String(!open));
    });
    this.buildLevelDots();
  }

  private buildLevelDots(): void {
    const dots = element("levelDots");
    for (let level = 1; level <= 100; level += 1) {
      const dot = document.createElement("span");
      dot.className = "dot";
      dot.dataset.level = String(level);
      const decade = Math.floor((level - 1) / 10);
      dot.style.setProperty(
        "--dot-color", DECADE_PALETTES[decade]!.ribbonSideNear);
      dots.append(dot);
    }
  }

  setAutoplay(on: boolean): void {
    this.autoButton.classList.toggle("is-on", on);
    this.autoButton.setAttribute("aria-pressed", String(on));
    this.autoButton.setAttribute(
      "aria-label", on
        ? "Autoplay on. Cookie is riding by himself. "
          + "Tap the road or this button to take over"
        : "Autoplay off. Turn on and Cookie rides by himself");
  }

  setMuted(muted: boolean): void {
    this.muteButton.classList.toggle("is-muted", muted);
    this.muteButton.setAttribute("aria-pressed", String(muted));
    this.muteButton.setAttribute(
      "aria-label", muted ? "Unmute sound" : "Mute sound");
  }

  private mascotBubble = element("mascotBubble");
  private bubbleTimer = 0;

  // One bear only in v3: the rider. The commentator mascot is
  // gone; its lines now speak from a bubble above the rider,
  // positioned every frame from the renderer's anchor.
  setMascot(state: MascotState, line?: string): void {
    document.body.dataset.riderState = state;
    if (line) {
      window.clearTimeout(this.bubbleTimer);
      const show = (): void => {
        this.mascotBubble.textContent = line;
        this.mascotBubble.classList.remove("is-hidden");
        this.bubbleWidth = this.mascotBubble.offsetWidth;
        this.bubbleTimer = window.setTimeout(() => {
          this.mascotBubble.classList.add("is-hidden");
        }, state === "sad" ? 6500
          : state === "celebrate" ? 3200 : 1800);
      };
      // Sad line waits for the fall to settle; a bubble mid-tumble
      // reads as a bug (reviewer P1).
      if (state === "sad") {
        this.mascotBubble.classList.add("is-hidden");
        this.bubbleTimer = window.setTimeout(show, 850);
      } else {
        show();
      }
    }
  }

  positionBubble(anchor: { x: number; y: number }): void {
    if (this.mascotBubble.classList.contains("is-hidden")) return;
    const width = this.bubbleWidth || this.mascotBubble.offsetWidth;
    // Anchor is in stage coordinates; clamp inside the play
    // column, which is letterboxed narrower than the window
    // on desktop (v34).
    const columnWidth =
      this.mascotBubble.parentElement?.clientWidth
      ?? window.innerWidth;
    const x = Math.min(
      columnWidth - width - 10,
      Math.max(10, anchor.x - width / 2));
    const y = Math.max(64, anchor.y - 44);
    this.mascotBubble.style.transform =
      `translate(${x}px, ${y}px)`;
  }

  popScore(): void {
    if (this.reducedMotion) return;
    this.score.classList.remove("is-pop");
    void this.score.offsetWidth;
    this.score.classList.add("is-pop");
  }

  showToast(text: string, color: string): void {
    this.toast.replaceChildren();
    const dot = document.createElement("span");
    dot.className = "toast-dot";
    dot.style.background = color;
    const label = document.createElement("span");
    label.textContent = text;
    this.toast.append(dot, label);
    this.toast.classList.remove("is-hidden");
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toast.classList.add("is-hidden");
    }, 1800);
  }

  showReady(
    snapshot: GameSnapshot,
    save: SaveState,
    selectedLevel: number,
    best: BestContext,
  ): void {
    this.readyPanel.classList.remove("is-hidden");
    this.pausedPanel.classList.add("is-hidden");
    this.gameOverPanel.classList.add("is-hidden");
    this.completePanel.classList.add("is-hidden");
    this.pauseButton.classList.add("is-hidden");
    this.muteButton.classList.remove("is-hidden");
    for (const button of this.modeButtons) {
      const active = button.dataset.mode === snapshot.mode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    }
    const isChallenge = snapshot.beatScore !== null;
    document.getElementById("modeSwitch")?.classList.toggle(
      "is-hidden", isChallenge);
    const showStepper = snapshot.mode === "levels" && !isChallenge;
    this.levelDown.classList.toggle("is-hidden", !showStepper);
    this.levelUp.classList.toggle("is-hidden", !showStepper);
    this.hintLine.classList.toggle(
      "is-hidden", save.seenHint || isChallenge);
    this.playButton.textContent = snapshot.mode === "levels"
      ? `Play ${selectedLevel}`
      : snapshot.mode === "daily"
        ? "Play Daily"
        : "Play Endless";
    this.levelDown.disabled = selectedLevel <= 1;
    this.levelUp.disabled = selectedLevel >= save.unlockedLevel;
    this.bestLine.innerHTML = `${ICONS.trophy}<span>${best.value}</span>`;
    this.bestLine.classList.toggle(
      "is-hidden", best.value <= 0 && !isChallenge);
    this.bestLine.setAttribute(
      "aria-label", `${best.label} ${best.value}`);

    if (isChallenge) {
      const seen = new Set<string>();
      const rows: Array<{ swatch: string; text: string }> = [
        { swatch: "tap", text: "Tap to turn Cookie" },
        { swatch: "sparks", text: "Stars score. Corner stars score 4" },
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
        if (rows.length >= 5) break;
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
          const swatch = legendSwatch(row.swatch);
          const label = document.createElement("span");
          label.textContent = row.text;
          line.append(swatch, label);
          return line;
        }));
      this.modifierLine.classList.remove("is-hidden");
      this.challengeLine.textContent = snapshot.mode === "levels"
        ? `Challenge · Level ${snapshot.level} · Beat ${snapshot.beatScore}`
        : `Challenge ridge · Beat ${snapshot.beatScore}`;
      this.challengeLine.classList.remove("is-hidden");
    } else if (snapshot.mode === "levels") {
      // Telegraph every surprise on this ridge before the run:
      // swatch matches the in-world badge, label names it.
      // Once-ever toasts alone left returning players guessing.
      const seen = new Set<string>();
      const chips: Array<{ swatch: string; text: string }> = [];
      for (const segment of snapshot.track.segments.slice(0, 24)) {
        if (!segment.modifier || segment.modifier === "sparks"
          || seen.has(segment.modifier)) continue;
        seen.add(segment.modifier);
        const definition = modifierDefinition(segment.modifier);
        chips.push({
          swatch: segment.modifier,
          text: definition.unlockLevel === selectedLevel
            ? `New: ${definition.label}, ${definition.rule}`
            : `${definition.label}, ${definition.rule}`,
        });
        if (chips.length >= 3) break;
      }
      if (chips.length > 0) {
        this.modifierLine.replaceChildren(
          ...chips.map((chip) => {
            const line = document.createElement("span");
            line.className = "legend-row";
            const swatch = legendSwatch(chip.swatch);
            const label = document.createElement("span");
            label.textContent = chip.text;
            line.append(swatch, label);
            return line;
          }));
        this.modifierLine.classList.remove("is-hidden");
      } else {
        this.modifierLine.classList.add("is-hidden");
      }
      this.challengeLine.classList.add("is-hidden");
    } else {
      this.modifierLine.classList.add("is-hidden");
      this.challengeLine.classList.add("is-hidden");
    }
    this.updateHud(snapshot, best);
  }

  updateHud(snapshot: GameSnapshot, best: BestContext): void {
    // v26: called every frame; write DOM only on change.
    // Uncached text/class/style writes + element lookup each
    // frame forced style recalc over the WebGL canvas.
    const set = (key: string, apply: () => void): void => {
      if (this.hudCache.get(key) === key) return;
      this.hudCache.set(key, key);
      apply();
    };
    const score = String(snapshot.score);
    set(`s${score}`, () => { this.score.textContent = score; });
    const bestText = `${best.label} ${best.value}`;
    set(`b${bestText}`, () => {
      this.bestPlay.textContent = bestText;
      // Council P0: a mid-run screenshot must never say Best 0.
      this.bestPlay.classList.toggle(
        "is-hidden", best.value <= 0);
    });
    const showScore = snapshot.phase === "playing"
      || snapshot.phase === "falling";
    set(`w${showScore}`, () =>
      this.scoreWrap.classList.toggle("is-hidden", !showScore));
    const distance = `${Math.floor(snapshot.distanceMetres)}m`;
    set(`d${distance}`, () => {
      this.distancePlay.textContent = distance;
    });
    const progress = Math.round(snapshot.progress * 100);
    set(`p${progress}`, () => {
      this.progressBar.style.width = `${progress}%`;
    });
    const playing = snapshot.phase === "playing";
    set(`pause${playing}`, () =>
      this.pauseButton.classList.toggle("is-hidden", !playing));
    // Mute lives on ready and pause only; play stays quiet.
    const muteShown = snapshot.phase === "ready"
      || snapshot.phase === "paused";
    set(`mute${muteShown}`, () =>
      this.muteButton.classList.toggle("is-hidden", !muteShown));
    set(`paused${snapshot.phase === "paused"}`, () =>
      this.pauseButton.classList.toggle(
        "is-paused", snapshot.phase === "paused"));
    if (snapshot.phase === "playing"
      && snapshot.score !== this.lastAnnouncedScore
      && snapshot.score % 25 === 0 && snapshot.score > 0) {
      this.lastAnnouncedScore = snapshot.score;
      this.liveRegion.textContent = `Score ${snapshot.score}`;
    }
  }

  showPaused(snapshot: GameSnapshot): void {
    this.pausedPanel.classList.remove("is-hidden");
    element("pauseScore").textContent = String(snapshot.score);
  }

  hidePaused(): void {
    this.pausedPanel.classList.add("is-hidden");
  }

  private statRow(result: RunResult): string {
    const seconds = Math.round(result.elapsedSeconds);
    const stats: string[] = [];
    if (result.turns > 0) {
      stats.push(`<span class="stat">${ICONS.turn}${result.turns}</span>`);
    }
    stats.push(
      `<span class="stat">${Math.floor(result.distanceMetres)}m</span>`);
    if (result.stars > 0) {
      stats.push(`<span class="stat">${ICONS.star}${result.stars}</span>`);
    }
    void seconds;
    return stats.join("");
  }

  private countUp(target: HTMLElement, value: number): void {
    if (this.reducedMotion || value <= 0) {
      target.textContent = String(value);
      return;
    }
    const startedAt = performance.now();
    const duration = 500;
    const tick = (now: number): void => {
      const t = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - (1 - t) ** 3;
      target.textContent = String(Math.round(value * eased));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  private drawTrace(trace: Vec[]): void {
    const svg = element("runTrace");
    const namespace = "http://www.w3.org/2000/svg";
    svg.replaceChildren();
    if (trace.length < 2) return;
    const projected = trace.map((point) => ({
      x: (point.u - point.v) * 0.866,
      y: -(point.u + point.v) * 0.5,
    }));
    const xs = projected.map((p) => p.x);
    const ys = projected.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const width = 260;
    const height = 92;
    const pad = 12;
    const scale = Math.min(
      (width - pad * 2) / Math.max(0.001, maxX - minX),
      (height - pad * 2) / Math.max(0.001, maxY - minY));
    const offsetX = pad + ((width - pad * 2)
      - (maxX - minX) * scale) / 2;
    const offsetY = pad + ((height - pad * 2)
      - (maxY - minY) * scale) / 2;
    const points = projected.map((p) => ({
      x: offsetX + (p.x - minX) * scale,
      y: offsetY + (p.y - minY) * scale,
    }));
    const polyline = document.createElementNS(namespace, "polyline");
    polyline.setAttribute(
      "points", points.map((p) => `${p.x},${p.y}`).join(" "));
    polyline.setAttribute("fill", "none");
    polyline.setAttribute("stroke", "var(--accent)");
    polyline.setAttribute("stroke-width", "2.5");
    polyline.setAttribute("stroke-linejoin", "round");
    polyline.setAttribute("stroke-linecap", "round");
    svg.append(polyline);
    const start = points[0]!;
    const startDot = document.createElementNS(namespace, "circle");
    startDot.setAttribute("cx", String(start.x));
    startDot.setAttribute("cy", String(start.y));
    startDot.setAttribute("r", "3.5");
    startDot.setAttribute("fill", "var(--ink)");
    svg.append(startDot);
    const end = points[points.length - 1]!;
    const pole = document.createElementNS(namespace, "line");
    pole.setAttribute("x1", String(end.x));
    pole.setAttribute("y1", String(end.y));
    pole.setAttribute("x2", String(end.x));
    pole.setAttribute("y2", String(end.y - 16));
    pole.setAttribute("stroke", "var(--ink)");
    pole.setAttribute("stroke-width", "2");
    svg.append(pole);
    const flag = document.createElementNS(namespace, "polygon");
    flag.setAttribute(
      "points",
      `${end.x},${end.y - 16} ${end.x + 11},${end.y - 12.5} `
      + `${end.x},${end.y - 9}`);
    flag.setAttribute("fill", "#e8930c");
    svg.append(flag);
  }

  showGameOver(
    result: RunResult,
    best: number,
    newBest: boolean,
    beatScore: number | null = null,
    modeLabel: string = "",
    trace: Vec[] = [],
  ): void {
    this.readyPanel.classList.add("is-hidden");
    this.pausedPanel.classList.add("is-hidden");
    this.completePanel.classList.add("is-hidden");
    this.gameOverPanel.classList.remove("is-hidden");
    this.countUp(element("finalScore"), result.score);
    element("finalFeedback").textContent = beatScore !== null
      ? result.score > beatScore
        ? "Challenge beaten"
        : "Challenge missed"
      : result.feedback;
    element("finalStats").innerHTML = this.statRow(result);
    element("finalDetail").textContent =
      `${Math.round(result.elapsedSeconds)}s survived · `
      + `${result.starPoints} star points · Level ${result.level}`;
    element("finalDetail").classList.add("is-hidden");
    element("finalInfoButton").setAttribute("aria-expanded", "false");
    element("finalBest").textContent = beatScore !== null
      ? `${result.score} / ${beatScore}`
      : newBest
        ? `New best${modeLabel ? ` on ${modeLabel}` : ""}`
        : `Best ${best}`;
    element("runTrace").classList.toggle(
      "is-hidden", result.turns < 3);
    if (result.turns >= 3) this.drawTrace(trace);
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
    element("completeNumeral").textContent = String(level);
    element("completeTitle").textContent = `Level ${level} complete`;
    this.countUp(element("completeScore"), result.score);
    element("completeStats").innerHTML = this.statRow(result);
    for (const dot of element("levelDots").children) {
      const dotLevel = Number((dot as HTMLElement).dataset.level);
      dot.classList.toggle("is-filled", dotLevel <= level);
      dot.classList.toggle("is-current", dotLevel === level);
    }
    const nextSurprise = MODIFIER_REGISTRY.find(
      (entry) => entry.unlockLevel > level);
    element("dotsLabel").textContent = "Progress";
    const tease = nextSurprise
      && nextSurprise.unlockLevel - level <= 3
      ? ` ${nextSurprise.label} arrives at level `
        + `${nextSurprise.unlockLevel}.`
      : "";
    element("completeUnlock").textContent = unlocked !== null
      ? `Level ${unlocked} unlocked.${tease}`
      : tease.trim();
    const nextButton = element<HTMLButtonElement>("nextLevelButton");
    nextButton.disabled = level >= 100;
    element("nextLevelLabel").textContent = level >= 100
      ? "Done"
      : `Next ${level + 1}`;
    const nextPalette = paletteForLevel(Math.min(100, level + 1));
    element("nextChip").style.background =
      `linear-gradient(135deg, ${nextPalette.ribbonTop} 55%, `
      + `${nextPalette.edgeLine} 55%)`;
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
