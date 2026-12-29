// Architecture/testing gate unit tests (PR-093..106, 143, 164, 171):
// audit ratchets, deploy freshness, tag bump plan, discovery bands,
// playtest record validation. Fixtures are temp dirs; real tree is
// audited read-only.
import { describe, expect, test } from "bun:test";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
// @ts-expect-error plain .mjs gate scripts, no types
import { auditArchitecture, BASELINES } from "../scripts/arch-audit.mjs";
// @ts-expect-error plain .mjs gate scripts, no types
import { checkDeploy, compareTrees } from "../scripts/deploy-check.mjs";
// @ts-expect-error plain .mjs gate scripts, no types
import { planBump } from "../scripts/bump-build.mjs";
// @ts-expect-error plain .mjs gate scripts, no types
import { validateRecord } from "../scripts/playtest-record.mjs";
import { discoveryBands, discoveryGaps } from "../scripts/discovery-audit";

const root = join(import.meta.dir, "..");

describe("arch audit", () => {
  test("real tree passes its ratchets", () => {
    const { failures } = auditArchitecture(root);
    expect(failures).toEqual([]);
  });
  test("any and __raw baselines are zero, boundary is recorded", () => {
    expect(BASELINES.anyOccurrences).toBe(0);
    expect(BASELINES.rawShims).toEqual({});
    expect(BASELINES.unknownCasts).toBe(7);
    expect(BASELINES.boundaryImports).toBeGreaterThan(0);
  });
});

describe("deploy check", () => {
  test("real deploy root matches dist and precache", () => {
    expect(checkDeploy(root)).toEqual([]);
  });
  test("stale deploy file is named", () => {
    const dir = mkdtempSync(join(tmpdir(), "bloom-deploy-"));
    mkdirSync(join(dir, "bundle"), { recursive: true });
    mkdirSync(join(dir, "dist/bundle"), { recursive: true });
    writeFileSync(join(dir, "bundle/a.js"), "old");
    writeFileSync(join(dir, "dist/bundle/a.js"), "new");
    writeFileSync(join(dir, "bundle/stale.js"), "x");
    const failures = compareTrees(dir, "bundle", "dist/bundle");
    expect(failures.join(" ")).toContain("a.js: hash differs");
    expect(failures.join(" ")).toContain("stale.js: stale file");
  });
});

describe("build tag bump", () => {
  test("plan names every tag home without writing", () => {
    const plan = planBump(root, "b20990101-1");
    expect(plan.from).toMatch(/^b\d{8}-\d+$/);
    expect(plan.plan).toHaveLength(4);
    expect(plan.plan.every((entry: { occurrences: number }) =>
      entry.occurrences >= 1)).toBe(true);
  });
  test("bad tag format is rejected", () => {
    expect(() => planBump(root, "v2")).toThrow("bYYYYMMDD-N");
  });
});

describe("discovery audit", () => {
  test("every level band unlocks new plants", () => {
    const bands = discoveryBands();
    expect(bands).toHaveLength(8);
    expect(bands.every((band) => band.newPlants.length > 0)).toBe(true);
  });
  test("no discovery gaps in the live catalogue", () => {
    expect(discoveryGaps()).toEqual([]);
  });
});

describe("playtest record", () => {
  const complete = [
    "- Build tag: b20261227-9", "- Device: iPhone, Safari",
    "- Evidence class: device", "- Session minutes: 12",
    "- Checklist: pass 11 / fail 1", "- Felt good: harvest beat",
    "- Confused: seed tray", "- Changed next: P1 tray label",
    "- Verdict: fail",
  ].join("\n");
  test("complete device record validates", () => {
    expect(validateRecord(complete)).toEqual([]);
  });
  test("headless evidence is rejected", () => {
    const headless = complete.replace("device", "headless scripted");
    expect(validateRecord(headless).join(" ")).toContain("not a playtest");
  });
  test("missing fields are named", () => {
    expect(validateRecord("- Build tag: x").join(" "))
      .toContain("missing field: Device");
  });
});
