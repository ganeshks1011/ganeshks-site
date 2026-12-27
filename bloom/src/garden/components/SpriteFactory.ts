import { frameOf } from "../../assets";
import { PIXI } from "../pixi";
import type { PixiTexture } from "../pixi";

export type TextureRegistry = Record<string, PixiTexture>;
export type SpriteMaker = (name: string, width: number) => InstanceType<typeof PIXI.Sprite>;

/** Shared sprite factory: anchor bottom-centre, width in world units. */
export function createSpriteMaker(textures: TextureRegistry): SpriteMaker {
  return (name, width) => {
    let resolved = name;
    if (!textures[resolved]) resolved = textures["plant_" + name] ? "plant_" + name : "flowers";
    const sprite = new PIXI.Sprite(textures[resolved]);
    const frame = frameOf(resolved);
    const frameWidth = frame ? frame[3] : textures[resolved].width;
    sprite.anchor.set(.5, 1);
    sprite.scale.set(width / frameWidth);
    sprite.label = resolved;
    return sprite;
  };
}
