import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { CapsuleCollider, RigidBody } from "@react-three/rapier";
import {
  BANK_VAULT_LOOT, FIGHT_REWARDS, INTERACT_RADIUS, LAND_MAX, LAND_PRICES,
  MODEL_PATHS, MONSTERS_PER_FIGHT, PET_LABELS, PET_PRICES,
  PLAYER_HEARTS, POLICE_CATCH_PENALTY, POLICE_ESCAPE_SECONDS, WORLD_FIELD_DISTANCE,
  type PetId,
} from "../constants";
import { input, playerPosition } from "../input";
import { useGameStore, type Interactable } from "../store";
import { AnimalModel } from "../components/AnimalModel";
import { Interactables } from "../components/Interactables";
import { SprayStream } from "../components/SprayStream";
import { Model } from "../components/Model";
import { ProceduralPet } from "../components/ProceduralPet";
import { ELEPHANT_HEIGHT_METERS, PET_HEIGHTS } from "../components/Pets";
import { Block, BoundaryWalls, Ground } from "../components/Terrain";
import { SignPost, Trees, WallRun } from "./scenery";

const store = useGameStore;
const distanceToPlayer = (x: number, z: number) => Math.hypot(playerPosition.x - x, playerPosition.z - z);

/* ---------------- World: walk the path to the field ---------------- */
export function WorldStage() {
  const name = useGameStore((state) => state.save.name);
  const [metres, setMetres] = useState(0);
  const done = useRef(false);

  useEffect(() => {
    store.getState().setObjective(`Walk to the field, ${name || "friend"}. Follow the path.`);
  }, [name]);

  useFrame(() => {
    const walked = Math.max(0, Math.min(WORLD_FIELD_DISTANCE, 6 - playerPosition.z));
    const rounded = Math.floor(walked);
    if (rounded !== metres) {
      setMetres(rounded);
      store.getState().setCounterLabel(`${rounded} m of ${WORLD_FIELD_DISTANCE} m`);
      if (rounded >= 16 && rounded < WORLD_FIELD_DISTANCE) {
        store.getState().setObjective("Field ahead. Keep walking together.");
      }
    }
    if (!done.current && playerPosition.z < -36) {
      done.current = true;
      store.getState().goToStage("shop", [0, 1.2, 10]);
    }
  });

  const treeSpots = useMemo(
    () => Array.from({ length: 14 }, (_, index) => [
      (index % 2 === 0 ? -1 : 1) * (6 + (index % 3) * 2.4),
      4 - index * 3.1,
    ] as const),
    [],
  );

  return (
    <>
      <Ground size={[26, 60]} color="#69b455" position={[0, 0, -16]} />
      <Block size={[4.4, 0.08, 52]} color="#c9a06b" position={[0, 0.04, -16]} />
      <Block size={[18, 0.09, 10]} color="#4da34d" position={[0, 0.045, -40]} />
      <Trees spots={treeSpots} />
      <SignPost position={[3.2, 0, 2]} />
      <BoundaryWalls halfExtent={13} halfExtentZ={30} centerZ={-16} />
      <Block size={[26, 4, 1]} color="#5da34f" position={[0, 2, 10]} />
    </>
  );
}

/* ---------------- Pet shop: elephant free, 7 pets to buy ---------------- */
const SHOP_PENS: ReadonlyArray<{ pet: PetId | "elephant"; x: number; z: number }> = [
  { pet: "elephant", x: -7.5, z: -4 }, { pet: "cat", x: -2.5, z: -4 },
  { pet: "dog", x: 2.5, z: -4 }, { pet: "owl", x: 7.5, z: -4 },
  { pet: "penguin", x: -7.5, z: 3.5 }, { pet: "fish", x: -2.5, z: 3.5 },
  { pet: "coati", x: 2.5, z: 3.5 }, { pet: "dragon", x: 7.5, z: 3.5 },
];

