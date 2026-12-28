export interface Palette {
  readonly a: string; // player / rail start
  readonly b: string; // blocks / rail end
  readonly bg1: string;
  readonly bg2: string;
}

// Neon-on-dark identity, shifts every TUNING.paletteEvery points.
export const PALETTES: readonly Palette[] = [
  { a: "#22d3ee", b: "#f472b6", bg1: "#0b0e1a", bg2: "#131a33" },
  { a: "#a3e635", b: "#22d3ee", bg1: "#07140c", bg2: "#0e2a1a" },
  { a: "#facc15", b: "#fb7185", bg1: "#170f04", bg2: "#2b1a08" },
  { a: "#a78bfa", b: "#22d3ee", bg1: "#120826", bg2: "#22104a" },
  { a: "#fb7185", b: "#facc15", bg1: "#1a0710", bg2: "#33101f" },
  { a: "#38bdf8", b: "#a3e635", bg1: "#04121f", bg2: "#0a2740" },
];

export const MILESTONES: Readonly<Record<number, string>> = {
  10: "SPEEDING UP",
  25: "GETTING SPICY",
  50: "FIFTY. RESPECT.",
  75: "UNREAL",
  100: "ONE HUNDRED?!",
};

export function paletteForIndex(index: number): Palette {
  const palette = PALETTES[index % PALETTES.length];
  if (!palette) throw new Error("palette index out of range");
  return palette;
}
