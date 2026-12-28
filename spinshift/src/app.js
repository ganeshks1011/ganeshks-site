import {
  MAX_ITEMS, MAX_LISTS, PRESETS, activeItems, bagItems, cleanName,
  decisionPool, decisionResult, dedupeKey, listFromNames, listFromPreset,
  localDateKey, parsePaste, receiptText, resultHeadline, roundProgress,
} from "./logic.js";
import { buildShareLink, parseShareHash } from "./share.js";
import { createStore } from "./store.js";

const $ = id => document.getElementById(id);
const COLORS = ["#ffb43a", "#f5ead9", "#e2725b", "#9db380", "#e9c46a", "#d8a7b1", "#8ecae6", "#f4a261"];
const SPIN_MS = 2400;
const store = createStore(localStorage);
const state = store.load();
let rotation = 0;
let spinning = false;
let incoming = null;
let incomingKept = false;
let sharedReady = null;
let editingListId = "";
let idCounter = 0;
let saveWarned = false;

function save() {
  if (!store.save(state) && !saveWarned) {
    saveWarned = true;
    toast("Saving failed on this device. This session still works.");
  }
}
function esc(s) {
  return String(s).replace(/[&<>\"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
let toastTimer = null;
function toast(message, actionLabel = null, onAction = null) {
  const box = $("toast");
  box.replaceChildren(document.createTextNode(message));
  if (actionLabel && onAction) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = actionLabel;
    b.onclick = () => { hideToast(); onAction(); };
    box.append(b);
  }
  box.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, actionLabel ? 5000 : 2200);
}
function hideToast() { $("toast").classList.remove("show"); }
function newId(prefix) {
  idCounter++;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}
function randomSeed() {
  const values = new Uint32Array(1);
  if (crypto && crypto.getRandomValues) crypto.getRandomValues(values);
  else values[0] = Math.floor(Math.random() * 0x100000000);
  return values[0] >>> 0;
}
function activeList() {
  return state.lists.find(list => list.id === state.activeListId) || state.lists[0] || null;
}
function listById(id) { return state.lists.find(list => list.id === id) || null; }
function modeLabel(mode) {
  return mode === "pick" ? "Pick one" : mode === "order" ? "Order" : "Teams";
}
function actionButton(label, className, onTap, disabled = false) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = className;
  b.textContent = label;
  b.disabled = disabled;
  b.onclick = onTap;
  return b;
}

// --- decide view ----------------------------------------------------------

function renderModeControl(list) {
  $("mode-control").replaceChildren(...["pick", "order", "teams"].map(mode => {
    const b = actionButton(modeLabel(mode), "", () => {
      list.mode = mode;
      sharedReady = null;
      save();
      renderDecide();
    });
    b.setAttribute("aria-pressed", String(list.mode === mode));
    return b;
  }));
}

function renderUtility(list) {
  const action = $("utility-action");
  action.replaceChildren();
  if (list.mode === "teams") {
    $("progress").textContent = `Teams · ${activeItems(list).length} items`;
    const chips = document.createElement("span");
    chips.className = "team-chips";
    chips.replaceChildren(...[2, 3, 4].map(count => {
      const b = actionButton(String(count), "", () => {
        list.teamCount = count;
        sharedReady = null;
        save();
        renderDecide();
      });
      b.setAttribute("aria-pressed", String(list.teamCount === count));
      b.setAttribute("aria-label", `${count} teams`);
      return b;
    }));
    action.append(chips);
    return;
  }
  if (list.mode === "order") {
    $("progress").textContent = "Order uses every item.";
    return;
  }
  const progress = roundProgress(list);
  const outCount = list.items.filter(item => item.out).length;
  $("progress").textContent = progress.total === 0
    ? "No active items"
    : progress.left === 0
      ? `Round complete. ${progress.picked} of ${progress.total} picked.`
      : progress.picked === 0
        ? `Picked items sit out until all ${progress.total} are picked.${outCount ? ` ${outCount} out.` : ""}`
        : `${progress.picked} of ${progress.total} picked${outCount ? ` · ${outCount} out` : ""}`;
  if (progress.picked > 0) {
    const b = actionButton("New round", "text-button", () => confirmTap(b, "Start new round?", () => {
      list.pickedIds = [];
      sharedReady = null;
      save();
      renderDecide();
      toast("New round. Picked items return. Out items stay out.");
    }));
    action.append(b);
  }
}

