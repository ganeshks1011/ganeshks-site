// One palette per decade of levels. The renderer eases between
// palettes when the level crosses a decade; it never snaps.

export interface Palette {
  paper: string;
  paperFar: string;
  ribbonTop: string;
  ribbonSideNear: string;
  ribbonSideFar: string;
  edgeLine: string;
  ball: string;
  ballHot: string;
  spark: string;
  ink: string;
  accent: string;
}

const base = {
  paper: "#f6efe3",
  paperFar: "#efe3cd",
  ribbonTop: "#2e2a33",
  ribbonSideNear: "#a83c2a",
  ribbonSideFar: "#7c2a1e",
  edgeLine: "#f2c14e",
  ball: "#f59e0b",
  ballHot: "#fde68a",
  spark: "#14b8a6",
  ink: "#26221f",
  accent: "#c2410c",
};

export const DECADE_PALETTES: readonly Palette[] = [
  { ...base },
  { ...base, paper: "#f3ecdd", paperFar: "#e9dec6", ribbonTop: "#2c2f3a", ribbonSideNear: "#9a3b46", ribbonSideFar: "#6f2733", edgeLine: "#f0b429", accent: "#b4232f" },
  { ...base, paper: "#eef0e2", paperFar: "#dde3c8", ribbonTop: "#26332e", ribbonSideNear: "#8a5a2b", ribbonSideFar: "#63401d", edgeLine: "#eab308", spark: "#0d9488", accent: "#a16207" },
  { ...base, paper: "#e9f0ec", paperFar: "#d3e2d8", ribbonTop: "#22333b", ribbonSideNear: "#7c4a2d", ribbonSideFar: "#57331e", edgeLine: "#facc15", spark: "#0891b2", accent: "#0e7490" },
  { ...base, paper: "#e8edf5", paperFar: "#ccd8ea", ribbonTop: "#252b3d", ribbonSideNear: "#8c3a52", ribbonSideFar: "#61263a", edgeLine: "#fbbf24", spark: "#06b6d4", accent: "#be185d" },
  { ...base, paper: "#f1e9f4", paperFar: "#dfd0ea", ribbonTop: "#2e2438", ribbonSideNear: "#a03d2d", ribbonSideFar: "#702a1f", edgeLine: "#fde047", spark: "#2dd4bf", accent: "#7c3aed" },
  { ...base, paper: "#f7e8e4", paperFar: "#eecfc4", ribbonTop: "#33262b", ribbonSideNear: "#93392b", ribbonSideFar: "#66261c", edgeLine: "#f59e0b", spark: "#10b981", accent: "#dc2626" },
  { ...base, paper: "#f8ecd7", paperFar: "#eed9ae", ribbonTop: "#2f2a24", ribbonSideNear: "#7c2d12", ribbonSideFar: "#571f0c", edgeLine: "#fbbf24", spark: "#14b8a6", accent: "#ea580c" },
  { ...base, paper: "#e6e9f0", paperFar: "#c9d1e2", ribbonTop: "#1f2733", ribbonSideNear: "#854d2e", ribbonSideFar: "#5c351e", edgeLine: "#facc15", spark: "#22d3ee", accent: "#2563eb" },
  { ...base, paper: "#26221f", paperFar: "#171412", ribbonTop: "#3d3644", ribbonSideNear: "#b4532a", ribbonSideFar: "#7c3418", edgeLine: "#fde047", spark: "#2dd4bf", ink: "#f6efe3", accent: "#f59e0b" },
];

export function paletteForLevel(level: number): Palette {
  const decade = Math.min(
    DECADE_PALETTES.length - 1,
    Math.max(0, Math.floor((level - 1) / 10)),
  );
  return DECADE_PALETTES[decade]!;
}
