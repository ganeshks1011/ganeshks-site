// Giant Sakura centrepiece (PR-184): pure stage/placement rules.
// The stage is derived from owned plot count only — no save field,
// so old saves and visit snapshots need no migration. Threshold
// choice (documented in PR-184): a small sapling is present from
// the first 9-plot garden, then the tree visibly grows at the
// spec's four milestones 16 / 36 / 64 / 100 plots (young, full,
// giant, giant at full span). Monotonic: buying plots never
// shrinks the tree, and it is decor only — never plantable,
// harvestable, clearable, purchasable, or a gate.

export type SakuraStage = "sapling" | "young" | "full" | "giant";

/** Plot counts at which the tree visibly grows. */
export const SAKURA_GROWTH_PLOTS = [16, 36, 64, 100] as const;

/** World-pixel canopy width per growth step (index 0 = sapling). */
export const SAKURA_WIDTHS = [68, 118, 168, 232, 260] as const;

export interface SakuraBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface SakuraPlacement {
  stage: SakuraStage;
  /** Growth step 0..4 (4 = giant at full span, 100+ plots). */
  step: number;
  /** Trunk base centre, world px. y is the ground line. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Lowest canopy pixel, world y: always above the plot band. */
  canopyBottom: number;
  /** Trunk collision footprint radii (animals walk around). */
  trunkRx: number;
  trunkRy: number;
}

function cleanPlots(plots: number): number {
  return Number.isFinite(plots) ? Math.max(0, Math.floor(plots)) : 0;
}

/** Growth step 0..4 from plot count; monotonic non-decreasing. */
export function sakuraStep(plots: number): number {
  const n = cleanPlots(plots);
  let step = 0;
  for (const threshold of SAKURA_GROWTH_PLOTS) {
    if (n >= threshold) step++;
  }
  return step;
}

export function sakuraStage(plots: number): SakuraStage {
  const step = sakuraStep(plots);
  if (step === 0) return "sapling";
  if (step === 1) return "young";
  if (step === 2) return "full";
  return "giant";
}

export function sakuraWidth(plots: number): number {
  return SAKURA_WIDTHS[sakuraStep(plots)];
}

/** Hand-drawn pixel sprite per stage (unique map per stage).
 *  Palette keys are shared; '.' is transparent. */
export const SAKURA_PALETTE: Readonly<Record<string, number>> = {
  K: 0x35241f, D: 0x4a3226, B: 0x6b4a33, L: 0xa97c50,
  P: 0xf2a0c0, p: 0xf9cdd9, W: 0xfff0f3, R: 0xdd6f97,
  O: 0x8a4a5e, S: 0xc9577f,
};

export const SAKURA_SPRITES: Readonly<
  Record<SakuraStage, readonly string[]>
