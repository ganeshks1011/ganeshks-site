// Pure generic decision logic. No DOM, no storage, no clock reads:
// callers inject dates, ids, and seeds so every rule is unit-testable.
//
// Product contract: a pre-accepted list, one veto per decision, no free
// re-roll. Pick mode deals from a fair-round bag: every active item is
// picked once before any item repeats.

export const MAX_LISTS = 20;
export const MAX_ITEMS = 40;
export const MAX_ITEM_CHARS = 48;
export const MAX_LIST_NAME_CHARS = 40;
export const MAX_HISTORY = 50;
export const VETOES_PER_DECISION = 1;
export const MODES = ["pick", "order", "teams"];
export const TEAM_COUNTS = [2, 3, 4];

/** @typedef {{id:string,name:string,out:boolean}} Item */
/** @typedef {{id:string,name:string,presetId:string,mode:string,teamCount:number,items:Item[],pickedIds:string[],lastPickedId:string}} DecisionList */

export const PRESETS = [
  preset("tonight", "Tonight together", "pick",
    ["Film", "Board game", "Walk", "Read together", "Music", "Dance", "Early night", "Call a friend"]),
  preset("weekend", "Weekend", "pick",
    ["Park", "Market", "Day trip", "Home project", "Sport", "Museum", "Picnic", "Do nothing"]),
  preset("reset", "15-min reset", "pick",
    ["Tidy one surface", "Walk around the block", "Stretch", "Read one chapter", "Water plants", "Clear inbox", "Make tea", "Step outside"]),
  preset("chore", "Chore first", "pick",
    ["Dishes", "Bins", "Bathroom", "Vacuum", "Laundry", "Kitchen counters", "Floors", "Recycling"]),
  preset("first", "Who goes first?", "order",
    ["Player 1", "Player 2", "Player 3", "Player 4"]),
];

function preset(id, name, mode, items) {
  return { id, name, mode, items };
}

export function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "item";
}

export function cleanName(value, maxChars) {
  if (typeof value !== "string") return "";
  return value.normalize("NFC").replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, "")
    .replace(/\s+/g, " ").trim().slice(0, maxChars);
}

export function dedupeKey(name) {
  return cleanName(name, MAX_ITEM_CHARS).toLowerCase();
}

export function normalizeItem(raw, fallbackId) {
  if (!raw || typeof raw.name !== "string") return null;
  const name = cleanName(raw.name, MAX_ITEM_CHARS);
  if (!name) return null;
  return {
    id: typeof raw.id === "string" && raw.id ? raw.id.slice(0, 64) : fallbackId,
    name,
    out: raw.out === true,
  };
}

export function normalizeItems(raw) {
  if (!Array.isArray(raw)) return [];
  const seenNames = new Set();
  const seenIds = new Set();
  const items = [];
  for (const entry of raw) {
    const item = normalizeItem(entry, `item-${items.length + 1}-${slugify(String(entry && entry.name || ""))}`);
    if (!item) continue;
    const key = dedupeKey(item.name);
    if (seenNames.has(key)) continue;
    if (seenIds.has(item.id)) item.id = `${item.id}-${items.length + 1}`;
    seenNames.add(key);
    seenIds.add(item.id);
    items.push(item);
    if (items.length >= MAX_ITEMS) break;
  }
  return items;
}

export function normalizeList(raw) {
  if (!raw || typeof raw !== "object") return null;
  const name = cleanName(raw.name, MAX_LIST_NAME_CHARS) || "My list";
  const items = normalizeItems(raw.items);
  const itemIds = new Set(items.map(item => item.id));
  const pickedIds = Array.isArray(raw.pickedIds)
    ? [...new Set(raw.pickedIds.filter(id => itemIds.has(id)))] : [];
  return {
    id: typeof raw.id === "string" && raw.id ? raw.id.slice(0, 64) : `list-${slugify(name)}`,
    name,
    presetId: typeof raw.presetId === "string" ? raw.presetId.slice(0, 32) : "",
    mode: MODES.includes(raw.mode) ? raw.mode : "pick",
    teamCount: TEAM_COUNTS.includes(raw.teamCount) ? raw.teamCount : 2,
    items,
    pickedIds,
    lastPickedId: itemIds.has(raw.lastPickedId) ? raw.lastPickedId : "",
  };
}

export function normalizeLists(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const lists = [];
  for (const entry of raw) {
    const list = normalizeList(entry);
    if (!list) continue;
    if (seen.has(list.id)) list.id = `${list.id}-${lists.length + 1}`;
    seen.add(list.id);
    lists.push(list);
    if (lists.length >= MAX_LISTS) break;
  }
  return lists;
}

export function listFromPreset(presetId, listId) {
  const found = PRESETS.find(p => p.id === presetId) || PRESETS[0];
  return normalizeList({
    id: listId,
    name: found.name,
    presetId: found.id,
    mode: found.mode,
    teamCount: 2,
    items: found.items.map((name, i) => ({ id: `${found.id}-${i + 1}`, name, out: false })),
    pickedIds: [],
    lastPickedId: "",
  });
}