function confirmTap(button, label, onConfirm) {
  if (button.dataset.armed === "1") { onConfirm(); return; }
  const original = button.textContent;
  button.dataset.armed = "1";
  button.textContent = label;
  setTimeout(() => {
    button.dataset.armed = "";
    if (button.isConnected) button.textContent = original;
  }, 3500);
}

function shortLabel(name) {
  return name.length <= 16 ? name : `${name.slice(0, 15)}…`;
}

function wheelPoolNames(list) {
  if (state.pending && state.pending.mode === "pick") {
    const result = pendingResult();
    if (state.pending.vetoUsed && result) {
      return state.pending.poolNames.filter(name => name !== result.vetoedName);
    }
    return state.pending.poolNames;
  }
  return decisionPool(list).map(item => item.name);
}

function renderWheel(names) {
  const wheel = $("wheel");
  $("hub").textContent = names.length ? "" : "Add items";
  if (!names.length) {
    wheel.style.background = "#332619";
    wheel.innerHTML = "";
    return;
  }
  const step = 360 / names.length;
  wheel.style.background = "conic-gradient(" + names.map((_, i) =>
    `${COLORS[i % COLORS.length]} ${i * step}deg ${(i + 1) * step}deg`).join(",") + ")";
  wheel.innerHTML = names.map((name, i) => {
    const angle = i * step + step / 2;
    const flip = angle > 90 && angle < 270;
    return `<div class="seg${flip ? " flip" : ""}" style="transform:rotate(${flip ? angle - 180 : angle}deg)"><span>${esc(shortLabel(name))}</span></div>`;
  }).join("");
}

function renderSlots(list) {
  const slots = $("slots");
  const active = activeItems(list);
  if (list.mode === "order") {
    slots.replaceChildren(...active.map((item, i) => {
      const div = document.createElement("div");
      div.className = "slot";
      div.textContent = `${i + 1}. ${item.name}`;
      return div;
    }));
    return;
  }
  const base = Math.floor(active.length / list.teamCount);
  const extra = active.length % list.teamCount;
  slots.replaceChildren(...Array.from({ length: list.teamCount }, (_, i) => {
    const div = document.createElement("div");
    div.className = "slot";
    div.textContent = `Team ${i + 1} · ${base + (i < extra ? 1 : 0)} items`;
    return div;
  }));
}

function renderItemChips(list) {
  const picked = new Set(list.pickedIds);
  $("item-chips").replaceChildren(...list.items.map(item => {
    const b = document.createElement("button");
    b.type = "button";
    const showPicked = list.mode === "pick" && picked.has(item.id);
    b.className = `chip${showPicked ? " picked" : ""}${item.out ? " out" : ""}`;
    b.innerHTML = showPicked
      ? `${esc(item.name)}<span class="tag">Picked</span>`
      : item.out ? `× ${esc(item.name)}<span class="tag">Out</span>` : esc(item.name);
    b.setAttribute("aria-label", showPicked
      ? `${item.name}, picked this round`
      : item.out ? `${item.name}, out. Tap to bring back.` : `${item.name}. Tap to mark out.`);
    b.onclick = () => {
      if (showPicked) { toast("Picked items return in a new round."); return; }
      item.out = !item.out;
      sharedReady = null;
      save();
      renderDecide();
      if (item.out) toast(`${item.name} is out of this round.`, "Undo", () => {
        item.out = false;
        save();
        renderDecide();
      });
    };
    return b;
  }));
  $("items-hint").textContent = list.items.length
    ? "Tap an item to remove it from this round." : "Add items in Edit list.";
}

function spinLabel(list, pool) {
  if (list.mode === "order") return "SHUFFLE ORDER";
  if (list.mode === "teams") return "MAKE TEAMS";
  if (pool.length === 1) return "REVEAL LAST ITEM";
  return "SPIN";
}