> = {
  sapling: [
    "......OOOOO.....",
    ".....OpppppO....",
    "....OppPPPPPO...",
    "....OPPPpPpppO..",
    "..OOppSRRPppPPO.",
    ".OpPPPPOOPPPppO.",
    ".OPppPO..ORRRRO.",
    ".ORRRRO..ROBSO..",
    "..OOOBD...DBO.R.",
    ".....DDD.DDD....",
    "......BBDDD..R..",
    ".....RDDDDD.....",
    ".......DDD......",
    "........D.......",
    "........D.......",
    ".......BBB......",
    ".......LBL......",
    "......L.B.L.....",
    "......L.BDL.....",
    ".....L..BD.L....",
    "....L...BD..L...",
    "........BD......",
  ],
  young: [
    "...........OOOOOO.........",
    "........OOOppppppOOO......",
    ".......OppppppppppppO.....",
    ".......OpPPPPPPPPPPpO.....",
    ".......OPPpPPPPPPPSppOO...",
    ".......ORRRRRRRRSppppppO..",
    "...OOOOppRRRRRRRPPPPPPPPO.",
    "..OpppppppSSSSSSPPPPPPPPPO",
    ".OPPPPPPPPSSSSSPpPPPPPPPPO",
    ".OPPPPPPPpppppppSRRRRRRRO.",
    ".ORRRRRRPPpPPBBPPSSSSSSSO.",
    "..OSSSSPBPPPpBBPPBBBOOOO..",
    "...OOOOOBBRRRBBRBBD.....R.",
    "........OBBSSBBOBD...R....",
    ".........DBBODDDDD........",
    ".......R..DDDDDDD.........",
    "...........DDDDD.R........",
    "............DDD...........",
    "............LD............",
    "............LB............",
    "............LB............",
    "............LB............",
    "............LBD...........",
    "............LBD...........",
    "............LBD...........",
    "............LBD...........",
    "............LBD...........",
    "............LBDD..........",
  ],
  full: [
    "..................................",
    ".......OOOOOOOO......OOOOOO.......",
    "......OppppppSpOOOOOOpSppppOO.....",
    "......OPpPPppppppppppppppPPPPO....",
    ".....OPPPSppppppppppppppppSPPO....",
    "......ORRPPPPpPPPPPPPPPPPPPRRO....",
    ".......OSPPPPPPpPPPPPPPPpppppO....",
    "........OPPPPPPPPPPPPPSpppppppOO..",
    "....OOOOpSRRRRRRRRRRRSppppppppppO.",
    "...OppppppppRRRRRRRRRPPPPPPPPpPPO.",
    "..OppppppppppSSSSSSSSpPPPPPPPPPPpO",
    ".OPPPPPPPPPPSpppSSSppppppSPPPPPPPO",
    ".OPpPPPPPSpppppppBBppppppppRRRRRO.",
    ".ORRRRRRppppppppSBBPPPPPBBPSSSSOO.",
    "..ORRRRSpPPPPPPPSBBpPPPBBPPSSOO...",
    "..OOSSSSPPBBPPPBBBBRRRBBRROOO...R.",
    "....OOOOORRBBBRBBBBSBBBSOO........",
    ".........OSSBBBBBBDDDDOO...RR.....",
    "..........OOODDDDDDDDD............",
    ".........R....DDDDDDD..R..........",
    "...............DDDDDR.............",
    "................LBD...............",
    "................LBD...............",
    "................LBD...............",
    "................LBD...............",
    "................LDD...............",
    "................LDD...............",
    "................LBD...............",
    "................LBDD..............",
    "................LBDD..............",
    "...............LLBBD..............",
    "...............LLBBD..............",
    "...............LLBBDD.............",
  ],
  giant: [
    "............................OO............",
    ".........OOOOOOOO...OOOOOOOOppOOOO........",
    ".......OOppppppSpOOOppppppppSpppppO.......",
    "......OPpPPPPSppppppppppppppppSPPPO.......",
    "......OPPPpSppppppppppppppppppppSPO.......",
    "......ORRRSPPpPPPPPPPPPPPPPPPPPPPSO.......",
    ".......ORRPPPPPpPPPPPPPPPPPPPPPPPO........",
    "........OOPPPPPPPPPPPPPPPpPPPPSpppOOO.....",
    "..........OPPPPPpPPPPPPPPPPppppppppppOO...",
    "......OOOOSRRRRRRRRRRRRRRRRppppppppppppO..",
    "....OOpppppppSRRRRRRRRRRRRSPPPPPpPPPPPPPO.",
    "..OOpppppppppppBSSSSSSSSSSPPPPPPPPpPPPPPO.",
    "..OpPPPPPPPPPPpBBSSSSSSSSSSSSPPPPPPPpPPPPO",
    ".OPPPppPPPPPPPSBBBpSSBBppppppppSRRRRRRRRO.",
    ".OPPPPPPpPPpppppBBpppBBppppppppppRRRRRRRO.",
    ".ORRRRRRRSppppppBBBpSBBPPPPPPpBBPSSSSSSO..",
    "..ORRRRRSPPPPPPPPBBPSBBPPBBPBBBpPSSSSOO...",
    "...OSSSSSPPPBBPPPBBDSBBRBBBBBBRRROOOO...R.",
    "....OOOSSRRRRBBBRRDDRBBSBBBBBSSOO.........",
    ".......OOORRRRBBBRDDDDDBBBBBOOO....R......",
    "..........OOOSSSBBDDDDDDDDD.....R.........",
    ".............OOOODDDDDDDDD..R.............",
    "..........R.......DDDDDDD.................",
    "...................DDDDD..................",
    "...................LBBD...................",
    "...................LBDD...................",
    "...................LBDD...................",
    "...................LBBD...................",
    "...................LBBDD..................",
    "...................LBBDD..................",
    "...................LBBDD..................",
    "...................LBBBD..................",
    "...................LBBBDD.................",
    "...................LBDBDD.................",
    "..................LLBDBDD.................",
    "..................LLBBBDD.................",
    "..................LLBBBDDD................",
    "..................LLBBDDDD................",
  ],
};

export function sakuraHeight(plots: number): number {
  const rows = SAKURA_SPRITES[sakuraStage(plots)];
  return sakuraWidth(plots) * rows.length / rows[0].length;
}

/** Fraction of sprite height that is canopy (above the fork). */
export const SAKURA_CANOPY_FRACTION = 0.55;

