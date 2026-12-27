import type { TextureRegistry } from "../../garden/components/SpriteFactory";
import { DogView } from "./Animal";
import type { SpeciesViewProps } from "./Animal";

export { DogView };

/** The resident dog: always present, follows the boy, deters pests. */
export function createDogView(
  textures: TextureRegistry, props: SpeciesViewProps,
): DogView {
  return new DogView(textures, props);
}