function renderDecide() {
  const list = activeList();
  document.body.classList.toggle("has-result", Boolean(state.pending));
  if (!list) {
    $("active-list-name").textContent = "No list yet";
    $("active-list-meta").textContent = "Open Lists";
    $("mode-control").replaceChildren();
    $("progress").textContent = "";
    $("utility-action").replaceChildren();
    renderWheel([]);
    $("spin").disabled = true;
    $("spin").textContent = "SPIN";
    $("item-chips").replaceChildren();
    renderResult();
    return;
  }
  state.activeListId = list.id;
  $("active-list-name").textContent = list.name;
  $("active-list-meta").textContent = `${list.items.length} items ›`;
  renderModeControl(list);
  renderUtility(list);
  const pool = decisionPool(list);
  const showWheel = list.mode === "pick" || Boolean(state.pending && state.pending.mode === "pick");
  $("wheelwrap").hidden = !showWheel;
  $("slots").hidden = showWheel;
  if (showWheel) renderWheel(wheelPoolNames(list));
  else renderSlots(list);
  $("contract").textContent = pool.length < 2 && list.mode !== "pick"
    ? "Add 2 items to decide."
    : pool.length === 0 && activeItems(list).length > 0
      ? "Round complete. Start a new round."
      : pool.length === 0
        ? "Add 2 items to spin."
        : "First result stands. One veto can change it.";
  $("spin").textContent = spinLabel(list, pool);
  $("spin").disabled = spinning || pool.length === 0 || (list.mode !== "pick" && pool.length < 2);
  renderItemChips(list);
  renderResult();
}

function pendingResult() {
  const pending = state.pending;
  if (!pending) return null;
  return decisionResult(pending.poolNames, pending.mode, pending.teamCount,
    pending.seed, pending.vetoUsed, pending.avoidName);
}

function animateToResult(done) {
  const pending = state.pending;
  const result = pendingResult();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  spinning = true;
  $("spin").disabled = true;
  $("spin").textContent = pending.mode === "pick" ? "SPINNING" : "SHUFFLING";
  if (pending.mode === "pick" && result) {
    const names = wheelPoolNames(activeList() || { mode: "pick", items: [], pickedIds: [] });
    renderWheel(names);
    const index = Math.max(0, names.indexOf(result.name));
    const step = 360 / Math.max(1, names.length);
    const target = 360 - (index * step + step / 2);
    rotation += 360 * 5 + ((target - rotation) % 360 + 360) % 360;
    $("wheel").style.transform = `rotate(${rotation}deg)`;
  }
  setTimeout(() => {
    spinning = false;
    if (navigator.vibrate) navigator.vibrate(60);
    done();
  }, reduced ? 80 : SPIN_MS);
}

function startDecision(pending) {
  state.pending = pending;
  save();
  document.body.classList.add("has-result");
  $("result").hidden = true;
  animateToResult(renderAll);
}

function spin() {
  if (spinning || state.pending) return;
  const list = activeList();
  if (!list) { showView("lists"); return; }
  const pool = decisionPool(list);
  if (!pool.length) return;
  const poolNames = pool.map(item => item.name);
  const useShared = sharedReady && sharedReady.listId === list.id
    && sharedReady.poolNames.join("\n") === poolNames.join("\n");
  const lastPicked = list.items.find(item => item.id === list.lastPickedId);
  const avoidName = list.mode === "pick" && list.pickedIds.length === 0 && lastPicked
    && poolNames.includes(lastPicked.name) ? lastPicked.name : "";
  startDecision({
    listId: list.id,
    listName: list.name,
    mode: list.mode,
    teamCount: list.teamCount,
    seed: useShared ? sharedReady.seed : randomSeed(),
    poolNames,
    poolIds: pool.map(item => item.id),
    avoidName: useShared ? "" : avoidName,
    vetoUsed: false,
    stage: "decided",
    shared: Boolean(useShared),
  });
  sharedReady = null;
}

function veto(button) {
  const pending = state.pending;
  if (!pending || pending.vetoUsed || pending.stage === "locked" || spinning) return;
  if (pending.poolNames.length < 2) { toast("No other item remains."); return; }
  confirmTap(button, "Tap again to use veto", () => {
    pending.vetoUsed = true;
    save();
    $("result").hidden = true;
    animateToResult(() => {
      renderAll();
      const result = pendingResult();
      if (result && result.vetoedName) toast(`${result.vetoedName} returns in a later round.`);
    });
  });
}

