// One repository owns persistence. Schema v2, with migration from the
// v1 pantry keys. Legacy keys stay until v2 reads back valid.
import { STARTER_MEALS, mealsFromLegacyPantry, normalizeMeals } from "./logic.js";

export const STORE_KEY = "spinshift-v2";
const LEGACY_ITEMS_KEY = "spinshift-items";
const LEGACY_HISTORY_KEY = "spinshift-history";

export function defaultState() {
  return {
    version: 2,
    meals: STARTER_MEALS.map(m => ({ ...m, uses: [...m.uses], needs: [...m.needs] })),
    history: [],
    filter: { maxMinutes: 30, mode: "either", kidSafe: false, useUp: "" },
    tonight: null, // {date, mealId, name, vetoedIds, locked}
    weekPlanIds: [],
    weekPlanStart: null,
  };
}

function parseJson(text) {
  try { return JSON.parse(text); } catch { return null; }
}

export function migrateLegacy(items, history) {
  const state = defaultState();
  const meals = mealsFromLegacyPantry(Array.isArray(items) ? items : []);
  if (meals.length >= 3) {
    // Keep migrated meals first, then starters the user does not have.
    const names = new Set(meals.map(m => m.name.toLowerCase()));
    state.meals = [...meals, ...state.meals.filter(m => !names.has(m.name.toLowerCase()))].slice(0, 16);
  }
  if (Array.isArray(history)) {
    state.history = history
      .filter(h => h && typeof h.date === "string" && typeof h.dish === "string")
      .map(h => ({ date: h.date, mealId: "", name: h.dish }))
      .slice(0, 30);
  }
  return state;
}

export function normalizeState(raw) {
  if (!raw || raw.version !== 2) return null;
  const state = defaultState();
  const meals = normalizeMeals(raw.meals);
  if (meals.length >= 3) state.meals = meals;
  if (Array.isArray(raw.history)) {
    state.history = raw.history
      .filter(h => h && typeof h.date === "string" && typeof h.name === "string")
      .map(h => ({ date: h.date.slice(0, 10), mealId: String(h.mealId || ""), name: h.name.slice(0, 48) }))
      .slice(0, 30);
  }
  if (raw.filter && typeof raw.filter === "object") {
    state.filter = {
      maxMinutes: [15, 30, null].includes(raw.filter.maxMinutes) ? raw.filter.maxMinutes : 30,
      mode: ["cook", "order", "either"].includes(raw.filter.mode) ? raw.filter.mode : "either",
      kidSafe: raw.filter.kidSafe === true,
      useUp: typeof raw.filter.useUp === "string" ? raw.filter.useUp.slice(0, 32) : "",
    };
  }
  if (raw.tonight && typeof raw.tonight.date === "string" && typeof raw.tonight.name === "string") {
    state.tonight = {
      date: raw.tonight.date, mealId: String(raw.tonight.mealId || ""),
      name: raw.tonight.name.slice(0, 48),
      vetoedIds: Array.isArray(raw.tonight.vetoedIds) ? raw.tonight.vetoedIds.slice(0, 4).map(String) : [],
      locked: raw.tonight.locked === true,
      ticked: Array.isArray(raw.tonight.ticked) ? raw.tonight.ticked.slice(0, 8).map(String) : [],
      snapshot: null,
    };
  }
  if (state.tonight && raw.tonight.snapshot) {
    const snap = normalizeMeals([raw.tonight.snapshot]);
    if (snap.length) state.tonight.snapshot = snap[0];
  }
  if (Array.isArray(raw.weekPlanIds)) state.weekPlanIds = raw.weekPlanIds.slice(0, 4).map(String);
  if (typeof raw.weekPlanStart === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.weekPlanStart)) {
    state.weekPlanStart = raw.weekPlanStart;
  }
  return state;
}

export function createStore(storage) {
  return {
    load() {
      const saved = normalizeState(parseJson(storage.getItem(STORE_KEY)));
      if (saved) return saved;
      const legacyItems = parseJson(storage.getItem(LEGACY_ITEMS_KEY));
      const legacyHistory = parseJson(storage.getItem(LEGACY_HISTORY_KEY));
      const state = (legacyItems || legacyHistory)
        ? migrateLegacy(legacyItems, legacyHistory) : defaultState();
      this.save(state);
      // Remove legacy keys only after v2 reads back valid.
      if (normalizeState(parseJson(storage.getItem(STORE_KEY)))) {
        storage.removeItem(LEGACY_ITEMS_KEY);
        storage.removeItem(LEGACY_HISTORY_KEY);
      }
      return state;
    },
    save(state) {
      try { storage.setItem(STORE_KEY, JSON.stringify(state)); return true; }
      catch { return false; }
    },
  };
}
