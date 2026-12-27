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