function lockResult() {
  const pending = state.pending;
  if (!pending || pending.stage === "locked") return;
  const result = pendingResult();
  pending.stage = "locked";
  state.hasLocked = true;
  state.history.unshift({
    date: localDateKey(new Date()),
    listName: pending.listName,
    mode: pending.mode,
    result: resultHeadline(result),
    vetoedName: result && result.vetoedName ? result.vetoedName : "",
  });
  state.history = state.history.slice(0, 50);
  if (pending.mode === "pick" && result) {
    const list = listById(pending.listId);
    if (list) {
      const index = pending.poolNames.indexOf(result.name);
      const itemId = pending.poolIds[index]
        || (list.items.find(item => item.name === result.name) || {}).id;
      if (itemId && !list.pickedIds.includes(itemId)) list.pickedIds.push(itemId);
      if (itemId) list.lastPickedId = itemId;
    }
  }
  save();
  hideToast();
  renderAll();
}

function doneResult() {
  state.pending = null;
  incoming = null;
  incomingKept = false;
  save();
  renderAll();
}

function renderResult() {
  const pending = state.pending;
  const show = Boolean(pending) && !spinning;
  $("result").hidden = !show;
  document.body.classList.toggle("has-result", Boolean(pending));
  if (!show) return;
  const result = pendingResult();
  const locked = pending.stage === "locked";
  $("result-label").textContent = locked ? "Locked result" : "Result";
  $("result-name").textContent = result.kind === "pick" ? result.name
    : result.kind === "order" ? "Order is set" : "Teams are set";
  $("result-meta").textContent = `From ${pending.listName} · ${modeLabel(pending.mode)}`;
  const lines = result.kind === "order"
    ? result.names.map((name, i) => `${i + 1}. ${name}`)
    : result.kind === "teams"
      ? result.teams.map((team, i) => `Team ${i + 1}: ${team.join(", ") || "—"}`)
      : [];
  $("result-lines").replaceChildren(...lines.map(line => {
    const div = document.createElement("div");
    div.className = "line";
    div.textContent = line;
    return div;
  }));
  $("veto-pill").textContent = locked
    ? (pending.vetoUsed ? "Veto used. Result locked." : "Result locked.")
    : pending.vetoUsed ? "Veto used. Lock this result." : "One veto left";
  const vetoLabel = pending.mode === "pick" ? "Use one veto"
    : pending.mode === "order" ? "Veto this order" : "Veto this split";
  const lockLabel = "Lock it";
  $("result-actions").replaceChildren(...(locked
    ? [actionButton("Share result", "primary", () => shareReceipt(pending, result)),
       actionButton("Done", "ghost", doneResult)]
    : pending.vetoUsed || pending.poolNames.length < 2
      ? [actionButton(lockLabel, "primary", lockResult)]
      : [actionButton(lockLabel, "primary", lockResult),
         actionButton(vetoLabel, "ghost", event => veto(event.currentTarget))]));
  const secondary = [];
  if (pending.shared && !incomingKept) {
    secondary.push(actionButton("Keep this list", "ghost", keepIncomingList));
  }
  $("result-secondary").replaceChildren(...secondary);
}

// --- share and copy ---------------------------------------------------------

async function shareText(title, text) {
  if (navigator.share) {
    try { await navigator.share({ title, text }); return; }
    catch (error) { if (error && error.name === "AbortError") return; }
  }
  await copyText(text);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("Copied. Paste it anywhere.");
  } catch {
    const input = $("copy-text");
    input.value = text;
    $("copy-fallback").hidden = false;
    input.focus();
    input.select();
    toast("Copy did not work here. Use the box below.");
  }
}

function shareReceipt(pending, result) {
  const text = `${receiptText(pending.listName, pending.mode, result, pending.vetoUsed)}\n${location.origin}${location.pathname}`;
  shareText("SpinShift result", text);
}

function sendToDecide() {
  const list = activeList();
  if (!list || state.pending) return;
  const pool = decisionPool(list);
  if (pool.length < 1 || (list.mode !== "pick" && pool.length < 2)) {
    toast("Add 2 items first.");
    return;
  }
  const seed = randomSeed();
  const poolNames = pool.map(item => item.name);
  const link = buildShareLink(location.origin, location.pathname, {
    name: list.name, items: poolNames, mode: list.mode, teamCount: list.teamCount, seed,
  });
  if (!link) {
    toast("This list is too long for a link. Shorten item names.");
    return;
  }
  sharedReady = { listId: list.id, poolNames, seed };
  const text = `Decide for us: ${list.name}. Same first result and same veto result. One veto, no re-rolls: ${link}`;
  shareText("SpinShift decision", text);
  toast("Shared decision ready. Your spin uses the same result.");
}

