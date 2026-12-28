import { UIComponentBase } from "../core";
import type { GamePhase } from "../core";
import { streakFraction } from "../systems";
import type { StreakState } from "../systems";

export interface HudProps {
  phase: GamePhase;
  score: number;
  best: number;
  streak: StreakState;
  muted: boolean;
}

export interface HudEvents {
  onToggleMute(): void;
  onTogglePause(): void;
}

const TOAST_MS = 1400;

// Top bar (brand, best, pause, mute), big score, streak pill with
// expiry bar, and the milestone toast.
export class Hud extends UIComponentBase<HudProps> {
  private readonly bestPill: HTMLElement;
  private readonly scoreEl: HTMLElement;
  private readonly streakPill: HTMLElement;
  private readonly streakLabel: HTMLElement;
  private readonly streakBar: HTMLElement;
  private readonly toast: HTMLElement;
  private readonly muteButton: HTMLButtonElement;
  private readonly pauseButton: HTMLButtonElement;
  private readonly announcer: HTMLElement;
  private lastScore = -1;
  private toastTimer = 0;

  constructor(root: HTMLElement, events: HudEvents) {
    super(root);
    this.bestPill = this.query("#bestPill");
    this.scoreEl = this.query("#score");
    this.streakPill = this.query("#streakPill");
    this.streakLabel = this.query("#streakLabel");
    this.streakBar = this.query("#streakBar");
    this.toast = this.query("#milestoneToast");
    this.muteButton = this.query<HTMLButtonElement>("#muteButton");
    this.pauseButton = this.query<HTMLButtonElement>("#pauseButton");
    this.announcer = this.query("#announcer");
    this.listen(this.muteButton, "click", () => events.onToggleMute());
    this.listen(this.pauseButton, "click", () => events.onTogglePause());
    this.onCleanup(() => window.clearTimeout(this.toastTimer));
  }

  update(props: HudProps): void {
    this.root.dataset.phase = props.phase;
    const beatingBest = props.score > props.best && props.score > 0;
    this.bestPill.textContent = beatingBest
      ? `NEW BEST ${props.score}`
      : `BEST ${props.best}`;
    this.bestPill.classList.toggle("is-new-best", beatingBest);

    if (props.score !== this.lastScore) {
      this.lastScore = props.score;
      this.scoreEl.textContent = String(props.score);
      this.scoreEl.classList.remove("pop");
      void this.scoreEl.offsetWidth; // restart the pop animation
      this.scoreEl.classList.add("pop");
    }
    this.scoreEl.classList.toggle("is-hidden", props.phase === "ready" || props.phase === "dead");

    const showStreak = props.streak.count > 1 && props.phase === "playing";
    this.streakPill.classList.toggle("is-visible", showStreak);
    if (showStreak) {
      this.streakLabel.textContent = `STREAK x${props.streak.count}`;
      this.streakBar.style.transform = `scaleX(${streakFraction(props.streak)})`;
    }

    this.muteButton.setAttribute("aria-pressed", String(props.muted));
    this.muteButton.setAttribute(
      "aria-label",
      props.muted ? "Unmute sound" : "Mute sound",
    );
    this.muteButton.classList.toggle("is-muted", props.muted);

    const showPause = props.phase === "playing" || props.phase === "paused";
    this.pauseButton.classList.toggle("is-hidden", !showPause);
    this.pauseButton.setAttribute(
      "aria-label",
      props.phase === "paused" ? "Resume game" : "Pause game",
    );
    this.pauseButton.classList.toggle("is-paused", props.phase === "paused");
  }

  showMilestone(text: string): void {
    this.toast.textContent = text;
    this.toast.classList.add("is-visible");
    this.announce(text);
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toast.classList.remove("is-visible");
    }, TOAST_MS);
  }

  announce(text: string): void {
    this.announcer.textContent = text;
  }
}
