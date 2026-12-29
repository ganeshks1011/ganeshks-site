// Mode-aware tap targeting (PR-071 dense-garden fix): a ripe
// neighbour's sprite spill must not steal a Plant tap on the empty
// tile beside it; Harvest/Water bodies still win over tiles behind.
import { describe, expect, test } from "bun:test";
import { cellCentre, ISO } from "../src/geometry";
import { pickTapCell, type TapCell, type TapMode } from "../src/input/tapTarget";

function denseGarden(): TapCell[] {
  const cells: TapCell[] = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const centre = col === 1 && row === 1;
      cells.push(centre
        ? { col, row, crop: null, stage: "empty" }
        : {
            col, row,
            crop: (col + row) % 2 ? "ajisai" : "ichigo",
            stage: "ripe", watered: true,
          });
    }
  }
  return cells;
}

function pick(cells: TapCell[], wx: number, wy: number, mode: TapMode) {
  const dx = wx - ISO.ox;
  const dy = wy - ISO.oy;
  const col = Math.floor((dx / ISO.hw + dy / ISO.hh) / 2);
  const row = Math.floor((dy / ISO.hh - dx / ISO.hw) / 2);
  return pickTapCell(cells, wx, wy, {
    mode, zoom: 1,
    centre: (cell) => cellCentre(cell),
    exactIndex: cells.findIndex((c) => c.col === col && c.row === row),
    isWaterPlot: () => false,
    isPlantable: () => true,
  });
}

const CENTRE = 4;

describe("pickTapCell dense garden", () => {
  test("Plant: every probe inside the empty diamond plants there", () => {
    const cells = denseGarden();
    const [cx, cy] = cellCentre(cells[CENTRE]);
    let total = 0;
    for (let dy = -20; dy <= 20; dy += 4) {
      for (let dx = -44; dx <= 44; dx += 4) {
        // Interior only: edge points are shared with the neighbour.
        if (Math.abs(dx) / ISO.hw + Math.abs(dy) / ISO.hh > 0.92) continue;
        total++;
        expect(pick(cells, cx + dx, cy + dy, "sow").index).toBe(CENTRE);
      }
    }
    expect(total).toBeGreaterThan(100);
  });

  test("Harvest: ripe tile centre is not stolen by the front neighbour", () => {
    const cells = denseGarden();
    const ripe = cells[1]; // col 1, row 0, front neighbour is centre-front
    const [cx, cy] = cellCentre(ripe);
    expect(pick(cells, cx, cy, "harvest").index).toBe(1);
  });

  test("Harvest: ripe body over the empty tile behind still harvests", () => {
    const cells = denseGarden();
    const [cx, cy] = cellCentre(cells[CENTRE]);
    // Point inside centre diamond, covered by front ripe body (col1,row2
    // centre is 48 below; its body reaches up over the centre tile).
    const hit = pick(cells, cx, cy + 8, "harvest");
    expect(cells[hit.index].stage).toBe("ripe");
  });

  test("Plant: ripe body point over empty soil plants, never harvests", () => {
    const cells = denseGarden();
    const [cx, cy] = cellCentre(cells[CENTRE]);
    expect(pick(cells, cx, cy + 8, "sow").index).toBe(CENTRE);
  });

  test("Water: thirsty body wins over empty tile; droplet is water-only", () => {
    const cells = denseGarden();
    cells[7] = { col: 1, row: 2, crop: "ichigo", stage: "young", watered: false };
    const [cx, cy] = cellCentre(cells[CENTRE]);
    expect(pick(cells, cx, cy + 8, "water").index).toBe(7);
    // Droplet badge of cell 7 sits at centre+(31,-14) of that cell;
    // in Plant mode the empty diamond underneath must win instead.
    const [bx, by] = cellCentre(cells[7]);
    const underBadge = pick(cells, bx + 31, by - 14, "sow");
    expect(underBadge.kind).not.toBe("droplet");
    expect(pick(cells, bx + 31, by - 14, "water").kind).toBe("droplet");
  });

  test("neighbour pest badge does not steal a Plant tap on empty soil", () => {
    const cells = denseGarden();
    cells[7].pest = { kind: "aphid" };
    const [bx, by] = cellCentre(cells[7]);
    // Pest badge point falls inside the empty centre diamond.
    const hit = pick(cells, bx + 32, by - 14, "sow");
    expect(hit.index).toBe(CENTRE);
  });

  test("pest on the actionable cell itself still wins in Harvest", () => {
    const cells = denseGarden();
    cells[1].pest = { kind: "aphid" };
    const [cx, cy] = cellCentre(cells[1]);
    const hit = pick(cells, cx + 32, cy - 14, "harvest");
    expect(hit).toEqual({ index: 1, kind: "pest" });
  });

  test("exact non-actionable tile is predictable in Plant mode", () => {
    const cells = denseGarden();
    const [cx, cy] = cellCentre(cells[1]);
    expect(pick(cells, cx, cy, "sow").index).toBe(1);
  });

  test("crop body outside all diamonds still hits the crop", () => {
    const cells = denseGarden();
    const [cx, cy] = cellCentre(cells[0]);
    expect(pick(cells, cx, cy - 60, "sow").index).toBe(0);
  });

  test("grass far from the garden is decor", () => {
    const cells = denseGarden();
    expect(pick(cells, ISO.ox - 400, ISO.oy - 400, "sow"))
      .toEqual({ index: -1, kind: "decor" });
  });
});
