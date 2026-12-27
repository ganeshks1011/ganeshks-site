import type { TextureRegistry } from "../../garden/components/SpriteFactory";
import { createAnimalView } from "./Animal";
import type { AnimalView, AnimalViewProps } from "./Animal";

/** The resident dog: always present, follows the boy, deters pests. */
export function createDogView(
  textures: TextureRegistry, props: Omit<AnimalViewProps, "kind">,
): AnimalView {
  return createAnimalView(textures, { ...props, kind: "dog" });
}