export function listFromNames(id, name, names) {
  return normalizeList({
    id,
    name,
    presetId: "",
    mode: "pick",
    teamCount: 2,
    items: names.map((itemName, i) => ({ id: `${id}-item-${i + 1}`, name: itemName, out: false })),
    pickedIds: [],
    lastPickedId: "",
  });
}

/** Parse pasted text: one item per line, bullets and numbers stripped. */
export function parsePaste(text) {
  const lines = String(text || "").split(/\r?\n/);
  const seen = new Set();
  const names = [];
  let duplicates = 0;
  for (const line of lines) {
    const cleaned = cleanName(line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, ""), MAX_ITEM_CHARS);
    if (!cleaned) continue;
    const key = dedupeKey(cleaned);
    if (seen.has(key)) { duplicates++; continue; }
    seen.add(key);
    if (names.length < MAX_ITEMS) names.push(cleaned);
    else duplicates++;
  }
  return { names, duplicates };
}

export function activeItems(list) {
  return list.items.filter(item => !item.out);
}

/** Items still in the fair-round bag: active and not yet picked. */
export function bagItems(list) {
  const picked = new Set(list.pickedIds);
  return activeItems(list).filter(item => !picked.has(item.id));
}

export function roundProgress(list) {
  const active = activeItems(list);
  const pickedActive = active.filter(item => list.pickedIds.includes(item.id)).length;
  return { picked: pickedActive, total: active.length, left: active.length - pickedActive };
}

/** Pool a decision draws from. Pick uses the bag; Order and Teams use all active. */
export function decisionPool(list) {
  return list.mode === "pick" ? bagItems(list) : activeItems(list);
}

export function localDateKey(date) {
  const pad = n => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// --- seeded randomness: frozen algorithm, integer math only ---------------

export function hashSeed(text) {
  let hash = 0x811c9dc5;
  for (const ch of String(text)) {
    hash ^= ch.codePointAt(0);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function createRng(seed) {
  let state = seed >>> 0;
  return function nextUint32() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  };
}

export function randInt(nextUint32, bound) {
  if (!Number.isInteger(bound) || bound <= 0) throw new RangeError("bound must be positive");
  const limit = Math.floor(0x100000000 / bound) * bound;
  let value = nextUint32();
  while (value >= limit) value = nextUint32();
  return value % bound;
}

/** Fisher-Yates permutation of [0..count), deterministic for a seed. */
export function seededPermutation(count, seed) {
  const order = Array.from({ length: count }, (_, i) => i);
  const next = createRng(seed >>> 0);
  for (let i = count - 1; i > 0; i--) {
    const j = randInt(next, i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

const VETO_SEED_XOR = 0x9e3779b9;

/**
 * Result of a decision, derived from pool names + mode + seed.
 * The same inputs give the same first result and the same veto result
 * on every device. avoidName keeps a new round from opening with the
 * last pick of the prior round (local decisions only).
 */
export function decisionResult(poolNames, mode, teamCount, seed, vetoUsed, avoidName = "") {
  const count = poolNames.length;
  if (!count) return null;
  let order = seededPermutation(count, seed);
  if (mode === "pick" && avoidName && count > 1 && poolNames[order[0]] === avoidName) {
    [order[0], order[1]] = [order[1], order[0]];
  }
  if (vetoUsed && mode !== "pick") {
    const alt = seededPermutation(count, (seed ^ VETO_SEED_XOR) >>> 0);
    order = alt;
    if (count > 1 && alt.every((value, i) => value === seededPermutation(count, seed)[i])) {
      [order[0], order[1]] = [order[1], order[0]];
    }
  }
  if (mode === "pick") {
    const index = vetoUsed ? Math.min(1, count - 1) : 0;
    return { kind: "pick", name: poolNames[order[index]], vetoedName: vetoUsed ? poolNames[order[0]] : "" };
  }
  const names = order.map(i => poolNames[i]);
  if (mode === "order") return { kind: "order", names };
  const teams = Array.from({ length: teamCount }, () => []);
  names.forEach((name, i) => teams[i % teamCount].push(name));
  return { kind: "teams", teams };
}

export function resultHeadline(result) {
  if (!result) return "";
  if (result.kind === "pick") return result.name;
  if (result.kind === "order") return result.names.join(" → ");
  return result.teams.map((team, i) => `Team ${i + 1}: ${team.join(", ")}`).join(" · ");
}

export function receiptText(listName, mode, result, vetoUsed) {
  const modeLabel = mode === "pick" ? "Pick one" : mode === "order" ? "Order all" : "Teams";
  return [
    `SpinShift result: ${resultHeadline(result)}`,
    `List: ${listName}. Mode: ${modeLabel}.`,
    `Veto used: ${vetoUsed ? "Yes" : "No"}.`,
  ].join("\n");
}
