// Share-link codec. A link carries a list name, item words, mode, team
// count, and a seed. The result is derived from the seed on the reader
// device, never trusted from the link. Decoding never throws: a bad
// link returns null and the app keeps the reader lists untouched.
import {
  MAX_ITEMS, MAX_ITEM_CHARS, MAX_LIST_NAME_CHARS, MODES, TEAM_COUNTS,
  cleanName, dedupeKey, hashSeed,
} from "./logic.js";

export const MAX_LINK_CHARS = 1800;
const LINK_VERSION = 3;

function toBase64Url(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text) {
  const padded = text.replace(/-/g, "+").replace(/_/g, "/")
    .padEnd(Math.ceil(text.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, ch => ch.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

function checksum(text) {
  return hashSeed(text).toString(16).padStart(8, "0");
}

/**
 * Build a send-to-decide link. Returns null when the link would pass
 * the length cap: share is blocked, never silently truncated.
 */
export function buildShareLink(origin, pathname, payload) {
  const body = {
    v: LINK_VERSION,
    n: cleanName(payload.name, MAX_LIST_NAME_CHARS),
    items: payload.items.map(name => cleanName(name, MAX_ITEM_CHARS)).filter(Boolean),
    mode: payload.mode,
    tc: payload.teamCount,
    seed: payload.seed >>> 0,
  };
  if (!body.n || body.items.length < 1 || !MODES.includes(body.mode)) return null;
  const encoded = toBase64Url(JSON.stringify(body));
  const link = `${origin}${pathname}#s=${encoded}.${checksum(encoded)}`;
  return link.length <= MAX_LINK_CHARS ? link : null;
}

function parseNewLink(params) {
  const raw = params.get("s") || "";
  if (raw.length > MAX_LINK_CHARS) return null;
  const dot = raw.lastIndexOf(".");
  if (dot < 1) return null;
  const encoded = raw.slice(0, dot);
  if (raw.slice(dot + 1) !== checksum(encoded)) return null;
  const body = JSON.parse(fromBase64Url(encoded));
  if (!body || body.v !== LINK_VERSION) return null;
  const name = cleanName(body.n, MAX_LIST_NAME_CHARS);
  if (!name || !Array.isArray(body.items)) return null;
  if (body.items.length < 1 || body.items.length > MAX_ITEMS) return null;
  const items = body.items.map(item => cleanName(item, MAX_ITEM_CHARS));
  if (items.some(item => !item)) return null;
  if (new Set(items.map(dedupeKey)).size !== items.length) return null;
  if (!MODES.includes(body.mode)) return null;
  const teamCount = TEAM_COUNTS.includes(body.tc) ? body.tc : 2;
  if (!Number.isInteger(body.seed) || body.seed < 0 || body.seed > 0xffffffff) return null;
  return { name, items, mode: body.mode, teamCount, seed: body.seed >>> 0, legacy: false };
}

function parseLegacyMealLink(params) {
  // v2 dinner link: meal records joined by |, fields joined by ~.
  const names = params.get("m").split("|")
    .map(record => cleanName(record.split("~")[0], MAX_ITEM_CHARS)).filter(Boolean);
  const unique = [...new Map(names.map(name => [dedupeKey(name), name])).values()];
  if (unique.length < 2) return null;
  return { name: "Shared list", items: unique.slice(0, MAX_ITEMS), mode: "pick", teamCount: 2, seed: null, legacy: true };
}

function parseLegacyPantryLink(params) {
  // v1 challenge link: pantry words plus the winning word.
  const words = params.get("i").split(",")
    .map(word => cleanName(word, MAX_ITEM_CHARS)).filter(Boolean);
  const unique = [...new Map(words.map(word => [dedupeKey(word), word])).values()];
  if (unique.length < 2) return null;
  return { name: "Shared list", items: unique.slice(0, MAX_ITEMS), mode: "pick", teamCount: 2, seed: null, legacy: true };
}

/** Returns {name, items, mode, teamCount, seed, legacy} or null. Never throws. */
export function parseShareHash(hash) {
  try {
    const text = String(hash || "");
    if (text.length > MAX_LINK_CHARS + 64) return null;
    const params = new URLSearchParams(text.replace(/^#/, ""));
    if (params.has("s")) return parseNewLink(params);
    if (params.has("m")) return parseLegacyMealLink(params);
    if (params.has("i")) return parseLegacyPantryLink(params);
    return null;
  } catch {
    return null;
  }
}
