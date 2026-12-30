// Architecture audits as fail gates (PR-090..099, PR-100, PR-143).
// Legacy debt is a ratchet: counts may shrink, never grow; new
// modules start clean. Baselines re-measured 2026-12-29: `any` and
// `__raw` reached zero (PR-096), so both are hard bans now; lower
// any remaining baseline in the same change that cleans a module.
//
//   node scripts/arch-audit.mjs          audit, exit 1 on failure
//   node scripts/arch-audit.mjs --json   machine-readable report
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

export const BASELINES = {
  // PR-096/100: `any` occurrences in src/**/*.ts (string literals
  // excluded, so player copy like "Plant any time" is not debt).
  anyOccurrences: 0,
  // PR-096: `as unknown as` only at validated boundaries. Vendor
  // window globals, the SW global and the gallery GL handle are
  // typed via declaration merging / direct casts (2026-12-29);
  // context construction names its picked subset (2026-12-30),
  // so this is a hard ban now like `any`.
  unknownCasts: 0,
  // PR-096: modules still carrying *__raw shims (count per file).
  rawShims: {},
  // PR-093: cross-feature internal imports (not via index.ts).
  // Gallery composition root exempt (renders internals by design).
  boundaryImports: 27,
  // PR-094: setInterval/ticker.add sites needing a named owner +
  // clear path. New sites must use core registries (UIComponentBase
  // .setInterval / ControllerBase.scheduleInterval) or ctx cleanup.
  timerSites: {
    "src/app/pixiBoot.ts": 2, // growth interval + ticker.add
    "src/ui/marketSheet.ts": 1, "src/ui/plantSheet.ts": 1,
    "src/pwa/retention.ts": 1, "src/systems/audio.ts": 1,
    "src/systems/pestController.ts": 1,
  },
};

const CLEANED_PREFIXES = [
  "src/save/", "src/analytics/", "src/pwa/", "src/assets/",
  "src/core/", "src/gallery/",
];
const CLEANED_FILES = new Set([
  "src/app/hashLinks.ts", "src/app/pixiBoot.ts",
]);
// Sanctioned shared layers any feature may import directly.
const SHARED_FEATURES = new Set(["core"]);
const RUNTIME_DEPS = new Set(["pixi.js"]);
const DEV_DEPS = new Set(["@assetpack/core", "typescript", "vite"]);
const STACK_MAJORS = { "pixi.js": 8, vite: 6, typescript: 5 };
// PR-099: no agent/LLM surface without Ganesh + PR-084 trigger.
const AGENT_PATTERNS = [
  /api\.openai\.com/i, /api\.anthropic\.com/i,
  /generativelanguage\.googleapis\.com/i, /\/agent\/(invoke|run)\b/i,
];
// PR-143: no FOMO/urgency copy in player-facing source.
const FOMO_PATTERNS = [
  /\bhurry\b/i, /limited time/i, /expires soon/i, /don'?t miss/i,
  /\bstreak\b/i, /last chance/i,
];

export function sourceFiles(root, dir = "src") {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const path = join(dir, name);
    return statSync(join(root, path)).isDirectory()
      ? sourceFiles(root, path)
      : path.endsWith(".ts") ? [path] : [];
  }).sort();
}

function stripComments(text) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n").filter((line) => !line.trim().startsWith("//")).join("\n");
}

// Blank string/template literals so copy is never counted as code
// debt. Interpolations are blanked too: a type cannot hide there
// without the surrounding expression still being checked by tsc.
function stripStrings(text) {
  return text.replace(
    /'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`/gs,
    (literal) => literal.replace(/[^\n]/g, " "),
  );
}

function count(text, pattern) {
  return [...text.matchAll(pattern)].length;
}

