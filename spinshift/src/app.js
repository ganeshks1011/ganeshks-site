import {
  MAX_MEALS, MIN_MEALS, VETOES_PER_NIGHT,
  eligibleMeals, localDateKey, mealsFromLegacyPantry, mergedNeeds,
  normalizeMeal, pickIndex, planWeek, shoppingListText, slugify,
} from "./logic.js";
import { buildShareLink, parseShareHash } from "./share.js";
import { createStore } from "./store.js";

const $ = id => document.getElementById(id);
const COLORS = ["#ffb43a", "#f5ead9", "#e2725b", "#9db380", "#e9c46a", "#d8a7b1", "#8ecae6", "#f4a261"];
const SPIN_MS = 2800;
const store = createStore(localStorage);
const state = store.load();
const today = localDateKey(new Date());
let rotation = 0;
let spinning = false;
let incoming = null;
const draft = { minutes: 30, mode: "cook", kidSafe: false };
let ticked = new Set(state.tonight && state.tonight.ticked ? state.tonight.ticked : []);

if (state.tonight && state.tonight.date !== today) state.tonight = null;

function save() { store.save(state); }
function esc(s) {
  return String(s).replace(/[&<>"']/g, c =>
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
  toastTimer = setTimeout(hideToast, actionLabel ? 5000 : 1800);
}
function hideToast() { $("toast").classList.remove("show"); }
function mealById(id) { return state.meals.find(m => m.id === id) || null; }
function tonightMeal() {
  if (!state.tonight) return null;
  return mealById(state.tonight.mealId) || state.tonight.snapshot ||
    { id: state.tonight.mealId, name: state.tonight.name, mode: "cook", minutes: 30, kidSafe: false, uses: [], needs: [] };
}
function vetoedIds() { return state.tonight ? state.tonight.vetoedIds : []; }
function currentPool() {
  return eligibleMeals(state.meals, state.filter, state.history, vetoedIds());
}
function metaText(m) {
  return `${m.minutes} min · ${m.mode === "order" ? "Order in" : "Cook"}${m.kidSafe ? " · Kid-safe" : ""}`;
}

// --- filter chips -------------------------------------------------------
function chip(label, pressed, onTap) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "chip";
  b.textContent = label;
  b.setAttribute("aria-pressed", String(pressed));
  b.onclick = onTap;
  return b;
}
function renderChips() {
  const f = state.filter;
  $("time-chips").replaceChildren(
    chip("≤15 min", f.maxMinutes === 15, () => setFilter({ maxMinutes: 15 })),
    chip("≤30 min", f.maxMinutes === 30, () => setFilter({ maxMinutes: 30 })),
    chip("Any", f.maxMinutes === null, () => setFilter({ maxMinutes: null })),
  );
  $("mode-chips").replaceChildren(
    chip("Cook", f.mode === "cook", () => setFilter({ mode: "cook" })),
    chip("Order", f.mode === "order", () => setFilter({ mode: "order" })),
    chip("Either", f.mode === "either", () => setFilter({ mode: "either" })),
  );
  const useCounts = {};
  for (const m of state.meals) for (const u of m.uses) useCounts[u] = (useCounts[u] || 0) + 1;
  const useUpOptions = Object.keys(useCounts).sort((a, b) => useCounts[b] - useCounts[a]).slice(0, 4);
  $("also-chips").replaceChildren(
    chip("Kid-safe", f.kidSafe, () => setFilter({ kidSafe: !f.kidSafe })),
    ...useUpOptions.map(item => chip(`Use up ${item}`, f.useUp === item,
      () => setFilter({ useUp: f.useUp === item ? "" : item }))),
  );
}
function setFilter(patch) {
  Object.assign(state.filter, patch);
  save();
  renderTonight();
}

// --- wheel --------------------------------------------------------------
function shortLabel(mealItem) {
  if (mealItem.short) return mealItem.short;
  const clean = mealItem.name.replace(/\s*\(order in\)/i, "");
  return clean.length <= 13 ? clean : clean.split(" ")[0];
}
function renderWheel(pool) {
  const wheel = $("wheel");
  $("hub").textContent = "";
  if (!pool.length) {
    wheel.style.background = "#332619";
    wheel.innerHTML = "";
    return;
  }
  const step = 360 / pool.length;
  wheel.style.background = "conic-gradient(" + pool.map((_, i) =>
    `${COLORS[i % COLORS.length]} ${i * step}deg ${(i + 1) * step}deg`).join(",") + ")";
  wheel.innerHTML = pool.map((m, i) => {
    const angle = i * step + step / 2;
    const flip = angle > 90 && angle < 270;
    return `<div class="seg${flip ? " flip" : ""}" style="transform:rotate(${flip ? angle - 180 : angle}deg)"><span>${esc(shortLabel(m))}</span></div>`;
  }).join("");
}
function spin() {
  if (spinning) return;
  if (state.tonight && state.tonight.name) return; // veto is the only re-spin
  const { meals: pool } = currentPool();
  if (!pool.length) { toast("No meal fits. Loosen one filter."); return; }
  const winner = pool[pickIndex(pool.length, Math.random)];
  const step = 360 / pool.length;
  const target = 360 - (pool.indexOf(winner) * step + step / 2);
  rotation += 360 * 5 + ((target - rotation) % 360 + 360) % 360;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  spinning = true;
  $("spin").disabled = true;
  $("spin").textContent = "SPINNING";
  $("wheel").style.transform = `rotate(${rotation}deg)`;
  setTimeout(() => {
    spinning = false;
    $("spin").disabled = false;
    $("spin").textContent = "SPIN FOR TONIGHT";
    ticked = new Set();
    state.tonight = {
      date: today, mealId: winner.id, name: winner.name,
      vetoedIds: vetoedIds(), locked: false, ticked: [], snapshot: winner,
    };
    save();
    if (navigator.vibrate) navigator.vibrate(60);
    renderResult();
    $("result").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
  }, reduced ? 60 : SPIN_MS + 80);
}
function veto() {
  const meal = tonightMeal();
  if (!meal || vetoedIds().length >= VETOES_PER_NIGHT) return;
  state.tonight = {
    date: today, mealId: "", name: "",
    vetoedIds: [...vetoedIds(), meal.id], locked: false,
  };
  save();
  renderTonight();
  toast("Veto used. This one stands.");
  spin();
}

// --- result -------------------------------------------------------------
function actionButton(label, className, onTap, disabled = false) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = className;
  b.textContent = label;
  b.disabled = disabled;
  b.onclick = onTap;
  return b;
}
function renderResult() {
  const meal = tonightMeal();
  const show = Boolean(meal && meal.name);
  document.body.classList.toggle("has-result", show);
  $("result").hidden = !show;
  if (!show) return;
  const locked = state.tonight.locked;
  const cookedToday = state.history.some(h => h.date === today && h.name === meal.name);
  $("result-label").textContent = cookedToday ? "Done tonight" : locked ? "Tonight is set" : "Tonight";
  $("dish").textContent = meal.name;
  $("dish-meta").textContent = metaText(meal);
  $("needs-wrap").hidden = !meal.needs.length;
  $("needs").replaceChildren(...meal.needs.map(item => {
    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.value = item;
    box.checked = ticked.has(item);
    box.onchange = () => {
      if (box.checked) ticked.add(item); else ticked.delete(item);
      if (state.tonight) { state.tonight.ticked = [...ticked]; save(); }
      const copyButton = document.querySelector("#result-share button");
      if (copyButton) copyButton.textContent = ticked.size ? "Copy ticked" : "Copy all";
    };
    label.append(box, document.createTextNode(item));
    return label;
  }));
  const vetoLeft = VETOES_PER_NIGHT - vetoedIds().length;
  $("result-actions").replaceChildren(...(locked || cookedToday
    ? [actionButton(cookedToday ? "Logged" : "Cooked it", "primary", logCooked, cookedToday),
       actionButton("Share tonight", "ghost", shareTonight)]
    : [actionButton("That is dinner", "primary", lockTonight),
       actionButton(vetoLeft ? "Veto it · 1 left" : "Veto used", "ghost", veto, !vetoLeft)]));
  $("result-share").replaceChildren(...(meal.needs.length
    ? [actionButton(ticked.size ? "Copy ticked" : "Copy all", "ghost", () => copyList([meal], tickedNeeds()))]
    : []));
  $("copy-fallback").hidden = true;
}
function tickedNeeds() {
  return [...document.querySelectorAll("#needs input:checked")].map(box => box.value);
}
function lockTonight() {
  state.tonight.locked = true;
  save();
  renderResult();
  toast("Set.", "Undo", () => {
    state.tonight.locked = false;
    save();
    renderResult();
  });
}
function logCooked() {
  const meal = tonightMeal();
  if (!meal) return;
  state.history = state.history.filter(h => h.date !== today);
  state.history.unshift({ date: today, mealId: meal.id, name: meal.name });
  state.history = state.history.slice(0, 30);
  save();
  renderAll();
  toast("Logged.", "Undo", () => {
    state.history = state.history.filter(h => !(h.date === today && h.name === meal.name));
    save();
    renderAll();
  });
}

