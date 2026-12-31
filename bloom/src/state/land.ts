// Pure land/state rules: prices, expansion order, garden names, fresh save.
import type { Cell, CellType, SaveState, Stage } from "../types";

export function priceFor(n: number): number{if(n<=9)return 40;const d=n-9;return Math.round((40+14*d+0.06*d*d)/5)*5}
// Frontier extends the isometric diamond downhill/front first, in bands.
// Generation is finite (60x60, PR-012): far past any reachable garden,
// but not literally forever. First buy is the front cell (2,3).
export const EXPANSION: [number, number][] =(()=>{const rest: [number, number][] = [];
 for(let row=0;row<60;row++)for(let col=0;col<60;col++){if(col<3&&row<3)continue;rest.push([col,row])}
 // Grow downhill/front first: each new band starts on the front (south)
 // edges nearest the diamond centre, then wraps to the sides and back.
 rest.sort((a,b)=>{const ba=Math.max(a[0],a[1]),bb=Math.max(b[0],b[1]);
  const ca=(a[0]===ba&&a[1]===ba)?1:0,cb=(b[0]===bb&&b[1]===bb)?1:0;
  return ba-bb||ca-cb||Math.abs(a[0]-a[1])-Math.abs(b[0]-b[1])||b[1]-a[1]});
 return rest})();
export const FRONTIER = EXPANSION; // legacy name for v1 migration
export const DEFAULT_GARDEN_NAME = 'My little garden';
export const MAX_GARDEN_NAME = 24;
export function cleanGardenNameInput(v: unknown): string{
 // Strip bidi controls/overrides, zero-width and other format
 // chars (Cf) so a name cannot spoof its sign or title; cap by
 // code point, never UTF-16 units (no split surrogate pairs).
 return [...String(v||'').normalize('NFC')
  .replace(/[\u0000-\u001f\u007f]/g,' ')
  .replace(/[\u{1f000}-\u{1faff}\u{2600}-\u{27bf}\ufe0f]/gu,'')
  .replace(/\p{Cf}/gu,'')
  .replace(/[<>&"'`]/g,'').replace(/\s+/g,' ')]
  .slice(0,MAX_GARDEN_NAME).join('')}
export function sanitizeGardenName(v: unknown): string{
 const n=cleanGardenNameInput(v).trim().replace(/^[\s.'-]+|[\s.'-]+$/g,'');
 return n||DEFAULT_GARDEN_NAME}
export function freshState(now = Date.now()): SaveState{const mk=(col:number,row:number,crop:string|null,stage:Stage,dt?:number):Cell=>({col,row,crop,stage,plantedAt:now-(dt||0),ripeAt:dt?now+dt:undefined});
 return{schemaVersion:3,guideDone:0,gardenName:DEFAULT_GARDEN_NAME,coins:60,frontier:0,orderFilled:false,lastCrop:'ichigo',soldDay:'',soldCount:0,soldSpecies:{},favs:[],recent:[],packets:0,giftSeeds:{},giftSeen:[],keepsakeSeeds:{},digSpot:null,digCount:0,digDecor:[],mysteryPacket:null,mysteryCount:0,goal:{sold:0,bought:0,planted:0,done:false},
 layout:'iso-v3',cam:{x:205,y:480,z:1},
 cells:[mk(0,0,'ichigo','ripe'),mk(1,0,'kabocha','ripe'),mk(2,0,'ajisai','ripe'),
 mk(0,1,'ichigo','young',45000),mk(1,1,'ajisai','young',60000),mk(2,1,null,'empty'),
 mk(0,2,null,'empty'),mk(1,2,'kabocha','young',75000),mk(2,2,null,'empty')]}}

export const LEVEL_TIERS = [9, 16, 25, 36, 49, 64, 81, 100] as const;
export const SPECIAL_LAND: Record<number, CellType> = { 12: "irrigation", 18: "pond", 22: "paddy", 30: "irrigation", 45: "pond", 60: "paddy", 75: "irrigation", 90: "pond" };
export function cellType(cell: Pick<Cell, "type">): CellType { return cell.type || "soil"; }
export function gardenTierForPlots(plots: number): number {
  let level = 1;
  LEVEL_TIERS.forEach((tier, i) => { if (plots >= tier) level = i + 1; });
  return level;
}
/** Progress to the next tier, 0..1; full at level 8 and past 100
 *  plots, so post-100 expansion never rewinds the bar (PR-013). */
export function levelProgressForPlots(plots: number): number {
  const level = gardenTierForPlots(plots);
  if (level >= LEVEL_TIERS.length) return 1;
  const current = LEVEL_TIERS[level - 1];
  const next = LEVEL_TIERS[level];
  return Math.max(0, Math.min(1, (plots - current) / (next - current)));
}
export interface FrontierCell { col: number; row: number }
/** A buyable plot: unowned and edge-adjacent to the garden (PR-012).
 *  Diagonal-only and already-owned cells are never buyable, however
 *  the choice reached buyLand (stale sheet, crafted save, debug). */
export function isBuyableFrontier(
  cells: readonly FrontierCell[], choice: FrontierCell | null | undefined,
): boolean {
  if (!choice || !Number.isInteger(choice.col)
    || !Number.isInteger(choice.row)) return false;
  const owned = new Set(cells.map((c) => c.col + "," + c.row));
  if (owned.has(choice.col + "," + choice.row)) return false;
  return [[1, 0], [-1, 0], [0, 1], [0, -1]]
    .some(([dc, dr]) => owned.has((choice.col + dc) + "," + (choice.row + dr)));
}
/** First buyable frontier cell in expansion order, or null when the
 *  generated frontier is exhausted (finite: see EXPANSION note). */
export function nextFrontierCell(
  cells: readonly FrontierCell[],
): FrontierCell | null {
  for (const [col, row] of EXPANSION) {
    if (isBuyableFrontier(cells, { col, row })) return { col, row };
  }
  return null;
}
