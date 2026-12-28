// One repository owns persistence. Schema v3 (generic lists), with
// migration from v2 meals and v1 pantry keys. Legacy keys stay until
// v3 reads back valid. A future schema is never overwritten.
import {
  MAX_HISTORY, MODES, TEAM_COUNTS, cleanName, listFromNames, listFromPreset,
  normalizeLists,
} from "./logic.js";

export const STORE_KEY = "spinshift-v3";
const V2_KEY = "spinshift-v2";
const LEGACY_ITEMS_KEY = "spinshift-items";
const LEGACY_HISTORY_KEY = "spinshift-history";
const SCHEMA_VERSION = 3;

export function defaultState() {
  const tonight = listFromPreset("tonight", "list-tonight");
  return {
    version: SCHEMA_VERSION,
    lists: [tonight],
    activeListId: tonight.id,
    history: [],
    pending: null,
    hasLocked: false,
  };
}

function parseJson(text) {
  try { return JSON.parse(text); } catch { return null; }
}

function normalizeHistory(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(entry => entry && typeof entry.date === "string" && typeof entry.result === "string")
    .map(entry => ({
      date: entry.date.slice(0, 10),
      listName: cleanName(entry.listName, 40),
      mode: MODES.includes(entry.mode) ? entry.mode : "pick",
      result: entry.result.slice(0, 240),
      vetoedName: cleanName(entry.vetoedName, 48),
    }))
    .slice(0, MAX_HISTORY);
}

function normalizePending(raw) {
  if (!raw || typeof raw !== "object") return null;
  if (!Array.isArray(raw.poolNames) || !raw.poolNames.length) return null;
  const poolNames = raw.poolNames.map(name => cleanName(name, 48)).filter(Boolean);
  if (poolNames.length !== raw.poolNames.length) return null;
  if (!MODES.includes(raw.mode)) return null;
  if (!Number.isInteger(raw.seed) || raw.seed < 0 || raw.seed > 0xffffffff) return null;
  return {
    listId: typeof raw.listId === "string" ? raw.listId.slice(0, 64) : "",
    listName: cleanName(raw.listName, 40) || "My list",
    mode: raw.mode,
    teamCount: TEAM_COUNTS.includes(raw.teamCount) ? raw.teamCount : 2,
    seed: raw.seed >>> 0,
    poolNames,
    poolIds: Array.isArray(raw.poolIds) ? raw.poolIds.slice(0, poolNames.length).map(String) : [],
    avoidName: cleanName(raw.avoidName, 48),
    vetoUsed: raw.vetoUsed === true,
    stage: raw.stage === "locked" ? "locked" : "decided",
    shared: raw.shared === true,
  };
}

export function normalizeState(raw) {
  if (!raw || raw.version !== SCHEMA_VERSION) return null;
  const lists = normalizeLists(raw.lists);
  const state = defaultState();
  // Empty and small list sets are valid user states. Presets are
  // offered, never imposed over a saved state.
  state.lists = lists;
  state.activeListId = lists.some(list => list.id === raw.activeListId)
    ? raw.activeListId : (lists[0] ? lists[0].id : "");
  state.history = normalizeHistory(raw.history);
  state.pending = normalizePending(raw.pending);
  state.hasLocked = raw.hasLocked === true || state.history.length > 0;
  return state;
}

/** v2 meals become one saved list. History keeps its names. */
export function migrateV2(raw) {
  const state = defaultState();
  const meals = raw && Array.isArray(raw.meals) ? raw.meals : [];
  const names = meals.map(meal => meal && meal.name).filter(name => typeof name === "string");
  if (names.length) {
    const list = listFromNames("list-migrated", "My list", names);
    state.lists = [list];
    state.activeListId = list.id;
  }
  if (raw && Array.isArray(raw.history)) {
    state.history = normalizeHistory(raw.history.map(entry => ({
      date: entry && entry.date,
      listName: "My list",
      mode: "pick",
      result: entry && entry.name,
      vetoedName: "",
    })));
    state.hasLocked = state.history.length > 0;
  }
  return state;
}

/** v1 pantry words become one saved list, words kept as written. */
export function migrateV1(items, history) {
  const state = defaultState();
  const words = Array.isArray(items) ? items.filter(word => typeof word === "string") : [];
  if (words.length) {
    const list = listFromNames("list-migrated", "My list", words);
    state.lists = [list];
    state.activeListId = list.id;
  }
  if (Array.isArray(history)) {
    state.history = normalizeHistory(history.map(entry => ({
      date: entry && entry.date,
      listName: "My list",
      mode: "pick",
      result: entry && entry.dish,
      vetoedName: "",
    })));
    state.hasLocked = state.history.length > 0;
  }
  return state;
}

export function createStore(storage) {
  function futureVersionPresent() {
    const raw = parseJson(storage.getItem(STORE_KEY));
    return Boolean(raw && Number.isInteger(raw.version) && raw.version > SCHEMA_VERSION);
  }
  const store = {
    load() {
      const saved = normalizeState(parseJson(storage.getItem(STORE_KEY)));
      if (saved) return saved;
      if (futureVersionPresent()) return defaultState();
      const v2 = parseJson(storage.getItem(V2_KEY));
      const legacyItems = parseJson(storage.getItem(LEGACY_ITEMS_KEY));
      const legacyHistory = parseJson(storage.getItem(LEGACY_HISTORY_KEY));
      let state;
      if (v2 && v2.version === 2) state = migrateV2(v2);
      else if (legacyItems || legacyHistory) state = migrateV1(legacyItems, legacyHistory);
      else state = defaultState();
      if (store.save(state) && normalizeState(parseJson(storage.getItem(STORE_KEY)))) {
        storage.removeItem(V2_KEY);
        storage.removeItem(LEGACY_ITEMS_KEY);
        storage.removeItem(LEGACY_HISTORY_KEY);
      }
      return state;
    },
    save(state) {
      if (futureVersionPresent()) return false;
      try { storage.setItem(STORE_KEY, JSON.stringify(state)); return true; }
      catch { return false; }
    },
  };
  return store;
}