// --- share and copy, with fallbacks -------------------------------------
async function shareText(title, text, fallbackInputId, fallbackWrapId) {
  if (navigator.share) {
    try { await navigator.share({ title, text }); return; }
    catch (error) { if (error && error.name === "AbortError") return; }
  }
  await copyText(text, fallbackInputId, fallbackWrapId);
}
async function copyText(text, fallbackInputId, fallbackWrapId) {
  try {
    await navigator.clipboard.writeText(text);
    toast("Copied. Paste it anywhere.");
  } catch {
    const input = $(fallbackInputId);
    input.value = text;
    $(fallbackWrapId).hidden = false;
    input.focus();
    input.select();
    toast("Copy did not work here. Use the box below.");
  }
}
function shareTonight() {
  const meal = tonightMeal();
  const link = buildShareLink(location.origin, location.pathname, state.meals, meal ? meal.name : null, today);
  const text = meal && meal.name
    ? `Tonight is ${meal.name}. Same meals, your kitchen. One veto each, then it stands: ${link}`
    : `SpinShift decides dinner from meals we like. Try my rotation: ${link}`;
  shareText("SpinShift tonight", text, "copy-text", "copy-fallback");
}
function copyList(meals, ticked = null) {
  const items = ticked && ticked.length ? ticked : mergedNeeds(meals);
  if (!items.length) { toast("No list for this meal."); return; }
  const text = `Dinner list\n${items.map(i => `- ${i}`).join("\n")}`;
  copyText(text, "copy-text", "copy-fallback");
}

