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

// v26 palette system (Ganesh: "color palette does not
// complement each other"). One complementary pair carries the
// whole game: teal-blue world (sky, ocean, scooter, scarf)
// against one warm amber accent (curb, gems, sun). Everything
// else is desaturated slate/clay/cream so hues never compete.
// Decades drift only in accent temperature and sky depth; the
// old ten unrelated biomes (rose/plum/rust/violet) are gone.
const base: Palette = {
  paper: "#e8f3f6", paperFar: "#bfe3f2",
  ribbonTop: "#33414f", ribbonTopFar: "#415364",
  ribbonSideNear: "#9c6644", ribbonSideFar: "#7d4f33",
  edgeLine: "#e8a33d", ball: "#e8a33d", ballHot: "#ffd98a",
  spark: "#1f8a9c", ink: "#22303c", accent: "#b45a32",
  ridgeFar: "#9fc6d4", ridgeNear: "#6fa3b5",
};

// Subtle decade drift: sky deepens, accent warms/cools a touch.
const drift = (
  paperFar: string, edgeLine: string, accent: string,
): Palette => ({ ...base, paperFar, edgeLine, ball: edgeLine, accent });

export const DECADE_PALETTES: readonly Palette[] = [
  drift("#bfe3f2", "#e8a33d", "#b45a32"),
  drift("#b8ddf0", "#eaa63f", "#b85c34"),
  drift("#aed8ec", "#e8a33d", "#b45a32"),
  drift("#a4d2e8", "#eda83e", "#ba5e33"),
  drift("#9acbe4", "#e8a33d", "#b45a32"),
  drift("#92c4e0", "#eaa63f", "#b85c34"),
  drift("#8abddc", "#e8a33d", "#b45a32"),
  drift("#84b6d8", "#eda83e", "#ba5e33"),
  drift("#7aafd4", "#e8a33d", "#b45a32"),
  drift("#72a8d0", "#eaa63f", "#b85c34"),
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
