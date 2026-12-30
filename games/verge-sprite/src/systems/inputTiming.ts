import { TAP_BUFFER_MIN_MS, TAP_LOCKOUT_MS } from "../config";

// Tap timing, pure. Lockout 45ms stops double-tap accidents
// without eating fast ZigZag taps (v26). A tap landing
// 20-45ms after the previous turn is buffered and executes
// the moment the lockout ends; earlier than 20ms is a double.
// ignored. Times are game-clock milliseconds injected by the
// controller, so pause cannot leak into judgement.

export type TapOutcome = "turn" | "buffered" | "ignored";

export class TapBuffer {
  private lastTurnMs = -Infinity;
  private bufferedAtMs: number | null = null;

  reset(): void {
    this.lastTurnMs = -Infinity;
    this.bufferedAtMs = null;
  }

  // The start tap also arms the lockout, so an accidental second
  // tap cannot turn the ball off the start pad.
  noteStart(nowMs: number): void {
    this.lastTurnMs = nowMs;
    this.bufferedAtMs = null;
  }

  tap(nowMs: number): TapOutcome {
    const sinceTurn = nowMs - this.lastTurnMs;
    if (sinceTurn >= TAP_LOCKOUT_MS) {
      this.lastTurnMs = nowMs;
      this.bufferedAtMs = null;
      return "turn";
    }
    if (sinceTurn >= TAP_BUFFER_MIN_MS && this.bufferedAtMs === null) {
      this.bufferedAtMs = nowMs;
      return "buffered";
    }
    return "ignored";
  }

  // True exactly once, when a buffered tap's lockout expires.
  poll(nowMs: number): boolean {
    if (this.bufferedAtMs === null) return false;
    if (nowMs - this.lastTurnMs < TAP_LOCKOUT_MS) return false;
    this.bufferedAtMs = null;
    this.lastTurnMs = nowMs;
    return true;
  }

  get hasBuffered(): boolean {
    return this.bufferedAtMs !== null;
  }
}
