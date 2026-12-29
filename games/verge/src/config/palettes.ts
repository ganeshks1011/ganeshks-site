// Ten calm decade biomes, interpolated per level so colour drifts
// gently as levels rise and never snaps. Low-strain by design
// (v2 council synthesis): muted backgrounds, contrast budget spent
// only on the ball, the edge rails and the stars. Names are
// internal; players never see them as copy.

export interface Palette {
  paper: string;
  paperFar: string;
  ribbonTop: string;
  ribbonTopFar: string;
  ribbonSideNear: string;
  ribbonSideFar: string;
  edgeLine: string;
  ball: string;
  ballHot: string;
  spark: string;
  ink: string;
  accent: string;
  ridgeFar: string;
  ridgeNear: string;
}

export const BIOME_NAMES: readonly string[] = [
  "Paper Dawn", "Rose Dusk", "Verdigris", "Teal Canyon",
  "Slate Violet", "Plum Ember", "Rust Canyon", "Amber Peak",
  "Lantern Indigo", "Ember Dusk",
];

const base: Palette = {
  paper: "#f6efe3", paperFar: "#efe3cd",
  ribbonTop: "#37313b", ribbonTopFar: "#443d49",
  ribbonSideNear: "#a8503a", ribbonSideFar: "#7e3a2a",
  edgeLine: "#e8b34b", ball: "#e8930c", ballHot: "#f7d774",
  spark: "#1d9e8f", ink: "#2a2521", accent: "#b44a24",
  ridgeFar: "#d9c8a8", ridgeNear: "#c4ab84",
};

export const DECADE_PALETTES: readonly Palette[] = [
  { ...base },
  { ...base, paper: "#f4e9e2", paperFar: "#ecd9d2",
    ribbonTop: "#3a3038", ribbonTopFar: "#483c46",
    ribbonSideNear: "#a04a4e", ribbonSideFar: "#77363c",
    accent: "#a83a44", ridgeFar: "#dec0b4", ridgeNear: "#c69c90" },
  { ...base, paper: "#eef0e2", paperFar: "#dde3c8",
    ribbonTop: "#2f3a34", ribbonTopFar: "#3c4a42",
    ribbonSideNear: "#8a6a3e", ribbonSideFar: "#66502e",
    spark: "#178a7c", accent: "#8a6d1f",
    ridgeFar: "#c2cfae", ridgeNear: "#a3b78c" },
  { ...base, paper: "#e9f0ec", paperFar: "#d3e2d8",
    ribbonTop: "#2b3a40", ribbonTopFar: "#38494f",
    ribbonSideNear: "#86573c", ribbonSideFar: "#63412c",
    spark: "#14879b", accent: "#1d6e7e",
    ridgeFar: "#b3cdc2", ridgeNear: "#8fb3a4" },
  { ...base, paper: "#e9ebf1", paperFar: "#d5dae6",
    ribbonTop: "#32364a", ribbonTopFar: "#40455c",
    ribbonSideNear: "#8c4a56", ribbonSideFar: "#683642",
    spark: "#2a93a8", accent: "#9c4460",
    ridgeFar: "#bcc3d6", ridgeNear: "#9aa4c0" },
  { ...base, paper: "#f0e8ee", paperFar: "#e0d2de",
    ribbonTop: "#3a2f40", ribbonTopFar: "#483c50",
    ribbonSideNear: "#9c4a3a", ribbonSideFar: "#73362a",
    spark: "#2a9d8f", accent: "#7a4a8c",
    ridgeFar: "#cfbccd", ridgeNear: "#b294ae" },
  { ...base, paper: "#f6e9e0", paperFar: "#ecd4c2",
    ribbonTop: "#3d3033", ribbonTopFar: "#4c3d40",
    ribbonSideNear: "#9c4632", ribbonSideFar: "#723226",
    spark: "#1d9e7a", accent: "#b03a28",
    ridgeFar: "#e0bda6", ridgeNear: "#c69578" },
  { ...base, paper: "#f7ecd4", paperFar: "#eed9ae",
    ribbonTop: "#38312a", ribbonTopFar: "#473e34",
    ribbonSideNear: "#8c4a26", ribbonSideFar: "#65341a",
    accent: "#c05a1e", ridgeFar: "#e3c896", ridgeNear: "#c9a76c" },
  { ...base, paper: "#dfe2ec", paperFar: "#c6cbdd",
    ribbonTop: "#2c3247", ribbonTopFar: "#39415c",
    ribbonSideNear: "#8a5a3c", ribbonSideFar: "#64422c",
    edgeLine: "#eec25a", spark: "#2aa8b8", accent: "#3c5a9c",
    ridgeFar: "#aab2cc", ridgeNear: "#8a94b4" },
  // Warm dusk, still light enough for dark ink: a linear
  // cross-fade to a dark background would pass through an
  // illegible mid-grey where ink and paper meet. The lantern
  // modifier provides the true dark stretches.
  { ...base, paper: "#ead9c8", paperFar: "#d9bfa8",
    ribbonTop: "#4a3a40", ribbonTopFar: "#5a4850",
    ribbonSideNear: "#b05a34", ribbonSideFar: "#7e3f24",
    edgeLine: "#f0c75e", ball: "#f09a1e", ballHot: "#f9de8a",
    spark: "#1d9e8f", accent: "#c05a1e",
    ridgeFar: "#cfae94", ridgeNear: "#b28a6c" },
];

type Rgb = readonly [number, number, number];

export function parseHex(hex: string): Rgb {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function toHex(rgb: Rgb): string {
  const channel = (value: number) =>
    Math.round(Math.min(255, Math.max(0, value)))
      .toString(16).padStart(2, "0");
  return `#${channel(rgb[0])}${channel(rgb[1])}${channel(rgb[2])}`;
}

export function mixHex(from: string, to: string, t: number): string {
  const a = parseHex(from);
  const b = parseHex(to);
  return toHex([
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ]);
}

export function contrastRatio(a: string, b: string): number {
  const luminance = (hex: string): number => {
    const channels = parseHex(hex).map((value) => {
      const s = value / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * channels[0]! + 0.7152 * channels[1]!
      + 0.0722 * channels[2]!;
  };
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

// Interpolated palette for a level: within each decade colours
// drift toward the next decade, so level 37 sits between
// Verdigris and Teal Canyon instead of snapping at 41. The
// renderer additionally eases toward this target over about a
// second at boundaries.
export function paletteForLevel(level: number): Palette {
  const clamped = Math.min(100, Math.max(1, Math.round(level)));
  const decade = Math.min(9, Math.floor((clamped - 1) / 10));
  const within = ((clamped - 1) % 10) / 10;
  const from = DECADE_PALETTES[decade]!;
  const to = DECADE_PALETTES[Math.min(9, decade + 1)]!;
  if (within === 0 || decade === 9) return { ...from };
  const mixed = {} as Palette;
  for (const key of Object.keys(from) as Array<keyof Palette>) {
    mixed[key] = mixHex(from[key], to[key], within);
  }
  return mixed;
}

export function biomeNameForLevel(level: number): string {
  const clamped = Math.min(100, Math.max(1, Math.round(level)));
  return BIOME_NAMES[Math.floor((clamped - 1) / 10)]!;
}
