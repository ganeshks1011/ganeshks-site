// Architecture/testing gate unit tests (PR-093..106, 143, 164, 171):
// audit ratchets, deploy freshness, tag bump plan, discovery bands,
// playtest record validation. Fixtures are temp dirs; real tree is
// audited read-only.
import { describe, expect, test } from "bun:test";
import {
  mkdtempSync, mkdirSync, readFileSync, readdirSync, statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
// @ts-expect-error plain .mjs gate scripts, no types
import { auditArchitecture, BASELINES } from "../scripts/arch-audit.mjs";
// @ts-expect-error plain .mjs gate scripts, no types
import {
  checkDeploy, checkReferencedFiles, compareTrees,
} from "../scripts/deploy-check.mjs";
// @ts-expect-error plain .mjs gate scripts, no types
import { planBump } from "../scripts/bump-build.mjs";
// @ts-expect-error plain .mjs gate scripts, no types
import { validateRecord } from "../scripts/playtest-record.mjs";
import { discoveryBands, discoveryGaps } from "../scripts/discovery-audit";
import { ATLAS_FRAMES } from "../src/assets/atlas.generated";

const root = join(import.meta.dir, "..");

describe("arch audit", () => {
  test("real tree passes its ratchets", () => {
    const { failures } = auditArchitecture(root);
    expect(failures).toEqual([]);
  });
  test("any, __raw and unknown-cast baselines are zero, boundary recorded", () => {
    expect(BASELINES.anyOccurrences).toBe(0);
    expect(BASELINES.rawShims).toEqual({});
    expect(BASELINES.unknownCasts).toBe(0);
    expect(BASELINES.boundaryImports).toBe(27);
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
  test("missing referenced root files are named", () => {
    const dir = mkdtempSync(join(tmpdir(), "bloom-refs-"));
    writeFileSync(join(dir, "index.html"),
      '<link rel="icon" href="favicon-64.png">'
      + '<meta property="og:image" '
      + 'content="https://ganeshks.com/bloom/og-image.jpg">'
      + '<meta name="description" content="A small garden">');
    writeFileSync(join(dir, "manifest.webmanifest"), JSON.stringify({
      icons: [{ src: "icon-v2-192.png" }],
    }));
    const failures = checkReferencedFiles(dir).join(" ");
    expect(failures).toContain("favicon-64.png: referenced but missing");
    expect(failures).toContain("og-image.jpg: referenced but missing");
    expect(failures).toContain("icon-v2-192.png: referenced but missing");
    expect(failures).toContain("qr.js: referenced but missing");
    expect(failures).toContain("index-canvas.html: referenced but missing");
    expect(failures).not.toContain("small garden");
  });
  test("present referenced root files pass", () => {
    const dir = mkdtempSync(join(tmpdir(), "bloom-refs-"));
    writeFileSync(join(dir, "index.html"),
      '<link rel="icon" href="favicon.svg?v=b1">');
    for (const file of ["favicon.svg", "qr.js", "index-canvas.html"]) {
      writeFileSync(join(dir, file), "x");
    }
    expect(checkReferencedFiles(dir)).toEqual([]);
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

describe("literal icon and sprite names", () => {
  // iconHTML returns "" and the sprite factory falls back to "flowers"
  // for a name with no atlas frame, so a typo'd or renamed literal
  // degrades silently (same class as the b18 animals images).
  // Constructed names are guarded elsewhere: animal poses in
  // characters.unit.test.ts, plant sprites via the catalogue.
  const NAME_PATTERNS = [
    /iconHTML\(['"]([a-z0-9_-]+)['"]/g,
    /\.sprite\(['"]([a-z0-9_-]+)['"]/g,
    /spriteMaker\(['"]([a-z0-9_-]+)['"]/g,
    /\bseal\(['"]([a-z0-9_-]+)['"]/g,
    /\bicon:\s*['"]([a-z0-9_-]+)['"]/g,
    /\bsprite:\s*['"]([a-z0-9_-]+)['"]/g,
    /data-icon="([a-z0-9_-]+)"/g,
  ];
  // Known missing, fix rides the next deploy/tag bump (Ganesh's call):
  // ui/sheets.ts beeRow icon renders blank, garden/render.ts ambient
  // flowers fall back to "flowers", plants/catalog.ts values are dead
  // (overwritten with plant_<key> for every non-special crop).
  const KNOWN_MISSING = ["flowers_purple"];

  function namesIn(text: string): string[] {
    // Trailing-underscore captures are constructed-name fragments
    // ('animal_' + kind + '_idle'), guarded by their constructors.
    return NAME_PATTERNS.flatMap((pattern) =>
      [...text.matchAll(pattern)].map((match) => match[1]))
      .filter((name) => !name.endsWith("_"));
  }
  function sourceFiles(dir: string): string[] {
    return readdirSync(dir).flatMap((entry) => {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) return sourceFiles(path);
      return path.endsWith(".ts") && !path.endsWith(".generated.ts")
        ? [path] : [];
    });
  }
  function referencedNames(): string[] {
    const files = [...sourceFiles(join(root, "src")),
      join(root, "src/index.html")];
    return files.flatMap((file) => namesIn(readFileSync(file, "utf8")));
  }
  function pixelSpriteNames(): string[] {
    const text = readFileSync(
      join(root, "src/characters/pixelSprites.ts"), "utf8");
    return [...text.matchAll(/^([a-z0-9_]+):\{pal:/gm)]
      .map((match) => match[1]);
  }
  function resolves(name: string): boolean {
    return Boolean(ATLAS_FRAMES[name] || ATLAS_FRAMES["plant_" + name]
      || pixelSpriteNames().includes(name));
  }

  test("extractor names a bogus literal", () => {
    expect(namesIn("iconHTML('no_such_icon', 24)"))
      .toEqual(["no_such_icon"]);
  });
  test("every literal icon/sprite name resolves to a frame", () => {
    const missing = [...new Set(referencedNames())]
      .filter((name) => !resolves(name) && !KNOWN_MISSING.includes(name));
    expect(missing).toEqual([]);
  });
  test("known-missing allowlist has not rotted", () => {
    const stillMissing = KNOWN_MISSING.filter((name) => !resolves(name));
    expect(stillMissing).toEqual(KNOWN_MISSING);
  });
});
