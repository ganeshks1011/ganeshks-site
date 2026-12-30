// Minimal Matter.js surface used by the renderer fall tumble.
// The full @types/matter-js would be another dependency for
// five calls; this keeps the lazy chunk typed without any.
declare module "matter-js" {
  interface MatterBody {
    position: { x: number; y: number };
    angle: number;
  }
  interface MatterEngine {
    gravity: { y: number };
    world: unknown;
  }
  const Matter: {
    Engine: {
      create: () => MatterEngine;
      update: (engine: MatterEngine, deltaMs: number) => void;
    };
    Bodies: {
      rectangle: (
        x: number, y: number, width: number, height: number,
        options?: { frictionAir?: number },
      ) => MatterBody;
    };
    Body: {
      setVelocity: (
        body: MatterBody, velocity: { x: number; y: number },
      ) => void;
      setAngularVelocity: (body: MatterBody, velocity: number) => void;
    };
    Composite: {
      add: (world: unknown, body: MatterBody) => void;
    };
  };
  export default Matter;
}
