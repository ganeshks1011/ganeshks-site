// Pet animals (PR-188): pure rules. Tap a present animal to name,
// pet, feed, or ask it to follow the boy. No hunger, no decay, no
// punishment: hearts only ever grow, feeding is a daily treat.
export const PET_NAME_MAX = 16;
export const PET_HEARTS_MAX = 99;
export const PET_COOLDOWN_MS = 4000;

export interface PetRecord {
  petName?: string;
  hearts?: number;
  fedDay?: string;
  following?: number;
  pettedAt?: number;
}

/** Letters, spaces, apostrophes, hyphens. Empty clears the name. */
export function sanitizePetName(raw: string): string {
  return [...raw.replace(/[^\p{L}\p{M} '\-]/gu, "")]
    .slice(0, PET_NAME_MAX).join("").replace(/\s+/g, " ").trim();
}

export function petDayKey(now: number): string {
  const d = new Date(now);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function canFeed(record: PetRecord, now: number): boolean {
  return record.fedDay !== petDayKey(now);
}

export function canPet(record: PetRecord, now: number): boolean {
  return now - (record.pettedAt ?? 0) >= PET_COOLDOWN_MS;
}

export function addHearts(record: PetRecord, amount: number): number {
  record.hearts = Math.min(PET_HEARTS_MAX, (record.hearts ?? 0) + amount);
  return record.hearts;
}

/** Hit test in world space; radius grows when zoomed out so the
 *  on-screen target stays finger-sized. Pure. */
export function petHit(
  pos: { x: number; y: number }, wx: number, wy: number, zoom: number,
): boolean {
  const rx = Math.max(34, 30 / Math.max(zoom, 0.2));
  const ry = rx * 0.82;
  const dx = (wx - pos.x) / rx;
  const dy = (wy - (pos.y - 18)) / ry;
  return dx * dx + dy * dy <= 1;
}
