import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import {
  BOSS_MAX_HP, BOSS_REPLAY_REWARD, BOSS_WIN_REWARD, DEEP_WATER_SPEED_FACTOR,
  GOLD_BAR_COUNT, GOLD_BAR_VALUE, INTERACT_RADIUS, MODEL_PATHS, PEARL_COUNT,
  PLAYER_HEARTS, PUZZLE_REWARDS, RACE_GATES, RACE_SECONDS, SHELL_COUNT,
} from "../constants";
import { input, playerPosition } from "../input";
import { useGameStore, type Interactable } from "../store";
import { Collectible } from "../components/Collectible";
import { SprayStream } from "../components/SprayStream";
import { Interactables } from "../components/Interactables";
import { Model } from "../components/Model";
import { Block, BoundaryWalls, Ground, Log } from "../components/Terrain";
import { SignPost, Trees, WallRun } from "./scenery";

const store = useGameStore;
const distanceToPlayer = (x: number, z: number) => Math.hypot(playerPosition.x - x, playerPosition.z - z);

/* ---------------- Island: dock, beach, temple gate ---------------- */
export function IslandStage() {
  const save = useGameStore((state) => state.save);
  useEffect(() => {
    store.getState().setObjective(
      save.ch2Puzzle >= 3
        ? "Temple puzzles done. Run through the open gate."
        : "Chapter 2 island. Go to the temple and solve 3 brain puzzles.",
    );
    store.getState().setCounterLabel(`Puzzles ${save.ch2Puzzle} of 3`);
  }, [save.ch2Puzzle]);

  const items = useMemo<Interactable[]>(() => [
    {
      id: "island-temple", label: "Enter the temple", position: [0, 0, -10.5] as const, radius: 3.8,
      onUse: () => store.getState().goToStage("temple", [0, 1.2, 10], 0),
    },
    {
      id: "island-boat", label: "Sail home", position: [0, 0, 13.5] as const, radius: 3.8,
      onUse: () => store.getState().goToStage("home", [4, 1.2, 4]),
    },
    ...(save.ch2Puzzle >= 3 ? [{
      id: "island-gate", label: "Run through the open gate", position: [9, 0, -10] as const, radius: 3.8,
      onUse: () => store.getState().goToStage("chase", [0, 1.2, 16], 0),
    } satisfies Interactable] : []),
  ], [save.ch2Puzzle]);

  return (
    <>
      <Ground size={[34, 36]} color="#e8d49a" position={[0, -0.02, 0]} />
      <Ground size={[26, 22]} color="#5da34f" position={[0, 0, -4]} />
      <mesh position={[0, 0.04, 17]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 10]} />
        <meshStandardMaterial color="#2fb3c9" roughness={0.15} />
      </mesh>
      <Block size={[2, 0.3, 7]} color="#8a5a33" position={[0, 0.25, 13]} />
      <group position={[2.8, 0.3, 15]} rotation={[0, 0.4, 0]}>
        <mesh castShadow><boxGeometry args={[1.4, 0.6, 3.2]} /><meshStandardMaterial color="#a9714b" /></mesh>
        <mesh castShadow position={[0.5, 1.7, 0]}><boxGeometry args={[0.04, 2, 1.2]} /><meshStandardMaterial color="#fff" side={THREE.DoubleSide} /></mesh>
      </group>
      {/* stepped temple */}
      <Block size={[16, 1.2, 8]} color="#b8a888" position={[0, 0.6, -14]} />
      <Block size={[12, 1.2, 6]} color="#c4b494" position={[0, 1.8, -14.5]} />
      <Block size={[8, 2.6, 4.5]} color="#cfc0a0" position={[0, 3.6, -15]} />
      <Block size={[3.4, 4, 0.4]} color="#d9a441" position={[0, 2, -12.2]} />
      <Model url={MODEL_PATHS.monster} heightMeters={2.6} position={[-6.5, 0, -11]} rotationY={0.5} />
      <Model url={MODEL_PATHS.monster} heightMeters={2.6} position={[6.5, 0, -11]} rotationY={-0.5} />
      <Trees spots={[[-11, -6], [11, -5], [-12, 3], [12, 5], [-8, 9], [9, 10]]} />
      <SignPost position={[3, 0, 11]} color="#38618c" />
      {save.ch2Puzzle >= 3 && (
        <group position={[9, 0, -10]}>
          <Block size={[0.5, 4.4, 0.5]} color="#d9a441" position={[-1.8, 2.2, 0]} />
          <Block size={[0.5, 4.4, 0.5]} color="#d9a441" position={[1.8, 2.2, 0]} />
          <Block size={[4.2, 0.5, 0.5]} color="#d9a441" position={[0, 4.4, 0]} />
          <pointLight color="#ffd166" intensity={14} distance={12} position={[0, 3, 0]} />
        </group>
      )}
      <BoundaryWalls halfExtent={16} />
      <Interactables items={items} />
    </>
  );
}

/* ---------------- Temple: 3 brain puzzles ---------------- */
const SYMBOL_ORDER = ["Sun", "Leaf", "Wave"] as const;
const STATUE_SEQUENCE = [1, 3, 0, 2] as const;
const LEVER_ANSWER = 32;

