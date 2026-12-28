import { UIComponentBase } from "../core";
import type { GamePhase, RunStats } from "../core";

export interface PanelsProps {
  phase: GamePhase;
  score: number;
  best: number;
  games: number;
  isNewBest: boolean;
  previousBest: number;
  stats: RunStats;
}

export interface PanelsEvents {
  onStart(): void;
  onRetry(): void;
  onShare(): void;
  onResume(): void;
  onRestart(): void;
}

// Ready menu, game-over card and pause card. Real buttons with
// real labels; tapping elsewhere also works via input/.
export class Panels extends UIComponentBase<PanelsProps> {
  private readonly ready: HTMLElement;
  private readonly dead: HTMLElement;
  private readonly paused: HTMLElement;
  private readonly readyBest: HTMLElement;
  private readonly finalScore: HTMLElement;
  private readonly newBestBadge: HTMLElement;
  private readonly previousBest: HTMLElement;
  private readonly pausedScore: HTMLElement;
  private readonly finalLine: HTMLElement;
  private readonly statStreak: HTMLElement;
  private readonly dimOverlay: HTMLElement;
  private readonly statRun: HTMLElement;
  private readonly statOrbs: HTMLElement;
  private readonly statClose: HTMLElement;
  readonly shareButton: HTMLButtonElement;

  constructor(root: HTMLElement, events: PanelsEvents) {
    super(root);
    this.ready = this.query("#readyPanel");
    this.dead = this.query("#deadPanel");
    this.paused = this.query("#pausedPanel");
    this.readyBest = this.query("#readyBest");
    this.finalScore = this.query("#finalScore");
    this.newBestBadge = this.query("#newBestBadge");
    this.previousBest = this.query("#previousBest");
    this.pausedScore = this.query("#pausedScore");
    this.finalLine = this.query("#finalLine");
    this.statStreak = this.query("#statStreak");
    this.dimOverlay = this.query("#dimOverlay");
    this.statRun = this.query("#statRun");
    this.statOrbs = this.query("#statOrbs");
    this.statClose = this.query("#statClose");
    this.shareButton = this.query<HTMLButtonElement>("#shareButton");
    this.listen(this.query("#startButton"), "click", () => events.onStart());
    this.listen(this.query("#retryButton"), "click", () => events.onRetry());
    this.listen(this.shareButton, "click", () => events.onShare());
    this.listen(this.query("#resumeButton"), "click", () => events.onResume());
    this.listen(this.query("#restartButton"), "click", () => events.onRestart());
  }

  update(props: PanelsProps): void {
    this.ready.classList.toggle("is-hidden", props.phase !== "ready");
    this.dead.classList.toggle("is-hidden", props.phase !== "dead");
    this.paused.classList.toggle("is-hidden", props.phase !== "paused");
    this.readyBest.textContent =
      props.best > 0
        ? `Run #${props.games + 1} next`
        : "First run. Make it count.";
    this.finalScore.textContent = String(props.score);
    this.newBestBadge.classList.toggle(
      "is-hidden",
      !(props.isNewBest && props.score > 0),
    );
    const showPrevious = props.isNewBest && props.previousBest > 0;
    this.previousBest.classList.toggle("is-hidden", !showPrevious);
    if (showPrevious) {
      this.previousBest.textContent =
        `Previous best ${props.previousBest} · +${props.score - props.previousBest}`;
    }
    this.finalLine.textContent = finalLine(props);
    this.finalLine.classList.toggle("is-hidden", props.isNewBest && props.score > 0);
    this.pausedScore.textContent = `Score ${props.score} · Best ${props.best}`;
    this.statStreak.textContent = `x${props.stats.maxStreak}`;
    this.dimOverlay.classList.toggle("is-hidden", props.phase !== "paused" && props.phase !== "dead");
    this.statRun.textContent = `#${props.games}`;
    this.statOrbs.textContent = String(props.stats.orbs);
    this.statClose.textContent = String(props.stats.closeCalls);
  }

  setShareLabel(label: string): void {
    this.shareButton.querySelector(".button-label")!.textContent = label;
  }
}

function finalLine(props: PanelsProps): string {
  if (props.score >= props.best && props.score > 0) {
    return "New personal best. Again?";
  }
  if (props.best - props.score <= 3 && props.score > 0) {
    return "So close. One more.";
  }
  if (props.stats.maxStreak >= 5) {
    return `Best streak x${props.stats.maxStreak}.`;
  }
  return "Tap retry. Flip later than you think.";
}