// --- incoming shared link ---------------------------------------------------

function showIncoming(parsed) {
  incoming = parsed;
  incomingKept = false;
  $("incoming-title").textContent = parsed.name;
  $("incoming-text").textContent =
    `${modeLabel(parsed.mode)} · ${parsed.items.length} items. Same list. Same result. One veto, same as the sender.`;
  $("incoming-items").replaceChildren(...parsed.items.map(name => {
    const span = document.createElement("span");
    span.className = "chip";
    span.textContent = name;
    return span;
  }));
  $("incoming-spin").textContent = parsed.mode === "pick" ? "Spin to reveal"
    : parsed.mode === "order" ? "Shuffle to reveal" : "Make teams";
  $("incoming").hidden = false;
  document.body.classList.add("incoming");
}

function clearIncoming() {
  incoming = null;
  $("incoming").hidden = true;
  document.body.classList.remove("incoming");
  history.replaceState(null, "", location.pathname);
}

function spinIncoming() {
  if (!incoming || spinning) return;
  const parsed = incoming;
  clearIncoming();
  startDecision({
    listId: "",
    listName: parsed.name,
    mode: parsed.mode,
    teamCount: parsed.teamCount,
    seed: parsed.seed === null ? randomSeed() : parsed.seed,
    poolNames: parsed.items,
    poolIds: [],
    avoidName: "",
    vetoUsed: false,
    stage: "decided",
    shared: true,
  });
  incoming = parsed;
}

function keepIncomingList() {
  const source = incoming || (state.pending
    ? { name: state.pending.listName, items: state.pending.poolNames, mode: state.pending.mode, teamCount: state.pending.teamCount }
    : null);
  if (!source) return;
  if (state.lists.length >= MAX_LISTS) { toast(`Lists hold ${MAX_LISTS}. Delete one first.`); return; }
  let name = source.name;
  if (state.lists.some(list => dedupeKey(list.name) === dedupeKey(name))) name = `${name} copy`.slice(0, 40);
  const list = listFromNames(newId("list"), name, source.items);
  list.mode = source.mode;
  list.teamCount = source.teamCount;
  state.lists.push(list);
  if (state.pending && state.pending.shared) state.pending.listId = list.id;
  incomingKept = true;
  save();
  renderAll();
  toast("Saved to My lists. Your other lists stay as they are.");
}

// --- lists view ---------------------------------------------------------------

function openList(list) {
  state.activeListId = list.id;
  sharedReady = null;
  save();
  showView("decide");
  renderAll();
}

function renderLists() {
  const active = activeList();
  $("my-lists").replaceChildren(...(state.lists.length ? state.lists.map(list => {
    const li = document.createElement("li");
    const grow = document.createElement("button");
    grow.type = "button";
    grow.className = "grow";
    const progress = roundProgress(list);
    grow.innerHTML = `<div class="name">${active && list.id === active.id ? "✓ " : ""}${esc(list.name)}</div>` +
      `<div class="detail">${list.items.length} items · ${modeLabel(list.mode)}${progress.picked ? ` · ${progress.picked} of ${progress.total} picked` : ""}</div>`;
    grow.onclick = () => openList(list);
    const edit = actionButton("Edit", "toggle", () => openEditor(list.id));
    li.append(grow, edit);
    return li;
  }) : [emptyRow("No saved lists yet. Presets work now.")]));
  $("preset-grid").replaceChildren(...PRESETS.map(preset => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "preset-card";
    const inUse = active && active.presetId === preset.id;
    card.innerHTML = `<div class="name">${esc(preset.name)} ›</div>` +
      `<div class="detail">${inUse ? "In use · " : ""}${preset.items.length} items · ${esc(preset.items.slice(0, 3).join(" · "))}…</div>`;
    card.onclick = () => {
      let list = state.lists.find(entry => entry.presetId === preset.id);
      if (!list) {
        if (state.lists.length >= MAX_LISTS) { toast(`Lists hold ${MAX_LISTS}. Delete one first.`); return; }
        list = listFromPreset(preset.id, newId("list"));
        state.lists.push(list);
      }
      openList(list);
    };
    return card;
  }));
}

