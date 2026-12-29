// Mode-aware tap targeting (PR-071, dense-garden fix 2026-12-28).
// Pure logic: cells + world point + boy mode in, winning cell out.
// No DOM, no renderer, no clock.
//
// Why: crop sprites stand ~78 world px above their diamond and spill
// over the tiles behind them. The old order (any crop body before the
// exact soil diamond) meant a ripe neighbour stole almost every tap
// aimed at an empty tile beside it — measured 4/154 probe points
// inside an empty centre diamond reaching that tile in Plant mode,
// dense hydrangea/strawberry around it. The tile the player is
// aiming at must win when it is what the current tool acts on.
//
// Priority:
// 1. Exact diamond, when it is actionable in the current mode
//    (Plant: empty/resting plantable; Harvest: ripe; Water: thirsty)
//    — beats neighbour sprite spill, neighbour pest/droplet badges
//    and pond ellipse spill. A pest on that same cell still wins:
//    tapping the pest itself scares it.
// 2. Pest badge (any mode), then thirsty droplet (Water mode only;
//    in other modes the badge is decoration and must not steal).
// 3. Mode-relevant crop body (Harvest: ripe, Water: thirsty) over a
//    non-actionable tile behind it — tapping the plant you see works.
//    Plant mode has no body target: empty soil has no sprite, and a
//    ripe body over empty soil must not block planting there.
// 4. Exact diamond (predictable tile for sheets/wrong-tap copy).
// 5. Pond/paddy water ellipse spill, then any crop body outside all
//    diamonds (tall sprite above the garden), nearest centre wins.
// 6. Decor (-1): grass, double-tap zoom.

export type TapMode = "sow" | "water" | "harvest" | (string & {});
export type TapHitKind = "pest" | "droplet" | "crop" | "soil" | "decor";

export interface TapCell {
  col: number;
  row: number;
  crop?: string | null;
  stage: string;
  watered?: boolean;
  pest?: unknown;
}

export interface TapPickOptions {
  mode: TapMode;
  zoom: number;
  centre: (cell: TapCell) => readonly [number, number];
  exactIndex: number;
  isWaterPlot: (cell: TapCell) => boolean;
  isPlantable: (cell: TapCell) => boolean;
}

export interface TapPick {
  index: number;
  kind: TapHitKind;
}

// Crop body hitbox, world px relative to the diamond centre. The
// sprite base anchors at centre+8 and ripe bushes reach ~-78.
const BODY_HALF_WIDTH = 30;
const BODY_TOP = -78;
const BODY_BOTTOM = -20;
const BODY_FALLBACK_HALF_WIDTH = 34;
const BODY_FALLBACK_BOTTOM = 24;
const BODY_CENTRE_Y = -24;
// Keep the body at least ~48 screen px wide at low zoom.
const BODY_MIN_SCREEN_HALF = 24;
// Pest sprite/badge sits right of the crop; droplet badge likewise.
const BADGE_OFFSET_X = 31;
const PEST_OFFSET_X = 32;
const BADGE_OFFSET_Y = -14;
const PEST_RX = 30;
const PEST_RY = 36;
const DROPLET_R = 17;
const BADGE_MIN_SCREEN_R = 22;
// Pond/paddy water ellipse, wider than the diamond.
const WATER_RX = 48;
const WATER_RY = 25;
const WATER_OFFSET_Y = 2;

export function isThirsty(cell: TapCell): boolean {
  return !!cell.crop && !cell.watered &&
    (cell.stage === "sprout" || cell.stage === "young");
}

/** The cell the current tool would act on if tapped. */
export function isModeActionable(
  cell: TapCell, mode: TapMode, isPlantable: (c: TapCell) => boolean,
): boolean {
  if (mode === "sow") {
    return (cell.stage === "empty" || cell.stage === "resting") &&
      isPlantable(cell);
  }
  if (mode === "harvest") return cell.stage === "ripe" && !!cell.crop;
  if (mode === "water") return isThirsty(cell);
  return false;
}

function kindOf(cell: TapCell): TapHitKind {
  return cell.crop ? "crop" : "soil";
}

