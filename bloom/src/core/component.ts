// Component contracts: props/state in, events out, own view, destroy().
// DOM and Pixi components never reach into global game state.
export interface Component<Props> {
  readonly element: HTMLElement;
  update(props: Props): void;
  destroy(): void;
}
export interface PixiComponent<Props, View> {
  readonly view: View;
  update(props: Props): void;
  destroy(): void;
}
export type ComponentEvents<Events> = {
  [K in keyof Events]?: (event: Events[K]) => void;
};