export function TempleStage() {
  const save = useGameStore((state) => state.save);
  const [symbolStep, setSymbolStep] = useState(0);
  const [statuePhase, setStatuePhase] = useState<"watch" | "tap">("watch");
  const [statueGlow, setStatueGlow] = useState(0);
  const [statueStep, setStatueStep] = useState(0);
  const watchStartedAt = useRef<number | null>(null);

  useEffect(() => {
    const objectives = [
      "Puzzle 1: tap the symbol tiles in tablet order. Sun, Leaf, Wave.",
      "Puzzle 2: watch the 4 statues glow, then tap them in that order.",
      "Puzzle 3: 2, 4, 8, 16, ? Pull the right lever.",
      "All puzzles done. The gate is open outside.",
    ];
    store.getState().setObjective(objectives[Math.min(save.ch2Puzzle, 3)] ?? objectives[3] as string);
    store.getState().setCounterLabel(`Puzzles ${save.ch2Puzzle} of 3`);
  }, [save.ch2Puzzle]);

  const completePuzzle = (index: number) => {
    const state = store.getState();
    const reward = PUZZLE_REWARDS[index] ?? 50;
    state.patchSave({
      ch2Puzzle: Math.max(state.save.ch2Puzzle, index + 1),
      money: state.save.money + reward,
    });
    state.showToast(`Puzzle ${index + 1} solved. Earned $${reward}.`);
    if (index === 2) {
      state.showToast("The temple gate slides open. Run through it, together.");
      state.goToStage("island", [6, 1.2, -6]);
    }
  };

  useFrame(({ clock }) => {
    if (save.ch2Puzzle !== 1 || statuePhase !== "watch") return;
    if (watchStartedAt.current === null) watchStartedAt.current = clock.elapsedTime;
    const elapsed = clock.elapsedTime - watchStartedAt.current;
    const glowIndex = Math.min(4, Math.floor(elapsed / 0.95));
    if (glowIndex !== statueGlow) {
      setStatueGlow(glowIndex);
      store.getState().setCounterLabel(`Watch the statues glow: ${glowIndex} of 4`);
    }
    if (elapsed > 4.4) {
      setStatuePhase("tap");
      setStatueGlow(-1);
      store.getState().setObjective("Your turn. Tap the statues in that order: 0 of 4");
      store.getState().setCounterLabel("Statues 0 of 4");
    }
  });

  const items = useMemo<Interactable[]>(() => {
    const list: Interactable[] = [
      {
        id: "temple-exit", label: "Leave temple", position: [0, 0, 11] as const, radius: INTERACT_RADIUS,
        onUse: () => store.getState().goToStage("island", [0, 1.2, -6]),
      },
    ];
    if (save.ch2Puzzle === 0) {
      SYMBOL_ORDER.forEach((symbol, index) => {
        list.push({
          id: `symbol-${symbol}`, label: `${symbol} tile`,
          position: [(index - 1) * 4, 0, -6] as const, radius: INTERACT_RADIUS,
          onUse: () => {
            if (symbol === SYMBOL_ORDER[symbolStep]) {
              const next = symbolStep + 1;
              setSymbolStep(next);
              store.getState().showToast(`Right. ${next} of 3 symbols.`);
              if (next >= 3) completePuzzle(0);
            } else {
              setSymbolStep(0);
              store.getState().showToast("Not that order. Tablet says Sun, Leaf, Wave. Try again.");
            }
          },
        });
      });
    }
    if (save.ch2Puzzle === 1) {
      [0, 1, 2, 3].forEach((index) => {
        list.push({
          id: `statue-${index}`, label: `Statue ${index + 1}`,
          position: [(index - 1.5) * 4, 0, -6] as const, radius: INTERACT_RADIUS,
          onUse: () => {
            if (statuePhase === "watch") {
              store.getState().showToast("Watch first. The statues are glowing.");
              return;
            }
            if (STATUE_SEQUENCE[statueStep] === index) {
              const next = statueStep + 1;
              setStatueStep(next);
              store.getState().showToast(`Right. ${next} of 4 statues.`);
              store.getState().setCounterLabel(`Statues ${next} of 4`);
              if (next >= 4) completePuzzle(1);
            } else {
              setStatueStep(0);
              setStatuePhase("watch");
              watchStartedAt.current = null;
              setStatueGlow(0);
              store.getState().showToast("Wrong statue. Watch them glow again.");
            }
          },
        });
      });
    }
    if (save.ch2Puzzle === 2) {
      [18, 24, LEVER_ANSWER, 40].forEach((value, index) => {
        list.push({
          id: `lever-${value}`, label: `Lever ${value}`,
          position: [(index - 1.5) * 4, 0, -6] as const, radius: INTERACT_RADIUS,
          onUse: () => {
            if (value === LEVER_ANSWER) completePuzzle(2);
            else store.getState().showToast("The lever clunks. 2, 4, 8, 16... each one doubles.");
          },
        });
      });
    }
    return list;
    // completePuzzle is stable enough for this stage's lifetime
     
  }, [save.ch2Puzzle, symbolStep, statuePhase, statueStep]);

  const tileColors = ["#f2b544", "#57b368", "#35b6c9", "#8e6cc8"];
  return (
    <>
      <Ground size={[22, 26]} color="#a99a7d" />
      <WallRun from={[-10, -12]} to={[10, -12]} height={5} color="#c4b494" />
      <WallRun from={[-10, 12]} to={[10, 12]} height={5} color="#c4b494" />
      <WallRun from={[-10, -12]} to={[-10, 12]} height={5} color="#c4b494" />
      <WallRun from={[10, -12]} to={[10, 12]} height={5} color="#c4b494" />
      {save.ch2Puzzle === 0 && SYMBOL_ORDER.map((symbol, index) => (
        <group key={symbol} position={[(index - 1) * 4, 0, -7]}>
          <Block size={[2.4, 2.4, 0.5]} color={tileColors[index] ?? "#999"} position={[0, 1.2, 0]} />
          <pointLight color={tileColors[index] ?? "#ffffff"} intensity={6} distance={7} position={[0, 2.6, 1.4]} />
        </group>
      ))}
      {save.ch2Puzzle === 1 && [0, 1, 2, 3].map((index) => {
        const glowing = statuePhase === "watch" && STATUE_SEQUENCE[statueGlow] === index;
        return (
          <group key={index} position={[(index - 1.5) * 4, 0, -7]}>
            <Model url={MODEL_PATHS.monster} heightMeters={2.4} />
            {glowing && <pointLight color="#ffd166" intensity={26} distance={10} position={[0, 2.6, 1.6]} />}
          </group>
        );
      })}
      {save.ch2Puzzle === 2 && [18, 24, 32, 40].map((value, index) => (
        <group key={value} position={[(index - 1.5) * 4, 0, -7]}>
          <Block size={[1.4, 1.6, 1]} color="#6b5a44" position={[0, 0.8, 0]} />
          <mesh castShadow position={[0, 2, 0]} rotation={[0.5, 0, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 1.5, 8]} />
            <meshStandardMaterial color="#d9a441" metalness={0.7} roughness={0.35} />
          </mesh>
        </group>
      ))}
      <BoundaryWalls halfExtent={10.5} halfExtentZ={12.5} />
      <Interactables items={items} />
    </>
  );
}

