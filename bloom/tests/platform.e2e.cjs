// Batch A platform e2e: backup-link preview (no overwrite, cap-safe),
// boot recovery preserving raw bytes, clear-data copy, GA4 dark,
// asset-bundle failure retry, save-failure export banner.
// Default serves built output (deploy gate, after build). For
// pre-build verification against src/: BLOOM_E2E_DEV=1 spawns Vite.
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path");
const { spawn } = require("child_process");
const root = path.join(__dirname, "..");
const results = [];
function check(module, name, pass, detail = "") {
  results.push({ module, name, pass: !!pass });
  console.log(`${pass ? "PASS" : "FAIL"} [${module}] ${name}${detail ? " — " + detail : ""}`);
}
const types = { ".html": "text/html", ".js": "text/javascript", ".webp": "image/webp",
  ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json",
  ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json",
  ".avif": "image/avif", ".css": "text/css" };

async function startServer() {
  if (process.env.BLOOM_E2E_BASE) {
    return { base: process.env.BLOOM_E2E_BASE, stop: () => {} };
  }
  if (process.env.BLOOM_E2E_DEV === "1") {
    const port = 5299;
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
      else { res.writeHead(200, { "Content-Type": types[path.extname(p)] || "application/octet-stream" }); res.end(d); }
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { base: `http://127.0.0.1:${server.address().port}`,
    stop: () => server.close() };
}

async function newPage(browser, base, options = {}) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
    ...options,
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("PAGEERROR", e.message.slice(0, 200)));
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("bloom-e2e-seeded")) {
      localStorage.clear();
      sessionStorage.setItem("bloom-e2e-seeded", "1");
    }
    localStorage.setItem("bloom-a2hs", "1");
    localStorage.setItem("bloom-music", "off");
  });
  await page.goto(`${base}/index.html?dev=fast`);
  await page.waitForFunction(() => window.__pixiReady && window.__bloom,
    null, { timeout: 40000 });
  return { ctx, page };
}

async function newPageWithStorage(browser, base, entries) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("PAGEERROR", e.message.slice(0, 200)));
  await page.addInitScript((items) => {
    localStorage.clear();
    for (const [key, value] of Object.entries(items)) {
      localStorage.setItem(key, value);
    }
    localStorage.setItem("bloom-a2hs", "1");
    localStorage.setItem("bloom-music", "off");
  }, entries);
  await page.goto(`${base}/index.html?dev=fast`);
  return { ctx, page };
}