// --- incoming share link --------------------------------------------------
function showIncoming(parsed) {
  incoming = parsed;
  if (parsed.date !== today) incoming = { ...parsed, verdict: null, stale: Boolean(parsed.verdict) };
  const verdict = incoming.verdict;
  const lockedNote = state.tonight && state.tonight.locked
    ? ` Your locked dinner (${state.tonight.name}) stays either way.` : "";
  $("incoming-text").textContent = (verdict
    ? `A friend sent their meals. Their pick: ${verdict}. Keep your meals, or use theirs. Nothing changes until you tap.`
    : incoming.stale
      ? "A friend sent their meals. That pick is from another day, so it does not count tonight. Keep your meals, or use theirs."
      : "A friend sent their meals. Keep your meals, or use theirs. Nothing changes until you tap.") + lockedNote;
  $("incoming").hidden = false;
  document.body.classList.add("incoming");
}
$("keep-mine").onclick = () => {
  $("incoming").hidden = true;
  document.body.classList.remove("incoming");
  incoming = null;
  history.replaceState(null, "", location.pathname);
  toast("Your meals stay as they are.");
};
$("use-theirs").onclick = () => {
  if (!incoming) return;
  const previousTonight = state.tonight;
  const vetoedNames = new Set(vetoedIds()
    .map(id => (mealById(id) || {}).name).filter(Boolean).map(n => n.toLowerCase()));
  state.meals = incoming.legacy ? mealsFromLegacyPantry(incoming.legacyWords) : incoming.meals;
  const keptVetoes = state.meals
    .filter(m => vetoedNames.has(m.name.toLowerCase())).map(m => m.id);
  const verdictMeal = incoming.verdict
    ? state.meals.find(m => m.name.toLowerCase() === incoming.verdict.toLowerCase() ||
        m.uses.includes(incoming.verdict.toLowerCase()))
    : null;
  if (previousTonight && previousTonight.name) {
    const kept = mealById(previousTonight.mealId);
    state.tonight = {
      ...previousTonight, vetoedIds: keptVetoes,
      snapshot: kept || previousTonight.snapshot || null,
    };
  } else if (verdictMeal && !keptVetoes.includes(verdictMeal.id)) {
    state.tonight = { date: today, mealId: verdictMeal.id, name: verdictMeal.name, vetoedIds: keptVetoes, locked: false, ticked: [], snapshot: verdictMeal };
  } else {
    state.tonight = keptVetoes.length
      ? { date: today, mealId: "", name: "", vetoedIds: keptVetoes, locked: false } : null;
  }
  state.weekPlanIds = [];
  state.weekPlanStart = null;
  incoming = null;
  $("incoming").hidden = true;
  document.body.classList.remove("incoming");
  history.replaceState(null, "", location.pathname);
  save();
  renderAll();
  toast("Their meals are in.");
};