/* ---------------- Chase: run from Chapter 1 enemies, fall to lagoon ---------------- */
export function ChaseStage() {
  const monsters = useRef<Array<THREE.Group | null>>([]);
  const monsterZ = useRef([24, 26, 28]);
  const done = useRef(false);

  useEffect(() => {
    store.getState().setObjective("Run. The Chapter 1 monsters are chasing you. Jump the logs.");
  }, []);

  useFrame((_, delta) => {
    if (done.current) return;
    const playerZ = playerPosition.z;
    monsterZ.current = monsterZ.current.map((z, index) => {
      const speed = 4.5 + index * 0.2;
      // Gentle rubber-banding: never unfair, never harmless.
      const gap = z - playerZ;
      const adjusted = gap > 14 ? speed + 1.6 : gap < 4 ? speed - 1.1 : speed;
      return z - adjusted * delta;
    });
    monsters.current.forEach((group, index) => {
      if (!group) return;
      group.position.set((index - 1) * 2.6, Math.abs(Math.sin(performance.now() / 180 + index)) * 0.25, monsterZ.current[index] ?? 24);
    });
    const caught = monsterZ.current.some((z) => Math.abs(z - playerZ) < 1.15);
    if (caught) {
      monsterZ.current = [24, 26, 28];
      store.getState().showToast("They caught you. No harm done. Run again, together.");
      store.getState().goToStage("chase", [0, 1.2, 16], 0);
      return;
    }
    if (playerZ < -20) {
      done.current = true;
      store.getState().patchSave({ ch2Lagoon: true });
      store.getState().goToStage("lagoon", [0, 1.2, 13], 0);
    }
  });

  return (
    <>
      <Ground size={[16, 52]} color="#5da34f" position={[0, 0, -2]} />
      <Block size={[5, 0.08, 50]} color="#c9a06b" position={[0, 0.04, -2]} />
      {[-14, -6, 2, 10].map((z) => (
        <Log key={z} position={[0, 0, z]} />
      ))}
      <Trees spots={[[-6.5, 12], [6.5, 6], [-6.5, -2], [6.5, -10], [-6.5, -16]]} />
      {/* cliff edge over turquoise water */}
      <mesh position={[0, -2.4, -30]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 18]} />
        <meshStandardMaterial color="#2fb3c9" roughness={0.15} />
      </mesh>
      {[0, 1, 2].map((index) => (
        <group key={index} ref={(group) => { monsters.current[index] = group; }} position={[(index - 1) * 2.6, 0, 24 + index * 2]}>
          <Model url={MODEL_PATHS.monster} heightMeters={2} sway />
        </group>
      ))}
      <BoundaryWalls halfExtent={8} halfExtentZ={24} />
    </>
  );
}

/* ---------------- Lagoon: king, 3 challenges, museum door, turtle ---------------- */
const PEARL_SPOTS: ReadonlyArray<readonly [number, number, number]> = [
  [-4, 0.9, 4], [-1.5, 0.9, 0.5], [1.5, 0.9, -3], [4.5, 0.9, -6], [1, 0.9, -9.5],
];
const SHELL_SEQUENCE = [2, 0, 4, 1, 3] as const;
const RACE_GATE_SPOTS: ReadonlyArray<readonly [number, number]> = [
  [-8, 6], [-10, -2], [-6, -10], [2, -13], [9, -8], [11, 2],
];

export function lagoonSpeedFactor(x: number, z: number): number {
  const onBeach = z > 9.5;
  const onBoardwalk = x > 10.6 && z > -8 && z < 12;
  const onTurtleIsland = Math.hypot(x, z + 12) < 4.4;
  const onPad = PEARL_SPOTS.some(([px, , pz]) => Math.hypot(x - px, z - pz) < 1.7);
  return onBeach || onBoardwalk || onTurtleIsland || onPad ? 1 : DEEP_WATER_SPEED_FACTOR;
}

