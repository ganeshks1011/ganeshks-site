// Audio boundary: procedural Japanese music (WebAudio), no assets.
// Toggle persists; pauses when hidden; starts on first user gesture.
export interface AudioEngine {
  start(): void;
  stop(): void;
  readonly playing: boolean;
}
