import { CharacterViewBase, normalizeFace } from "../../core/base";
import type { FaceDirection } from "../../core/base";
import { PIXI } from "../../garden/pixi";
import type { TextureRegistry } from "../../garden/components/SpriteFactory";
import { SPRITE_FACING, facingScaleX } from "../facing";
import type { AnimalKind } from "../types";

export type AnimalPose = "idle" | "walk1" | "walk2" | "sleep";
export interface AnimalViewProps {
  kind: AnimalKind; pose: AnimalPose; face: number; scale: number;
  x: number; y: number; bob?: number; lean?: number; alpha?: number;
  width?: number; squash?: number;
}

export function animalFrameName(kind: AnimalKind, pose: AnimalPose): string {
  return kind === "dog" ? `dog_${pose}` : `animal_${kind}_${pose}`;
}

type PixiSprite = InstanceType<typeof PIXI.Sprite>;

/**
 * Animal view: one sprite composed inside `view`, pose/facing/bob
 * from props. Facing normalised to -1|1, applied once via sprite
 * scale.x sign; container never flipped. Species subclasses fix
 * `kind` so callers cannot mismatch view and catalogue entry.
 */
export class AnimalView extends CharacterViewBase<AnimalViewProps> {
  readonly sprite: PixiSprite;
  readonly kind: AnimalKind;
  private readonly textures: TextureRegistry;

  constructor(textures: TextureRegistry, props: AnimalViewProps) {
    const view = new PIXI.Container();
    view.label = `animal-${props.kind}`;
    super(view, props);
    this.textures = textures;
    this.kind = props.kind;
    this.sprite = new PIXI.Sprite(
      textures[animalFrameName(props.kind, props.pose)],
    );
    this.sprite.anchor.set(.5, 1);
    view.addChild(this.sprite);
    this.render(props);
  }

  protected applyFace(face: FaceDirection): void {
    this.render({ ...this.props, face });
  }

  protected render(next: AnimalViewProps): void {
    this.currentFace = normalizeFace(next.face);
    const frame = animalFrameName(next.kind, next.pose);
    if (this.textures[frame] && this.sprite.texture !== this.textures[frame]) {
      this.sprite.texture = this.textures[frame];
    }
    const width = next.width ?? 58 * next.scale;
    const native = SPRITE_FACING[`animal_${next.kind}`] ?? 1;
    const baseScale = width / this.sprite.texture.width;
    this.sprite.scale.set(
      facingScaleX(this.currentFace, native) * baseScale,
      baseScale * (next.squash ?? 1),
    );
    this.sprite.y = -(next.bob ?? 0);
    this.sprite.rotation = (next.lean ?? 0) * this.currentFace;
    this.view.position.set(next.x, next.y);
    this.view.zIndex = next.y + 30;
    this.view.alpha = next.alpha ?? 1;
  }
}

export type SpeciesViewProps = Omit<AnimalViewProps, "kind">;

export class DogView extends AnimalView {
  constructor(textures: TextureRegistry, props: SpeciesViewProps) {
    super(textures, { ...props, kind: "dog" });
  }
}
export class CatView extends AnimalView {
  constructor(textures: TextureRegistry, props: SpeciesViewProps) {
    super(textures, { ...props, kind: "cat" });
  }
}
export class CoatiView extends AnimalView {
  constructor(textures: TextureRegistry, props: SpeciesViewProps) {
    super(textures, { ...props, kind: "coati" });
  }
}
export class FrogView extends AnimalView {
  constructor(textures: TextureRegistry, props: SpeciesViewProps) {
    super(textures, { ...props, kind: "frog" });
  }
}
export class TanukiView extends AnimalView {
  constructor(textures: TextureRegistry, props: SpeciesViewProps) {
    super(textures, { ...props, kind: "tanuki" });
  }
}
export class RabbitView extends AnimalView {
  constructor(textures: TextureRegistry, props: SpeciesViewProps) {
    super(textures, { ...props, kind: "rabbit" });
  }
}
export class DeerView extends AnimalView {
  constructor(textures: TextureRegistry, props: SpeciesViewProps) {
    super(textures, { ...props, kind: "deer" });
  }
}

const SPECIES_VIEWS: Record<
  AnimalKind,
  new (textures: TextureRegistry, props: SpeciesViewProps) => AnimalView
> = {
  dog: DogView,
  cat: CatView,
  coati: CoatiView,
  frog: FrogView,
  tanuki: TanukiView,
  rabbit: RabbitView,
  deer: DeerView,
};

/** Polymorphic factory: returns the species subclass for `props.kind`. */
export function createAnimalView(
  textures: TextureRegistry,
  props: AnimalViewProps,
): AnimalView {
  const { kind, ...rest } = props;
  return new SPECIES_VIEWS[kind](textures, rest);
}