export function ShopStage() {
  const save = useGameStore((state) => state.save);
  const [interactSignal, setInteractSignal] = useState(0);

  useEffect(() => {
    store.getState().setObjective(
      save.owned
        ? "Buy pets with your money, then go to the field door."
        : "Walk in front of the elephant and tap USE. It is free.",
    );
  }, [save.owned]);

  const items = useMemo<Interactable[]>(() => {
    const list: Interactable[] = SHOP_PENS.map((pen) => {
      const isElephant = pen.pet === "elephant";
      const petId = isElephant ? null : (pen.pet as PetId);
      const ownedPet = isElephant ? save.owned : save.pets.includes(petId as PetId);
      const price = isElephant ? 0 : PET_PRICES[petId as PetId];
      const label = isElephant ? "Elephant" : PET_LABELS[petId as PetId];
      return {
        id: `pen-${pen.pet}`,
        label: ownedPet ? `${label}: Owned` : `${label} $${price}`,
        position: [pen.x, 0, pen.z + 1.6] as const,
        radius: INTERACT_RADIUS,
        onUse: () => {
          const state = store.getState();
          setInteractSignal((value) => value + 1);
          if (ownedPet) {
            state.showToast(`${label} is already your friend.`);
            return;
          }
          if (state.save.money < price) {
            state.showToast(`You need $${price} for the ${label.toLowerCase()}. You have $${state.save.money}. Win fights to earn more.`);
            return;
          }
          if (isElephant) {
            state.patchSave({ owned: true });
            state.showToast("The elephant is your friend now. Best friends win together.");
          } else {
            state.patchSave({
              money: state.save.money - price,
              pets: [...state.save.pets, petId as PetId],
            });
            state.showToast(`${label} joins the team for $${price}.`);
          }
        },
      };
    });
    list.push({
      id: "shop-field-door",
      label: save.owned ? "Go to the field" : "Adopt the elephant first",
      position: [0, 0, -9.5] as const,
      radius: INTERACT_RADIUS,
      onUse: () => {
        const state = store.getState();
        if (!state.save.owned) {
          state.showToast("Adopt the free elephant first. Walk in front of it and tap USE.");
          return;
        }
        state.goToStage("fight", [0, 1.2, 9], 0);
      },
    });
    list.push({
      id: "shop-home-door",
      label: "Go home",
      position: [0, 0, 10.5] as const,
      radius: INTERACT_RADIUS,
      onUse: () => store.getState().goToStage("home", [0, 1.2, 9]),
    });
    return list;
  }, [save.owned, save.pets, save.money]);

  return (
    <>
      <Ground size={[26, 26]} color="#d9c8a9" />
      <Block size={[26, 5, 0.6]} color="#a9714b" position={[0, 2.5, -11]} />
      <Block size={[3.4, 4.2, 0.3]} color="#4da34d" position={[0, 2.1, -10.6]} />
      <SignPost position={[3, 0, -9]} color="#4da34d" />
      {SHOP_PENS.map((pen) => {
        const isElephant = pen.pet === "elephant";
        const url = isElephant ? MODEL_PATHS.elephant : MODEL_PATHS[pen.pet as PetId];
        const height = isElephant ? ELEPHANT_HEIGHT_METERS : PET_HEIGHTS[pen.pet as PetId];
        return (
          <group key={pen.pet} position={[pen.x, 0, pen.z]}>
            <Block size={[4.2, 0.5, 0.25]} color="#8a5a33" position={[0, 0.25, 1.9]} />
            <RigidBody type="fixed" colliders={false} position={[0, 0.7, 0]}>
              <CapsuleCollider args={[0.45, isElephant ? 0.75 : 0.4]} />
            </RigidBody>
            {pen.pet === "coati" || pen.pet === "dragon" ? (
              <ProceduralPet pet={pen.pet} walking={false} />
            ) : (
              <AnimalModel url={url} heightMeters={height} walking={false} interactSignal={interactSignal} />
            )}
          </group>
        );
      })}
      <BoundaryWalls halfExtent={12.5} />
      <Interactables items={items} />
    </>
  );
}

/* ---------------- Fight: first-person spray vs monsters ---------------- */
const MONSTER_COLORS = ["#8e6cc8", "#57b368", "#f2994a", "#4a90d9", "#ef7aa8", "#e05252"];

interface Spike { id: number; from: THREE.Vector3; velocity: THREE.Vector3; bornAt: number }

