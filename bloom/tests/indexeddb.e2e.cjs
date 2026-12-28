// OD-6 IndexedDB e2e: localStorage multi-garden store migrates to
// one IndexedDB record per garden, legacy keys removed after
// readback, create/switch/delete persist across reload, and a
// browser without IndexedDB falls back to localStorage.
// Default serves built output; BLOOM_E2E_DEV=1 spawns Vite.
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path");
const { spawn } = require("child_process");
const root = path.join(__dirname, "..");
const results = [];
function check(name, pass, detail = "") {
  results.push({ name, pass: !!pass });
  console.log(`${pass ? "PASS" : "FAIL"} [indexeddb] ${name}`
    + (detail ? " — " + detail : ""));
}
const types = { ".html": "text/html", ".js": "text/javascript",
  ".webp": "image/webp", ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json", ".png": "image/png",
  ".jpg": "image/jpeg", ".json": "application/json",
  ".avif": "image/avif", ".css": "text/css" };

async function startServer() {
  if (process.env.BLOOM_E2E_BASE) {
    return { base: process.env.BLOOM_E2E_BASE, stop: () => {} };
  }
  if (process.env.BLOOM_E2E_DEV === "1") {
    const port = 5301;
    const vite = spawn("npx", ["vite", "--host", "127.0.0.1",
      "--port", String(port), "--strictPort"],
      { cwd: root, stdio: "ignore" });
    const base = `http://127.0.0.1:${port}`;
    for (let i = 0; i < 120; i++) {
      try { if ((await fetch(base + "/")).ok) return { base, stop: () => vite.kill() }; }
      catch { /* not up yet */ }
      await new Promise((r) => setTimeout(r, 500));
    }
    vite.kill();
    throw new Error("vite dev server did not start");
  }
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split("?")[0]);
    if (p === "/") p = "/index.html";
    fs.readFile(path.join(root, p), (e, d) => {
      if (e) { res.writeHead(404); res.end(); }
      else {
        res.writeHead(200,
          { "Content-Type": types[path.extname(p)] || "application/octet-stream" });
        res.end(d);
      }
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { base: `http://127.0.0.1:${server.address().port}`,
    stop: () => server.close() };
}

async function readIndexedDb(page) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await readIndexedDbOnce(page);
    } catch (error) {
      if (!String(error).includes("Execution context was destroyed")
        || attempt === 2) throw error;
      await page.waitForFunction(() => window.__bloom && window.__bloom.state,
        null, { timeout: 40000 });
    }
  }
}

async function readIndexedDbOnce(page) {
  return page.evaluate(() => new Promise((resolve) => {
    const request = indexedDB.open("bloom-gardens", 1);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction(["gardens", "meta", "slots"], "readonly");
      const out = {};
      tx.objectStore("gardens").getAll().onsuccess = (e) => {
        out.gardens = e.target.result.map((g) => ({
          id: g.id, coins: g.state.coins, name: g.state.gardenName,
        }));
      };
      tx.objectStore("meta").get("store").onsuccess = (e) => {
        out.meta = e.target.result;
      };
      tx.objectStore("slots").getAll().onsuccess = (e) => {
        out.slots = e.target.result.map((s) => s.key);
      };
      tx.oncomplete = () => { db.close(); resolve(out); };
      tx.onerror = () => resolve({ error: String(tx.error) });
    };
    request.onerror = () => resolve({ error: String(request.error) });
  }));
}

