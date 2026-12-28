import type { Layout } from "../core";
import type { GameController } from "../game";
import type { GameRenderer } from "../render";
import type { SaveRepository } from "../save";
import type { SynthAudio } from "../audio";
import type { Hud, Panels } from "../ui";

// The one typed boundary feature modules share (Bloom pattern).
export interface FlipfallContext {
  layout: Layout;
  game: GameController;
  renderer: GameRenderer;
  save: SaveRepository;
  audio: SynthAudio;
  hud: Hud;
  panels: Panels;
  reducedMotion: boolean;
}
