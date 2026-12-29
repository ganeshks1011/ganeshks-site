import { DEFAULT_BUDGETS } from "./tiers";
import type { BudgetReport, FrameStats, PerfBudgets } from "./types";

// Pure budget check over a stats snapshot. Use in HUDs, e2e gates
// ("balanced must stay <= 100 draw calls") and CI smoke tests.
export function evaluateBudget(
  stats: FrameStats,
  budgets: PerfBudgets = DEFAULT_BUDGETS,
): BudgetReport {
  const violations: string[] = [];
  if (stats.drawCalls > budgets.maxDrawCalls) {
    violations.push(
      `draw calls ${stats.drawCalls} > ${budgets.maxDrawCalls}`,
    );
  }
  if (stats.triangles > budgets.maxTriangles) {
    violations.push(
      `triangles ${stats.triangles} > ${budgets.maxTriangles}`,
    );
  }
  if (stats.pixelRatio > budgets.maxPixelRatio) {
    violations.push(
      `pixel ratio ${stats.pixelRatio} > ${budgets.maxPixelRatio}`,
    );
  }
  if (stats.frameMs > budgets.maxFrameMs) {
    violations.push(
      `frame ${stats.frameMs.toFixed(1)}ms > ${budgets.maxFrameMs}ms`,
    );
  }
  return { withinBudget: violations.length === 0, violations };
}
