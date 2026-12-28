import { Suspense } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { Environment, useGLTF } from "@react-three/drei";
import { Physics } from "@react-three/rapier";
import { MODEL_PATHS, STAGE_SPAWNS, type StageName } from "./constants";
import { input, playerGrounded, playerPosition } from "./input";
import { useGameStore } from "./store";
import { CameraRig } from "./components/CameraRig";
import { Hud } from "./components/Hud";
import { Pets } from "./components/Pets";
import { Player } from "./components/Player";
import {
  BankStage, FightStage, HomeStage, InsideStage, ShopStage, WorldStage,
} from "./stages/chapter1";
import {
  BossStage, ChaseStage, IslandStage, LagoonStage, MuseumStage, TempleStage,
  lagoonSpeedFactor,
} from "./stages/chapter2";
import {
  BuildingStage, PoliceStage, SnowStage, TruckStage,
} from "./stages/chapter3";
import {
  ClownHouseStage, MaltaStage, ParkStage, SpaceshipStage,
} from "./stages/chapter4";

// Preload every model at boot so stage changes never suspend movement.
for (const url of Object.values(MODEL_PATHS)) {
  if (url.endsWith(".glb") && !url.includes("coati") && !url.includes("dragon")) useGLTF.preload(url); // coati/dragon procedural, no GLB
}

const FIRST_PERSON_STAGES: ReadonlySet<StageName> = new Set(["fight", "bank", "boss", "snow", "truck", "police", "building"]);
const INDOOR_STAGES: ReadonlySet<StageName> = new Set(["inside", "bank", "temple", "museum", "police", "building", "clownhouse"]);

function StageScene({ stage }: { stage: StageName }) {
  switch (stage) {
    case "world": return <WorldStage />;
    case "shop": return <ShopStage />;
    case "fight": return <FightStage />;
    case "home": return <HomeStage />;
    case "inside": return <InsideStage />;
    case "bank": return <BankStage />;
    case "island": return <IslandStage />;
    case "temple": return <TempleStage />;
    case "chase": return <ChaseStage />;
    case "lagoon": return <LagoonStage />;
    case "museum": return <MuseumStage />;
    case "boss": return <BossStage />;
    case "snow": return <SnowStage />;
    case "truck": return <TruckStage />;
    case "police": return <PoliceStage />;
    case "building": return <BuildingStage />;
    case "park": return <ParkStage />;
    case "clownhouse": return <ClownHouseStage />;
    case "spaceship": return <SpaceshipStage />;
    case "malta": return <MaltaStage />;
    default: return <WorldStage />;
  }
}

export function App() {
  const stage = useGameStore((state) => state.stage);
  const firstPerson = FIRST_PERSON_STAGES.has(stage);
  const indoor = INDOOR_STAGES.has(stage);

  return (
    <div style={{ position: "relative", height: "100%" }}>
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ fov: 58, near: 0.1, far: 220, position: [0, 4, 14] }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onCreated={({ scene }) => {
          scene.fog = new THREE.Fog(0xcfe4f2, 55, 190);
          // Debug/test hook: stage jumps and state reads for e2e tests.
          const debugWindow = window as unknown as { __FVM_NEXT?: unknown };
          debugWindow.__FVM_NEXT = {
            store: useGameStore,
            playerPosition,
            playerGrounded,
            input,
            goToStage: (name: StageName) => {
              useGameStore.getState().goToStage(name, STAGE_SPAWNS[name]);
            },
          };
        }}
      >
        <color attach="background" args={[indoor ? "#e8dcc8" : "#bfe3f5"]} />
        <hemisphereLight args={["#bfe0ff", "#5d7a4a", indoor ? 0.9 : 0.62]} />
        <directionalLight
          position={[18, 28, 12]}
          intensity={indoor ? 1.2 : 2.65}
          color="#fff2dd"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-34}
          shadow-camera-right={34}
          shadow-camera-top={34}
          shadow-camera-bottom={-34}
          shadow-camera-near={1}
          shadow-camera-far={120}
          shadow-bias={-0.0006}
          shadow-normalBias={0.03}
        />
        <Suspense fallback={null}>
          <Environment files={MODEL_PATHS.sky} />
        </Suspense>
        <Physics gravity={[0, -18, 0]} timeStep={1 / 60}>
          {/* Separate boundaries: scenery/pet loading must never
              suspend the player or freeze movement (v10 lesson). */}
          <Suspense fallback={null}>
            <StageScene key={stage} stage={stage} />
          </Suspense>
          {stage !== "title" && (
            <Suspense fallback={null}>
              <Player
                key={`player-${stage}`}
                firstPerson={firstPerson}
                speedFactorAt={stage === "lagoon" ? lagoonSpeedFactor : undefined}
              />
            </Suspense>
          )}
          <Suspense fallback={null}>
            <Pets />
          </Suspense>
        </Physics>
        <CameraRig firstPerson={firstPerson} />
      </Canvas>
      <Hud />
    </div>
  );
}