// --- meals view -----------------------------------------------------------
function renderMeals() {
  $("meal-list").replaceChildren(...state.meals.map(m => {
    const li = document.createElement("li");
    const grow = document.createElement("div");
    grow.className = "grow";
    grow.innerHTML = `<div class="name">${esc(m.name)}</div><div class="detail">${esc(metaText(m))}</div>`;
    const remove = actionButton("×", "remove", () => removeMeal(m.id));
    remove.setAttribute("aria-label", `Remove ${m.name}`);
    li.append(grow, remove);
    return li;
  }));
  $("hist").innerHTML = state.history.length
    ? state.history.slice(0, 7).map(h => `${esc(h.date)} · <b>${esc(h.name)}</b>`).join("<br>")
    : "No nights logged yet. Tonight is night one.";
  renderDraftChips();
}
function removeMeal(id) {
  if (state.meals.length <= MIN_MEALS) { toast(`Keep at least ${MIN_MEALS} meals.`); return; }
  const index = state.meals.findIndex(m => m.id === id);
  const removed = state.meals[index];
  state.meals = state.meals.filter(m => m.id !== id);
  state.weekPlanIds = state.weekPlanIds.map(planId => planId === id ? "" : planId);
  save();
  renderAll();
  toast(`Removed ${removed.name}.`, "Undo", () => {
    state.meals.splice(index, 0, removed);
    save();
    renderAll();
  });
}
function renderDraftChips() {
  $("new-time").replaceChildren(...[15, 30, 45].map(minutes =>
    chip(`${minutes} min`, draft.minutes === minutes, () => { draft.minutes = minutes; renderDraftChips(); })));
  $("new-mode").replaceChildren(
    chip("Cook", draft.mode === "cook", () => { draft.mode = "cook"; renderDraftChips(); }),
    chip("Order", draft.mode === "order", () => { draft.mode = "order"; renderDraftChips(); }),
  );
  $("new-also").replaceChildren(
    chip("Kid-safe", draft.kidSafe, () => { draft.kidSafe = !draft.kidSafe; renderDraftChips(); }),
  );
}
function splitWords(text) {
  return text.split(",").map(w => w.trim().toLowerCase()).filter(Boolean);
}
$("add-form").onsubmit = event => {
  event.preventDefault();
  const name = $("new-name").value.trim();
  if (!name) return;
  if (state.meals.some(m => m.name.toLowerCase() === name.toLowerCase())) {
    toast("That meal is already in."); return;
  }
  if (state.meals.length >= MAX_MEALS) { toast(`Rotation holds ${MAX_MEALS}. Remove one first.`); return; }
  const meal = normalizeMeal({
    id: slugify(name), name, minutes: draft.minutes, mode: draft.mode,
    kidSafe: draft.kidSafe, uses: splitWords($("new-uses").value),
    needs: splitWords($("new-needs").value),
  });
  state.meals.push(meal);
  $("new-name").value = ""; $("new-uses").value = ""; $("new-needs").value = "";
  save();
  renderAll();
  toast("Meal added to your rotation.");
};