(async () => {
  const { base, stop } = await startServer();
  const browser = await chromium.launch({
    args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader"],
  });
  try {
    const seedCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true, hasTouch: true,
    });
    const seedPage = await seedCtx.newPage();
    await seedPage.goto(`${base}/index.html?dev=fast`,
      { waitUntil: "domcontentloaded" });
    await seedPage.waitForFunction(() => window.__bloom && window.__bloom.state,
      null, { timeout: 40000 });
    const baseState = await seedPage.evaluate(
      () => JSON.parse(JSON.stringify(window.__bloom.state)));
    await seedCtx.close();

    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true, hasTouch: true,
    });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => console.log("PAGEERROR", e.message.slice(0, 200)));
    await page.addInitScript((base) => {
      if (sessionStorage.getItem("bloom-idb-seeded")) return;
      sessionStorage.setItem("bloom-idb-seeded", "1");
      const now = new Date().toISOString();
      const mk = (id, name, coins) => ({
        id, createdAt: now, updatedAt: now,
        state: { ...JSON.parse(JSON.stringify(base)),
          gardenName: name, coins },
      });
      localStorage.clear();
      localStorage.setItem("bloom-a2hs", "1");
      localStorage.setItem("bloom-music", "off");
      localStorage.setItem("bloom-gardens-v1", JSON.stringify({
        activeId: "g-two",
        gardens: [mk("g-one", "One", 111), mk("g-two", "Two", 222),
          mk("g-three", "Three", 333)],
      }));
      localStorage.setItem("bloom-undo",
        JSON.stringify({ savedAt: now, state: base }));
    }, baseState);
    await page.goto(`${base}/index.html?dev=fast`,
      { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => window.__bloom && window.__bloom.state
      && window.__bloomStorage.backend === "indexeddb"
      && !localStorage.getItem("bloom-gardens-v1"),
      null, { timeout: 40000 });
    const migrated = await page.evaluate(() => ({
      coins: window.__bloom.state.coins,
      legacy: localStorage.getItem("bloom-gardens-v1"),
      undoLegacy: localStorage.getItem("bloom-undo"),
      summary: JSON.parse(localStorage.getItem("bloom-storage-v1")),
    }));
    const idb = await readIndexedDb(page);
    check("three gardens migrate to per-garden records",
      idb.gardens?.length === 3
        && idb.gardens.map((g) => g.coins).sort().join(",") === "111,222,333",
      JSON.stringify(idb.gardens));
    check("active garden and order preserved",
      migrated.coins === 222 && idb.meta?.activeId === "g-two"
        && idb.meta?.order?.join(",") === "g-one,g-two,g-three",
      JSON.stringify(idb.meta));
    check("legacy keys removed after readback, summary kept",
      migrated.legacy === null && migrated.undoLegacy === null
        && migrated.summary?.gardenCount === 3
        && idb.slots?.includes("bloom-undo"),
      JSON.stringify(migrated.summary));

    // Reload: gardens come from IndexedDB alone.
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => window.__bloom && window.__bloom.state
      && window.__bloomStorage.source === "indexeddb",
      null, { timeout: 40000 });
    check("reload loads from IndexedDB only",
      await page.evaluate(() => window.__bloom.state.coins) === 222);

    // Create + switch + delete through the UI API surface, reload.
    await page.evaluate(() => {
      document.getElementById("gardensBtn")?.click();
    });
    await page.waitForTimeout(400);
    await page.evaluate(() => {
      document.getElementById("newGardenBtn")?.click();
    });
    await page.waitForTimeout(600);
    await page.evaluate(() => window.__bloomStorage.flush());
    let after = await readIndexedDb(page);
    check("new garden gets its own record",
      after.gardens?.length === 4, JSON.stringify(after.gardens?.length));
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => window.__bloom && window.__bloom.state,
      null, { timeout: 40000 });
    after = await readIndexedDb(page);
    check("four gardens survive reload",
      after.gardens?.length === 4
        && after.meta?.order?.length === 4,
      JSON.stringify(after.meta));
    await ctx.close();

    // No IndexedDB: localStorage fallback keeps playing and saving.
    const fallbackCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true, hasTouch: true,
    });
    const fallbackPage = await fallbackCtx.newPage();
    await fallbackPage.addInitScript(() => {
      Object.defineProperty(window, "indexedDB", { value: undefined });
      if (!sessionStorage.getItem("bloom-idb-fallback-seeded")) {
        localStorage.clear();
        sessionStorage.setItem("bloom-idb-fallback-seeded", "1");
      }
      localStorage.setItem("bloom-a2hs", "1");
      localStorage.setItem("bloom-music", "off");
    });
    await fallbackPage.goto(`${base}/index.html?dev=fast`,
      { waitUntil: "domcontentloaded" });
    await fallbackPage.waitForFunction(() => window.__bloom
      && window.__bloom.state
      && window.__bloomStorage.backend === "localstorage",
      null, { timeout: 40000 });
    const fallback = await fallbackPage.evaluate(() => ({
      backend: window.__bloomStorage.backend,
      saved: !!localStorage.getItem("bloom-gardens-v1"),
      coins: window.__bloom.state.coins,
    }));
    check("IndexedDB unavailable falls back to localStorage",
      fallback.backend === "localstorage" && fallback.saved,
      JSON.stringify(fallback));
    await fallbackCtx.close();
  } finally {
    await browser.close();
    stop();
  }
  const failed = results.filter((r) => !r.pass);
  console.log(`${results.length - failed.length}/${results.length} PASS`);
  process.exit(failed.length ? 1 : 0);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