function inEllipse(
  wx: number, wy: number, cx: number, cy: number, rx: number, ry: number,
): boolean {
  const ex = (wx - cx) / rx;
  const ey = (wy - cy) / ry;
  return ex * ex + ey * ey <= 1;
}

function nearestBody(
  cells: readonly TapCell[], wx: number, wy: number,
  centre: TapPickOptions["centre"], halfWidth: number,
  top: number, bottom: number,
  accept: (cell: TapCell) => boolean,
): number {
  let best = -1;
  let bestDistance = Infinity;
  cells.forEach((cell, index) => {
    if (!accept(cell)) return;
    const [cx, cy] = centre(cell);
    const ex = wx - cx;
    const ey = wy - cy;
    if (Math.abs(ex) >= halfWidth || ey <= top || ey >= bottom) return;
    const distance = Math.hypot(ex, ey - BODY_CENTRE_Y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = index;
    }
  });
  return best;
}

export function pickTapCell(
  cells: readonly TapCell[], wx: number, wy: number,
  options: TapPickOptions,
): TapPick {
  const { mode, zoom, centre, exactIndex, isWaterPlot, isPlantable } = options;
  const exact = exactIndex >= 0 ? cells[exactIndex] : undefined;
  const badgeR = Math.max(BADGE_MIN_SCREEN_R / zoom, 1);

  // 1. Actionable exact tile wins over every neighbour spill. A pest
  //    on that same cell is the one exception (tap pest = scare it).
  if (exact && isModeActionable(exact, mode, isPlantable)) {
    if (exact.pest) {
      const [cx, cy] = centre(exact);
      if (inEllipse(wx, wy, cx + PEST_OFFSET_X, cy + BADGE_OFFSET_Y,
        Math.max(PEST_RX, badgeR), Math.max(PEST_RY, badgeR))) {
        return { index: exactIndex, kind: "pest" };
      }
    }
    return { index: exactIndex, kind: kindOf(exact) };
  }

  // 2. Pest badge, any mode.
  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    if (!cell.pest) continue;
    const [cx, cy] = centre(cell);
    if (inEllipse(wx, wy, cx + PEST_OFFSET_X, cy + BADGE_OFFSET_Y,
      Math.max(PEST_RX, badgeR), Math.max(PEST_RY, badgeR))) {
      return { index: i, kind: "pest" };
    }
  }

  // 2b. Thirsty droplet: Water mode only.
  if (mode === "water") {
    const r = Math.max(DROPLET_R, badgeR);
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      if (!isThirsty(cell)) continue;
      const [cx, cy] = centre(cell);
      if (inEllipse(wx, wy, cx + BADGE_OFFSET_X, cy + BADGE_OFFSET_Y, r, r)) {
        return { index: i, kind: "droplet" };
      }
    }
  }

  // 3. Mode-relevant crop body over a non-actionable tile behind it.
  const bodyHalf = Math.max(BODY_HALF_WIDTH, BODY_MIN_SCREEN_HALF / zoom);
  const modeBody = mode === "harvest"
    ? (cell: TapCell) => cell.stage === "ripe" && !!cell.crop
    : mode === "water"
      ? isThirsty
      : null;
  if (modeBody) {
    const hit = nearestBody(cells, wx, wy, centre, bodyHalf,
      BODY_TOP, BODY_BOTTOM, modeBody);
    if (hit >= 0) return { index: hit, kind: "crop" };
  }

  // 4. Exact diamond.
  if (exact) return { index: exactIndex, kind: kindOf(exact) };

  // 5. Water ellipse spill, then any crop body outside all diamonds.
  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    if (!isWaterPlot(cell)) continue;
    const [cx, cy] = centre(cell);
    if (inEllipse(wx, wy, cx, cy + WATER_OFFSET_Y, WATER_RX, WATER_RY)) {
      return { index: i, kind: kindOf(cell) };
    }
  }
  const body = nearestBody(cells, wx, wy, centre,
    Math.max(BODY_FALLBACK_HALF_WIDTH, BODY_MIN_SCREEN_HALF / zoom),
    BODY_TOP, BODY_FALLBACK_BOTTOM,
    (cell) => cell.stage !== "empty" && !!cell.crop);
  if (body >= 0) return { index: body, kind: "crop" };

  return { index: -1, kind: "decor" };
}