function emptyRow(text) {
  const li = document.createElement("li");
  li.textContent = text;
  return li;
}

function formatDate(dateKey) {
  const [year, month, day] = String(dateKey).split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return months[month - 1] ? `${day} ${months[month - 1]} ${year}` : dateKey;
}
function renderHistory() {
  $("history-list").replaceChildren(...(state.history.length ? state.history.map(entry => {
    const div = document.createElement("div");
    div.className = "history-row";
    div.innerHTML = `<div class="name">${esc(entry.result)}</div>` +
      `<div class="detail">${esc(formatDate(entry.date))} · ${esc(entry.listName)}<br>${modeLabel(entry.mode)}${entry.vetoedName ? ` · Veto: ${esc(entry.vetoedName)}` : ""}</div>`;
    const share = actionButton("Share result", "ghost", () => {
      const text = `SpinShift result: ${entry.result}\nList: ${entry.listName}. Mode: ${modeLabel(entry.mode)}.\nVeto used: ${entry.vetoedName ? "Yes" : "No"}.\n${location.origin}${location.pathname}`;
      shareText("SpinShift result", text);
    });
    div.append(share);
    return div;
  }) : [emptyRow("No results yet. Spin to start.")]));
}

// --- editor -------------------------------------------------------------------

function openEditor(listId) {
  editingListId = listId;
  showView("editor");
  renderEditor();
}

function renderEditor() {
  const list = listById(editingListId);
  if (!list) { showView("lists"); return; }
  $("editor-name").value = list.name;
  $("editor-saved").textContent = "Changes save on this device.";
  $("editor-items").replaceChildren(...list.items.map(item => {
    const li = document.createElement("li");
    const grow = document.createElement("div");
    grow.className = "grow";
    grow.innerHTML = `<div class="name">${esc(item.name)}</div><div class="detail">${item.out ? "Out this round" : "In"}</div>`;
    const toggle = actionButton(item.out ? "Bring back" : "Mark out", "toggle", () => {
      item.out = !item.out;
      save();
      renderEditor();
      renderDecide();
    });
    toggle.setAttribute("aria-pressed", String(item.out));
    const remove = actionButton("×", "remove", () => {
      const index = list.items.findIndex(entry => entry.id === item.id);
      list.items = list.items.filter(entry => entry.id !== item.id);
      list.pickedIds = list.pickedIds.filter(id => id !== item.id);
      save();
      renderEditor();
      renderDecide();
      toast(`Removed ${item.name}.`, "Undo", () => {
        list.items.splice(index, 0, item);
        save();
        renderEditor();
        renderDecide();
      });
    });
    remove.setAttribute("aria-label", `Remove ${item.name}`);
    li.append(grow, toggle, remove);
    return li;
  }));
}

// --- tabs and wiring ------------------------------------------------------------

