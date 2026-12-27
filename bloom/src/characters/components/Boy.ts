import { PIXI } from "../../garden/pixi";
import type { SpriteMaker } from "../../garden/components/SpriteFactory";
import { CROPS } from "../../plants/catalog";

export type BoyToolKind = "plant" | "water" | "harvest" | null;
export interface BoyView {
  view: InstanceType<typeof PIXI.Container>;
  sprite: InstanceType<typeof PIXI.Sprite>;
  shadow: InstanceType<typeof PIXI.Graphics>;
  tool: InstanceType<typeof PIXI.Container>;
  setTool(kind: BoyToolKind, face: number, cropKey?: string): void;
  destroy(): void;
}
/** Gardener boy view: shadow + sprite + tool layer, composed. */
export function createBoyView(makeSprite: SpriteMaker): BoyView {
  const view = new PIXI.Container();
  view.label = "boy";
  const shadow = new PIXI.Graphics();
  shadow.ellipse(0, 2, 20, 6).fill({ color: 0x1f2f29, alpha: .30 });
  const sprite = makeSprite("gardener", 49);
  const tool = new PIXI.Container();
  view.addChild(shadow, sprite, tool);
  let toolKind: BoyToolKind = null;
  return {
    view, sprite, shadow, tool,
    setTool(kind, face, cropKey) {
      tool.removeChildren();
      toolKind = kind;
      if (!kind) return;
      const g = new PIXI.Graphics();
      const fx = face;
      if (kind === "plant") { // seed packet in hand, sowing shake
        g.roundRect(fx * 14 - 9, -46, 18, 24, 3).fill(0xf6e5bd).stroke({ width: 2, color: 0x7a4a21 });
        g.rect(fx * 14 - 9, -46, 18, 7).fill(0x7ba23f);
        g.circle(fx * 14, -31, 4).fill(0xe9b842);
        g.circle(fx * 14 - 4, -27, 2).fill(0x60443a);
        g.circle(fx * 14 + 4, -27, 2).fill(0x60443a);
        tool.addChild(g);
      } else if (kind === "water") { // droplet stream from can toward plant
        for (let i = 0; i < 5; i++) {
          const t = i / 4;
          g.circle(fx * (24 + t * 26), -34 + t * 22 + Math.sin(t * 9) * 2, 2.6 - t)
            .fill({ color: 0x7ec8e3, alpha: .95 - t * .3 });
        }
        tool.addChild(g);
      } else { // woven basket at feet; crop flies in during update
        g.poly([fx*18-23,-24, fx*18+23,-24, fx*18+16,4, fx*18-16,4])
          .fill(0xb5814a).stroke({ width: 2, color: 0x7a4a21 });
        g.moveTo(fx*16-15,-10).lineTo(fx*16+15,-10).stroke({ width: 2, color: 0x8a5a2a });
        g.moveTo(fx*16-13,-4).lineTo(fx*16+13,-4).stroke({ width: 2, color: 0x8a5a2a });
        g.moveTo(fx*16-6,-16).lineTo(fx*16-4,2)
          .moveTo(fx*16+6,-16).lineTo(fx*16+4,2).stroke({ width: 2, color: 0x8a5a2a });
        tool.addChild(g);
        if (cropKey && CROPS[cropKey]) {
          const crop = makeSprite(CROPS[cropKey].sprite, 38);
          crop.label = "flyCrop";
          tool.addChild(crop);
        }
      }
      void toolKind;
    },
    destroy: () => view.destroy({ children: true }),
  };
}
