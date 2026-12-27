// Asset-bundle failure policy (PR-085) + speculative-load policy
// (PR-083): pure decisions, injected inputs, no DOM.
export const BUNDLE_RETRY_DELAYS_MS: readonly number[] = [400, 1200, 3000];

/** Delay before retry attempt `attempt` (1-based), null when spent. */
export function bundleRetryDelayMs(attempt: number): number | null {
  return BUNDLE_RETRY_DELAYS_MS[attempt - 1] ?? null;
}

/** Sheets 0-1 are the preload (critical) bundle; 2-5 are gameplay. */
export function isCriticalSheet(sheetIndex: number): boolean {
  return sheetIndex <= 1;
}

export interface ConnectionHints {
  saveData?: boolean;
  effectiveType?: string;
}

/** Speculative idle loads yield to data-saver / very slow links. */
export function shouldSpeculativeLoad(hints: ConnectionHints): boolean {
  if (hints.saveData) return false;
  return hints.effectiveType !== "slow-2g"
    && hints.effectiveType !== "2g";
}