export function FightStage() {
  const round = useGameStore((state) => state.save.round);
  const maxHp = Math.min(7, 3 + round);
  const [monsterIndex, setMonsterIndex] = useState(0);
  const [hp, setHp] = useState(maxHp);
  const [hearts, setHeartsLocal] = useState(PLAYER_HEARTS);
  const monster = useRef<THREE.Group>(null);
  const monsterPos = useRef(new THREE.Vector3(0, 0, -8));
  const spikes = useRef<Spike[]>([]);
  const [, setSpikeTick] = useState(0);
  const nextSpikeAt = useRef(2.5);
  const sprayCooldown = useRef(0);
  const won = useRef(false);

  useEffect(() => {
    store.getState().setHearts(PLAYER_HEARTS);
    store.getState().setMonsterHp(maxHp, maxHp);
    store.getState().setObjective("Aim with drag, hold SPRAY. Move to dodge the spikes.");
    store.getState().setCounterLabel(`Monster 1 of ${MONSTERS_PER_FIGHT}`);
     
  }, []);

  const hurtPlayer = () => {
    const next = hearts - 1;
    setHeartsLocal(next);
    store.getState().setHearts(Math.max(0, next));
    if (next <= 0) {
      store.getState().showToast("The monsters win this time. Friends try again together.");
      store.getState().goToStage("home", [0, 1.2, 9]);
    } else {
      store.getState().showToast("Ouch. Keep moving, dodge the spikes.");
    }
  };

  const hitMonster = () => {
    const nextHp = hp - 1;
    setHp(nextHp);
    store.getState().setMonsterHp(Math.max(0, nextHp), maxHp);
    if (nextHp > 0) return;
    const reward = FIGHT_REWARDS[Math.min(round, FIGHT_REWARDS.length - 1)] ?? 5;
    const state = store.getState();
    state.patchSave({ money: state.save.money + reward });
    if (monsterIndex + 1 >= MONSTERS_PER_FIGHT) {
      if (won.current) return;
      won.current = true;
      state.patchSave({ round: round + 1, wonOnce: true });
      state.showToast(`You win. Earned $${reward}. Best friends win together.`);
      state.goToStage("home", [0, 1.2, 9]);
    } else {
      const nextIndex = monsterIndex + 1;
      setMonsterIndex(nextIndex);
      setHp(maxHp);
      state.setMonsterHp(maxHp, maxHp);
      state.setCounterLabel(`Monster ${nextIndex + 1} of ${MONSTERS_PER_FIGHT}`);
      state.showToast(`Monster down. Earned $${reward}.`);
      monsterPos.current.set((nextIndex - 1) * 6, 0, -9);
    }
  };

  useFrame(({ clock }, delta) => {
    const now = clock.elapsedTime;
    // Monster strafes and creeps toward the player.
    if (monster.current) {
      monsterPos.current.x += Math.sin(now * (0.9 + round * 0.12)) * delta * 2.4;
      monsterPos.current.x = THREE.MathUtils.clamp(monsterPos.current.x, -7, 7);
      monster.current.position.copy(monsterPos.current);
      monster.current.position.y = Math.abs(Math.sin(now * 3)) * 0.18;
      monster.current.rotation.y = Math.atan2(
        playerPosition.x - monsterPos.current.x,
        playerPosition.z - monsterPos.current.z,
      );
    }
    // Spikes: telegraphed volley, dodge by moving (x and z both count).
    if (now > nextSpikeAt.current) {
      nextSpikeAt.current = now + Math.max(1.5, 2.8 - round * 0.22);
      const from = monsterPos.current.clone().add(new THREE.Vector3(0, 1.6, 0));
      const target = new THREE.Vector3(playerPosition.x, 1, playerPosition.z);
      const velocity = target.sub(from).normalize().multiplyScalar(8.5);
      spikes.current = [...spikes.current, { id: now, from, velocity, bornAt: now }];
      setSpikeTick((value) => value + 1);
    }
    let spikesChanged = false;
    spikes.current = spikes.current.filter((spike) => {
      spike.from.addScaledVector(spike.velocity, delta);
      const hit = spike.from.distanceTo(new THREE.Vector3(playerPosition.x, 1, playerPosition.z)) < 0.75;
      if (hit) hurtPlayer();
      const expired = now - spike.bornAt > 3.2 || spike.from.y < 0;
      if (hit || expired) spikesChanged = true;
      return !hit && !expired;
    });
    if (spikesChanged) setSpikeTick((value) => value + 1);
    // Spray: hold SPRAY, generous kid aim assist toward crosshair.
    sprayCooldown.current -= delta;
    if (input.sprayHeld && sprayCooldown.current <= 0) {
      sprayCooldown.current = 0.34;
      const toMonster = monsterPos.current.clone().sub(
        new THREE.Vector3(playerPosition.x, 0, playerPosition.z),
      );
      const aim = new THREE.Vector3(-Math.sin(input.cameraYaw), 0, -Math.cos(input.cameraYaw));
      const angle = aim.angleTo(toMonster.clone().setY(0).normalize());
      if (angle < 0.9 && toMonster.length() < 24) hitMonster(); // wide kid aim assist
    }
  });

  return (
    <>
      <Ground size={[30, 30]} color="#3f9e4d" />
      <Block size={[30, 0.06, 0.35]} color="#ffffff" position={[0, 0.03, 0]} />
      <Block size={[0.35, 0.06, 30]} color="#ffffff" position={[0, 0.03, 0]} />
      <Block size={[30, 2.2, 0.6]} color="#38618c" position={[0, 1.1, -14]} />
      <Block size={[30, 2.2, 0.6]} color="#38618c" position={[0, 1.1, 14]} />
      <group ref={monster} position={[0, 0, -8]}>
        <Model url={MODEL_PATHS.monster} heightMeters={2.1} sway />
        <mesh position={[0, 2.45, 0]}>
          <sphereGeometry args={[0.3, 16, 16]} />
          <meshStandardMaterial color={MONSTER_COLORS[monsterIndex % MONSTER_COLORS.length] ?? "#8e6cc8"} emissive={MONSTER_COLORS[monsterIndex % MONSTER_COLORS.length] ?? "#8e6cc8"} emissiveIntensity={0.4} />
        </mesh>
      </group>
      {spikes.current.map((spike) => (
        <mesh key={spike.id} position={[spike.from.x, spike.from.y, spike.from.z]}>
          <coneGeometry args={[0.16, 0.7, 8]} />
          <meshStandardMaterial color="#e05252" emissive="#e05252" emissiveIntensity={0.5} />
        </mesh>
      ))}
      <SprayStream target={monsterPos} targetHeight={1.4} />
      <BoundaryWalls halfExtent={13.5} />
    </>
  );
}

