// Immediate tap acknowledgement and wrong-tap feedback (PR-071).
// Both are plain DOM overlays positioned in screen space inside
// #wrap, shown synchronously from the gesture handler so the player
// sees a response well within the 50ms acknowledgement target.
// Wrong-tap copy is at most five words, names the fix, and never
// opens a modal or changes game state.

const ACK_MS = 220;
const WRONG_OUTLINE_MS = 120;
const WRONG_LABEL_MS = 1400;

let ackTimer = 0;
let wrongTimer = 0;
let wrongLabelTimer = 0;

/** Pressed-state ring at the tap point (screen px, wrap-relative). */
export function showTapAck(x: number, y: number): void {
  const ring = document.getElementById("tapRing");
  if (!ring) return;
  ring.style.left = `${x}px`;
  ring.style.top = `${y}px`;
  ring.classList.remove("show");
  // Restart the CSS animation even for rapid repeat taps.
  void ring.offsetWidth;
  ring.classList.add("show");
  window.clearTimeout(ackTimer);
  ackTimer = window.setTimeout(() => ring.classList.remove("show"), ACK_MS);
}

/**
 * One transient message at a time: while the wrong-tap label is
 * up, body.wrong-tap-label suppresses the hint/toast/guide pills
 * (styles.css). Their own hide timers keep running underneath, so
 * an expired hint or toast never resurrects when the label fades;
 * a fresh one simply appears after it. A new toast dismisses the
 * label instead (hideWrongTapLabel, called from toastMusic).
 */
export function hideWrongTapLabel(): void {
  window.clearTimeout(wrongLabelTimer);
  document.getElementById("wrongTap")?.classList.remove("label");
  document.body.classList.remove("wrong-tap-label");
}

/**
 * Wrong tap: a 120ms outline at the tap point plus a short label
 * naming what to do instead (for example "Needs a pond").
 */
export function showWrongTap(x: number, y: number, words: string): void {
  const box = document.getElementById("wrongTap");
  if (!box) return;
  const label = box.querySelector<HTMLElement>(".wrongWords");
  box.style.left = `${x}px`;
  box.style.top = `${y}px`;
  if (label && label.textContent !== words) label.textContent = words;
  box.classList.remove("show", "label");
  void box.offsetWidth;
  box.classList.add("show", "label");
  document.body.classList.add("wrong-tap-label");
  window.clearTimeout(wrongTimer);
  window.clearTimeout(wrongLabelTimer);
  // Outline is exactly the PR-071 120ms; the words linger a little
  // longer so they can actually be read.
  wrongTimer = window.setTimeout(
    () => box.classList.remove("show"), WRONG_OUTLINE_MS);
  wrongLabelTimer = window.setTimeout(hideWrongTapLabel, WRONG_LABEL_MS);
}
