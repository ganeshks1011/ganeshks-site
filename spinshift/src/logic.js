// Pure dinner-decision logic. No DOM, no storage, no clock reads:
// callers inject dates and randomness so every rule is unit-testable.

export const MAX_MEALS = 24;
export const MIN_MEALS = 3;
export const NO_REPEAT_NIGHTS = 3;
export const WEEK_NIGHTS = 4;
export const VETOES_PER_NIGHT = 1;

/** @typedef {{id:string,name:string,mode:"cook"|"order",minutes:number,kidSafe:boolean,uses:string[],needs:string[]}} Meal */
/** @typedef {{maxMinutes:number|null,mode:"cook"|"order"|"either",kidSafe:boolean,useUp:string}} TonightFilter */
/** @typedef {{date:string,mealId:string,name:string}} HistoryEntry */

export const STARTER_MEALS = [
  meal("lemon-chicken", "Lemon chicken traybake", "cook", 30, true, ["chicken", "potatoes"], ["chicken", "lemon", "potatoes"], "Lemon chicken"),
  meal("chicken-stir-fry", "Chicken stir-fry", "cook", 15, true, ["chicken", "spinach"], ["chicken", "rice", "soy sauce"], "Stir-fry"),
  meal("fried-rice", "Clean-out fried rice", "cook", 15, true, ["rice", "eggs", "spinach"], ["rice", "eggs", "spring onions"], "Fried rice"),
  meal("garlic-pasta", "Garlic pasta", "cook", 15, true, ["pasta", "spinach"], ["pasta", "garlic", "parmesan"], "Garlic pasta"),
  meal("shakshuka", "Eggs in tomato sauce", "cook", 30, false, ["eggs"], ["eggs", "tinned tomatoes", "bread"], "Eggs"),
  meal("tofu-curry", "Tofu curry", "cook", 30, false, ["tofu", "spinach"], ["tofu", "coconut milk", "rice"], "Tofu curry"),
  meal("potato-hash", "Crispy potato hash", "cook", 30, true, ["potatoes", "eggs"], ["potatoes", "eggs", "onions"], "Potato hash"),
  meal("bean-chili", "Bean chili", "cook", 30, true, ["beans"], ["beans", "tinned tomatoes", "rice"], "Bean chili"),
  meal("tacos", "Tacos", "cook", 30, true, ["beans", "chicken"], ["tortillas", "beans", "cheese"], "Tacos"),
  meal("noodle-soup", "Noodle soup", "cook", 15, true, ["spinach", "eggs", "tofu"], ["noodles", "stock", "eggs"], "Noodle soup"),
  meal("pizza-night", "Pizza (order in)", "order", 30, true, [], [], "Pizza"),
  meal("sushi-night", "Sushi (order in)", "order", 30, false, [], [], "Sushi"),
];

function meal(id, name, mode, minutes, kidSafe, uses, needs, short = "") {
  return { id, name, mode, minutes, kidSafe, uses, needs, short };
}

const LEGACY_DISH = {
  chicken: "Lemon chicken traybake", rice: "Clean-out fried rice",
  spinach: "Spinach garlic pasta", pasta: "Garlic pasta",
  eggs: "Eggs in tomato sauce", tofu: "Tofu curry",
  potatoes: "Crispy potato hash", beans: "Bean chili",
};

export function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "meal";
}

export function normalizeMeal(raw) {
  if (!raw || typeof raw.name !== "string") return null;
  const name = raw.name.trim().slice(0, 48);
  if (!name) return null;
  return {
    id: typeof raw.id === "string" && raw.id ? raw.id.slice(0, 48) : slugify(name),
    name,
    mode: raw.mode === "order" ? "order" : "cook",
    minutes: [15, 30, 45].includes(raw.minutes) ? raw.minutes : 30,
    kidSafe: raw.kidSafe === true,
    uses: cleanWords(raw.uses),
    needs: cleanWords(raw.needs),
    short: typeof raw.short === "string" ? raw.short.trim().slice(0, 16) : "",
  };
}