/** Reserved back margin anchor: the plot diamond's top vertex
 *  (bounds.minY) never moves as the garden expands, and every
 *  plot/sign/indicator sits below it, so a tree rooted in the
 *  strip above minY can never collide with the frontier. The
 *  trunk sits left of the torii (garden centre) by a per-step
 *  offset: centre-anchored, so the tree stays in the home frame
 *  as the diamond widens instead of migrating off-screen with
 *  bounds.minX, and the canopy's right edge stops at the torii. */
export const SAKURA_CENTRE_OFFSETS = [124, 128, 128, 160, 172] as const;
export const SAKURA_ANCHOR_DY = -60;
/** Portrait early gardens spread the back-decor cluster away
 *  from the plots (reviewer P1, fix2): the cherry roots 12 world px
 *  higher, still clear of the plot band (trunk above bounds.minY). */
export const SAKURA_PORTRAIT_EARLY_ANCHOR_DY = -72;
/** Portrait early: cherry shifts right so the canopy clears the
 *  left edge at the 90% hero zoom (b20270101-1); narrow portrait
 *  (<=370px) needs one more world px for the same screen margin. */
export const SAKURA_PORTRAIT_EARLY_DX = 8;
export const SAKURA_NARROW_PORTRAIT_DX = 9;
/** Short-landscape early gardens (b20270101-11): the garden fills
 *  ~68.6% of the width, so the cherry roots in the left flank grass
 *  at garden mid-height instead of above the plots, where its
 *  canopy would clip the top edge at the hero zoom. */
export const SAKURA_LANDSCAPE_EARLY_ANCHOR_DY = 86;
export const SAKURA_LANDSCAPE_EARLY_DX = -35;

export function sakuraPlacement(
  bounds: SakuraBounds,
  plots: number,
  anchorDy: number = SAKURA_ANCHOR_DY,
  anchorDx: number = 0,
): SakuraPlacement {
  const width = sakuraWidth(plots);
  const height = sakuraHeight(plots);
  const centreX = (bounds.minX + bounds.maxX) / 2;
  const x = centreX - SAKURA_CENTRE_OFFSETS[sakuraStep(plots)] + anchorDx;
  const y = bounds.minY + anchorDy;
  return {
    stage: sakuraStage(plots),
    step: sakuraStep(plots),
    x,
    y,
    width,
    height,
    canopyBottom: y - height * (1 - SAKURA_CANOPY_FRACTION),
    trunkRx: Math.max(13, width * 0.11),
    trunkRy: Math.max(5, width * 0.04),
  };
}

export interface SakuraRect {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/** Placement validator: trunk footprint and canopy stay clear of
 *  the plot band (everything at/below bounds.minY) and of any
 *  sign rects the caller supplies. Pure; unit-tested against
 *  simulated frontier expansion to 144 plots. */
export function sakuraPlacementValid(
  placement: SakuraPlacement,
  bounds: SakuraBounds,
  signRects: readonly SakuraRect[] = [],
): boolean {
  if (placement.y + placement.trunkRy >= bounds.minY) return false;
  if (placement.canopyBottom >= bounds.minY) return false;
  const tree: SakuraRect = {
    x0: placement.x - placement.width / 2,
    x1: placement.x + placement.width / 2,
    y0: placement.y - placement.height,
    y1: placement.y + placement.trunkRy,
  };
  return signRects.every((rect) =>
    tree.x1 <= rect.x0 || tree.x0 >= rect.x1
    || tree.y1 <= rect.y0 || tree.y0 >= rect.y1);
}

/** Rest spot under the canopy for one animal (phase 0..1 spreads
 *  animals along the shade line). Idle/sleep only; the caller
 *  keeps pest/follow/dig/attraction priorities above this. */
export function sakuraRestSpot(
  placement: Pick<SakuraPlacement, "x" | "y" | "width" | "trunkRx">,
  phase: number,
): { x: number; y: number } {
  const spread = placement.width * 0.34;
  const offset = (Math.min(1, Math.max(0, phase)) - 0.5) * 2 * spread;
  const clear = placement.trunkRx + 26;
  const x = placement.x
    + (Math.abs(offset) < clear
      ? Math.sign(offset || 1) * clear
      : offset);
  return { x, y: placement.y + 28 };
}

/** Ambient petal count by growth step and season. Petals are
 *  drawn in the ambient pass, never from the 64-particle burst
 *  pool; reduced motion turns the whole ambient pass off. */
export function sakuraPetalCount(
  plots: number,
  season: string,
  slow: boolean,
): number {
  if (season === "winter") return 0;
  const base = [4, 7, 10, 13, 16][sakuraStep(plots)];
  const seasonal = season === "spring" ? base : Math.ceil(base / 2);
  return slow ? Math.round(seasonal / 2) : seasonal;
}