export function auditArchitecture(root) {
  const failures = [];
  const files = sourceFiles(root);
  const texts = new Map(files.map((f) => [f, readFileSync(join(root, f), "utf8")]));
  const code = new Map([...texts].map(([f, t]) => [f, stripComments(t)]));

  // PR-090/092: stack + dependency restraint.
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  for (const dep of Object.keys(pkg.dependencies ?? {})) {
    if (!RUNTIME_DEPS.has(dep)) failures.push(`package.json: runtime dep ${dep} not admitted (PR-092)`);
  }
  for (const dep of Object.keys(pkg.devDependencies ?? {})) {
    if (!DEV_DEPS.has(dep)) failures.push(`package.json: dev dep ${dep} not admitted (PR-092)`);
  }
  for (const [dep, major] of Object.entries(STACK_MAJORS)) {
    const range = pkg.dependencies?.[dep] ?? pkg.devDependencies?.[dep] ?? "";
    if (!range.includes(String(major) + ".")) {
      failures.push(`package.json: ${dep} expected major ${major}, got ${range} (PR-090)`);
    }
  }

  let anyTotal = 0;
  let unknownCastTotal = 0;
  let boundaryTotal = 0;
  const timerSites = {};
  for (const file of files) {
    const text = texts.get(file);
    const body = code.get(file);
    anyTotal += count(stripStrings(body), /\bany\b/g);
    unknownCastTotal += count(stripStrings(body), /\bas unknown as\b/g);
    if (/\bif\s*\(\s*false\s*\)/.test(stripStrings(body))) {
      failures.push(`${file}: dead if(false) branch (PR-096)`);
    }
    if (text.includes("@ts-nocheck")) failures.push(`${file}: @ts-nocheck`);
    if (/from\s+["']\.\/?["']/.test(body) || /from\s+["']\.\/index["']/.test(body)) {
      failures.push(`${file}: barrel self-import (PR-093)`);
    }
    if (/@pixi\/(ui|sound)\b/.test(body)) {
      failures.push(`${file}: @pixi/ui|sound banned (PR-092)`);
    }
    // PR-096 ratchet.
    const rawCount = count(stripStrings(body), /__raw\b/g);
    const cleaned = CLEANED_FILES.has(file)
      || CLEANED_PREFIXES.some((prefix) => file.startsWith(prefix));
    if (rawCount && cleaned) failures.push(`${file}: __raw shim in cleaned area`);
    if (rawCount > (BASELINES.rawShims[file] ?? 0)) {
      failures.push(`${file}: __raw grew ${BASELINES.rawShims[file] ?? 0} -> ${rawCount} (PR-096)`);
    }
    // PR-097: TODO/FIXME needs an owner.
    for (const match of text.matchAll(/\b(TODO|FIXME)(\([^)]*\))?/g)) {
      if (!match[2]) failures.push(`${file}: ${match[1]} without owner (PR-097)`);
    }
    // PR-098: bare removeChildren leaks; core helper is the only home.
    if (/\.removeChildren\(/.test(body)) {
      failures.push(`${file}: bare removeChildren, use destroyPixiChildren (PR-098)`);
    }
    if (/beginFill|lineStyle|drawRect|drawCircle|interactive\s*=\s*true/.test(body)) {
      failures.push(`${file}: Pixi v7 API (PR-090)`);
    }
    // PR-094 timer owners. Core registries are the sanctioned path.
    if (!file.startsWith("src/core/")) {
      const sites = count(body, /\bsetInterval\s*\(/g)
        + count(body, /\.ticker\.add\s*\(/g);
      if (sites) timerSites[file] = sites;
      if (sites > (BASELINES.timerSites[file] ?? 0)) {
        failures.push(`${file}: unowned timer/ticker site ${sites} > baseline ${BASELINES.timerSites[file] ?? 0} (PR-094)`);
      }
    }
    // PR-099/143.
    for (const pattern of AGENT_PATTERNS) {
      if (pattern.test(body)) failures.push(`${file}: agent/LLM surface ${pattern} (PR-099)`);
    }
    for (const pattern of FOMO_PATTERNS) {
      if (pattern.test(body)) failures.push(`${file}: FOMO copy ${pattern} (PR-143)`);
    }
    // PR-093 boundary imports. Gallery is a composition root: it
    // must reach component internals to render them in isolation.
    if (file.startsWith("src/gallery/")) continue;
    const feature = file.split("/")[1];
    for (const match of body.matchAll(/from\s+["']([^"']+)["']/g)) {
      const spec = match[1];
      if (!spec.startsWith(".")) continue;
      const target = normalize(join(dirname(file), spec));
      const parts = target.split("/");
      if (parts[0] !== "src" || parts.length < 3) continue;
      const targetFeature = parts[1];
      if (targetFeature === feature || SHARED_FEATURES.has(targetFeature)) continue;
      if (target.endsWith("/index")) continue;
      boundaryTotal++;
    }
    // Storage ownership + SW next-load (pre-existing gates).
    if (file.startsWith("src/save/") && file !== "src/save/repository.ts"
      && file !== "src/save/indexedDb.ts"
      && /\blocalStorage\b/.test(body)) {
      failures.push(`${file}: localStorage outside repository`);
    }
    if (file.startsWith("src/pwa/") && /location\.reload\(\)/.test(body)) {
      failures.push(`${file}: SW update must not force reload`);
    }
    if (file === "src/sw.ts" && /skipWaiting/.test(body)
      && !/no skipWaiting/.test(text)) {
      failures.push("src/sw.ts: skipWaiting breaks next-load update");
    }
  }
  if (unknownCastTotal > BASELINES.unknownCasts) {
    failures.push(`as unknown as grew ${BASELINES.unknownCasts} -> ${unknownCastTotal} (PR-096)`);
  }
  if (anyTotal > BASELINES.anyOccurrences) {
    failures.push(`any grew ${BASELINES.anyOccurrences} -> ${anyTotal} (PR-096/100)`);
  }
  if (boundaryTotal > BASELINES.boundaryImports) {
    failures.push(`boundary imports grew ${BASELINES.boundaryImports} -> ${boundaryTotal} (PR-093)`);
  }

  // GA4 OD-2 decided 2026-12-27: separate ganeshks.com stream.
  // Inline transport and safety module must carry the same ID, and
  // the GPC/opt-out guards must stay in the inline transport.
  const indexHtml = readFileSync(join(root, "src/index.html"), "utf8");
  if (!/GA_MEASUREMENT_ID\s*=\s*'G-6DCMK9BP98'/.test(indexHtml)) {
    failures.push("src/index.html: GA_MEASUREMENT_ID must be G-6DCMK9BP98");
  }
  if (!/GA_MEASUREMENT_ID = "G-6DCMK9BP98"/.test(texts.get("src/analytics/safety.ts") ?? "")) {
    failures.push("src/analytics/safety.ts: GA id must match index.html");
  }
  if (!indexHtml.includes("globalPrivacyControl")) {
    failures.push("src/index.html: GPC guard missing from analytics transport");
  }
  for (const pattern of FOMO_PATTERNS) {
    if (pattern.test(indexHtml)) failures.push(`src/index.html: FOMO copy ${pattern} (PR-143)`);
  }

  // PR-106 build-tag consistency across its homes.
  const tags = new Set();
  for (const file of [
    "src/index.html", "src/pwa/retention.ts", "src/sw.ts",
    "src/save/sharePostcard.ts",
  ]) {
    const body = file.endsWith(".html")
      ? readFileSync(join(root, file), "utf8")
      : stripComments(texts.get(file) ?? "");
    for (const match of body.matchAll(/b\d{8}-\d+/g)) tags.add(match[0]);
  }
  if (tags.size !== 1) failures.push(`build tag mismatch: ${[...tags].join(", ")}`);

  // PR-093/109 gallery coverage: every component factory is rendered.
  const galleryDir = join(root, "src/gallery");
  const galleryText = readdirSync(galleryDir)
    .filter((name) => name.endsWith(".ts"))
    .map((name) => readFileSync(join(galleryDir, name), "utf8")).join("\n");
  const componentDirs = [
    "src/ui/components", "src/garden/components", "src/characters/components",
  ];
  for (const dir of componentDirs) {
    for (const name of readdirSync(join(root, dir)).filter((n) => n.endsWith(".ts"))) {
      const body = readFileSync(join(root, dir, name), "utf8");
      const factories = [...body.matchAll(/export function (create\w+)/g)]
        .map((match) => match[1]);
      for (const factory of factories) {
        if (!galleryText.includes(factory)) {
          failures.push(`gallery: ${factory} (${dir}/${name}) not rendered (PR-093)`);
        }
      }
    }
  }

  // PR-165/171 templates exist with their gate fields.
  for (const [file, fields] of Object.entries({
    "plan/tech/PROPOSAL-TEMPLATE.md": [
      "Loop step served", "Quality gate", "Chrome/word budget", "Test added",
    ],
    "plan/tech/PLAYTEST-RECORD-TEMPLATE.md": [
      "Build tag", "Device", "Evidence class", "Felt good", "Confused",
      "Changed next",
    ],
  })) {
    if (!existsSync(join(root, file))) {
      failures.push(`${file}: missing template`);
      continue;
    }
    const body = readFileSync(join(root, file), "utf8");
    for (const field of fields) {
      if (!body.includes(field)) failures.push(`${file}: missing field ${field}`);
    }
  }

  return {
    failures,
    metrics: {
      anyOccurrences: anyTotal,
      unknownCasts: unknownCastTotal,
      boundaryImports: boundaryTotal,
      rawShimFiles: Object.keys(BASELINES.rawShims).length,
      timerSites,
      buildTag: [...tags][0] ?? null,
    },
  };
}

const isMain = process.argv[1]
  && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const { failures, metrics } = auditArchitecture(root);
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify({ failures, metrics }, null, 2));
  } else if (failures.length) {
    console.error("arch audit FAIL:\n  " + failures.join("\n  "));
  } else {
    console.log(`arch audit clean: any=${metrics.anyOccurrences}`
      + ` unknownCasts=${metrics.unknownCasts}`
      + ` boundary=${metrics.boundaryImports} tag=${metrics.buildTag}`);
  }
  process.exit(failures.length ? 1 : 0);
}
