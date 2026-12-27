import { PIXI } from "../../garden/pixi";
import type { TextureRegistry } from "../../garden/components/SpriteFactory";
import { SPRITE_FACING, facingScaleX } from "../facing";

export type AnimalPose = "idle" | "walk1" | "walk2" | "sleep";
export interface AnimalViewProps {
  kind: string; pose: AnimalPose; face: number; scale: number;
  x: number; y: number; bob?: number; lean?: number; alpha?: number;
  width?: number; squash?: number;
}
export interface AnimalView {
  view: InstanceType<typeof PIXI.Container>;
  sprite: InstanceType<typeof PIXI.Sprite>;
  update(props: AnimalViewProps): void;
  destroy(): void;
}
export function animalFrameName(kind: string, pose: AnimalPose): string {
  return kind === "dog" ? `dog_${pose}` : `animal_${kind}_${pose}`;
}
/** Animal view: one sprite, pose/facing/bob from props. Dog included. */
export function createAnimalView(textures: TextureRegistry, props: AnimalViewProps): AnimalView {
  const view = new PIXI.Container();
  view.label = `animal-${props.kind}`;
  const sprite = new PIXI.Sprite(textures[animalFrameName(props.kind, props.pose)]);
  sprite.anchor.set(.5, 1);
  view.addChild(sprite);
  const update = (next: AnimalViewProps) => {
    const frame = animalFrameName(next.kind, next.pose);
    if (textures[frame] && sprite.texture !== textures[frame]) sprite.texture = textures[frame];
    const width = next.width ?? 58 * next.scale;
    const native = SPRITE_FACING["animal_" + next.kind] || 1;
    sprite.scale.set(
      facingScaleX(next.face, native) * width / sprite.texture.width,
      width / sprite.texture.width * (next.squash ?? 1),
    );
    sprite.y = -(next.bob || 0);
    sprite.rotation = (next.lean || 0) * next.face;
    view.position.set(next.x, next.y);
    view.zIndex = next.y + 30;
    view.alpha = next.alpha ?? 1;
  };
  update(props);
  return { view, sprite, update, destroy: () => view.destroy({ children: true }) };
}
