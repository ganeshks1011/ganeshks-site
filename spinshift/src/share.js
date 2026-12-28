// Share-link codec. A link carries food words, meal settings, and a
// date only. Decoding never throws: a bad link returns null and the
// app keeps the reader's own meals.
import { normalizeMeals } from "./logic.js";

const MAX_LINK_MEALS = 16;

function encodeMeal(m) {
  return [m.name, m.minutes, m.mode === "order" ? "o" : "c", m.kidSafe ? "k" : "-",
    m.uses.join("+"), m.needs.join("+")].join("~");
}

function decodeMeal(text) {
  const [name, minutes, mode, kid, uses, needs] = text.split("~");
  return {
    name, minutes: Number(minutes), mode: mode === "o" ? "order" : "cook",
    kidSafe: kid === "k",
    uses: uses ? uses.split("+") : [], needs: needs ? needs.split("+") : [],
  };
}

export function buildShareLink(origin, pathname, meals, verdictName, dateKey) {
  const params = new URLSearchParams();
  params.set("m", meals.slice(0, MAX_LINK_MEALS).map(encodeMeal).join("|"));
  if (verdictName) params.set("v", verdictName);
  params.set("d", dateKey);
  return `${origin}${pathname}#${params.toString()}`;
}

/** Returns {meals, verdict, date, legacy} or null. Never throws. */
export function parseShareHash(hash) {
  try {
    const params = new URLSearchParams(String(hash || "").replace(/^#/, ""));
    const date = /^\d{4}-\d{2}-\d{2}$/.test(params.get("d") || "") ? params.get("d") : null;
    if (params.has("m")) {
      const meals = normalizeMeals(params.get("m").split("|").slice(0, MAX_LINK_MEALS).map(decodeMeal));
      if (meals.length < 3) return null;
      const verdict = (params.get("v") || "").trim().slice(0, 48) || null;
      return { meals, verdict, date, legacy: false };
    }
    if (params.has("i")) {
      // Legacy challenge link: pantry words plus the winning word.
      const words = params.get("i").split(",")
        .map(w => w.trim().toLowerCase())
        .filter(w => /^[a-z][a-z -]{0,23}$/.test(w)).slice(0, 8);
      if (words.length < 3) return null;
      const winner = (params.get("w") || "").trim().toLowerCase();
      return { meals: null, legacyWords: words, verdict: words.includes(winner) ? winner : null, date, legacy: true };
    }
    return null;
  } catch {
    return null;
  }
}
