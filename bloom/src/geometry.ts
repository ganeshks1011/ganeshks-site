// True isometric geometry: 96x48 (2:1) diamond cells.
// col steps down-right (+48,+24), row steps down-left (-48,+24).
// gridPoint is the top vertex of cell (col,row); cellCentre is the
// diamond centre that every crop sprite base anchors to (base y = +8).

export interface CellCoord {
  col: number;
  row: number;
}

export type Point = [number, number];

export const ISO = { ox: 205, oy: 390, hw: 48, hh: 24 } as const;

/** Crop sprite base offset below the diamond centre, all stages. */
export const CROP_BASE_Y = 8;

function assertFiniteCell(col: number, row: number): void {
  if (!Number.isFinite(col) || !Number.isFinite(row)) {
    throw new Error(`Invalid cell coordinate: col=${col} row=${row}`);
  }
}

export function gridPoint(col: number, row: number): Point {
  assertFiniteCell(col, row);
  return [ISO.ox + (col - row) * ISO.hw, ISO.oy + (col + row) * ISO.hh];
}

export function cellPoly(col: number, row: number): [Point, Point, Point, Point] {
  return [
    gridPoint(col, row),
    gridPoint(col + 1, row),
    gridPoint(col + 1, row + 1),
    gridPoint(col, row + 1),
  ];
}

export function cellCentre(cell: CellCoord): Point {
  const p = cellPoly(cell.col, cell.row);
  return [(p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2];
}

export interface PortraitRebalance {
  /** Screen px the garden + sign row move down toward the dock. */
  downPx: number;
  /** Screen px back/foreground decor shifts up in world space so
   *  its screen position (decor tops ~92px) is anchored while the
   *  garden moves down. Narrow phones get extra so their decor
   *  tops also land near 92px instead of ~115px. */
  decorAnchorPx: number;
  downWorld: number;
  decorAnchorWorld: number;
}

/**
 * Portrait bottom rebalance (b20270101-8, reviewer P1): the
 * b20270101-7 top-band fix left a 136px sign-to-dock dead band
 * at 390x844 (153px at 360; 430 already sat at 84px). Move the
 * garden + locked diamond + sign row down toward the dock by
 * the measured excess over an ~84px gap, tapering as the garden
 * grows (taller gardens have less slack) and on shorter screens.
 * Decor anchors in screen space (see PortraitRebalance), so the
 * top band stays closed while the bottom band reconnects.
 * boundsWidth estimates the hero zoom (86% width cap) to convert
 * screen px to world px for the decor anchor.
 */
export function portraitRebalance(
  viewWidth: number, viewHeight: number, cells: number,
  boundsWidth: number,
): PortraitRebalance {
  const none = { downPx: 0, decorAnchorPx: 0, downWorld: 0,
    decorAnchorWorld: 0 };
  if (viewHeight <= viewWidth || cells > 18) return none;
  const widthBase = viewWidth <= 360 ? 68
    : viewWidth < 390 ? 68 - (viewWidth - 360) * (16 / 30)
    : viewWidth < 430 ? 52 - (viewWidth - 390) * (52 / 40)
    : 0;
  const cellsFactor = Math.max(0, Math.min(1, (18 - cells) / 9));
  const downPx = Math.max(0, Math.min(110,
    widthBase + (viewHeight - 844) / 2)) * cellsFactor;
  const narrowExtra = Math.max(0, Math.min(24,
    (390 - viewWidth) * .7)) * cellsFactor
    * Math.max(0, Math.min(1, downPx / 52));
  const decorAnchorPx = downPx + narrowExtra;
  const zoomEstimate = Math.min(1.36,
    viewWidth * .86 / Math.max(1, boundsWidth));
  return { downPx, decorAnchorPx,
    downWorld: downPx / zoomEstimate,
    decorAnchorWorld: decorAnchorPx / zoomEstimate };
}
