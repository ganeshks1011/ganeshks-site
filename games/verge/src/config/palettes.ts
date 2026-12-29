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

// v3 colour pass (Ganesh: "make the colors look better", on a
// dull beige/grey screenshot). v2 spent its whole contrast
// budget on near-black ribbon over washed paper, so every biome
// read the same. v3: a real sky gradient (paperFar is a coloured
// sky, paper the pale horizon), ribbon tops tinted toward the
// biome hue instead of near-black, saturated strata sides, and
// saturation reserved for rails, stars and the teal scooter.
// Still calm: no neon, value contrast does the work.
const base: Palette = {
  paper: "#fdf3df", paperFar: "#f7d9b0",
  ribbonTop: "#2e3448", ribbonTopFar: "#3d4666",
  ribbonSideNear: "#c65a35", ribbonSideFar: "#96401f",
  edgeLine: "#f2b84b", ball: "#e8930c", ballHot: "#f7d774",
  spark: "#15917b", ink: "#2a2118", accent: "#c24e2a",
  ridgeFar: "#e8b98a", ridgeNear: "#d99a68",
};

export const DECADE_PALETTES: readonly Palette[] = [
  { ...base },
  { ...base, paper: "#fdeeea", paperFar: "#f3c6c0",
    ribbonTop: "#3a2b3f", ribbonTopFar: "#4d3a52",
    ribbonSideNear: "#b44a5e", ribbonSideFar: "#84344a",
    accent: "#b03a52", ridgeFar: "#e0a49c", ridgeNear: "#c97f78" },
  { ...base, paper: "#f2f6df", paperFar: "#cfe3b8",
    ribbonTop: "#23403a", ribbonTopFar: "#2f544b",
    ribbonSideNear: "#a86a34", ribbonSideFar: "#7d4c22",
    spark: "#15917b", accent: "#7a7a1e",
    ridgeFar: "#a9c48c", ridgeNear: "#86a868" },
  { ...base, paper: "#e8f6ee", paperFar: "#8fd0c4",
    ribbonTop: "#1f3a4d", ribbonTopFar: "#2b4d63",
    ribbonSideNear: "#c06a3a", ribbonSideFar: "#8f4a26",
    spark: "#0e8fa3", accent: "#1d6e7e",
    ridgeFar: "#5fae9f", ridgeNear: "#3f8a7c" },
  { ...base, paper: "#eef0fb", paperFar: "#a8b0e8",
    ribbonTop: "#2c2f52", ribbonTopFar: "#3b4068",
    ribbonSideNear: "#9c4a68", ribbonSideFar: "#70334c",
    spark: "#2a93a8", accent: "#7a4a9c",
    ridgeFar: "#a3a9d4", ridgeNear: "#7f88bc" },
  { ...base, paper: "#f9eef5", paperFar: "#e3c2dd",
    ribbonTop: "#3d2745", ribbonTopFar: "#50355a",
    ribbonSideNear: "#c05238", ribbonSideFar: "#8f3a26",
    accent: "#8c3a7a", ridgeFar: "#c79cc0", ridgeNear: "#a878a0" },
  { ...base, paper: "#fdf0dd", paperFar: "#f6cfa8",
    ribbonTop: "#402e33", ribbonTopFar: "#543e42",
    ribbonSideNear: "#b84a2a", ribbonSideFar: "#84331c",
    accent: "#b03a28", ridgeFar: "#e3a87e", ridgeNear: "#c9855c" },
  { ...base, paper: "#fdf6da", paperFar: "#f8dd9e",
    ribbonTop: "#38302a", ribbonTopFar: "#4a4034",
    ribbonSideNear: "#a85a24", ribbonSideFar: "#7a3f16",
    edgeLine: "#ffd166", accent: "#c05a1e",
    ridgeFar: "#e8c078", ridgeNear: "#d09c4e" },
  { ...base, paper: "#e2e8fa", paperFar: "#8ba3e0",
    ribbonTop: "#232a47", ribbonTopFar: "#303a5e",
    ribbonSideNear: "#b06a34", ribbonSideFar: "#7c4620",
    edgeLine: "#f6cf6b", spark: "#1d9ec4", accent: "#3c5a9c",
    ridgeFar: "#6478b8", ridgeNear: "#46589c" },
  // Ember dusk stays light enough for dark ink; the lantern
  // modifier provides the true dark stretches.
  { ...base, paper: "#fbe8d2", paperFar: "#f0b98f",
    ribbonTop: "#45303e", ribbonTopFar: "#5a4050",
    ribbonSideNear: "#c05a30", ribbonSideFar: "#8a3e20",
    edgeLine: "#ffd166", ball: "#f09a1e", ballHot: "#f9de8a",
    accent: "#c04a1e", ridgeFar: "#dda07c", ridgeNear: "#c07c58" },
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
  // Drift only partway toward the next decade inside a decade:
  // full interpolation passed through muddy midpoints where
  // neighbouring hues cancelled (rose into green read grey).
  // The renderer eases the rest at the boundary.
  const within = (((clamped - 1) % 10) / 10) * 0.55;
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
