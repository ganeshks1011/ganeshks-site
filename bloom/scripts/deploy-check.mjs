// Deploy-output freshness beyond build.mjs --check (PR-101):
// deploy root must equal dist/ for bundle/ + assets/ + both HTML
// files (file list + hashes), sw.js must carry the current build
// tag, and every precache entry must exist at the deploy root.
// Read-only: never writes. Run after `node build.mjs`.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export function treeHashes(root, dir, hashContents = true) {
  const hashes = new Map();
  const walk = (relative) => {
    for (const name of readdirSync(join(root, relative)).sort()) {
      const path = join(relative, name);
      const stat = statSync(join(root, path));
      if (stat.isDirectory()) walk(path);
      else if (hashContents) {
        hashes.set(path, createHash("sha256")
          .update(readFileSync(join(root, path))).digest("hex"));
      } else {
        // AssetPack names are cache-busted (content-addressed), so
        // name + size is a sound freshness check without hashing MBs.
        hashes.set(path, String(stat.size));
      }
    }
  };
  if (existsSync(join(root, dir))) walk(dir);
  return hashes;
}

export function compareTrees(root, deployDir, distDir, hashContents = true) {
  const failures = [];
  const deploy = treeHashes(root, deployDir, hashContents);
  const dist = treeHashes(root, distDir, hashContents);
  // dist/<dir> vs deploy <dir>: keys differ by prefix, normalise.
  const normalise = (map, prefix) => new Map(
    [...map].map(([path, hash]) => [path.slice(prefix.length + 1), hash]),
  );
  const a = normalise(deploy, deployDir);
  const b = normalise(dist, distDir);
  for (const [path, hash] of b) {
    if (!a.has(path)) failures.push(`${deployDir}/${path}: missing from deploy root`);
    else if (a.get(path) !== hash) failures.push(`${deployDir}/${path}: hash differs from dist`);
  }
  for (const path of a.keys()) {
    if (!b.has(path)) failures.push(`${deployDir}/${path}: stale file not in dist`);
  }
  return failures;
}

export function checkDeploy(root) {
  const failures = [];
  if (!existsSync(join(root, "dist/index.html"))) {
    return ["dist/ missing: run node build.mjs first"];
  }
  for (const file of ["index.html", "components.html"]) {
    const deployed = readFileSync(join(root, file), "utf8");
    const built = readFileSync(join(root, "dist", file), "utf8");
    if (deployed !== built) failures.push(`${file}: differs from dist/${file}`);
  }
  failures.push(...compareTrees(root, "bundle", "dist/bundle"));
  failures.push(...compareTrees(root, "assets", "dist/assets", false));

  const tag = readFileSync(join(root, "src/index.html"), "utf8")
    .match(/bloom-build" content="(b\d{8}-\d+)"/)?.[1];
  const sw = readFileSync(join(root, "sw.js"), "utf8");
  if (!tag || !sw.includes(tag)) {
    failures.push(`sw.js: build tag ${tag ?? "?"} not present (stale SW)`);
  }
  const precache = readFileSync(
    join(root, "src/pwa/precache.generated.ts"), "utf8",
  );
  const entries = [...precache.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  if (!entries.length) failures.push("precache.generated.ts: no entries");
  for (const entry of entries) {
    if (entry.startsWith("bundle/components-")) {
      failures.push(`precache: gallery chunk ${entry} must stay out`);
    }
    if (!existsSync(join(root, entry))) {
      failures.push(`precache: ${entry} missing at deploy root`);
    }
    if (!sw.includes(entry)) failures.push(`sw.js: precache entry ${entry} absent`);
  }
  const manifest = JSON.parse(
    readFileSync(join(root, "assets/manifest.json"), "utf8"),
  );
  const sheets = Object.fromEntries(
    manifest.bundles.map((bundle) => [bundle.name, bundle.assets.length]),
  );
  // preload = core + plants-0 (critical); gameplay = plants-1..3 +
  // animals (idle-deferred). AssetPack adds an empty default bundle.
  if (sheets.preload !== 2 || sheets.gameplay !== 4) {
    failures.push(`assets/manifest.json: sheets ${JSON.stringify(sheets)}`);
  }
  // Every sheet JSON in the manifest must exist at the deploy root
  // and the atlas image its meta.image names must sit beside it.
  // b20261228-18 deleted all six animals atlas images while keeping
  // their sheet JSONs: the gallery hard-failed and the game silently
  // degraded, and no gate noticed because none followed meta.image.
  for (const bundle of manifest.bundles) {
    for (const asset of bundle.assets) {
      for (const src of asset.src) {
        const sheetPath = join(root, "assets", src);
        if (!existsSync(sheetPath)) {
          failures.push(`assets/${src}: sheet missing at deploy root`);
          continue;
        }
        const image = JSON.parse(readFileSync(sheetPath, "utf8"))
          .meta?.image;
        if (!image || !existsSync(join(dirname(sheetPath), image))) {
          failures.push(`assets/${src}: atlas image ${image} missing`);
        }
      }
    }
  }
  return failures;
}

const isMain = process.argv[1]
  && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const failures = checkDeploy(root);
  if (failures.length) {
    console.error("deploy-check FAIL:\n  " + failures.join("\n  "));
    process.exit(1);
  }
  console.log("deploy-check clean: bundle/assets/HTML == dist, "
    + "sw tag + precache current");
}