function cleanWords(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter(v => typeof v === "string")
    .map(v => v.trim().toLowerCase().slice(0, 32)).filter(Boolean))].slice(0, 8);
}

export function normalizeMeals(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const meals = [];
  for (const item of raw) {
    const m = normalizeMeal(item);
    if (!m || seen.has(m.name.toLowerCase())) continue;
    seen.add(m.name.toLowerCase());
    meals.push(m);
    if (meals.length >= MAX_MEALS) break;
  }
  return meals;
}

/** Old pantry items become meals. Nothing the user saved is thrown away. */
export function mealsFromLegacyPantry(items) {
  const meals = [];
  for (const item of cleanWords(items)) {
    const name = LEGACY_DISH[item] || `${capitalize(item)} skillet`;
    const starter = STARTER_MEALS.find(m => m.name === name);
    meals.push(starter ? { ...starter } : meal(slugify(name), name, "cook", 30, false, [item], [item]));
  }
  return normalizeMeals(meals);
}

function capitalize(word) { return word.charAt(0).toUpperCase() + word.slice(1); }

export function localDateKey(date) {
  const pad = n => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function matchesFilter(m, filter) {
  if (filter.mode !== "either" && m.mode !== filter.mode) return false;
  if (filter.maxMinutes !== null && m.minutes > filter.maxMinutes) return false;
  if (filter.kidSafe && !m.kidSafe) return false;
  return true;
}

/**
 * Eligible meals for tonight. Recent nights and tonight's veto are
 * excluded, but rules relax oldest-first so the wheel never empties
 * while a filter match exists. Use-up narrows only when it can.
 */
export function eligibleMeals(meals, filter, history, vetoedIds = []) {
  const matched = meals.filter(m => matchesFilter(m, filter));
  if (!matched.length) return { meals: [], useUpApplied: false };
  const useUp = filter.useUp.trim().toLowerCase();
  const useUpMatches = useUp ? matched.filter(m => m.uses.includes(useUp)) : [];
  const pool = useUpMatches.length ? useUpMatches : matched;
  const recentNames = history.slice(0, NO_REPEAT_NIGHTS).map(h => h.name.toLowerCase());
  let result = pool.filter(m => !recentNames.includes(m.name.toLowerCase()) && !vetoedIds.includes(m.id));
  // Relax no-repeat oldest-first; the veto never relaxes.
  for (let keep = NO_REPEAT_NIGHTS - 1; result.length < 2 && keep >= 0; keep--) {
    const blocked = new Set(recentNames.slice(0, keep));
    result = pool.filter(m => !blocked.has(m.name.toLowerCase()) && !vetoedIds.includes(m.id));
  }
  if (!result.length) result = pool.filter(m => !vetoedIds.includes(m.id));
  return { meals: result.length ? result : pool, useUpApplied: useUpMatches.length > 0 };
}

export function pickIndex(count, random) {
  if (count <= 0) throw new RangeError("pickIndex needs a positive count");
  return Math.min(count - 1, Math.floor(random() * count));
}

/** Four distinct dinners, recent nights excluded when the pool allows. */
export function planWeek(meals, history, random) {
  const recent = new Set(history.slice(0, NO_REPEAT_NIGHTS).map(h => h.name.toLowerCase()));
  const fresh = meals.filter(m => !recent.has(m.name.toLowerCase()));
  const pool = [...(fresh.length >= WEEK_NIGHTS ? fresh : meals)];
  const plan = [];
  while (pool.length && plan.length < WEEK_NIGHTS) {
    plan.push(pool.splice(pickIndex(pool.length, random), 1)[0]);
  }
  return plan;
}

export function mergedNeeds(meals) {
  return [...new Set(meals.flatMap(m => m.needs))].sort();
}

export function shoppingListText(meals) {
  const items = mergedNeeds(meals);
  if (!items.length) return "";
  return `Dinner list\n${items.map(i => `- ${i}`).join("\n")}`;
}