/* ---------------- Home: house, land, pond boat, bank gate ---------------- */
export function HomeStage() {
  const save = useGameStore((state) => state.save);

  useEffect(() => {
    store.getState().setObjective(
      save.land >= LAND_MAX
        ? "All land is yours. Tap Bank or Keep fighting monsters below."
        : "Tap Keep fighting monsters below to earn money.",
    );
    store.getState().setCounterLabel(`Land ${save.land} of ${LAND_MAX}`);
  }, [save.land]);

  const items = useMemo<Interactable[]>(() => [
    {
      id: "home-inside", label: "Go inside", position: [0, 0, -3.4] as const, radius: INTERACT_RADIUS,
      onUse: () => store.getState().goToStage("inside", [0, 1.2, 6]),
    },
    {
      id: "home-shop", label: "Pet shop", position: [-9, 0, 8] as const, radius: INTERACT_RADIUS,
      onUse: () => store.getState().goToStage("shop", [0, 1.2, 10]),
    },
    {
      id: "home-bank",
      label: save.land >= LAND_MAX ? "Go to the bank" : `Bank locked: buy all ${LAND_MAX} land first`,
      position: [9.5, 0, -8] as const, radius: INTERACT_RADIUS,
      onUse: () => {
        const state = store.getState();
        if (state.save.land < LAND_MAX) {
          state.showToast(`The bank opens after all ${LAND_MAX} land. You have ${state.save.land}.`);
          return;
        }
        state.goToStage("bank", [0, 1.2, 10], 0);
      },
    },
    {
      id: "home-boat",
      label: save.ch2Unlocked ? "Sail to Chapter 2 island" : "Locked boat - golden keyhole",
      position: [7.6, 0, 7.6] as const, radius: 3.8,
      onUse: () => {
        const state = store.getState();
        if (!state.save.ch2Unlocked) {
          state.showToast("Open the bank vault to get the golden key.");
          return;
        }
        state.goToStage("island", [0, 1.2, 14]);
      },
    },
  ], [save.land, save.ch2Unlocked]);

  return (
    <>
      <Ground size={[30, 30]} color="#69b455" />
      <Model url={MODEL_PATHS.house} heightMeters={5.2} position={[0, 0, -7]} />
      <Block size={[3.2, 3.4, 0.3]} color="#7a4a28" position={[0, 1.7, -4.2]} />
      <Trees spots={[[-10, -6], [11, -3], [-11, 4], [4, -11]]} />
      {/* pond + dock + sailboat */}
      <mesh position={[8.5, 0.06, 8.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[4.2, 32]} />
        <meshStandardMaterial color="#35b6c9" roughness={0.15} metalness={0.1} />
      </mesh>
      <Block size={[1.4, 0.25, 4.4]} color="#8a5a33" position={[6.4, 0.3, 6.4]} rotationY={Math.PI / 4} />
      <group position={[8.6, 0.25, 8.6]} rotation={[0, Math.PI / 4, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.3, 0.55, 3]} />
          <meshStandardMaterial color="#a9714b" roughness={0.8} />
        </mesh>
        <mesh castShadow position={[0, 1.5, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 2.6, 8]} />
          <meshStandardMaterial color="#6b4423" />
        </mesh>
        <mesh castShadow position={[0.45, 1.6, 0]}>
          <boxGeometry args={[0.04, 1.9, 1.15]} />
          <meshStandardMaterial color="#ffffff" side={THREE.DoubleSide} />
        </mesh>
        {!save.ch2Unlocked && (
          <mesh position={[0, 1, 1.7]}>
            <torusGeometry args={[0.34, 0.1, 10, 20]} />
            <meshStandardMaterial color="#d9a441" metalness={0.8} roughness={0.3} />
          </mesh>
        )}
      </group>
      {/* Bank building so the bank spot reads from across home
          (was a bare signpost in the far corner, Bujji could not
          find it). Gold door when open, grey when land is short. */}
      <group position={[9.5, 0, -11]}>
        <Block size={[5.6, 4.4, 0.7]} color="#e8e0cc" position={[0, 2.2, 0]} />
        <Block size={[6.2, 0.55, 1.1]} color="#5a4a7a" position={[0, 4.65, 0]} />
        <Block size={[2, 3.2, 0.25]} color={save.land >= LAND_MAX ? "#d9a441" : "#8a8f96"} position={[0, 1.6, 0.45]} />
        {[-2.2, -0.75, 0.75, 2.2].map((columnX) => (
          <mesh key={columnX} castShadow position={[columnX, 1.9, 0.75]}>
            <cylinderGeometry args={[0.24, 0.24, 3.8, 12]} />
            <meshStandardMaterial color="#f4ecd8" roughness={0.6} />
          </mesh>
        ))}
      </group>
      <BoundaryWalls halfExtent={14} />
      <Interactables items={items} />
    </>
  );
}

/* ---------------- Inside: map, buy land ---------------- */
export function InsideStage() {
  const save = useGameStore((state) => state.save);
  const nextPrice = save.land < LAND_MAX ? (LAND_PRICES[save.land - 1] ?? null) : null;

  useEffect(() => {
    store.getState().setObjective(
      nextPrice === null
        ? "OUR LAND is all yours. The bank is open."
        : `OUR LAND ${save.land} of ${LAND_MAX}. Next land costs $${nextPrice}.`,
    );
    store.getState().setCounterLabel(`Land ${save.land} of ${LAND_MAX}`);
  }, [save.land, nextPrice]);

  const items = useMemo<Interactable[]>(() => [
    {
      id: "inside-map",
      label: nextPrice === null ? "Map: all land yours" : `Buy land for $${nextPrice}`,
      position: [0, 0, -5.4] as const, radius: INTERACT_RADIUS,
      onUse: () => {
        const state = store.getState();
        if (nextPrice === null) {
          state.showToast("All 6 land pieces are yours. Go to the bank.");
          return;
        }
        if (state.save.money < nextPrice) {
          state.showToast(`You need $${nextPrice} for land. You have $${state.save.money}. Win fights and sell the win.`);
          return;
        }
        const land = state.save.land + 1;
        state.patchSave({ money: state.save.money - nextPrice, land });
        state.showToast(land >= LAND_MAX ? "All land is yours. The bank is open." : `Land ${land} of ${LAND_MAX} is yours.`);
      },
    },
    {
      id: "inside-out", label: "Go outside", position: [0, 0, 7.4] as const, radius: INTERACT_RADIUS,
      onUse: () => store.getState().goToStage("home", [0, 1.2, 2]),
    },
  ], [nextPrice]);

  return (
    <>
      <Ground size={[18, 18]} color="#c9a06b" />
      <WallRun from={[-8, -8]} to={[8, -8]} color="#e8dcc8" />
      <WallRun from={[-8, 8]} to={[8, 8]} color="#e8dcc8" />
      <WallRun from={[-8, -8]} to={[-8, 8]} color="#e8dcc8" />
      <WallRun from={[8, -8]} to={[8, 8]} color="#e8dcc8" />
      {/* land map on the wall: green ours, grey monster land */}
      <group position={[0, 2.1, -7.7]}>
        {Array.from({ length: LAND_MAX }, (_, index) => (
          <mesh key={index} position={[(index - 2.5) * 1.25, 0, 0]}>
            <boxGeometry args={[1.1, 1.5, 0.08]} />
            <meshStandardMaterial color={index < save.land ? "#4da34d" : "#8a8f96"} roughness={0.7} />
          </mesh>
        ))}
      </group>
      <Block size={[3.4, 0.9, 1.2]} color="#38618c" position={[-4.5, 0.45, 2]} />
      <Block size={[2.6, 0.12, 1.8]} color="#b03a3a" position={[3.5, 0.06, 3]} />
      <BoundaryWalls halfExtent={8.4} />
      <Interactables items={items} />
    </>
  );
}

/* ---------------- Bank: rooms, items, closet, police, vault ---------------- */
export function BankStage() {
  const save = useGameStore((state) => state.save);
  const [hiding, setHiding] = useState(false);
  const [chaseSeconds, setChaseSeconds] = useState<number | null>(null);
  const police = useRef<THREE.Group>(null);
  const policePos = useRef(new THREE.Vector3(-6, 0, -2));
  const caughtCooldown = useRef(0);

  useEffect(() => {
    store.getState().setObjective(
      save.bankLooted
        ? "Vault opened. Sail to Chapter 2 from home."
        : "Find the key, box and tools. Hide in the closet from police.",
    );
    store.getState().setCounterLabel(
      `Key ${save.bankKey ? "yes" : "no"} · Box ${save.bankBox ? "yes" : "no"} · Tools ${save.bankTools ? "yes" : "no"}`,
    );
  }, [save.bankKey, save.bankBox, save.bankTools, save.bankLooted]);

  useFrame(({ clock }, delta) => {
    const now = clock.elapsedTime;
    // Police patrols the hallway; seeing you starts the escape timer.
    policePos.current.x = Math.sin(now * 0.45) * 6.5;
    if (police.current) {
      police.current.position.copy(policePos.current);
      police.current.rotation.y = Math.cos(now * 0.45) > 0 ? Math.PI / 2 : -Math.PI / 2;
    }
    const seen = !hiding && distanceToPlayer(policePos.current.x, policePos.current.z) < 5.2
      && Math.abs(playerPosition.z - policePos.current.z) < 4.5;
    if (seen && chaseSeconds === null && now > caughtCooldown.current) {
      setChaseSeconds(POLICE_ESCAPE_SECONDS);
      store.getState().showToast("Police saw you. Run to another room or hide in the closet.");
    }
    if (chaseSeconds !== null) {
      const safe = hiding || Math.abs(playerPosition.z - policePos.current.z) > 6.5;
      if (safe) {
        setChaseSeconds(null);
        store.getState().showToast("You escaped. Quiet now.");
      } else {
        const next = chaseSeconds - delta;
        if (next <= 0) {
          setChaseSeconds(null);
          caughtCooldown.current = now + 4;
          const state = store.getState();
          state.patchSave({ money: Math.max(0, state.save.money - POLICE_CATCH_PENALTY) });
          state.showToast(`Caught. You lose $${POLICE_CATCH_PENALTY} and go home.`);
          state.goToStage("home", [0, 1.2, 9]);
        } else {
          setChaseSeconds(next);
          store.getState().setCounterLabel(`Escape in ${Math.ceil(next)}`);
        }
      }
    }
  });

  const items = useMemo<Interactable[]>(() => [
    {
      id: "bank-key", label: save.bankKey ? "Office plant: key taken" : "Search office plant",
      position: [-7, 0, 4.6] as const, radius: INTERACT_RADIUS,
      onUse: () => {
        const state = store.getState();
        if (state.save.bankKey) return;
        state.patchSave({ bankKey: true });
        state.showToast("Found the vault key in the office plant.");
      },
    },
    {
      id: "bank-box", label: save.bankBox ? "Storage cabinet: box taken" : "Search storage cabinet",
      position: [7, 0, 4.6] as const, radius: INTERACT_RADIUS,
      onUse: () => {
        const state = store.getState();
        if (state.save.bankBox) return;
        state.patchSave({ bankBox: true });
        state.showToast("Found the box in the storage cabinet.");
      },
    },
    {
      id: "bank-tools", label: save.bankTools ? "Toolbox: tools taken" : "Search hallway toolbox",
      position: [5.5, 0, -1.5] as const, radius: INTERACT_RADIUS,
      onUse: () => {
        const state = store.getState();
        if (state.save.bankTools) return;
        state.patchSave({ bankTools: true });
        state.showToast("Found the tools in the hallway toolbox.");
      },
    },
    {
      id: "bank-closet", label: hiding ? "Leave closet" : "Hide in closet",
      position: [-5.5, 0, -1.5] as const, radius: INTERACT_RADIUS,
      onUse: () => {
        setHiding((value) => !value);
        store.getState().showToast(hiding ? "Out of the closet." : "Hiding in the closet. Police cannot see you.");
      },
    },
    {
      id: "bank-vault",
      label: save.bankLooted ? "Vault: opened" : "Open the vault",
      position: [0, 0, -8.6] as const, radius: 3.8,
      onUse: () => {
        const state = store.getState();
        if (state.save.bankLooted) {
          state.showToast("The golden key is yours. Sail from home to Chapter 2 island.");
          return;
        }
        const missing = [
          state.save.bankKey ? null : "key",
          state.save.bankBox ? null : "box",
          state.save.bankTools ? null : "tools",
        ].filter(Boolean);
        if (missing.length > 0) {
          state.showToast(`The vault needs: ${missing.join(", ")}.`);
          return;
        }
        state.patchSave({
          bankLooted: true, ch2Unlocked: true,
          money: state.save.money + BANK_VAULT_LOOT,
        });
        state.showToast(`Vault open. $${BANK_VAULT_LOOT} and the golden key. Chapter 2 is unlocked. Sail from home.`);
      },
    },
    {
      id: "bank-exit", label: "Leave bank", position: [0, 0, 10.5] as const, radius: INTERACT_RADIUS,
      onUse: () => store.getState().goToStage("home", [6, 1.2, -4]),
    },
  ], [save.bankKey, save.bankBox, save.bankTools, save.bankLooted, hiding]);

  return (
    <>
      <Ground size={[22, 26]} color="#cfc8ba" />
      <WallRun from={[-10, -12]} to={[10, -12]} height={4.4} color="#e6dfd2" />
      <WallRun from={[-10, 12]} to={[10, 12]} height={4.4} color="#e6dfd2" />
      <WallRun from={[-10, -12]} to={[-10, 12]} height={4.4} color="#e6dfd2" />
      <WallRun from={[10, -12]} to={[10, 12]} height={4.4} color="#e6dfd2" />
      <WallRun from={[-10, 1.5]} to={[-2.2, 1.5]} height={3.6} color="#d8cfc0" />
      <WallRun from={[2.2, 1.5]} to={[10, 1.5]} height={3.6} color="#d8cfc0" />
      <WallRun from={[-10, -5]} to={[-2.2, -5]} height={3.6} color="#d8cfc0" />
      <WallRun from={[2.2, -5]} to={[10, -5]} height={3.6} color="#d8cfc0" />
      <Model url={MODEL_PATHS.vault} heightMeters={3.4} position={[0, 0, -10.8]} />
      <Block size={[1.6, 1.1, 1.6]} color="#4da34d" position={[-7, 0.55, 6]} />
      <Block size={[2.2, 2.2, 0.8]} color="#8a5a33" position={[7, 1.1, 6]} />
      <Block size={[1.3, 0.7, 0.8]} color="#b03a3a" position={[5.5, 0.35, -2.6]} />
      <Block size={[1.6, 2.6, 1]} color="#5a4a7a" position={[-5.5, 1.3, -2.8]} />
      <group ref={police} position={[-6, 0, -2]}>
        <Model url={MODEL_PATHS.police} heightMeters={1.75} sway />
      </group>
      <BoundaryWalls halfExtent={10.5} halfExtentZ={12.5} />
      <Interactables items={items} />
    </>
  );
}