// --- week view ------------------------------------------------------------
function weekMeals() {
  return state.weekPlanIds.map(mealById);
}
function futureWeekMeals() {
  return weekMeals().filter((m, i) => {
    if (!m) return false;
    const day = weekStartDate();
    day.setDate(day.getDate() + i);
    return localDateKey(day) >= today;
  });
}
function weekStartDate() {
  if (!state.weekPlanStart) return new Date();
  const [y, mo, d] = state.weekPlanStart.split("-").map(Number);
  return new Date(y, mo - 1, d);
}
function renderWeek() {
  if (state.weekPlanStart) {
    const last = weekStartDate();
    last.setDate(last.getDate() + 3);
    if (localDateKey(last) < today) {
      state.weekPlanIds = [];
      state.weekPlanStart = null;
      save();
    }
  }
  const plan = weekMeals().filter(Boolean);
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  $("week-list").replaceChildren(...plan.map((m, i) => {
    const day = weekStartDate();
    day.setDate(day.getDate() + i);
    const li = document.createElement("li");
    if (localDateKey(day) < today) li.className = "past";
    const grow = document.createElement("div");
    grow.className = "grow";
    grow.innerHTML = m
      ? `${weekdays[day.getDay()]} ${day.getDate()} · ${esc(m.name)}<div class="detail">${esc(metaText(m))}</div>`
      : `${weekdays[day.getDay()]} ${day.getDate()} · Meal removed<div class="detail">Tap Swap for a new pick.</div>`;
    const swap = actionButton("Swap", "swap", () => swapWeekNight(i));
    swap.setAttribute("aria-label", m ? `Swap ${m.name}` : "Swap removed meal");
    li.append(grow, swap);
    return li;
  }));
  $("week-actions").hidden = !plan.length;
  $("plan-week").textContent = plan.length ? "Plan again" : "PLAN 4 NIGHTS";
  $("plan-week").className = plan.length ? "ghost" : "";
  const weekView = $("view-week");
  if (plan.length) weekView.append($("plan-week"));
  else weekView.insertBefore($("plan-week"), $("week-list"));
}
function swapWeekNight(index) {
  const inPlan = new Set(state.weekPlanIds);
  const recent = new Set(state.history.slice(0, 3).map(h => h.name.toLowerCase()));
  const tonight = tonightMeal();
  const options = state.meals.filter(m => !inPlan.has(m.id) && !recent.has(m.name.toLowerCase()) &&
    !(tonight && m.name.toLowerCase() === tonight.name.toLowerCase()));
  if (!options.length) { toast("No spare meal to swap in."); return; }
  state.weekPlanIds[index] = options[pickIndex(options.length, Math.random)].id;
  save();
  renderWeek();
}
$("plan-week").onclick = () => {
  const tonight = tonightMeal();
  const history = tonight && tonight.name
    ? [{ date: today, mealId: tonight.id, name: tonight.name }, ...state.history]
    : state.history;
  const pool = tonight && tonight.name
    ? state.meals.filter(m => m.name.toLowerCase() !== tonight.name.toLowerCase())
    : state.meals;
  const plan = planWeek(pool, history, Math.random);
  state.weekPlanIds = plan.map(m => m.id);
  const start = new Date();
  start.setDate(start.getDate() + 1);
  state.weekPlanStart = localDateKey(start);
  save();
  renderWeek();
};
$("copy-week-list").onclick = () => {
  const text = shoppingListText(futureWeekMeals());
  if (!text) { toast("No list for this plan."); return; }
  copyText(text, "week-copy-text", "week-copy-fallback");
};
$("share-week").onclick = () => {
  const plan = weekMeals().filter(Boolean);
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const lines = plan.map((m, i) => {
    const day = weekStartDate();
    day.setDate(day.getDate() + i);
    return `${weekdays[day.getDay()]} ${day.getDate()}: ${m.name}`;
  }).join("\n");
  const list = shoppingListText(plan);
  shareText("SpinShift week plan", `Four dinners, decided:\n${lines}${list ? `\n\n${list}` : ""}`,
    "week-copy-text", "week-copy-fallback");
};

// --- tabs and render --------------------------------------------------------
const VIEWS = ["tonight", "meals", "week"];
function showView(view) {
  document.body.dataset.view = view;
  hideToast();
  for (const name of VIEWS) {
    $(`view-${name}`).hidden = name !== view;
    $(`tab-${name}`).setAttribute("aria-selected", String(name === view));
  }
}
for (const name of VIEWS) $(`tab-${name}`).onclick = () => showView(name);
$("jump-add").onclick = () => {
  $("add-form").scrollIntoView({ behavior: "smooth" });
  $("new-name").focus({ preventScroll: true });
};

function renderTonight() {
  renderChips();
  const { meals: pool, useUpApplied } = currentPool();
  renderWheel(pool);
  $("eligible").textContent = !pool.length
    ? "No meal fits. Loosen one filter."
    : `${pool.length} meal${pool.length === 1 ? "" : "s"} fit${useUpApplied ? ` · uses up ${state.filter.useUp}` : ""}. Recent nights excluded.`;
  $("spin").disabled = spinning || !pool.length;
  renderResult();
}
function renderAll() {
  $("count").textContent = state.history.length
    ? `${state.history.length} night${state.history.length > 1 ? "s" : ""} decided` : "";
  renderTonight();
  renderMeals();
  renderWeek();
}

$("spin").onclick = spin;


function readIncomingHash() {
  const parsed = parseShareHash(location.hash);
  if (parsed) showIncoming(parsed);
  else if (location.hash.length > 1) toast("That link did not read well. Your meals are safe.");
}
addEventListener("hashchange", readIncomingHash);
readIncomingHash();
renderAll();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