const VIEWS = ["decide", "lists", "history", "editor"];
function showView(view) {
  document.body.dataset.view = view;
  hideToast();
  for (const name of VIEWS) $(`view-${name}`).hidden = name !== view;
  for (const name of ["decide", "lists", "history"]) {
    $(`tab-${name}`).setAttribute("aria-selected", String(name === view));
  }
}
for (const name of ["decide", "lists", "history"]) {
  $(`tab-${name}`).onclick = () => { showView(name); renderAll(); };
}
$("list-selector").onclick = () => { showView("lists"); renderAll(); };
$("edit-list").onclick = () => { const list = activeList(); if (list) openEditor(list.id); };
$("spin").onclick = spin;
$("send-decide").onclick = sendToDecide;
$("incoming-spin").onclick = spinIncoming;
$("keep-list").onclick = keepIncomingList;
$("go-mine").onclick = () => { clearIncoming(); showView("lists"); renderAll(); };
$("new-list").onclick = () => {
  if (state.lists.length >= MAX_LISTS) { toast(`Lists hold ${MAX_LISTS}. Delete one first.`); return; }
  const list = listFromNames(newId("list"), "New list", []);
  state.lists.push(list);
  state.activeListId = list.id;
  save();
  openEditor(list.id);
};
$("paste-open").onclick = () => {
  $("paste-form").hidden = false;
  document.body.classList.add("paste-open");
  $("paste-text").focus();
};
$("paste-cancel").onclick = () => {
  $("paste-form").hidden = true;
  document.body.classList.remove("paste-open");
};
function updatePastePreview() {
  const { names, duplicates } = parsePaste($("paste-text").value);
  $("paste-preview").textContent = names.length
    ? `${names.length} items.${duplicates ? ` ${duplicates} duplicates removed.` : ""}`
    : "Paste one item per line.";
}
$("paste-text").oninput = updatePastePreview;
$("paste-form").onsubmit = event => {
  event.preventDefault();
  const { names } = parsePaste($("paste-text").value);
  if (names.length < 2) { toast("Add at least 2 items, one per line."); return; }
  if (state.lists.length >= MAX_LISTS) { toast(`Lists hold ${MAX_LISTS}. Delete one first.`); return; }
  const name = cleanName($("paste-name").value, 40) || "Pasted list";
  const list = listFromNames(newId("list"), name, names);
  state.lists.push(list);
  $("paste-text").value = "";
  $("paste-form").hidden = true;
  document.body.classList.remove("paste-open");
  updatePastePreview();
  openList(list);
  toast("List ready. Spin when you are ready.");
};
$("editor-back").onclick = () => { showView("lists"); renderAll(); };
$("editor-name").onchange = () => {
  const list = listById(editingListId);
  if (!list) return;
  list.name = cleanName($("editor-name").value, 40) || list.name;
  $("editor-name").value = list.name;
  save();
  renderDecide();
  toast("Saved.");
};
$("editor-form").onsubmit = event => {
  event.preventDefault();
  const list = listById(editingListId);
  if (!list) return;
  const name = cleanName($("editor-new").value, 48);
  if (!name) return;
  if (list.items.some(item => dedupeKey(item.name) === dedupeKey(name))) {
    toast("That item is already in.");
    return;
  }
  if (list.items.length >= MAX_ITEMS) { toast(`A list holds ${MAX_ITEMS} items.`); return; }
  list.items.push({ id: newId("item"), name, out: false });
  $("editor-new").value = "";
  save();
  renderEditor();
  renderDecide();
  toast("Item added.");
};
$("delete-list").onclick = event => {
  const list = listById(editingListId);
  if (!list) return;
  confirmTap(event.currentTarget, `Tap again to delete ${list.name}`, () => {
    state.lists = state.lists.filter(entry => entry.id !== list.id);
    if (state.activeListId === list.id) {
      state.activeListId = state.lists[0] ? state.lists[0].id : "";
    }
    save();
    showView("lists");
    renderAll();
    toast("List deleted.");
  });
};

$("clear-history").onclick = event => {
  if (!state.history.length) { toast("History is empty."); return; }
  confirmTap(event.currentTarget, "Tap again to clear history", () => {
    state.history = [];
    save();
    renderAll();
    toast("History cleared.");
  });
};
function renderAll() {
  $("subline").hidden = state.hasLocked;
  renderDecide();
  renderLists();
  renderHistory();
  if (document.body.dataset.view === "editor") renderEditor();
}

function showBadLink() {
  incoming = null;
  $("incoming-title").textContent = "This link is not valid.";
  $("incoming-text").textContent = "Your lists did not change.";
  $("incoming-items").replaceChildren();
  $("incoming-spin").hidden = true;
  $("keep-list").hidden = true;
  $("incoming-fine").hidden = true;
  $("go-mine").className = "primary";
  $("incoming").hidden = false;
  document.body.classList.add("incoming");
}
function readIncomingHash() {
  if (state.pending && state.pending.shared) return;
  const parsed = parseShareHash(location.hash);
  if (parsed) {
    $("incoming-spin").hidden = false;
    $("keep-list").hidden = false;
    $("incoming-fine").hidden = false;
    $("keep-list").className = "ghost";
    $("go-mine").className = "ghost";
    showIncoming(parsed);
  } else if (location.hash.length > 1) showBadLink();
}
addEventListener("hashchange", readIncomingHash);
readIncomingHash();
renderAll();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
