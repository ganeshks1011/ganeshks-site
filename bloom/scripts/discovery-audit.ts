// Discovery audit (PR-164): per-level unlock table from the live
// catalogue, so breadth has a recorded discovery reason per band.
// Gaps are sprite/framing/feedback fixes, never number changes.
//
//   bun scripts/discovery-audit.ts          markdown table
//   bun scripts/discovery-audit.ts --json   machine-readable
//   bun scripts/discovery-audit.ts --check  exit 1 on audit gaps
import { CROPS, PLANT_GROUPS, groupOf, validateCatalogue }
  from "../src/plants/catalog";

// Level thresholds in plots (PR-013).
export const LEVEL_PLOTS = [9, 16, 25, 36, 49, 64, 81, 100];

export interface DiscoveryBand {
  level: number;
  plots: string;
  newPlants: string[];
  families: string[];
}

export function discoveryBands(): DiscoveryBand[] {
  const entries = Object.entries(CROPS)
    .filter(([, crop]) => !crop.special)
    .sort((a, b) => a[1].unlock - b[1].unlock);
  return LEVEL_PLOTS.map((plots, index) => {
    const from = index === 0 ? 0 : LEVEL_PLOTS[index - 1] + 1;
    const inBand = entries.filter(
      ([, crop]) => crop.unlock >= from && crop.unlock <= plots,
    );
    return {
      level: index + 1,
      plots: index === 0 ? `<=${plots}` : `${from}-${plots}`,
      newPlants: inBand.map(([key]) => key),
      families: [...new Set(inBand.map(([key]) => groupOf(key)))].sort(),
    };
  });
}

export function discoveryGaps(): string[] {
  const gaps = [...validateCatalogue()];
  for (const band of discoveryBands()) {
    if (!band.newPlants.length) {
      gaps.push(`level ${band.level} (${band.plots} plots): no new plant`);
    }
  }
  const names = new Map<string, string>();
  for (const [key, crop] of Object.entries(CROPS)) {
    if (crop.unlock > 100) gaps.push(`${key}: unlock ${crop.unlock} > 100`);
    const prior = names.get(crop.name);
    if (prior) gaps.push(`${key}: duplicate name ${crop.name} (also ${prior})`);
    names.set(crop.name, key);
  }
  for (const [group] of PLANT_GROUPS) {
    const count = Object.keys(CROPS).filter((key) => groupOf(key) === group).length;
    if (!count) gaps.push(`group ${group}: empty`);
  }
  return gaps;
}

if (import.meta.main) {
  const bands = discoveryBands();
  const gaps = discoveryGaps();
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify({ bands, gaps }, null, 2));
  } else {
    console.log("# Discovery audit (PR-164)\n");
    console.log("| Level | Plots | New plants | Families |");
    console.log("|---|---|---|---|");
    for (const band of bands) {
      console.log(`| ${band.level} | ${band.plots} | `
        + `${band.newPlants.length}: ${band.newPlants.join(", ")} | `
        + `${band.families.join(", ")} |`);
    }
    console.log(`\nGaps: ${gaps.length ? gaps.join("; ") : "none"}`);
    console.log("Player copy never mentions these counts (PR-064).");
  }
  if (process.argv.includes("--check") && gaps.length) process.exit(1);
}