(async () => {
  const { base, stop } = await startServer();
  const browser = await chromium.launch({
    args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  try {
    // Clear-data copy + GA dark + backup preview, one garden.
    {
      const { ctx, page } = await newPage(browser, base);
      const gaRequests = [];
      page.on("request", (r) => {
        if (r.url().includes("googletagmanager")) gaRequests.push(r.url());
      });
      const copy = await page.evaluate(() => ({
        menu: document.querySelector("#menuSheet [data-clear-data-warning]")
          ?.textContent || "",
        load: document.querySelector("#loadSheet [data-clear-data-warning]")
          ?.textContent || "",
        gaId: window.__bloomAnalytics?.id,
      }));
      check("save", "clear-data warning where export lives",
        copy.menu.includes("Clearing site data deletes them"), copy.menu);
      check("save", "clear-data warning repeated in load sheet",
        copy.load.includes("Clearing site data deletes them"));
      check("analytics", "GA4 id wired to ganeshks stream",
        copy.gaId === "G-6DCMK9BP98",
        `id=${JSON.stringify(copy.gaId)} requests=${gaRequests.length}`);

      const coinsBefore = await page.evaluate(
        () => window.__bloom.state.coins);
      const hash = await page.evaluate(async () => {
        const other = JSON.parse(JSON.stringify(window.__bloom.state));
        other.coins = 999; other.gardenName = "Backup Garden";
        return Promise.race([
          window.__bloom.encodeBackupHash(other),
          new Promise((_, reject) => setTimeout(
            () => reject(new Error("encodeBackupHash timed out")), 15000)),
        ]);
      });
      const gardensBefore = await page.evaluate(
        () => window.__bloom.gardens.length);
      // Blank hop first: same query + new hash alone is a
      // same-document navigation and handleHash never reruns.
      await page.goto("about:blank");
      await page.goto(`${base}/index.html?dev=fast${hash}`);
      await page.waitForFunction(() => window.__bloom
        && document.getElementById("loadPreview")?.classList.contains("show"),
        null, { timeout: 20000 });
      const preview = await page.evaluate(() => ({
        text: document.getElementById("loadPreview").textContent,
        coins: window.__bloom.state.coins,
        gardens: window.__bloom.gardens.length,
        hash: location.hash,
        replaceEnabled: !document.getElementById("loadReplaceBtn").disabled,
      }));
      check("save", "backup link previews before restore",
        preview.text.includes("Backup Garden")
          && preview.text.includes("999"), preview.text);
      check("save", "backup preview does not overwrite active garden",
        preview.coins === coinsBefore && preview.gardens === gardensBefore,
        JSON.stringify(preview));
      check("save", "backup hash cleared so reload cannot re-import",
        preview.hash === "");
      await page.screenshot({
        path: path.join(__dirname, "visual", "platform-backup-preview.png"),
      }).catch(() => {});
      await page.tap("#loadCancelBtn");
      await ctx.close();
    }

    // Garden cap: Load-as-new disabled, active garden untouched.
    {
      const { ctx, page } = await newPage(browser, base);
      const hash = await page.evaluate(async () => {
        while (window.__bloom.gardens.length < window.__bloom.MAX_GARDENS) {
          if (!window.__bloom.createGarden()) break;
        }
        const other = JSON.parse(JSON.stringify(window.__bloom.state));
        other.coins = 888; other.gardenName = "Cap Garden";
        return window.__bloom.encodeBackupHash(other);
      });
      const capCoinsBefore = await page.evaluate(
        () => window.__bloom.state.coins);
      // Blank hop first: same query + new hash alone is a
      // same-document navigation and handleHash never reruns.
      await page.goto("about:blank");
      await page.goto(`${base}/index.html?dev=fast${hash}`);
      await page.waitForFunction(() => window.__bloom
        && document.getElementById("loadPreview")?.classList.contains("show"),
        null, { timeout: 20000 });
      const cap = await page.evaluate(() => ({
        coins: window.__bloom.state.coins,
        gardens: window.__bloom.gardens.length,
        newDisabled: document.getElementById("loadNewBtn").disabled,
        text: document.getElementById("loadPreview").textContent,
      }));
      check("save", "at cap, load-as-new disabled with reason",
        cap.newDisabled && /gardens is plenty/.test(cap.text),
        JSON.stringify(cap));
      check("save", "at cap, backup link never overwrites",
        cap.coins === capCoinsBefore && cap.gardens === 12);
      await ctx.close();
    }

    // Corrupt store: bytes preserved, explicit recovery commits.
    {
      const { ctx, page } = await newPageWithStorage(browser, base, {
        "bloom-gardens-v1": "{not json",
      });
      await page.waitForFunction(() => window.__bloom
        && document.getElementById("saveRecoveryBanner"),
        null, { timeout: 30000 });
      await page.waitForTimeout(1500);
      const before = await page.evaluate(() => ({
        raw: localStorage.getItem("bloom-gardens-v1"),
        banner: document.getElementById("saveRecoveryBanner").textContent,
      }));
      check("save", "corrupt store preserved on boot",
        before.raw === "{not json", before.raw);
      check("save", "recovery banner says nothing overwritten",
        before.banner.includes("Nothing has been overwritten"),
        before.banner);
      await page.screenshot({
        path: path.join(__dirname, "visual", "platform-recovery.png"),
      }).catch(() => {});
      await page.getByRole("button", { name: "Use this garden" }).tap();
      await page.waitForTimeout(500);
      await page.waitForFunction(() => window.__bloomStorage
        && window.__bloomStorage.backend === "indexeddb"
        && !localStorage.getItem("bloom-gardens-v1"),
        null, { timeout: 20000 }).catch(() => {});
      const after = await page.evaluate(() => ({
        raw: window.__bloomStorage.get("bloom-gardens-v1"),
        quarantine: window.__bloomStorage.keys()
          .filter((k) => k.startsWith("bloom-quarantine-")),
      }));
      let valid = false;
      try { valid = Array.isArray(JSON.parse(after.raw).gardens); } catch {}
      check("save", "explicit recovery commits a valid store",
        valid, after.raw?.slice(0, 60));
      check("save", "quarantine copy kept after recovery",
        after.quarantine.length >= 1, after.quarantine.join(","));
      await ctx.close();
    }

    // Newer schema: refused, zero writes, no commit button.
    {
      const seed = await newPage(browser, base);
      const raw = await seed.page.evaluate(() => {
        const store = JSON.parse(window.__bloomStorage.get("bloom-gardens-v1"));
        store.gardens[0].state.schemaVersion = 99;
        return JSON.stringify(store);
      });
      await seed.ctx.close();
      const { ctx, page } = await newPageWithStorage(browser, base, {
        "bloom-gardens-v1": raw,
      });
      await page.waitForFunction(() => window.__bloom
        && document.getElementById("saveRecoveryBanner"),
        null, { timeout: 30000 });
      await page.waitForTimeout(1500);
      const state = await page.evaluate(() => ({
        raw: localStorage.getItem("bloom-gardens-v1"),
        banner: document.getElementById("saveRecoveryBanner").textContent,
        buttons: [...document.querySelectorAll("#saveRecoveryBanner button")]
          .map((b) => b.textContent),
      }));
      check("save", "newer-schema store untouched on boot",
        state.raw === raw);
      check("save", "newer-schema refusal is readable, no commit offered",
        state.banner.includes("newer Bloom")
          && !state.buttons.includes("Use this garden"),
        state.banner);
      await ctx.close();
    }

    // Asset failure: retry state, save untouched, in-place retry.
    // Service workers blocked: with SW active the manifest is
    // legitimately served from cache and the abort never lands.
    {
      const { ctx, page } = await newPage(browser, base,
        { serviceWorkers: "block" });
      const savedBefore = await page.evaluate(() => {
        const store = JSON.parse(window.__bloomStorage.get("bloom-gardens-v1"));
        return { gardens: store.gardens.length,
          coins: store.gardens[0].state.coins,
          cells: store.gardens[0].state.cells.length };
      });
      await page.route("**/assets/manifest.json*", (route) => route.abort());
      await page.reload({ waitUntil: "domcontentloaded" });
      const failed = await page.waitForFunction(() => {
        const label = document.getElementById("loadLabel");
        return label && label.textContent.includes("garden is safe");
      }, null, { timeout: 30000 }).then(() => true).catch(() => false);
      check("assets", "critical bundle failure shows retry state", failed);
      const savedAfter = await page.evaluate(() => {
        const store = JSON.parse(window.__bloomStorage.get("bloom-gardens-v1"));
        return { gardens: store.gardens.length,
          coins: store.gardens[0].state.coins,
          cells: store.gardens[0].state.cells.length };
      });
      check("assets", "asset failure leaves save untouched",
        JSON.stringify(savedAfter) === JSON.stringify(savedBefore),
        JSON.stringify(savedAfter));
      await page.unroute("**/assets/manifest.json*");
      await page.tap("#loadRetry");
      const recovered = await page.waitForFunction(
        () => window.__pixiReady && window.__bloom,
        null, { timeout: 30000 }).then(() => true).catch(() => false);
      check("assets", "in-place retry recovers without reload", recovered);
      await ctx.close();
    }

    // Save failure: non-blocking banner with export action.
    {
      const { ctx, page } = await newPage(browser, base);
      await page.evaluate(() => {
        // Both stores fail: IndexedDB alone now recovers silently
        // to localStorage (b20261228-7), so a real save failure
        // needs the fallback to fail too.
        IDBObjectStore.prototype.put = function () {
          const error = new Error("quota exceeded");
          error.name = "QuotaExceededError";
          throw error;
        };
        Storage.prototype.setItem = function () {
          const error = new Error("quota exceeded");
          error.name = "QuotaExceededError";
          throw error;
        };
        const empty = window.__bloom.state.cells
          .find((c) => c.stage === "empty");
        if (empty) window.__bloom.plant(empty, "ichigo");
      });
      // Plant mutation lands at boy contact; wait for the banner.
      await page.waitForFunction(() => {
        const el = document.getElementById("saveFailureBanner");
        return el && el.textContent.includes("not saving");
      }, null, { timeout: 30000 }).catch(() => {});
      const banner = await page.evaluate(() => {
        const el = document.getElementById("saveFailureBanner");
        return el ? { text: el.textContent,
          display: el.style.display } : null;
      });
      check("save", "storage failure warns with export action",
        !!banner && banner.text.includes("not saving")
          && banner.text.includes("Export save file"),
        JSON.stringify(banner));
      await ctx.close();
    }
  } finally {
    await browser.close();
    stop();
  }
  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} PASS`
    + (failed.length
      ? ` — FAILED: ${failed.map((f) => f.module + ":" + f.name).join(", ")}`
      : ""));
  process.exit(failed.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
