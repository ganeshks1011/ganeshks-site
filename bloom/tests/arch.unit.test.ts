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
import {
  ALLOWED_EVENT_NAMES, ANALYTICS_OPT_OUT_KEY, GA_MEASUREMENT_ID,
} from "../src/analytics/safety";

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
  const KNOWN_MISSING: string[] = [];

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

describe("literal svg icon names", () => {
  // svgIconHTML renders an empty <svg> for a name with no SVG_PATHS
  // entry, and condIconHTML/needIconHTML silently fall back to
  // 'leaf'/'drop' for an unmapped condition/need, so a typo'd or
  // renamed literal or map value degrades silently (same class as
  // the b18 animals images). COND_SVG/NEED_SVG exist twice in
  // seedIcons.ts (module consts + ctx copies in initSeedIcons);
  // guard both copies and their agreement.
  const seedIcons = readFileSync(
    join(root, "src/ui/seedIcons.ts"), "utf8");
  const types = readFileSync(join(root, "src/types.ts"), "utf8");

  function svgPathKeys(text: string): Set<string> {
    const block = text.match(/const SVG_PATHS[^=]*=\s*\{([\s\S]*?)\};/);
    return new Set(block
      ? [...block[1].matchAll(/([a-z][a-z0-9_]*):'</g)]
        .map((match) => match[1])
      : []);
  }
  function mapEntries(
    text: string, marker: string,
  ): Record<string, string> {
    const start = text.indexOf(marker);
    if (start < 0) return {};
    const block = text.slice(start).match(/\{([^}]*)\}/);
    return Object.fromEntries(block
      ? [...block[1].matchAll(/([a-z][a-z0-9_]*):'([a-z0-9_-]+)'/g)]
        .map((match) => [match[1], match[2]])
      : []);
  }
  function svgNamesIn(text: string): string[] {
    return [
      ...text.matchAll(/\bsvgIconHTML\(\s*['"]([a-z0-9_-]+)['"]/g),
      ...text.matchAll(/\bsvgIcon\(\s*['"]([a-z0-9_-]+)['"]/g),
    ].map((match) => match[1]);
  }
  function sourceFiles(dir: string): string[] {
    return readdirSync(dir).flatMap((entry) => {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) return sourceFiles(path);
      return path.endsWith(".ts") && !path.endsWith(".generated.ts")
        ? [path] : [];
    });
  }
  function unionMembers(typeName: string): string[] {
    const decl = types.match(
      new RegExp(`export type ${typeName} = ([^;]+);`));
    return decl
      ? [...decl[1].matchAll(/"([a-z]+)"/g)].map((match) => match[1])
      : [];
  }

  const keys = svgPathKeys(seedIcons);
  const condMaps = [
    mapEntries(seedIcons, "const COND_SVG"),
    mapEntries(seedIcons, "ctx.COND_SVG ="),
  ];
  const needMaps = [
    mapEntries(seedIcons, "const NEED_SVG"),
    mapEntries(seedIcons, "ctx.NEED_SVG ="),
  ];

  test("extractor names bogus literals and map values", () => {
    expect(svgNamesIn(
      "ctx.svgIcon('no_such_svg', 13); svgIconHTML(\"also_missing\")",
    )).toEqual(["also_missing", "no_such_svg"]);
    const doctored = mapEntries(
      "const COND_SVG = {moist:'no_such_svg'};", "const COND_SVG");
    expect(Object.values(doctored).filter((name) => !keys.has(name)))
      .toEqual(["no_such_svg"]);
  });
  test("every literal svgIcon/svgIconHTML name resolves", () => {
    const referenced = sourceFiles(join(root, "src"))
      .flatMap((file) => svgNamesIn(readFileSync(file, "utf8")));
    expect(referenced).toContain("search");
    const missing = [...new Set(referenced)]
      .filter((name) => !keys.has(name));
    expect(missing).toEqual([]);
  });
  test("cond/need map values resolve and copies agree", () => {
    expect(keys.size).toBeGreaterThan(10);
    for (const map of [...condMaps, ...needMaps]) {
      expect(Object.keys(map).length).toBeGreaterThan(0);
      expect(Object.values(map).filter((name) => !keys.has(name)))
        .toEqual([]);
    }
    expect(condMaps[1]).toEqual(condMaps[0]);
    expect(needMaps[1]).toEqual(needMaps[0]);
  });
  test("every condition and need has an icon, fallbacks resolve", () => {
    const conditions = unionMembers("PlantCondition");
    expect(conditions.length).toBeGreaterThan(0);
    // 'soil' is the no-need cell type; every other CellType is a
    // crop need that needIconHTML must map, not drop-fallback.
    const needs = unionMembers("CellType")
      .filter((name) => name !== "soil");
    expect(needs).toEqual(
      expect.arrayContaining(["pond", "paddy", "irrigation"]));
    for (const map of condMaps) {
      expect(conditions.filter((name) => !(name in map))).toEqual([]);
    }
    for (const map of needMaps) {
      expect(needs.filter((name) => !(name in map))).toEqual([]);
    }
    const fallbacks = [...seedIcons.matchAll(
      /svgIconHTML\([A-Z_]+\[\w+\] \|\| '([a-z]+)'/g)]
      .map((match) => match[1]);
    expect(fallbacks).toHaveLength(2);
    expect(fallbacks.filter((name) => !keys.has(name))).toEqual([]);
  });
});

describe("literal analytics events", () => {
  // sanitize drops any event/param outside the allowlist silently,
  // and systems/analytics.ts types names as string & {}, so an
  // emitted-but-unlisted event breaks no type/build and simply
  // never reaches GA (same silent class as the b18 animals images).
  // The inline transport in src/index.html mirrors the safety.ts
  // lists by hand; guard the mirror against drift too.
  const indexHtml = readFileSync(join(root, "src/index.html"), "utf8");
  const safety = readFileSync(
    join(root, "src/analytics/safety.ts"), "utf8");
  // Known missing, fix rides the next deploy/tag bump (Ganesh's
  // call, with flowers_purple): game/actions.ts emits sakura_grew
  // {plots, stage} when the giant sakura grows a stage; neither
  // the event nor the stage param is allowlisted, so both drop.
  const KNOWN_MISSING_EVENTS: string[] = [];
  const KNOWN_MISSING_PARAMS: string[] = [];
  // Dropped on purpose, permanently: discovery title can carry
  // player-facing copy, so it must never enter the allowlist.
  const PRIVACY_DROPPED_PARAMS = ["title"];

  function sourceFiles(dir: string): string[] {
    return readdirSync(dir).flatMap((entry) => {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) return sourceFiles(path);
      return path.endsWith(".ts") && !path.endsWith(".generated.ts")
        ? [path] : [];
    });
  }
  function emittedIn(text: string): { event: string; params: string[] }[] {
    const calls = [...text.matchAll(
      /\btrack(?:Safely)?\(\s*['"]([a-z_]+)['"]\s*(,)?/g)];
    return calls.map((call) => {
      const params: string[] = [];
      let open = (call.index ?? 0) + call[0].length;
      while (text[open] === " " || text[open] === "\n") open++;
      if (call[2] && text[open] === "{") {
        let depth = 0;
        let part = "";
        const parts: string[] = [];
        for (let i = open; i < text.length; i++) {
          const ch = text[i];
          if ("{[(".includes(ch)) depth++;
          if ("}])".includes(ch)) depth--;
          if (depth === 0) { parts.push(part); break; }
          if (ch === "," && depth === 1) { parts.push(part); part = ""; }
          else part += ch;
        }
        for (const piece of parts) {
          const key = piece.match(/^\s*\{?\s*([a-z_]+)\s*(:|$)/);
          if (key) params.push(key[1]);
        }
      }
      return { event: call[1], params };
    });
  }
  function emitted(): { event: string; params: string[] }[] {
    const files = sourceFiles(join(root, "src"));
    return [...files.flatMap((file) =>
      emittedIn(readFileSync(file, "utf8"))), ...emittedIn(indexHtml)];
  }
  function inlineKeys(name: string): string[] {
    const block = indexHtml.match(
      new RegExp(`var ${name}=\\{([^}]*)\\}`));
    return block
      ? [...block[1].matchAll(/'([a-z_]+)':1/g)].map((m) => m[1]) : [];
  }
  function safetyKeys(name: string): string[] {
    const block = safety.match(
      new RegExp(`const ${name}[^=]*= new Set\\(\\[([\\s\\S]*?)\\]\\)`));
    return block
      ? [...block[1].matchAll(/"([a-z_]+)"/g)].map((m) => m[1]) : [];
  }
  const allowedParams = new Set([
    ...safetyKeys("NUMBER_PARAMS"), ...safetyKeys("BOOLEAN_PARAMS"),
    ...safetyKeys("STRING_PARAMS"), "page_path",
  ]);

  test("extractor names bogus events and params", () => {
    expect(emittedIn("track('no_such_event',{bogus_key:1,plots:2})"))
      .toEqual([{ event: "no_such_event", params: ["bogus_key", "plots"] }]);
  });
  test("every literal track event is allowlisted", () => {
    const events = [...new Set(emitted().map((call) => call.event))];
    expect(events).toContain("plant");
    expect(events).toContain("page_view");
    const missing = events.filter((event) =>
      !ALLOWED_EVENT_NAMES.includes(
        event as typeof ALLOWED_EVENT_NAMES[number])
      && !KNOWN_MISSING_EVENTS.includes(event));
    expect(missing).toEqual([]);
  });
  test("every emitted param key is allowlisted", () => {
    const params = [...new Set(emitted().flatMap((call) => call.params))];
    expect(params).toContain("plots");
    const missing = params.filter((param) => !allowedParams.has(param)
      && !KNOWN_MISSING_PARAMS.includes(param)
      && !PRIVACY_DROPPED_PARAMS.includes(param));
    expect(missing).toEqual([]);
  });
  test("known-missing allowlists have not rotted", () => {
    const calls = emitted();
    for (const event of KNOWN_MISSING_EVENTS) {
      expect(calls.some((call) => call.event === event)).toBe(true);
      expect(ALLOWED_EVENT_NAMES).not.toContain(event);
    }
    for (const param of KNOWN_MISSING_PARAMS) {
      expect(calls.some((call) => call.params.includes(param))).toBe(true);
      expect(allowedParams.has(param)).toBe(false);
    }
    for (const param of PRIVACY_DROPPED_PARAMS) {
      expect(allowedParams.has(param)).toBe(false);
    }
  });
  test("inline transport mirror matches safety.ts", () => {
    expect(inlineKeys("ALLOWED_EVENTS").sort())
      .toEqual([...ALLOWED_EVENT_NAMES].sort());
    for (const name of ["NUMBER_PARAMS", "BOOLEAN_PARAMS", "STRING_PARAMS"]) {
      expect(inlineKeys(name).sort()).toEqual(safetyKeys(name).sort());
    }
    expect(indexHtml).toContain(
      `var GA_MEASUREMENT_ID='${GA_MEASUREMENT_ID}'`);
    expect(indexHtml).toContain(`'${ANALYTICS_OPT_OUT_KEY}'`);
  });
});

describe("literal DOM ids", () => {
  // getElementById returns null for a typo'd or renamed id:
  // guarded call sites silently no-op and cast-and-dereference
  // sites throw only when reached, so neither breaks the build
  // (same silent class as the b18 animals images). Ids resolve
  // against both entry pages (index.html for the game,
  // components.html for the gallery) plus ids created at runtime
  // in TS templates / .id assignments, extracted from source.
  // Known missing, cleanup rides the next deploy/tag bump
  // (Ganesh's call, with flowers_purple): ui/sheets.ts looks up
  // basketBtn, removed with Basket/Today; the lookup is guarded
  // by if(ctx._bb) and _bb is typed HTMLElement | null, so it is
  // dead but harmless.
  const KNOWN_MISSING: string[] = [];

  function sourceFiles(dir: string): string[] {
    return readdirSync(dir).flatMap((entry) => {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) return sourceFiles(path);
      return path.endsWith(".ts") && !path.endsWith(".generated.ts")
        ? [path] : [];
    });
  }
  function referencedIdsIn(text: string): string[] {
    return [...text.matchAll(
      /\bgetElementById\(\s*['"]([A-Za-z][\w-]*)['"]/g)]
      .map((match) => match[1]);
  }
  function sheetIdsIn(text: string): string[] {
    return [...text.matchAll(/\bopenSheet\(\s*['"]([A-Za-z][\w-]*)['"]/g)]
      .map((match) => match[1]);
  }
  function dynamicIdsIn(text: string): string[] {
    return [
      ...text.matchAll(/\.id\s*=\s*['"]([A-Za-z][\w-]*)['"]/g),
      ...text.matchAll(/\bid=\\?['"]([A-Za-z][\w-]*)['"]/g),
      ...text.matchAll(
        /setAttribute\(\s*['"]id['"]\s*,\s*['"]([A-Za-z][\w-]*)['"]/g),
    ].map((match) => match[1]);
  }
  function htmlIds(file: string): string[] {
    const text = readFileSync(join(root, file), "utf8");
    return [...text.matchAll(/\bid\s*=\s*['"]([A-Za-z][\w-]*)['"]/g)]
      .map((match) => match[1]);
  }
  function sheetElementIds(): string[] {
    const text = readFileSync(join(root, "src/index.html"), "utf8");
    return [...text.matchAll(/<[^>]*>/g)].flatMap((tag) => {
      const id = tag[0].match(/\bid\s*=\s*['"]([A-Za-z][\w-]*)['"]/);
      const classes = tag[0].match(/\bclass\s*=\s*['"]([^'"]*)['"]/);
      return id && classes && classes[1].split(/\s+/).includes("sheet")
        ? [id[1]] : [];
    });
  }
  const sources = sourceFiles(join(root, "src"))
    .map((file) => readFileSync(file, "utf8"));
  const referenced = sources.flatMap(referencedIdsIn);
  const defined = new Set([
    ...htmlIds("src/index.html"),
    ...htmlIds("src/components.html"),
    ...sources.flatMap(dynamicIdsIn),
  ]);

  test("extractor names bogus literals", () => {
    expect(referencedIdsIn("document.getElementById('no_such_id')"))
      .toEqual(["no_such_id"]);
    expect(sheetIdsIn("ctx.openSheet('no_such_sheet')"))
      .toEqual(["no_such_sheet"]);
    expect(dynamicIdsIn("el.id = 'made_up'; `<p id=\"also_made\">`"))
      .toEqual(["made_up", "also_made"]);
  });
  test("every literal getElementById id resolves", () => {
    expect(referenced).toContain("menuBtn");
    // gallery resolves in components.html; galleryLog and
    // postcardCanvas only exist as runtime-created ids.
    expect(referenced).toContain("gallery");
    expect(referenced).toContain("galleryLog");
    expect(referenced).toContain("postcardCanvas");
    const missing = [...new Set(referenced)]
      .filter((id) => !defined.has(id) && !KNOWN_MISSING.includes(id));
    expect(missing).toEqual([]);
  });
  test("known-missing allowlist has not rotted", () => {
    for (const id of KNOWN_MISSING) {
      expect(referenced).toContain(id);
      expect(defined.has(id)).toBe(false);
    }
  });
  test("every literal openSheet id is a sheet element", () => {
    const opened = [...new Set(sources.flatMap(sheetIdsIn))];
    expect(opened).toContain("marketSheet");
    const sheets = new Set(sheetElementIds());
    expect(sheets.size).toBeGreaterThan(10);
    expect(opened.filter((id) => !sheets.has(id))).toEqual([]);
  });
});

describe("literal CSS classes", () => {
  // A class name JS toggles, assigns, or queries that no
  // stylesheet defines fails silently: the state change simply
  // has no visual effect and nothing breaks the build (same
  // silent class as the b18 animals images). Literal classes
  // resolve against every src/**/*.css selector, inline <style>
  // in both entry pages, class attributes in those pages, and
  // class attributes in TS templates. The four known-unstyled
  // names are deliberate hooks, not styling: bloom-coin-pill
  // and bloom-menu-grid mark components styled via .pill and
  // .menuGrid; body.kbd is JS-read keyboard state (focus
  // styling is global :focus-visible); body.reduced-motion
  // mirrors ctx.reduced while CSS uses the media query.
  const KNOWN_UNSTYLED = [
    "bloom-coin-pill", "bloom-menu-grid", "kbd", "reduced-motion",
  ];

  function filesUnder(dir: string, suffix: string): string[] {
    return readdirSync(dir).flatMap((entry) => {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) return filesUnder(path, suffix);
      return path.endsWith(suffix)
        && !path.endsWith(".generated.ts") ? [path] : [];
    });
  }
  function usedClassesIn(text: string): string[] {
    const classes: string[] = [];
    // First literal arg always; add/remove take further literal
    // class names. toggle's second arg is a boolean expression
    // whose quoted strings are not classes (value!=='unlocked').
    for (const call of text.matchAll(
      /classList\.(add|remove|toggle|contains)\(([^)]*)\)/g)) {
      const first = call[2].match(/^\s*['"]([\w-]+)['"]/);
      if (first) classes.push(first[1]);
      if (call[1] === "add" || call[1] === "remove") {
        classes.push(...[...call[2].matchAll(/,\s*['"]([\w-]+)['"]/g)]
          .map((match) => match[1]));
      }
    }
    for (const match of text.matchAll(
      /\.className\s*\+?=\s*['"]([^'"]+)['"]/g)) {
      classes.push(...match[1].split(/\s+/).filter(Boolean));
    }
    for (const match of text.matchAll(
      /(?:querySelector(?:All)?|closest|matches)\(\s*['"]([^'"]+)['"]/g)) {
      classes.push(...[...match[1].matchAll(/\.([A-Za-z_-][\w-]*)/g)]
        .map((inner) => inner[1]));
    }
    return classes;
  }
  function createdClassesIn(text: string): string[] {
    return [...text.matchAll(/class\s*=\s*\\?["']([^"']+)["']/g)]
      .flatMap((match) => match[1].split(/\s+/))
      .filter((name) => /^[A-Za-z_-][\w-]*$/.test(name));
  }
  function definedClassesIn(css: string): string[] {
    const stripped = css
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/url\([^)]*\)/g, "")
      .replace(/"[^"]*"|'[^']*'/g, "");
    return [...stripped.matchAll(/\.([A-Za-z_-][\w-]*)/g)]
      .map((match) => match[1]);
  }
  const sources = filesUnder(join(root, "src"), ".ts")
    .map((file) => readFileSync(file, "utf8"));
  const pages = ["src/index.html", "src/components.html"]
    .map((file) => readFileSync(join(root, file), "utf8"));
  const styled = new Set([
    ...filesUnder(join(root, "src"), ".css")
      .flatMap((file) => definedClassesIn(readFileSync(file, "utf8"))),
    ...pages.flatMap((page) =>
      [...page.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)]
        .flatMap((match) => definedClassesIn(match[1]))),
  ]);
  const created = new Set([
    ...sources.flatMap(createdClassesIn),
    ...pages.flatMap(createdClassesIn),
  ]);
  const used = [...new Set(sources.flatMap(usedClassesIn))];

  test("extractor names bogus literals", () => {
    expect(usedClassesIn(
      "el.classList.add('no_such_class', 'also_missing');"
      + " el.classList.toggle('open', value !== 'unlocked');"
      + " el.className = 'made_up other';"
      + " root.querySelector('.not_here .nested_missing');"))
      .toEqual([
        "no_such_class", "also_missing", "open", "made_up",
        "other", "not_here", "nested_missing",
      ]);
    expect(definedClassesIn(
      ".real:hover{color:red}/* .commented{} */"
      + ".bg{background:url(img.fake.png)}"))
      .toEqual(["real", "bg"]);
  });
  test("every literal class resolves", () => {
    expect(used).toContain("open");
    // menuLabel exists only as an HTML hook; searchToggle is
    // created by a TS template in the same file that queries it.
    expect(used).toContain("menuLabel");
    expect(created.has("menuLabel")).toBe(true);
    expect(used).toContain("searchToggle");
    expect(created.has("searchToggle")).toBe(true);
    const missing = used.filter((name) => !styled.has(name)
      && !created.has(name) && !KNOWN_UNSTYLED.includes(name));
    expect(missing).toEqual([]);
  });
  test("known-unstyled allowlist has not rotted", () => {
    for (const name of KNOWN_UNSTYLED) {
      expect(used).toContain(name);
      expect(styled.has(name)).toBe(false);
    }
  });
});

describe("literal CSS variables", () => {
  // A var(--x) whose definition was renamed fails silently: the
  // declaration is invalid at computed-value time and the property
  // quietly falls back to inherited/initial, breaking no type or
  // build (same silent class as the b18 animals images). Every
  // var() use without a fallback must resolve to a definition in
  // src/**/*.css or a JS setProperty literal, and every JS read
  // (safeInset / getPropertyValue literal) must be CSS-defined,
  // since safeInset swallows a miss as 0. --p is the loader
  // progress value: set from JS in index.html, read with a
  // fallback, never CSS-defined. The known-unused tokens are
  // defined design tokens nothing reads yet; pinning them means
  // a new dead token (or a use silently dropped) is named.
  const KNOWN_UNUSED = [
    "--btn-h", "--card-gap", "--gold", "--pad", "--paper",
    "--r", "--s6", "--safe-left", "--safe-right",
  ];

  function filesUnder(dir: string, suffix: string): string[] {
    return readdirSync(dir).flatMap((entry) => {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) return filesUnder(path, suffix);
      return path.endsWith(suffix)
        && !path.endsWith(".generated.ts") ? [path] : [];
    });
  }
  function definedVarsIn(css: string): string[] {
    const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "");
    return [...stripped.matchAll(/(--[A-Za-z][\w-]*)\s*:/g)]
      .map((match) => match[1]);
  }
  function usedVarsIn(text: string): { name: string; fallback: boolean }[] {
    return [...text.matchAll(/var\(\s*(--[A-Za-z][\w-]*)\s*(,|\))/g)]
      .map((match) => ({ name: match[1], fallback: match[2] === "," }));
  }
  function jsSetVarsIn(text: string): string[] {
    return [...text.matchAll(
      /setProperty\(\s*['"](--[A-Za-z][\w-]*)['"]/g)]
      .map((match) => match[1]);
  }
  function jsReadVarsIn(text: string): string[] {
    return [...text.matchAll(
      /(?:safeInset|getPropertyValue)\(\s*['"](--[A-Za-z][\w-]*)['"]/g)]
      .map((match) => match[1]);
  }
  const sources = filesUnder(join(root, "src"), ".ts")
    .map((file) => readFileSync(file, "utf8"));
  const pages = ["src/index.html", "src/components.html"]
    .map((file) => readFileSync(join(root, file), "utf8"));
  const defined = new Set(
    filesUnder(join(root, "src"), ".css")
      .flatMap((file) => definedVarsIn(readFileSync(file, "utf8"))));
  const used = [
    ...filesUnder(join(root, "src"), ".css")
      .flatMap((file) => usedVarsIn(readFileSync(file, "utf8"))),
    ...sources.flatMap(usedVarsIn),
    ...pages.flatMap(usedVarsIn),
  ];
  const jsSet = new Set([
    ...sources.flatMap(jsSetVarsIn), ...pages.flatMap(jsSetVarsIn),
  ]);
  const jsRead = [...new Set([
    ...sources.flatMap(jsReadVarsIn), ...pages.flatMap(jsReadVarsIn),
  ])];

  test("extractor names bogus literals", () => {
    expect(definedVarsIn(
      ":root{--real:1px}/* --commented:2px */.a{--own:3px}"))
      .toEqual(["--real", "--own"]);
    expect(usedVarsIn(
      ".a{width:var(--no_such_var);height:var(--also_missing, 4px)}"))
      .toEqual([
        { name: "--no_such_var", fallback: false },
        { name: "--also_missing", fallback: true },
      ]);
    expect(jsSetVarsIn("el.style.setProperty('--made_up', 1)"))
      .toEqual(["--made_up"]);
    expect(jsReadVarsIn(
      "ctx.safeInset('--not_here');"
      + " style.getPropertyValue('--nested_missing')"))
      .toEqual(["--not_here", "--nested_missing"]);
  });
  test("every var() without a fallback resolves", () => {
    const names = used.map((use) => use.name);
    expect(names).toContain("--ink");
    // --p is JS-set loader progress, only ever read with fallback.
    expect(defined.has("--p")).toBe(false);
    expect(jsSet.has("--p")).toBe(true);
    expect(used.filter((use) => use.name === "--p")
      .every((use) => use.fallback)).toBe(true);
    const missing = [...new Set(used
      .filter((use) => !use.fallback
        && !defined.has(use.name) && !jsSet.has(use.name))
      .map((use) => use.name))];
    expect(missing).toEqual([]);
  });
  test("every JS-read variable is CSS-defined", () => {
    expect(jsRead).toContain("--safe-top");
    expect(jsRead).toContain("--safe-bottom");
    expect(jsRead.filter((name) => !defined.has(name))).toEqual([]);
  });
  test("known-unused allowlist has not rotted", () => {
    const read = new Set([
      ...used.map((use) => use.name), ...jsRead, ...jsSet,
    ]);
    const unused = [...defined].filter((name) => !read.has(name));
    expect(unused.sort()).toEqual([...KNOWN_UNUSED].sort());
  });
});

describe("literal data attributes", () => {
  // A data-* name is a string contract between markup/templates,
  // dataset reads, and [data-*] selectors in TS and CSS: renaming
  // one side breaks no type or build, the read just quietly gets
  // undefined and the selector matches nothing (same silent class
  // as the b18 animals images). Every reader (dataset.x read,
  // [data-x] selector, getAttribute) must resolve to a writer
  // (data-x in markup/a template, dataset.x assignment, or
  // setAttribute). Known-unread writers are pinned: data-component,
  // data-gallery-canvas and data-pill-x/y + data-label (land pill)
  // are read by the e2e suites, data-side is a tooltip diagnostic
  // nothing reads yet.
  const KNOWN_UNREAD = [
    "data-component", "data-gallery-canvas", "data-side",
    "data-pill-x", "data-pill-y", "data-label",
  ];

  function filesUnder(dir: string, suffix: string): string[] {
    return readdirSync(dir).flatMap((entry) => {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) return filesUnder(path, suffix);
      return path.endsWith(suffix)
        && !path.endsWith(".generated.ts") ? [path] : [];
    });
  }
  function kebab(camel: string): string {
    return "data-" + camel
      .replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
  }
  function markupWritersIn(text: string): string[] {
    // A selector [data-x=".."] is a reader, not a writer, and a
    // comment mentioning data-saver is neither: a markup writer
    // is followed by =, >, or the next attribute name.
    return [...text.matchAll(
      /(?<!\[)\b(data-[a-z][a-z0-9-]*)(?==|>|\s+[a-z])/g)]
      .map((match) => match[1]);
  }
  function datasetWritersIn(text: string): string[] {
    return [...text.matchAll(
      /dataset\.([A-Za-z_$][\w$]*)\s*=(?![=>])/g)]
      .map((match) => kebab(match[1]));
  }
  function datasetReadersIn(text: string): string[] {
    return [...text.matchAll(/dataset\.([A-Za-z_$][\w$]*)/g)]
      .filter((match) => !/^\s*=(?![=>])/
        .test(text.slice((match.index ?? 0) + match[0].length)))
      .map((match) => kebab(match[1]));
  }
  function selectorReadersIn(text: string): string[] {
    return [...text.matchAll(/\[(data-[a-z][a-z0-9-]*)/g)]
      .map((match) => match[1]);
  }
  function attributeNamesIn(text: string, verb: string): string[] {
    const pattern = new RegExp(
      verb + "\\(\\s*['\"](data-[a-z][a-z0-9-]*)['\"]", "g");
    return [...text.matchAll(pattern)].map((match) => match[1]);
  }
  const pages = [
    ...filesUnder(join(root, "src"), ".ts"),
    ...filesUnder(join(root, "src"), ".html"),
  ].map((file) => readFileSync(file, "utf8"));
  const styles = filesUnder(join(root, "src"), ".css")
    .map((file) => readFileSync(file, "utf8"));
  const writers = new Set(pages.flatMap((text) => [
    ...markupWritersIn(text), ...datasetWritersIn(text),
    ...attributeNamesIn(text, "setAttribute"),
  ]));
  const readers = new Set([
    ...pages.flatMap((text) => [
      ...datasetReadersIn(text), ...selectorReadersIn(text),
      ...attributeNamesIn(text, "getAttribute"),
    ]),
    ...styles.flatMap(selectorReadersIn),
  ]);

  test("extractor names bogus literals", () => {
    expect(markupWritersIn(
      '<button data-close aria-label="x"><span data-coins></span>'
      + '<a data-menu-id="m"></a>'
      + ' .x[data-kind="discount"]{color:red}'
      + ' // yield to data-saver / slow links'))
      .toEqual(["data-close", "data-coins", "data-menu-id"]);
    expect(datasetWritersIn(
      "el.dataset.seedKey = k; el.dataset.html = h;"))
      .toEqual(["data-seed-key", "data-html"]);
    expect(datasetReadersIn(
      "if (el.dataset.seedKey !== k) el.dataset.seedKey = k;"
      + " const v = el.dataset.iconSize;"
      + " delete el.dataset.armed;"))
      .toEqual(["data-seed-key", "data-icon-size", "data-armed"]);
    expect(selectorReadersIn(
      "querySelector('[data-no-such]');"
      + " .modeBtn[data-mode='sow']{}"))
      .toEqual(["data-no-such", "data-mode"]);
    expect(attributeNamesIn(
      "el.setAttribute('data-made-up', '1')", "setAttribute"))
      .toEqual(["data-made-up"]);
  });
  test("every data attribute reader resolves to a writer", () => {
    expect(readers.has("data-mode")).toBe(true);
    expect(readers.has("data-icon-size")).toBe(true);
    expect([...readers].filter((name) => !writers.has(name)))
      .toEqual([]);
  });
  test("known-unread allowlist has not rotted", () => {
    const unread = [...writers]
      .filter((name) => !readers.has(name));
    expect(unread.sort()).toEqual([...KNOWN_UNREAD].sort());
  });
});

describe("literal storage keys", () => {
  // A storage key is a string contract with no type behind it:
  // renaming one side breaks no build, the read just quietly
  // gets null and the state resets every visit. Two shapes bite.
  // Slot keys (readSlot/writeSlotVerified/removeSlot literals)
  // persist to IndexedDB only if listed in SLOT_KEYS in
  // save/indexedDb.ts; an unlisted slot writes to the in-memory
  // cache alone, readback still passes, and it vanishes on
  // reload. Literal localStorage keys are split across files
  // (bloom-pan-seen is read in garden/sceneSync.ts, written in
  // input/gestures.ts) and mirrored in the inline entry page, so
  // every literal key must pair a get with a set, match a *_KEY
  // constant that owns it, or be a known read-only flag:
  // bloom-dev is set by hand for prototype-fast, never by the app.
  const KNOWN_READ_ONLY = ["bloom-dev"];

  function filesUnder(dir: string, suffix: string): string[] {
    return readdirSync(dir).flatMap((entry) => {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) return filesUnder(path, suffix);
      return path.endsWith(suffix)
        && !path.endsWith(".generated.ts") ? [path] : [];
    });
  }
  function slotKeysIn(text: string): string[] {
    return [...text.matchAll(
      /\b(?:readSlot|writeSlotVerified|removeSlot)\(\s*['"](bloom-[A-Za-z0-9-]+)['"]/g)]
      .map((match) => match[1]);
  }
  function declaredSlotKeysIn(text: string): string[] {
    const block = text.match(/const SLOT_KEYS = \[([\s\S]*?)\];/);
    if (!block) return [];
    return [...block[1].matchAll(/['"](bloom-[A-Za-z0-9-]+)['"]/g)]
      .map((match) => match[1]);
  }
  function localKeysIn(text: string, verb: string): string[] {
    const pattern = new RegExp(
      "localStorage\\." + verb
      + "\\(\\s*['\"](bloom-[A-Za-z0-9-]+)['\"]", "g");
    return [...text.matchAll(pattern)].map((match) => match[1]);
  }
  function constantKeysIn(text: string): string[] {
    return [...text.matchAll(
      /\b[A-Z][A-Z0-9_]*_KEY\s*=\s*['"](bloom-[A-Za-z0-9-]+)['"]/g)]
      .map((match) => match[1]);
  }
  const sources = [
    ...filesUnder(join(root, "src"), ".ts"),
    ...filesUnder(join(root, "src"), ".html"),
  ].map((file) => readFileSync(file, "utf8"));
  const slotLiterals = new Set(sources.flatMap(slotKeysIn));
  const declaredSlots = new Set(declaredSlotKeysIn(
    readFileSync(join(root, "src/save/indexedDb.ts"), "utf8")));
  const localGets = new Set(
    sources.flatMap((text) => localKeysIn(text, "getItem")));
  const localSets = new Set(
    sources.flatMap((text) => localKeysIn(text, "setItem")));
  const constantKeys = new Set(sources.flatMap(constantKeysIn));

  test("extractor names bogus literals", () => {
    expect(slotKeysIn(
      "ctx.saveRepository.readSlot('bloom-no-such-slot');"
      + " repo.writeSlotVerified(\"bloom-made-up\", v);"
      + " readSlot(key: string) {}"))
      .toEqual(["bloom-no-such-slot", "bloom-made-up"]);
    expect(declaredSlotKeysIn(
      "const SLOT_KEYS = [\n  \"bloom-alpha\", \"bloom-beta\",\n];"))
      .toEqual(["bloom-alpha", "bloom-beta"]);
    expect(localKeysIn(
      "localStorage.getItem('bloom-not-here');"
      + " localStorage.setItem('bloom-not-here', '1')", "getItem"))
      .toEqual(["bloom-not-here"]);
    expect(constantKeysIn(
      "export const MADE_UP_KEY = \"bloom-invented\";"
      + " const QUARANTINE_PREFIX = \"bloom-quarantine-\";"))
      .toEqual(["bloom-invented"]);
  });
  test("slot literals match SLOT_KEYS exactly", () => {
    expect(slotLiterals.has("bloom-undo")).toBe(true);
    expect(declaredSlots.size).toBeGreaterThan(0);
    expect([...slotLiterals].sort())
      .toEqual([...declaredSlots].sort());
  });
  test("every literal localStorage key resolves", () => {
    // Cross-file pair: read in sceneSync, written in gestures.
    expect(localGets.has("bloom-pan-seen")).toBe(true);
    expect(localSets.has("bloom-pan-seen")).toBe(true);
    const literalKeys = new Set([...localGets, ...localSets]);
    const unresolved = [...literalKeys].filter((key) =>
      !(localGets.has(key) && localSets.has(key))
      && !constantKeys.has(key)
      && !KNOWN_READ_ONLY.includes(key));
    expect(unresolved).toEqual([]);
  });
  test("known read-only allowlist has not rotted", () => {
    for (const key of KNOWN_READ_ONLY) {
      expect(localGets.has(key)).toBe(true);
      expect(localSets.has(key)).toBe(false);
      expect(constantKeys.has(key)).toBe(false);
    }
  });
});

describe("literal hash-link prefixes", () => {
  // A hash prefix is a string contract between the code that
  // writes a share link and every place that reads one back:
  // renaming one side breaks no type or build, the link just
  // quietly opens as a plain garden (or, for a backup, never
  // offers the restore). Current writers emit #gift=, #pollen=,
  // #v= (visit), #b= (compressed backup) and #backup= (plain
  // fallback). #visit= and #save= are legacy reader-only
  // prefixes: old links must keep opening, nothing writes them.
  // Alias pairs (visit/v, backup/b) must be handled together:
  // a file that special-cases the legacy spelling but not the
  // current one is dead code for every link written today.
  // Known bug, pinned below: pwa/retention.ts swaps the page
  // title/OG text for #gift= and legacy #visit= only, so a
  // current #v= visit link never gets the visit title. The
  // one-line fix rides the next deploy/tag bump.
  const KNOWN_ALIAS_GAPS: string[] = [];
  const LEGACY_READERS = ["save", "visit"];

  function filesUnder(dir: string, suffix: string): string[] {
    return readdirSync(dir).flatMap((entry) => {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) return filesUnder(path, suffix);
      return path.endsWith(suffix)
        && !path.endsWith(".generated.ts") ? [path] : [];
    });
  }
  function writerPrefixesIn(text: string): string[] {
    return [...text.matchAll(
      /(?:shareLink\(|return)\s*['"]#([A-Za-z]+)=/g)]
      .map((match) => match[1]);
  }
  function readerPrefixesIn(text: string): string[] {
    return [...text.matchAll(
      /(?:startsWith|indexOf)\(\s*['"]#([A-Za-z]+)=/g)]
      .map((match) => match[1]);
  }
  function regexPrefixesIn(text: string): string[] {
    return [...text.matchAll(/#\(\?:([A-Za-z|]+)\)=/g)]
      .flatMap((match) => match[1].split("|"));
  }
  const files = [
    ...filesUnder(join(root, "src"), ".ts"),
    ...filesUnder(join(root, "src"), ".html"),
  ];
  const byFile = files.map((file) => ({
    name: file.slice(root.length + 1),
    text: readFileSync(file, "utf8"),
  }));
  const writers = new Set(
    byFile.flatMap(({ text }) => writerPrefixesIn(text)));
  const readers = new Set(byFile.flatMap(({ text }) => [
    ...readerPrefixesIn(text), ...regexPrefixesIn(text),
  ]));

  test("extractor names bogus literals", () => {
    expect(writerPrefixesIn(
      "ctx.shareLink('#gift='+k); return'#b='+bytes;"
      + " ctx.shareLink(hash); // legacy #visit= link"))
      .toEqual(["gift", "b"]);
    expect(readerPrefixesIn(
      "if(h.startsWith('#visitBogus='))x();"
      + " location.hash.indexOf('#gift=')===0"))
      .toEqual(["visitBogus", "gift"]);
    expect(regexPrefixesIn(
      "t.match(/#(?:b|backup|save)=[^\\s]+/);"
      + " /#(?:v|visit)=/i.test(v)"))
      .toEqual(["b", "backup", "save", "v", "visit"]);
  });
  test("every written hash prefix has a reader", () => {
    expect([...writers].sort())
      .toEqual(["b", "backup", "gift", "pollen", "v"]);
    expect([...writers].filter((name) => !readers.has(name)))
      .toEqual([]);
  });
  test("legacy prefixes stay reader-only", () => {
    const readerOnly = [...readers]
      .filter((name) => !writers.has(name));
    expect(readerOnly.sort()).toEqual([...LEGACY_READERS].sort());
  });
  test("alias pairs are handled together, known gap pinned", () => {
    const gaps = byFile
      .filter(({ text }) => {
        const read = new Set(readerPrefixesIn(text));
        return (read.has("visit") && !read.has("v"))
          || (read.has("backup") && !read.has("b"));
      })
      .map(({ name }) => name);
    expect(gaps).toEqual(KNOWN_ALIAS_GAPS);
  });
});

describe("literal query params", () => {
  // A query param is a string contract between whoever writes
  // the link (e2e goto URLs, hand-shared dev links) and the
  // boot/gallery code that reads location.search: renaming one
  // side breaks no type or build, the flag just quietly stops
  // working (dev growth off, gallery clock running). Readers:
  // index.html inline (?dev=fast, ?ga_debug=1, ?loader=),
  // debugSurface (?test=1), gallery (?motion=reduce, ?t=,
  // ?crop=). Value-pinned readers only fire on one exact
  // value, so a writer with the right name and wrong value is
  // just as dead. Asset cache-busts (qr.js?v=BUILD) are not
  // page params and stay out: writers must follow ".html?".
  // Found by this audit: platform e2e wrote ?open=1, which
  // nothing reads, but it was load-bearing: the changed query
  // forced a full reload, where ?dev=fast plus a new hash is
  // a same-document navigation and handleHash never reruns
  // (verified: preview timed out without it). Replaced with
  // an explicit about:blank hop in the e2e, guard added here.
  const VALUE_PINNED: Record<string, string> = {
    dev: "fast", ga_debug: "1", motion: "reduce", test: "1",
  };

  function filesUnder(dir: string, suffix: string): string[] {
    return readdirSync(dir).flatMap((entry) => {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) return filesUnder(path, suffix);
      return path.endsWith(suffix)
        && !path.endsWith(".generated.ts") ? [path] : [];
    });
  }
  function readerNamesIn(text: string): string[] {
    return [
      ...[...text.matchAll(
        /\b(?:params|q)\.(?:get|has)\(\s*['"]([A-Za-z][\w-]*)['"]/g)]
        .map((match) => match[1]),
      ...Object.keys(readerValuesIn(text)),
    ];
  }
  function readerValuesIn(text: string): Record<string, string> {
    const pairs = [
      ...text.matchAll(/\[\?&]([A-Za-z][\w-]*)=([A-Za-z0-9]+)/g),
      ...text.matchAll(
        /search\.includes\(\s*['"]([A-Za-z][\w-]*)=([A-Za-z0-9]+)['"]/g),
      ...text.matchAll(
        /\b(?:params|q)\.get\(\s*['"]([A-Za-z][\w-]*)['"]\)\s*===\s*['"]([^'"]+)['"]/g),
    ];
    return Object.fromEntries(
      pairs.map((match) => [match[1], match[2]]));
  }
  function writtenParamsIn(text: string): Record<string, string[]> {
    const written: Record<string, string[]> = {};
    for (const match of text.matchAll(
      /\.html\?([A-Za-z][\w-]*=[^`'"\s&#${}]+(?:&[A-Za-z][\w-]*=[^`'"\s&#${}]+)*)/g)) {
      for (const pair of match[1].split("&")) {
        const [name, value] = pair.split("=");
        (written[name] ??= []).push(value);
      }
    }
    return written;
  }
  const srcFiles = [
    ...filesUnder(join(root, "src"), ".ts"),
    ...filesUnder(join(root, "src"), ".html"),
  ];
  const srcText = srcFiles
    .map((file) => readFileSync(file, "utf8")).join("\n");
  const readers = new Set(readerNamesIn(srcText));
  const written: Record<string, string[]> = {};
  for (const file of filesUnder(join(root, "tests"), ".cjs")) {
    for (const [name, values] of Object.entries(
      writtenParamsIn(readFileSync(file, "utf8")))) {
      (written[name] ??= []).push(...values);
    }
  }

  test("extractor names bogus literals", () => {
    expect(readerNamesIn(
      "params.get('motion'); q.has('loader');"
      + " /[?&]dev=fast/.test(s); location.search.includes('test=1');"
      + " map.get('coins')"))
      .toEqual(["motion", "loader", "dev", "test"]);
    expect(readerValuesIn(
      "/[?&]ga_debug=1/; params.get(\"motion\") === \"reduce\""))
      .toEqual({ ga_debug: "1", motion: "reduce" });
    expect(writtenParamsIn(
      "goto(`${base}/index.html?dev=fast&openBogus=1${hash}`);"
      + " goto('components.html?t=0'); sc.src='qr.js?v=b1'"))
      .toEqual({ dev: ["fast"], openBogus: ["1"], t: ["0"] });
  });
  test("reader set and value pins are exact", () => {
    expect([...readers].sort()).toEqual(
      ["crop", "dev", "ga_debug", "loader", "motion", "t", "test"]);
    expect(readerValuesIn(srcText)).toEqual(VALUE_PINNED);
  });
  test("every written param has a reader, values match pins", () => {
    expect(Object.keys(written).sort())
      .toEqual(["dev", "motion", "t"]);
    expect(Object.keys(written)
      .filter((name) => !readers.has(name))).toEqual([]);
    for (const [name, values] of Object.entries(written)) {
      const pinned = VALUE_PINNED[name];
      if (pinned) expect([...new Set(values)]).toEqual([pinned]);
    }
  });
});

describe("literal CSS animation names", () => {
  // An animation name is a string contract between the
  // `animation:` shorthand (or `animation-name:`) and its
  // `@keyframes` block: renaming or typo-ing one side breaks
  // no type or build, the element just silently stops moving
  // (loader sway/bob/fall, tap ack, pet pop, market pulse).
  // A defined-but-unused @keyframes is the same drift from
  // the other side, so both directions are pinned exact.
  // `animation-delay:`/`-duration:` longhands carry no name
  // and must not be read as one.
  const KEYWORDS = new Set([
    "none", "infinite", "ease", "ease-in", "ease-out",
    "ease-in-out", "linear", "step-start", "step-end",
    "normal", "reverse", "alternate", "alternate-reverse",
    "forwards", "backwards", "both", "running", "paused",
    "initial", "inherit", "unset", "revert",
  ]);

  function filesUnder(dir: string, suffix: string): string[] {
    return readdirSync(dir).flatMap((entry) => {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) return filesUnder(path, suffix);
      return path.endsWith(suffix)
        && !path.endsWith(".generated.ts") ? [path] : [];
    });
  }
  function definedIn(text: string): string[] {
    return [...text.matchAll(/@keyframes\s+([A-Za-z_-][\w-]*)/g)]
      .map((match) => match[1]);
  }
  function usedIn(text: string): string[] {
    const names: string[] = [];
    for (const match of text.matchAll(
      /(?<![-\w])animation(?:-name)?\s*:\s*([^;}]+)/g)) {
      const value = match[1]
        .replace(/[\w-]+\([^)]*\)/g, " ")
        .replace(/!important/g, " ");
      for (const part of value.split(",")) {
        for (const token of part.trim().split(/\s+/)) {
          if (/^[A-Za-z_-][\w-]*$/.test(token)
            && !KEYWORDS.has(token)) names.push(token);
        }
      }
    }
    return names;
  }
  const srcText = [".css", ".html", ".ts"]
    .flatMap((suffix) => filesUnder(join(root, "src"), suffix))
    .map((file) => readFileSync(file, "utf8")).join("\n");
  const defined = [...new Set(definedIn(srcText))].sort();
  const used = [...new Set(usedIn(srcText))].sort();

  test("extractor names bogus literals", () => {
    expect(usedIn(
      ".a{animation:pulse .35s ease-in-out infinite}"
      + ".b{animation:none!important}"
      + ".c{animation:lFall 7s linear infinite,"
      + " bogusSpin 1s cubic-bezier(.1,.2,.3,.4) both}"
      + ".d{animation-name:tipIn, none}"
      + ".e{animation-delay:.38s;animation-duration:6s}"))
      .toEqual(["pulse", "lFall", "bogusSpin", "tipIn"]);
    expect(definedIn(
      "@keyframes pulse{40%{transform:scale(1.12)}}"
      + "@keyframes unusedSpin{to{transform:rotate(1turn)}}"))
      .toEqual(["pulse", "unusedSpin"]);
  });
  test("every used animation name has a @keyframes block", () => {
    expect(used.filter((name) => !defined.includes(name)))
      .toEqual([]);
  });
  test("used and defined sets are exact, no dead keyframes", () => {
    expect(used).toEqual(defined);
    expect(used).toEqual([
      "firstRingPulse", "helpBob", "lBob", "lDrop", "lFall",
      "lKoi", "lSway", "landPulse", "marketPulse", "petHappy",
      "petPop", "petPulse", "pulse", "tapAck", "tipIn",
    ]);
  });
});

describe("literal IndexedDB object stores", () => {
  // An object-store name is a string contract between the
  // upgrade handler that creates it and every transaction /
  // objectStore() call that uses it: a typo or rename on one
  // side passes typecheck and build, then throws NotFoundError
  // at runtime on the save/load path, where the fallback quietly
  // demotes the garden to localStorage. keyPath is the same
  // shape: gardens records are keyed by id, meta/slots by key,
  // and a wrong keyPath only fails when a record is put. A
  // transaction whose store list omits a store its body opens
  // throws the same way, so each transaction's scope is checked
  // against the objectStore() calls that follow it in source
  // order (one live tx at a time in this file; interleaved
  // transactions would need a real parser, and this guard
  // failing then is the prompt to write one).
  const EXPECTED_KEY_PATHS: Record<string, string> = {
    gardens: "id", meta: "key", slots: "key",
  };
  const EXPECTED_STORES = Object.keys(EXPECTED_KEY_PATHS).sort();

  function createdStoresIn(text: string): Record<string, string> {
    return Object.fromEntries([...text.matchAll(
      /\.createObjectStore\(\s*['"]([\w-]+)['"]\s*,\s*\{\s*keyPath:\s*['"]([\w-]+)['"]/g)]
      .map((match) => [match[1], match[2]]));
  }
  function guardNamesIn(text: string): string[] {
    return [...text.matchAll(
      /\.objectStoreNames\.contains\(\s*['"]([\w-]+)['"]\)/g)]
      .map((match) => match[1]);
  }
  function usedStoreNamesIn(text: string): string[] {
    return [...text.matchAll(/\.objectStore\(\s*['"]([\w-]+)['"]\)/g)]
      .map((match) => match[1]);
  }
  interface TransactionScope { stores: string[]; used: string[] }
  function transactionScopesIn(text: string): TransactionScope[] {
    const openings = [...text.matchAll(
      /\.transaction\(\s*(\[[^\]]*\]|['"][\w-]+['"])/g)];
    return openings.map((opening, index) => {
      const bodyStart = opening.index + opening[0].length;
      const bodyEnd = openings[index + 1]?.index ?? text.length;
      return {
        stores: [...opening[1].matchAll(/['"]([\w-]+)['"]/g)]
          .map((match) => match[1]),
        used: usedStoreNamesIn(text.slice(bodyStart, bodyEnd)),
      };
    });
  }
  const source = readFileSync(
    join(root, "src/save/indexedDb.ts"), "utf8");
  const created = createdStoresIn(source);
  const scopes = transactionScopesIn(source);

  test("extractor names bogus literals", () => {
    const fixture =
      "if (!db.objectStoreNames.contains(\"garden\")) {"
      + " db.createObjectStore(\"gardens\", { keyPath: \"id\" }); }"
      + " const tx = db.transaction([\"gardens\", \"meta\"], \"readonly\");"
      + " tx.objectStore(\"garden\").getAll();"
      + " const tx2 = db.transaction(\"slots\", \"readwrite\");"
      + " tx2.objectStore(\"slots\").put(record);";
    expect(createdStoresIn(fixture)).toEqual({ gardens: "id" });
    expect(guardNamesIn(fixture)).toEqual(["garden"]);
    expect(usedStoreNamesIn(fixture)).toEqual(["garden", "slots"]);
    expect(transactionScopesIn(fixture)).toEqual([
      { stores: ["gardens", "meta"], used: ["garden"] },
      { stores: ["slots"], used: ["slots"] },
    ]);
  });
  test("created stores, keyPaths and contains-guards are exact", () => {
    expect(created).toEqual(EXPECTED_KEY_PATHS);
    expect([...new Set(guardNamesIn(source))].sort())
      .toEqual(EXPECTED_STORES);
  });
  test("every used store is created, no created store is dead", () => {
    const used = [...new Set(usedStoreNamesIn(source))].sort();
    const transacted = [...new Set(
      scopes.flatMap((scope) => scope.stores))].sort();
    expect(used).toEqual(EXPECTED_STORES);
    expect(transacted).toEqual(EXPECTED_STORES);
  });
  test("each transaction scope covers its objectStore calls", () => {
    expect(scopes.map((scope) => scope.stores)).toEqual([
      ["gardens", "meta", "slots"],
      ["gardens", "meta"],
      ["slots"],
      ["slots"],
    ]);
    const uncovered = scopes.flatMap((scope) => scope.used
      .filter((name) => !scope.stores.includes(name)));
    expect(uncovered).toEqual([]);
  });
});

describe("declared PWA and share image metadata", () => {
  // Browsers and share scrapers trust the declared sizes: a
  // manifest/link icon whose sizes= lies about the PNG, or an
  // og:image width/height that disagrees with the JPEG, degrades
  // install prompts and link previews silently. deploy-check
  // only proves the files exist. theme_color/name are the same
  // shape: manifest vs meta copies drifting apart shows two
  // different app identities depending on the surface.
  interface DeclaredIcon { src: string; sizes: string }
  function linkIconsIn(html: string): DeclaredIcon[] {
    return [...html.matchAll(/<link[^>]+>/g)]
      .map((match) => match[0])
      .filter((tag) => /rel="(?:apple-touch-)?icon"/.test(tag)
        && /sizes="/.test(tag))
      .map((tag) => ({
        src: /href="([^"]+)"/.exec(tag)?.[1] ?? "",
        sizes: /sizes="([^"]+)"/.exec(tag)?.[1] ?? "",
      }));
  }
  function metaContentIn(html: string, key: string): string {
    const tag = [...html.matchAll(/<meta[^>]+>/g)]
      .map((match) => match[0])
      .find((candidate) => candidate.includes(`"${key}"`));
    return /content="([^"]*)"/.exec(tag ?? "")?.[1] ?? "";
  }
  function pngSize(bytes: Buffer): string {
    return `${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`;
  }
  function jpegSize(bytes: Buffer): string {
    let offset = 2;
    while (offset < bytes.length - 9) {
      if (bytes[offset] !== 0xff) { offset += 1; continue; }
      const marker = bytes[offset + 1];
      const isSof = marker >= 0xc0 && marker <= 0xcf
        && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isSof) {
        return `${bytes.readUInt16BE(offset + 7)}x`
          + `${bytes.readUInt16BE(offset + 5)}`;
      }
      offset += 2 + bytes.readUInt16BE(offset + 2);
    }
    return "unknown";
  }
  const indexHtml = readFileSync(join(root, "src/index.html"), "utf8");
  const manifest = JSON.parse(readFileSync(
    join(root, "manifest.webmanifest"), "utf8")) as {
    name: string; short_name: string; theme_color: string;
    icons: DeclaredIcon[];
  };
  const declared = [...manifest.icons, ...linkIconsIn(indexHtml)];

  test("extractor names bogus declarations", () => {
    const fixture = '<meta name="theme-color" content="#000000">'
      + '<link rel="icon" sizes="999x999" href="nope.png">'
      + '<link rel="stylesheet" href="x.css">';
    expect(linkIconsIn(fixture))
      .toEqual([{ src: "nope.png", sizes: "999x999" }]);
    expect(metaContentIn(fixture, "theme-color")).toBe("#000000");
    expect(metaContentIn(fixture, "og:image:width")).toBe("");
  });
  test("declared icon set is exact", () => {
    expect(declared.map((icon) => `${icon.src} ${icon.sizes}`))
      .toEqual([
        "icon-v2-192.png 192x192",
        "icon-v2-512.png 512x512",
        "icon-v2-maskable-512.png 512x512",
        "icon-v2-180.png 180x180",
        "favicon-64.png 64x64",
        "favicon-32.png 32x32",
      ]);
  });
  test("every declared icon size matches its PNG", () => {
    const mismatches = declared
      .filter((icon) => pngSize(readFileSync(join(root, icon.src)))
        !== icon.sizes)
      .map((icon) => icon.src);
    expect(mismatches).toEqual([]);
  });
  test("og:image dimensions match the JPEG", () => {
    const declaredSize = `${metaContentIn(indexHtml, "og:image:width")}x`
      + metaContentIn(indexHtml, "og:image:height");
    expect(declaredSize).toBe("1200x630");
    expect(jpegSize(readFileSync(join(root, "og-image.jpg"))))
      .toBe(declaredSize);
  });
  test("manifest and meta theme/name copies agree", () => {
    expect(metaContentIn(indexHtml, "theme-color"))
      .toBe(manifest.theme_color);
    expect([
      manifest.name, manifest.short_name,
      metaContentIn(indexHtml, "application-name"),
      metaContentIn(indexHtml, "apple-mobile-web-app-title"),
      metaContentIn(indexHtml, "og:site_name"),
    ]).toEqual(["Bloom", "Bloom", "Bloom", "Bloom", "Bloom"]);
  });
});

describe("canvas keyboard contract", () => {
  // The canvas aria-label is the only place keyboard players learn
  // the shortcuts (PR-075). If a key is added, removed or remapped
  // in gestures.ts without updating that label, screen-reader
  // players are told a control scheme that no longer exists, and
  // nothing else fails. Pin both sides exactly.
  function handledKeysIn(source: string): string[] {
    return [...source.matchAll(/e\.key===['"]([^'"]+)['"]/g)]
      .map((match) => match[1]);
  }
  function canvasLabelIn(html: string): string {
    const canvas = [...html.matchAll(/<canvas[^>]+>/g)]
      .map((match) => match[0])
      .find((tag) => tag.includes('id="c"'));
    return /aria-label="([^"]*)"/.exec(canvas ?? "")?.[1] ?? "";
  }
  const gestures = readFileSync(
    join(root, "src/input/gestures.ts"), "utf8");
  const indexHtml = readFileSync(join(root, "src/index.html"), "utf8");

  test("extractor names bogus keys and labels", () => {
    expect(handledKeysIn("if(e.key==='q')x();else if(e.key===\"Z\")y();"))
      .toEqual(["q", "Z"]);
    expect(canvasLabelIn('<canvas id="c" aria-label="Garden."></canvas>'))
      .toBe("Garden.");
    expect(canvasLabelIn('<canvas id="other"></canvas>')).toBe("");
  });
  test("handled canvas keys are exact, in order", () => {
    expect(handledKeysIn(gestures)).toEqual([
      "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown",
      "+", "=", "-", "_", "1", "2", "3", "h", "H",
    ]);
  });
  test("number keys map to sow, water, harvest in that order", () => {
    const modes = [...gestures.matchAll(
      /e\.key==='([123])'\)ctx\.setBoyMode\('(\w+)'/g)]
      .map((match) => `${match[1]}:${match[2]}`);
    expect(modes).toEqual(["1:sow", "2:water", "3:harvest"]);
  });
  test("aria-label describes exactly the handled scheme", () => {
    expect(canvasLabelIn(indexHtml)).toBe(
      "Garden. Arrow keys look around, plus and minus zoom, "
      + "1 plant, 2 water, 3 harvest, H back to garden.");
  });
});

describe("no emoji in source (PR-062)", () => {
  // Hand-drawn sprites carry the game; emoji anywhere in src
  // breaks that rule silently (the only prior check was a
  // browser e2e scan of the help sheet text). Text glyphs that
  // render as plain type, not emoji presentation, are pinned
  // exactly: hearts, pencil and check.
  const ALLOWED_TEXT_GLYPHS = ["\u2665", "\u2661", "\u270e", "\u2713"];
  const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/gu;

  function emojiIn(text: string): string[] {
    return [...text.matchAll(EMOJI)].map((match) => match[0])
      .filter((glyph) => !ALLOWED_TEXT_GLYPHS.includes(glyph));
  }
  function sourceFiles(dir: string): string[] {
    return readdirSync(dir).flatMap((entry) => {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) return sourceFiles(path);
      return /\.(ts|html|css)$/.test(path)
        && !path.endsWith(".generated.ts") ? [path] : [];
    });
  }

  test("extractor names bogus emoji, allows text glyphs", () => {
    expect(emojiIn("a\u{1F600}b\u2600c\u{FE0F}"))
      .toEqual(["\u{1F600}", "\u2600", "\u{FE0F}"]);
    expect(emojiIn(ALLOWED_TEXT_GLYPHS.join(""))).toEqual([]);
  });
  test("src carries no emoji outside the pinned text glyphs", () => {
    const offenders = sourceFiles(join(root, "src"))
      .flatMap((file) => emojiIn(readFileSync(file, "utf8"))
        .map((glyph) => `${file} ${glyph}`));
    expect(offenders).toEqual([]);
  });
  test("pinned text glyphs are all still used", () => {
    const text = sourceFiles(join(root, "src"))
      .map((file) => readFileSync(file, "utf8")).join("");
    for (const glyph of ALLOWED_TEXT_GLYPHS) {
      expect(text).toContain(glyph);
    }
  });
});