export function LagoonStage() {
  const save = useGameStore((state) => state.save);
  const [shellPhase, setShellPhase] = useState<"watch" | "tap">("watch");
  const [shellGlow, setShellGlow] = useState(0);
  const [shellStep, setShellStep] = useState(0);
  const shellWatchAt = useRef<number | null>(null);
  const [raceGate, setRaceGate] = useState(0);
  const [raceSecondsLeft, setRaceSecondsLeft] = useState(RACE_SECONDS);
  const raceStarted = useRef(false);
  const greeted = useRef(false);

  useEffect(() => {
    const state = store.getState();
    if (!greeted.current) {
      greeted.current = true;
      if (save.ch2Challenges < 3) {
        state.speakKing("Muhahahahaha! You will have 3 challenges to complete!");
      }
    }
    const objectives = [
      "Challenge 1: Pearl Hop. Collect 5 pearls on the lily pads.",
      "Challenge 2: Shell Memory. Watch 5 shells glow on turtle island.",
      "Challenge 3: Lagoon Race. Swim through 6 glowing gates.",
      save.ch2MuseumDone
        ? "Gold stolen. Ride the turtle to the Monster King."
        : "Follow the boardwalk to the glowing Friends Trio Museum door. Tap USE at the door.",
    ];
    state.setObjective(objectives[Math.min(save.ch2Challenges, 3)] ?? "");
    state.setCounterLabel(`Challenges ${save.ch2Challenges} of 3`);
     
  }, [save.ch2Challenges, save.ch2MuseumDone]);

  const completeChallenge = (index: number) => {
    const state = store.getState();
    state.patchSave({ ch2Challenges: Math.max(state.save.ch2Challenges, index + 1) });
    const taunts = [
      "Muhahahahaha! Challenge 2! Shell Memory!",
      "Muhahahahaha! Challenge 3! Lagoon Race!",
      "Impossible! My gold is safe in the Friends Trio Museum!",
    ];
    state.speakKing(taunts[index] ?? "");
  };

  useFrame(({ clock }, delta) => {
    // Shell memory watch phase (real time, never sim-locked).
    if (save.ch2Challenges === 1 && shellPhase === "watch") {
      if (shellWatchAt.current === null) shellWatchAt.current = clock.elapsedTime;
      const elapsed = clock.elapsedTime - shellWatchAt.current;
      const glow = Math.min(SHELL_COUNT, Math.floor(elapsed / 0.85));
      if (glow !== shellGlow) {
        setShellGlow(glow);
        store.getState().setCounterLabel(`Watch the shells glow: ${glow} of ${SHELL_COUNT}`);
      }
      if (elapsed > SHELL_COUNT * 0.85 + 0.5) {
        setShellPhase("tap");
        setShellGlow(-1);
        store.getState().setObjective("Your turn. Tap the shells in that order: 0 of 5");
        store.getState().setCounterLabel("Shells 0 of 5");
      }
    }
    // Race gates + generous timer.
    if (save.ch2Challenges === 2) {
      if (!raceStarted.current && distanceToPlayer(RACE_GATE_SPOTS[0]?.[0] ?? 0, RACE_GATE_SPOTS[0]?.[1] ?? 0) < 9) {
        raceStarted.current = true;
      }
      if (raceStarted.current) {
        const next = raceSecondsLeft - delta;
        if (next <= 0) {
          raceStarted.current = false;
          setRaceGate(0);
          setRaceSecondsLeft(RACE_SECONDS);
          store.getState().showToast("Time up. No punishment. Race again, together.");
        } else {
          setRaceSecondsLeft(next);
          store.getState().setCounterLabel(`Gates ${raceGate} of ${RACE_GATES} · ${Math.ceil(next)}s`);
        }
      }
      const gate = RACE_GATE_SPOTS[raceGate];
      if (gate && distanceToPlayer(gate[0], gate[1]) < 2.3) {
        const nextGate = raceGate + 1;
        if (nextGate >= RACE_GATES) completeChallenge(2);
        else {
          setRaceGate(nextGate);
          store.getState().showToast(`Gate ${nextGate} of ${RACE_GATES}.`);
        }
      }
    }
  });

  const collectPearl = (id: number) => {
    const state = store.getState();
    if (state.save.ch2Pearls.includes(id)) return;
    const pearls = [...state.save.ch2Pearls, id];
    state.patchSave({ ch2Pearls: pearls });
    state.showToast(`Pearl ${pearls.length} of ${PEARL_COUNT}.`);
    if (pearls.length >= PEARL_COUNT) completeChallenge(0);
  };

  const items = useMemo<Interactable[]>(() => {
    const list: Interactable[] = [
      {
        id: "lagoon-museum-door",
        label: save.ch2Challenges >= 3 ? "Enter Friends Trio Museum" : `Museum locked: challenges ${save.ch2Challenges} of 3`,
        position: [13.2, 0, -4] as const, radius: 4.2,
        onUse: () => {
          const state = store.getState();
          if (state.save.ch2Challenges < 3) {
            const nextNames = ["Pearl Hop", "Shell Memory", "Lagoon Race"];
            state.showToast(`Finish the king's challenges first. ${state.save.ch2Challenges} of 3 done. Next: ${nextNames[state.save.ch2Challenges]}.`);
            return;
          }
          state.goToStage("museum", [0, 1.2, 11], 0);
        },
      },
      {
        id: "lagoon-turtle",
        label: save.ch2MuseumDone ? "Ride the turtle to the Monster King" : "Giant turtle: finish challenges and museum first",
        position: [0, 0, -11] as const, radius: 4.4,
        onUse: () => {
          const state = store.getState();
          if (!state.save.ch2MuseumDone) {
            state.showToast("The turtle smiles. Finish the 3 challenges and the museum heist first.");
            return;
          }
          state.goToStage("boss", [0, 1.2, 11], 0);
        },
      },
      {
        id: "lagoon-home", label: "Sail home", position: [-11, 0, 12] as const, radius: 3.8,
        onUse: () => store.getState().goToStage("home", [4, 1.2, 4]),
      },
    ];
    if (save.ch2Challenges === 1) {
      [0, 1, 2, 3, 4].forEach((index) => {
        list.push({
          id: `shell-${index}`, label: `Shell ${index + 1}`,
          position: [(index - 2) * 1.7, 0, -12.6] as const, radius: 2.6,
          onUse: () => {
            if (shellPhase === "watch") {
              store.getState().showToast("Watch first. The shells are glowing.");
              return;
            }
            if (SHELL_SEQUENCE[shellStep] === index) {
              const next = shellStep + 1;
              setShellStep(next);
              store.getState().showToast(`Right. ${next} of ${SHELL_COUNT} shells.`);
              store.getState().setCounterLabel(`Shells ${next} of ${SHELL_COUNT}`);
              if (next >= SHELL_COUNT) completeChallenge(1);
            } else {
              setShellStep(0);
              setShellPhase("watch");
              shellWatchAt.current = null;
              setShellGlow(0);
              store.getState().showToast("Wrong shell. Watch them glow again.");
            }
          },
        });
      });
    }
    return list;
     
  }, [save.ch2Challenges, save.ch2MuseumDone, shellPhase, shellStep]);

  return (
    <>
      {/* water everywhere; beach south, turtle island north, boardwalk east */}
      <mesh position={[0, -0.28, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[42, 42]} />
        <meshStandardMaterial color="#2fb3c9" roughness={0.12} metalness={0.08} />
      </mesh>
      {/* wadeable lagoon floor: water slows, never traps (v10 lesson) */}
      <Ground size={[34, 24]} color="#1d7f96" position={[0, -0.42, 0]} />
      <Ground size={[34, 7]} color="#e8d49a" position={[0, 0, 13]} />
      <Ground size={[10, 8]} color="#7cc46a" position={[0, 0, -12.5]} />
      <Block size={[2.2, 0.3, 19]} color="#a9714b" position={[11.8, 0.18, 2.5]} />
      <SignPost position={[10.6, 0, 10]} color="#38618c" />
      {/* lily pads + pearls */}
      {PEARL_SPOTS.map((spot, index) => (
        <group key={index} position={[spot[0], 0, spot[2]]}>
          <mesh receiveShadow position={[0, -0.05, 0]}>
            <cylinderGeometry args={[1.65, 1.65, 0.22, 20]} />
            <meshStandardMaterial color="#3f9e4d" roughness={0.8} />
          </mesh>
          <RigidBodyPad position={[spot[0], spot[2]]} />
        </group>
      ))}
      {save.ch2Challenges === 0 && PEARL_SPOTS.map((spot, index) => (
        <Collectible
          key={index} id={index} home={spot} color="#f6e7ff"
          collected={save.ch2Pearls.includes(index)} onCollect={collectPearl}
        />
      ))}
      {/* shells on turtle island */}
      {[0, 1, 2, 3, 4].map((index) => {
        const glowing = save.ch2Challenges === 1 && shellPhase === "watch" && SHELL_SEQUENCE[shellGlow] === index;
        return (
          <group key={index} position={[(index - 2) * 1.7, 0.28, -12.6]}>
            <mesh castShadow>
              <sphereGeometry args={[0.42, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color={glowing ? "#ffd166" : "#f2c9d8"} emissive={glowing ? "#ffd166" : "#000000"} emissiveIntensity={glowing ? 0.9 : 0} roughness={0.4} />
            </mesh>
            {glowing && <pointLight color="#ffd166" intensity={10} distance={6} position={[0, 1, 0]} />}
          </group>
        );
      })}
      {/* race gates */}
      {save.ch2Challenges === 2 && RACE_GATE_SPOTS.map(([x, z], index) => (
        <group key={index} position={[x, 0.4, z]}>
          <mesh>
            <torusGeometry args={[1.5, 0.16, 10, 28]} />
            <meshStandardMaterial
              color={index === raceGate ? "#ffd166" : index < raceGate ? "#57b368" : "#9fb6c4"}
              emissive={index === raceGate ? "#ffd166" : "#000000"}
              emissiveIntensity={index === raceGate ? 0.85 : 0}
            />
          </mesh>
          {index === raceGate && <pointLight color="#ffd166" intensity={12} distance={9} position={[0, 1.4, 0]} />}
        </group>
      ))}
      {/* giant friendly turtle */}
      <group position={[3.6, 0, -12.8]} rotation={[0, -0.7, 0]}>
        <mesh castShadow position={[0, 0.75, 0]} scale={[1.5, 0.75, 1.9]}>
          <sphereGeometry args={[1.35, 24, 18]} />
          <meshStandardMaterial color="#4d8f5a" roughness={0.75} />
        </mesh>
        <mesh castShadow position={[0, 0.85, 2.35]}>
          <sphereGeometry args={[0.52, 18, 14]} />
          <meshStandardMaterial color="#7cc46a" roughness={0.7} />
        </mesh>
      </group>
      {/* laughing former enemies bobbing in the water */}
      {[-9, -5.5, 7].map((x, index) => (
        <group key={index} position={[x, -0.55, -4 - index * 2.5]}>
          <Model url={MODEL_PATHS.monster} heightMeters={1.9} sway />
        </group>
      ))}
      {/* Monster King on cliff throne overlooking the lagoon */}
      <Block size={[7, 5, 5]} color="#8d9aa5" position={[-13.5, 2.5, -12]} />
      <group position={[-13.5, 5, -12]}>
        <Model url={MODEL_PATHS.monster} heightMeters={3.4} sway />
        <mesh position={[0, 3.75, 0]}>
          <cylinderGeometry args={[0.62, 0.78, 0.55, 8]} />
          <meshStandardMaterial color="#d9a441" metalness={0.85} roughness={0.3} />
        </mesh>
      </group>
      {/* Friends Trio Museum facade on the east shore */}
      <group position={[15.5, 0, -4]} rotation={[0, -Math.PI / 2, 0]}>
        <Block size={[11, 6.5, 1]} color="#e8dcc8" position={[0, 3.25, 0]} />
        <Block size={[3, 4.4, 0.4]} color={save.ch2Challenges >= 3 ? "#ffd166" : "#7a4a28"} position={[0, 2.2, 0.6]} />
        <Block size={[11.6, 0.9, 1.3]} color="#5a4a7a" position={[0, 6.9, 0]} />
        {save.ch2Challenges >= 3 && <pointLight color="#ffd166" intensity={18} distance={13} position={[0, 3.4, 2.4]} />}
      </group>
      <Trees spots={[[-13, 11], [13, 12], [-7, -15], [8, -15]]} />
      <BoundaryWalls halfExtent={16.5} />
      <Interactables items={items} />
    </>
  );
}

function RigidBodyPad({ position }: { position: readonly [number, number] }) {
  return (
    <Block size={[2.6, 0.24, 2.6]} color="#3f9e4d" position={[position[0], -0.02, position[1]]} />
  );
}

/* ---------------- Museum heist: guards, vision cones, gold vault ---------------- */
const GOLD_SPOTS: ReadonlyArray<readonly [number, number, number]> = [
  [-2.4, 0.9, -9.5], [-1.2, 0.9, -9.8], [0, 0.9, -10], [1.2, 0.9, -9.8], [2.4, 0.9, -9.5],
  [-2.4, 0.9, -8.2], [-1.2, 0.9, -8.5], [0, 0.9, -8.7], [1.2, 0.9, -8.5], [2.4, 0.9, -8.2],
];
const EXHIBITS: ReadonlyArray<readonly [number, number]> = [
  [-5, 5], [5, 5], [-5, -1], [5, -1], [-5, -6], [5, -6],
];
// Back-door exit on the south wall (entry side, opposite the gold vault).
// Bujji Dec 27 got all 10 gold and could not find the way out: the exit
// was an invisible interactable with no door. It is now a labeled glowing
// door always, and after 10/10 it pulses with a bouncing arrow, a light
// beam into the room, and floor chevrons pointing to it from the vault.
const MUSEUM_EXIT_POSITION: readonly [number, number, number] = [0, 0, 12.6];
const MUSEUM_EXIT_RADIUS = 6; // generous: prompt appears well before the door
const MUSEUM_EXIT_WALL_Z = 13.72;
const EXIT_CHEVRON_Z: readonly number[] = [-6, -2, 2, 6, 10];

function MuseumExitDoor({ goldComplete }: { goldComplete: boolean }) {
  const arrow = useRef<THREE.Group>(null);
  const frameMaterials = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const beamMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const chevronMaterials = useRef<Array<THREE.MeshBasicMaterial | null>>([]);

  useFrame(({ clock }) => {
    const now = clock.elapsedTime;
    if (arrow.current) arrow.current.position.y = 6.1 + Math.abs(Math.sin(now * 2.6)) * 0.45;
    const pulse = goldComplete ? 1.15 + Math.sin(now * 4) * 0.55 : 0.35;
    frameMaterials.current.forEach((material) => {
      if (material) material.emissiveIntensity = pulse;
    });
    if (beamMaterial.current) beamMaterial.current.opacity = 0.1 + Math.sin(now * 3) * 0.04;
    chevronMaterials.current.forEach((material, index) => {
      if (material) material.opacity = 0.45 + Math.max(0, Math.sin(now * 3 - index * 0.9)) * 0.55;
    });
  });

  const frame = (index: number) => (material: THREE.MeshStandardMaterial | null) => {
    frameMaterials.current[index] = material;
  };

  return (
    <group>
      {/* door panel + glowing frame on the south wall */}
      <mesh position={[0, 2.4, MUSEUM_EXIT_WALL_Z]}>
        <boxGeometry args={[3.6, 4.8, 0.18]} />
        <meshStandardMaterial
          color="#d92323" emissive="#d92323"
          emissiveIntensity={goldComplete ? 0.65 : 0.22} roughness={0.5}
        />
      </mesh>
      {[-2.02, 2.02].map((x, index) => (
        <mesh key={x} position={[x, 2.55, MUSEUM_EXIT_WALL_Z - 0.05]}>
          <boxGeometry args={[0.42, 5.3, 0.3]} />
          <meshStandardMaterial ref={frame(index)} color="#ffd166" emissive="#ffb703" emissiveIntensity={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 5.22, MUSEUM_EXIT_WALL_Z - 0.05]}>
        <boxGeometry args={[4.5, 0.42, 0.3]} />
        <meshStandardMaterial ref={frame(2)} color="#ffd166" emissive="#ffb703" emissiveIntensity={0.35} />
      </mesh>
      <Html
        position={[0, 5.55, MUSEUM_EXIT_WALL_Z - 0.4]} center distanceFactor={16}
        occlude={false} style={{ pointerEvents: "none" }}
      >
        <div style={{
          background: "#c1121f", color: "#fff", padding: "4px 22px", borderRadius: 8,
          fontSize: 26, fontWeight: 900, letterSpacing: 4, whiteSpace: "nowrap",
          fontFamily: "system-ui, sans-serif", border: "3px solid #ffd166",
        }}>
          EXIT
        </div>
      </Html>
      <pointLight
        color={goldComplete ? "#ffd166" : "#ff6b6b"}
        intensity={goldComplete ? 42 : 10} distance={20} position={[0, 3.2, 11.2]}
      />
      {goldComplete && (
        <>
          {/* light beam spilling from the door into the room */}
          <mesh position={[0, 2.3, 10.1]}>
            <boxGeometry args={[2.8, 4.4, 6.8]} />
            <meshBasicMaterial
              ref={beamMaterial} color="#ffd166" transparent opacity={0.12}
              blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide}
            />
          </mesh>
          {/* bouncing arrow over the door */}
          <group ref={arrow} position={[0, 6.1, MUSEUM_EXIT_WALL_Z - 0.7]}>
            <mesh position={[0, 0.55, 0]}>
              <cylinderGeometry args={[0.22, 0.22, 0.9, 10]} />
              <meshStandardMaterial color="#ffd166" emissive="#ffb703" emissiveIntensity={1.4} />
            </mesh>
            <mesh position={[0, -0.35, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.62, 0.95, 14]} />
              <meshStandardMaterial color="#ffd166" emissive="#ffb703" emissiveIntensity={1.4} />
            </mesh>
          </group>
          {/* floor chevrons from the gold vault pointing to the exit */}
          {EXIT_CHEVRON_Z.map((z, index) => (
            <mesh key={z} position={[0, 0.07, z]} rotation={[Math.PI / 2, 0, 0]} scale={[1.15, 1, 0.14]}>
              <coneGeometry args={[0.75, 1.35, 4]} />
              <meshBasicMaterial
                ref={(material) => { chevronMaterials.current[index] = material; }}
                color="#ffb703" transparent opacity={0.8} depthWrite={false}
              />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
}

export function MuseumStage() {
  const save = useGameStore((state) => state.save);
  const guards = useRef<Array<THREE.Group | null>>([]);
  const caughtCooldown = useRef(0);
  const roomStart = useRef<readonly [number, number, number]>([0, 1.2, 11]);

  useEffect(() => {
    store.getState().setObjective(
      save.ch2Gold.length >= GOLD_BAR_COUNT
        ? "Gold 10 of 10. Escape out the back door. Follow the glowing arrows to the EXIT."
        : "Friends Trio Museum. Sneak past the guards. Steal the king's 10 gold bars.",
    );
    store.getState().setCounterLabel(`Gold ${save.ch2Gold.length} of ${GOLD_BAR_COUNT}`);
  }, [save.ch2Gold.length]);

  useFrame(({ clock }) => {
    const now = clock.elapsedTime;
    const guardPaths = [
      { x: Math.sin(now * 0.5) * 5.5, z: 2.5, yaw: Math.cos(now * 0.5) > 0 ? Math.PI / 2 : -Math.PI / 2 },
      { x: Math.sin(now * 0.42 + 2) * 5.5, z: -4.5, yaw: Math.cos(now * 0.42 + 2) > 0 ? Math.PI / 2 : -Math.PI / 2 },
    ];
    guards.current.forEach((group, index) => {
      const path = guardPaths[index];
      if (!group || !path) return;
      group.position.set(path.x, 0, path.z);
      group.rotation.y = path.yaw;
    });
    if (now < caughtCooldown.current) return;
    for (const guard of guardPaths) {
      const dx = playerPosition.x - guard.x;
      const dz = playerPosition.z - guard.z;
      const distance = Math.hypot(dx, dz);
      if (distance > 6.2) continue;
      const facing = new THREE.Vector3(Math.sin(guard.yaw), 0, Math.cos(guard.yaw));
      const toPlayer = new THREE.Vector3(dx, 0, dz).normalize();
      const inCone = facing.angleTo(toPlayer) < 0.62;
      const behindExhibit = EXHIBITS.some(([ex, ez]) => {
        const t = THREE.MathUtils.clamp(
          ((ex - guard.x) * dx + (ez - guard.z) * dz) / Math.max(distance * distance, 0.01), 0, 1,
        );
        const closestX = guard.x + dx * t;
        const closestZ = guard.z + dz * t;
        return Math.hypot(ex - closestX, ez - closestZ) < 1.25 && t > 0.12 && t < 0.92;
      });
      if (inCone && !behindExhibit) {
        caughtCooldown.current = now + 3.5;
        store.getState().showToast("A guard saw you. No harm done. Sneak again, hide behind exhibits.");
        store.getState().goToStage("museum", roomStart.current, 0);
        return;
      }
    }
  });

  const collectGold = (id: number) => {
    const state = store.getState();
    if (state.save.ch2Gold.includes(id)) return;
    const gold = [...state.save.ch2Gold, id];
    state.patchSave({ ch2Gold: gold, money: state.save.money + GOLD_BAR_VALUE });
    if (gold.length >= GOLD_BAR_COUNT) {
      state.patchSave({ ch2MuseumDone: true });
      state.showToast("Gold 10 of 10. Escape out the back door. Follow the glowing arrows to the EXIT.");
    } else {
      state.showToast(`Gold ${gold.length} of ${GOLD_BAR_COUNT}.`);
    }
  };

  const items = useMemo<Interactable[]>(() => [
    {
      id: "museum-escape",
      label: save.ch2Gold.length >= GOLD_BAR_COUNT
        ? "Escape out the back door - tap USE"
        : "EXIT door - tap USE to leave museum",
      position: MUSEUM_EXIT_POSITION, radius: MUSEUM_EXIT_RADIUS,
      onUse: () => store.getState().goToStage("lagoon", [9, 1.2, 4]),
    },
  ], [save.ch2Gold.length]);

  return (
    <>
      <Ground size={[20, 30]} color="#d8cfc0" />
      <WallRun from={[-9, -14]} to={[9, -14]} height={5.4} color="#e8dcc8" />
      <WallRun from={[-9, 14]} to={[9, 14]} height={5.4} color="#e8dcc8" />
      <WallRun from={[-9, -14]} to={[-9, 14]} height={5.4} color="#e8dcc8" />
      <WallRun from={[9, -14]} to={[9, 14]} height={5.4} color="#e8dcc8" />
      {/* friends trio statues: boy, elephant, turtle */}
      <group position={[-4, 0, -11.5]}>
        <Block size={[2, 1, 2]} color="#8d9aa5" position={[0, 0.5, 0]} />
        <Model url={MODEL_PATHS.hero} heightMeters={1.7} position={[0, 1, 0]} />
      </group>
      <group position={[0, 0, -12]}>
        <Block size={[2.6, 1, 2.6]} color="#8d9aa5" position={[0, 0.5, 0]} />
        <Model url={MODEL_PATHS.elephant} heightMeters={1.9} position={[0, 1, 0]} />
      </group>
      <group position={[4, 0, -11.5]}>
        <Block size={[2, 1, 2]} color="#8d9aa5" position={[0, 0.5, 0]} />
        <mesh castShadow position={[0, 1.45, 0]} scale={[1.3, 0.7, 1.6]}>
          <sphereGeometry args={[0.85, 20, 14]} />
          <meshStandardMaterial color="#4d8f5a" roughness={0.7} />
        </mesh>
      </group>
      {EXHIBITS.map(([x, z], index) => (
        <Block key={index} size={[2.2, 2.1, 1.1]} color={index % 2 ? "#38618c" : "#5a4a7a"} position={[x, 1.05, z]} />
      ))}
      {GOLD_SPOTS.map((spot, index) => (
        <Collectible
          key={index} id={index} home={spot} color="#ffd166"
          collected={save.ch2Gold.includes(index)} onCollect={collectGold}
        />
      ))}
      {[0, 1].map((index) => (
        <group key={index} ref={(group) => { guards.current[index] = group; }}>
          <Model url={MODEL_PATHS.monster} heightMeters={2.05} sway />
          <mesh position={[0, 0.06, 3.1]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[3.1, 24, -0.62 + Math.PI / 2, 1.24]} />
            <meshBasicMaterial color="#ffd166" transparent opacity={0.28} depthWrite={false} />
          </mesh>
        </group>
      ))}
      <MuseumExitDoor goldComplete={save.ch2Gold.length >= GOLD_BAR_COUNT} />
      <BoundaryWalls halfExtent={9.5} halfExtentZ={14.5} />
      <Interactables items={items} />
    </>
  );
}

/* ---------------- Boss: Giant Monster King ---------------- */
export function BossStage() {
  const [hp, setHp] = useState(BOSS_MAX_HP);
  const [hearts, setHeartsLocal] = useState(PLAYER_HEARTS);
  const king = useRef<THREE.Group>(null);
  const kingPos = useRef(new THREE.Vector3(0, 0, -9));
  const rocks = useRef<Array<{ id: number; from: THREE.Vector3; velocity: THREE.Vector3; bornAt: number }>>([]);
  const [, setRockTick] = useState(0);
  const nextVolleyAt = useRef(2.6);
  const sprayCooldown = useRef(0);
  const won = useRef(false);
  const phaseRefills = useRef(new Set<number>());

  useEffect(() => {
    store.getState().setHearts(PLAYER_HEARTS);
    store.getState().setMonsterHp(BOSS_MAX_HP, BOSS_MAX_HP);
    store.getState().setObjective("Giant Monster King. Spray him, dodge the rocks. Friends win together.");
    store.getState().speakKing("Muhahahahaha! You stole my gold. Now face the king!");
  }, []);

  const hurtPlayer = () => {
    const next = hearts - 1;
    setHeartsLocal(next);
    store.getState().setHearts(Math.max(0, next));
    if (next <= 0) {
      store.getState().showToast("The king wins this time. Ride back and try again together.");
      store.getState().goToStage("lagoon", [0, 1.2, 6]);
    }
  };

  const hitKing = () => {
    const nextHp = hp - 1;
    setHp(nextHp);
    store.getState().setMonsterHp(Math.max(0, nextHp), BOSS_MAX_HP);
    for (const threshold of [12, 6]) {
      if (nextHp === threshold && !phaseRefills.current.has(threshold)) {
        phaseRefills.current.add(threshold);
        setHeartsLocal(PLAYER_HEARTS);
        store.getState().setHearts(PLAYER_HEARTS);
        store.getState().showToast("The king is angry. Your hearts refill. Keep going.");
      }
    }
    if (nextHp <= 0 && !won.current) {
      won.current = true;
      const state = store.getState();
      const reward = state.save.ch2Done ? BOSS_REPLAY_REWARD : BOSS_WIN_REWARD;
      state.patchSave({ ch2Done: true, money: state.save.money + reward });
      state.speakKing("You win. Best friends win together.");
      state.showToast(`Chapter 2 complete. Earned $${reward}. Chapter 3: Gummy is waiting in the snow.`);
      state.goToStage("snow", [0, 1.2, 14], 0);
    }
  };

  useFrame(({ clock }, delta) => {
    const now = clock.elapsedTime;
    const phase = hp <= 6 ? 3 : hp <= 12 ? 2 : 1;
    if (king.current) {
      kingPos.current.x = Math.sin(now * (0.55 + phase * 0.22)) * 6.5;
      king.current.position.copy(kingPos.current);
      king.current.position.y = Math.abs(Math.sin(now * 2.2)) * 0.3;
      king.current.rotation.y = Math.atan2(
        playerPosition.x - kingPos.current.x,
        playerPosition.z - kingPos.current.z,
      );
    }
    if (now > nextVolleyAt.current) {
      nextVolleyAt.current = now + Math.max(1.5, 2.7 - phase * 0.4);
      const count = phase + 1;
      for (let index = 0; index < count; index += 1) {
        const from = kingPos.current.clone().add(new THREE.Vector3(0, 3.2, 0));
        const target = new THREE.Vector3(
          playerPosition.x + (index - count / 2) * 1.7, 1, playerPosition.z,
        );
        const velocity = target.sub(from).normalize().multiplyScalar(9.5 + phase);
        rocks.current = [...rocks.current, { id: now + index / 10, from, velocity, bornAt: now }];
      }
      setRockTick((value) => value + 1);
    }
    let changed = false;
    rocks.current = rocks.current.filter((rock) => {
      rock.from.addScaledVector(rock.velocity, delta);
      const hit = rock.from.distanceTo(new THREE.Vector3(playerPosition.x, 1, playerPosition.z)) < 0.85;
      if (hit) hurtPlayer();
      const expired = now - rock.bornAt > 3.4 || rock.from.y < 0;
      if (hit || expired) changed = true;
      return !hit && !expired;
    });
    if (changed) setRockTick((value) => value + 1);
    sprayCooldown.current -= delta;
    if (input.sprayHeld && sprayCooldown.current <= 0) {
      sprayCooldown.current = 0.32;
      const toKing = kingPos.current.clone().sub(new THREE.Vector3(playerPosition.x, 0, playerPosition.z));
      const aim = new THREE.Vector3(-Math.sin(input.cameraYaw), 0, -Math.cos(input.cameraYaw));
      if (aim.angleTo(toKing.clone().setY(0).normalize()) < 0.85 && toKing.length() < 28) hitKing(); // wide kid aim assist
    }
  });

  return (
    <>
      <Ground size={[30, 30]} color="#7a6a8f" />
      <Block size={[12, 1.4, 6]} color="#5a4a7a" position={[0, 0.7, -11]} />
      <group ref={king} position={[0, 0, -9]}>
        <Model url={MODEL_PATHS.monster} heightMeters={4.6} sway />
        <mesh position={[0, 5, 0]}>
          <cylinderGeometry args={[0.85, 1.05, 0.75, 8]} />
          <meshStandardMaterial color="#d9a441" metalness={0.85} roughness={0.28} />
        </mesh>
        {[0, 1, 2].map((index) => (
          <mesh key={index} position={[(index - 1) * 0.62, 5.05, 0.95]}>
            <sphereGeometry args={[0.17, 12, 12]} />
            <meshStandardMaterial color={["#e05252", "#57b368", "#4a90d9"][index] ?? "#e05252"} emissive={["#e05252", "#57b368", "#4a90d9"][index] ?? "#e05252"} emissiveIntensity={0.6} />
          </mesh>
        ))}
      </group>
      {rocks.current.map((rock) => (
        <mesh key={rock.id} position={[rock.from.x, rock.from.y, rock.from.z]}>
          <dodecahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color="#8d9aa5" roughness={0.95} />
        </mesh>
      ))}
      <SprayStream target={kingPos} targetHeight={2.6} />
      <Trees spots={[[-12, -8], [12, -8], [-12, 6], [12, 6]]} />
      <BoundaryWalls halfExtent={14} />
    </>
  );
}
