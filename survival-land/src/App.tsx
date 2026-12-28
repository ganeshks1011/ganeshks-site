import { useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Physics, RigidBody, CuboidCollider } from "@react-three/rapier";
import { Group, Vector3 } from "three";
import {
  BUILD_VERSION, OBJECTIVES, input, loadSave, storeSave, world,
  type SaveState, type Step,
} from "./game";
import {
  AnnaMonster, CarModel, Coconut, Diamond, Dino, House, PalmTree,
  Person, PlaneModel, Sign,
} from "./scenery";
import {
  DAY_SECONDS, NIGHT_SECONDS, dawnClock, formatMinutes,
  sleepEvent, tickClock, type ClockState,
} from "./daynight";

const SPAWNS: Record<Step, [number, number, number]> = {
  airport: [0, 0, 14], plane: [0, 3, 12], swim: [0, 0, 25],
  survive: [0, 0, 11], clarkWalk: [0, 0, -6], tour: [0, 0, 5.5],
  annaMonster: [0, 0, 3], annaSister: [0, 0, 10], maze: [0, 0, 17],
  diamond: [0, 0, -19], car: [0, 0, 14], home: [0, 0, 5], done: [0, 0, 5],
};
const COCONUTS: [number, number][] = [[-6, -2], [6, -4], [-3, 5], [8, 3], [0, -9], [-9, 4]];
const MAZE_PATH: [number, number][] = [[0, 14], [0, 6], [-8, 6], [-8, -4], [8, -4], [8, -14], [0, -14], [0, -21]];
// Night monsters (Bujji: "monsters surround me", "more and more"):
// exactly 3, never more; spawn far north, slow, keep to the north side
// so the south escape gap to fire/mat is always open; safe light zone
// around fire + mat is monster-proof.
const MONSTER_COUNT = 3;
const MONSTER_SPAWNS: [number, number][] = [[-14, -14], [0, -16], [14, -14]];
const MONSTER_SLOTS: [number, number][] = [[-5, -5], [0, -6.5], [5, -5]];
const MONSTER_SPEED = 1.15;
const SAFE_SPOTS: [number, number][] = [[-5, 7], [5, 6]];
const SAFE_RADIUS = 5.2;

interface Meters { health: number; stamina: number; food: number }

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
function dist2d(ax: number, az: number, bx: number, bz: number): number {
  return Math.hypot(ax - bx, az - bz);
}

export function App() {
  const [save, setSave] = useState<SaveState>(() => loadSave());
  const [started, setStarted] = useState(false);
  const [showChapters, setShowChapters] = useState(false);
  const [banner, setBanner] = useState("");
  const [meters, setMeters] = useState<Meters>({ health: 100, stamina: 100, food: 80 });
  const [tourPhase, setTourPhase] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const [part1Done, setPart1Done] = useState(false);
  const [clock, setClock] = useState<ClockState>(() => dawnClock());
  const [clarkArrived, setClarkArrived] = useState(false);
  const [guideAngle, setGuideAngle] = useState(0);
  const clockRef = useRef(clock); clockRef.current = clock;
  const dayRef = useRef(save.day); dayRef.current = save.day;
  const metersRef = useRef(meters); metersRef.current = meters;
  const clarkRef = useRef(clarkArrived); clarkRef.current = clarkArrived;
  const bannerTimer = useRef<number>(0);
  const stepRef = useRef(save.step);
  stepRef.current = save.step;

  const say = useCallback((text: string, ms = 4200) => {
    setBanner(text);
    window.clearTimeout(bannerTimer.current);
    bannerTimer.current = window.setTimeout(() => setBanner(""), ms);
  }, []);

  const updateSave = useCallback((patch: Partial<SaveState>) => {
    setSave((prev) => {
      const next = { ...prev, ...patch, schemaVersion: 1 as const };
      storeSave(next);
      return next;
    });
  }, []);

  const go = useCallback((step: Step, message?: string) => {
    const [x, y, z] = SPAWNS[step];
    world.player = { x, y, z };
    world.speed = 0; world.heading = 0;
    input.cameraYaw = 0; input.cameraPitch = 0;
    input.moveX = 0; input.moveZ = 0; input.climbUpHeld = false; input.climbDownHeld = false; input.gasHeld = false;
    if (step === "tour") setTourPhase(0);
    if (step === "annaSister") setCountdown(5);
    updateSave(step === "done" ? { step, done: true } : { step });
    setBanner("");
    if (message) say(message);
  }, [say, updateSave]);

  // Night survived (slept or timer ended): dawn next day, or Clark swim.
  const lastAdvance = useRef(0);
  const advanceAfterNight = useCallback((slept: boolean) => {
    const now = Date.now();
    if (now - lastAdvance.current < 1200) return; // one night, one advance
    lastAdvance.current = now;
    if (sleepEvent(dayRef.current) === "clark") {
      clockRef.current = dawnClock(); setClock(dawnClock());
      go("clarkWalk", "5 days and 5 nights survived. Swim to Clark's house.");
    } else {
      const nextDay = dayRef.current + 1;
      dayRef.current = nextDay;
      updateSave({ day: nextDay, ateToday: false });
      clockRef.current = dawnClock(); setClock(dawnClock());
      setMeters((m) => ({ health: clamp(m.health + 18, 0, 100), stamina: 100, food: clamp(m.food - 10, 0, 100) }));
      say(slept ? `You slept safe. Day ${nextDay} of 5. Daytime ${formatMinutes(DAY_SECONDS)}.` : `Sun is up. Day ${nextDay} of 5. Daytime ${formatMinutes(DAY_SECONDS)}.`, 3500);
    }
  }, [go, say, updateSave]);
  const advanceRef = useRef(advanceAfterNight); advanceRef.current = advanceAfterNight;

  // Survival meters + day/night clock tick only on the island.
  // Paused while the Part 1 card is up so reading never costs daytime.
  useEffect(() => {
    if (!started || save.step !== "survive" || part1Done) return;
    const id = window.setInterval(() => {
      const night = clockRef.current.phase === "night";
      setMeters((m) => ({
        food: clamp(m.food - 0.35, 0, 100),
        stamina: clamp(m.stamina - (night ? 0.55 : 0.3), 0, 100),
        health: clamp(m.health - (m.food < 20 ? 0.5 : 0), 5, 100),
      }));
      const result = tickClock(clockRef.current, dayRef.current);
      clockRef.current = result.clock; setClock(result.clock);
      if (result.event === "nightFalls") {
        say(`Night ${dayRef.current} of 5. Night lasts ${formatMinutes(NIGHT_SECONDS)}. Monsters come out. Stay by the fire or sleep on the mat.`, 4000);
      } else if (result.event === "dawn" || result.event === "clark") {
        advanceRef.current(false);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, save.step, part1Done, say]);

  // Guide arrow: night -> sleep mat, Clark swim -> house. Relative to look.
  useEffect(() => {
    if (!started || (save.step !== "survive" && save.step !== "clarkWalk")) return;
    const id = window.setInterval(() => {
      const target = save.step === "clarkWalk" ? { x: 0, z: -22.6 } : { x: 5, z: 6 };
      const worldAngle = Math.atan2(target.x - world.player.x, -(target.z - world.player.z));
      setGuideAngle(worldAngle + input.cameraYaw);
    }, 200);
    return () => window.clearInterval(id);
  }, [started, save.step]);

  // Anna drives us back: 5 second wait, then the diamond secret + maze.
  useEffect(() => {
    if (!started || save.step !== "annaSister") return;
    if (countdown <= 0) {
      say("Anna: Secret. Earth's diamond is hidden here since 1885. Follow me through the maze.", 6000);
      go("maze");
      return;
    }
    const id = window.setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(id);
  }, [started, save.step, countdown, go, say]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code === "KeyW" || e.code === "ArrowUp") input.moveZ = 1;
      if (e.code === "KeyS" || e.code === "ArrowDown") input.moveZ = -1;
      if (e.code === "KeyA" || e.code === "ArrowLeft") input.moveX = -1;
      if (e.code === "KeyD" || e.code === "ArrowRight") input.moveX = 1;
      if (e.code === "Space") input.jumpQueued = true;
      if (e.code === "KeyE") input.useQueued = true;
      if (e.code === "KeyG") input.gasHeld = true;
      if (e.code === "KeyB") input.brakeHeld = true;
      if (e.code === "KeyR") input.reverseHeld = true;
    };
    const up = (e: KeyboardEvent) => {
      if (["KeyW", "KeyS", "ArrowUp", "ArrowDown"].includes(e.code)) input.moveZ = 0;
      if (["KeyA", "KeyD", "ArrowLeft", "ArrowRight"].includes(e.code)) input.moveX = 0;
      if (e.code === "KeyG") input.gasHeld = false;
      if (e.code === "KeyB") input.brakeHeld = false;
      if (e.code === "KeyR") input.reverseHeld = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, []);

  const objective = save.step === "survive"
    ? clock.phase === "day"
      ? `Day ${save.day} of 5 - Daytime ${formatMinutes(clock.secondsLeft)} left. ${save.ateToday ? "Explore before night" : "Eat a coconut"}`
      : `Night ${save.day} of 5 - Night ${formatMinutes(clock.secondsLeft)} left. Monsters out. Sleep on the mat`
    : save.step === "clarkWalk"
      ? clarkArrived ? "You made it. Clark's house. Tour is the next part" : "Swim to Clark's house"
    : save.step === "tour"
      ? ["Follow Clark to the kitchen", "Follow Clark to the living room", "Clark is cutting the apple"][tourPhase] ?? OBJECTIVES.tour
      : save.step === "annaSister"
        ? `Anna drives us back to the island. Wait ${countdown} seconds`
        : OBJECTIVES[save.step];

  useEffect(() => {
    const debugWindow = window as unknown as { __SL?: unknown };
    debugWindow.__SL = {
      getState: () => ({
        step: stepRef.current, objective,
        player: { ...world.player }, anna: { ...world.anna },
        speed: world.speed, started, cameraPitch: input.cameraPitch, cameraYaw: input.cameraYaw,
        moveX: input.moveX, moveZ: input.moveZ, gasHeld: input.gasHeld,
        day: dayRef.current, phase: clockRef.current.phase,
        secondsLeft: clockRef.current.secondsLeft,
        monsters: world.monsters.map((m) => ({ ...m })),
        meters: { ...metersRef.current }, clarkArrived: clarkRef.current,
      }),
      setClock: (phase: "day" | "night", secondsLeft: number) => {
        clockRef.current = { phase, secondsLeft }; setClock({ phase, secondsLeft });
      },
      setDay: (day: number) => { dayRef.current = day; updateSave({ day }); },
      goTo: (step: Step) => { setStarted(true); go(step); },
      start: () => setStarted(true),
    };
  }, [objective, started, go, updateSave]);

  const restart = () => {
    setMeters({ health: 100, stamina: 100, food: 80 });
    updateSave({ day: 1, ateToday: false, done: false });
    setClock(dawnClock()); setClarkArrived(false);
    setStarted(true);
    go("airport", "Airport. Go to Terminal 3.");
  };

  return (
    <div style={{ position: "fixed", inset: 0, overflow: "hidden", background: "#7dd3fc", fontFamily: "system-ui, sans-serif", touchAction: "none", userSelect: "none", WebkitUserSelect: "none" }}>
      <Canvas shadows dpr={[1, 1.5]} camera={{ fov: 68, near: 0.1, far: 500, position: [0, 2, 20] }}
        gl={{ antialias: true }} onCreated={({ gl }) => { gl.toneMappingExposure = 1.05; }}>
        <color attach="background" args={[save.step === "survive" && clock.phase === "night" ? "#172554"
          : save.step === "survive" && clock.phase === "day" && clock.secondsLeft <= 3 ? "#fb923c"
          : save.step === "tour" || save.step === "annaMonster" || save.step === "home" || save.step === "done" ? "#fde68a" : "#7dd3fc"]} />
        <fog attach="fog" args={[save.step === "survive" && clock.phase === "night" ? "#1e3a5f" : "#bae6fd", 60, 240]} />
        <hemisphereLight args={["#ffffff", "#86efac", save.step === "survive" && clock.phase === "night" ? 0.38 : 0.95]} />
        <directionalLight position={[30, 42, 18]} intensity={save.step === "survive" && clock.phase === "night" ? 0.55 : 2.1} castShadow
          shadow-mapSize={[1024, 1024]} shadow-camera-left={-45} shadow-camera-right={45}
          shadow-camera-top={45} shadow-camera-bottom={-45} />
        <Physics gravity={[0, -9.81, 0]}>
          <RigidBody type="fixed" colliders={false}>
            <CuboidCollider args={[200, 0.5, 200]} position={[0, -0.55, -40]} />
          </RigidBody>
          <Scene step={save.step} day={save.day} ateToday={save.ateToday} started={started}
            tourPhase={tourPhase} setTourPhase={setTourPhase} go={go} say={say}
            updateSave={updateSave} setMeters={setMeters} clock={clock}
            onSleep={() => advanceAfterNight(true)}
            onClarkArrive={() => setClarkArrived(true)}
            onArrive={() => { setClock(dawnClock()); setPart1Done(true); }} />
        </Physics>
      </Canvas>

      {started && (
        <>
          <div style={{ position: "absolute", top: 10, left: "50%", transform: "translateX(-50%)", maxWidth: "92vw", background: "rgba(20,83,45,.92)", color: "#fff", padding: "10px 18px", borderRadius: 16, fontSize: 20, fontWeight: 800, textAlign: "center", pointerEvents: "none", boxShadow: "0 4px 18px rgba(0,0,0,.25)" }}>
            {objective}
          </div>
          {save.step === "survive" && (
            <div style={{ position: "absolute", top: 66, left: 12, background: "rgba(255,255,255,.92)", borderRadius: 14, padding: "8px 12px", fontWeight: 800, color: "#14532d", pointerEvents: "none", width: 218 }}>
              <div data-testid="daynight-hud" style={{ fontSize: 17 }}>
                Day {save.day} of 5 / Night {save.day} of 5
              </div>
              <div data-testid="daytime-left">{clock.phase === "day" ? `Daytime now ${formatMinutes(clock.secondsLeft)} left` : `Daytime lasts ${formatMinutes(DAY_SECONDS)}`}</div>
              <div data-testid="night-left">{clock.phase === "night" ? `Night now ${formatMinutes(clock.secondsLeft)} left - monsters out` : `Night lasts ${formatMinutes(NIGHT_SECONDS)} - monsters come`}</div>
              <div data-testid="monster-count">{clock.phase === "night" ? "Monsters: 3 - stay in the light" : "Monsters at night: 3"}</div>
              <div style={{ height: 8, background: "#e7e5e4", borderRadius: 5, overflow: "hidden", marginTop: 5 }}>
                <div style={{ height: "100%", width: `${(clock.secondsLeft / (clock.phase === "day" ? DAY_SECONDS : NIGHT_SECONDS)) * 100}%`, background: clock.phase === "day" ? "#eab308" : "#6366f1" }} />
              </div>
              {(["health", "stamina", "food"] as const).map((key) => (
                <div key={key} style={{ marginTop: 5 }}>
                  <div style={{ fontSize: 13, textTransform: "capitalize" }}>{key} {Math.round(meters[key])}</div>
                  <div style={{ height: 10, background: "#e7e5e4", borderRadius: 6, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${meters[key]}%`, background: key === "health" ? "#22c55e" : key === "stamina" ? "#3b82f6" : "#f59e0b" }} />
                  </div>
                </div>
              ))}
            </div>
          )}
          {((save.step === "survive" && clock.phase === "night") || save.step === "clarkWalk") && (
            <div data-testid="guide-arrow" style={{ position: "absolute", top: 66, right: 12, width: 92, height: 92, borderRadius: "50%", background: "rgba(255,255,255,.94)", color: "#14532d", fontWeight: 900, pointerEvents: "none", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 16px rgba(0,0,0,.25)" }}>
              <div style={{ fontSize: 34, lineHeight: 1, transform: `rotate(${guideAngle}rad)` }}>↑</div>
              <div style={{ fontSize: 15 }}>{save.step === "clarkWalk" ? "CLARK" : "MAT"}</div>
            </div>
          )}
          {save.step === "car" && (
            <div style={{ position: "absolute", top: 66, right: 12, background: "rgba(255,255,255,.94)", borderRadius: 14, padding: "10px 14px", fontWeight: 800, color: "#14532d", pointerEvents: "none", textAlign: "center" }}>
              <div>MAP TO OUR HOUSE</div><div style={{ fontSize: 30, lineHeight: 1 }}>↑</div>
              <div>Straight ahead</div>
            </div>
          )}
          {banner && (
            <div style={{ position: "absolute", bottom: 128, left: "50%", transform: "translateX(-50%)", maxWidth: "88vw", background: "rgba(255,255,255,.96)", color: "#1c1917", padding: "12px 18px", borderRadius: 16, fontSize: 19, fontWeight: 750, textAlign: "center", pointerEvents: "none", boxShadow: "0 6px 24px rgba(0,0,0,.25)" }}>
              {banner}
            </div>
          )}
          <Controls step={save.step} />
        </>
      )}

      {!started && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(180deg, rgba(14,116,144,.25), rgba(20,83,45,.45))", padding: 16 }}>
          <div style={{ background: "rgba(255,255,255,.96)", borderRadius: 28, padding: "26px 30px", textAlign: "center", maxWidth: 560, width: "100%", boxShadow: "0 18px 50px rgba(0,0,0,.3)" }}>
            <div style={{ fontSize: 15, fontWeight: 900, letterSpacing: 3, color: "#15803d" }}>BUJJI AND COOKIE</div>
            <h1 style={{ margin: "4px 0 2px", fontSize: 54, lineHeight: 1, color: "#14532d" }}>SURVIVAL LAND</h1>
            <p style={{ margin: "8px 0 18px", fontSize: 19, color: "#44403c" }}>
              Part 1: Airport, pilot, dinosaur island, swim to Cider Island.
            </p>
            {!showChapters ? (<>
              <button onClick={() => { setStarted(true); go(save.step); }} style={bigButton("#16a34a")}>
                {save.step === "airport" && !save.done ? "Start Chapter 1" : "Keep playing"}
              </button>
              <button onClick={() => setShowChapters(true)} style={bigButton("#0ea5e9")}>Chapters</button>
              <button onClick={restart} style={{ background: "none", border: "none", color: "#78716c", fontSize: 16, fontWeight: 700, padding: 10, cursor: "pointer" }}>Restart Chapter 1</button>
            </>) : (<>
              <button onClick={() => { setStarted(true); go("airport"); }} style={bigButton("#16a34a")}>
                Chapter 1 Part 1: To Cider Island
              </button>
              <button disabled style={{ ...bigButton("#a8a29e"), opacity: 0.75 }}>
                Chapter 2: Park (locked, Bujji designs it)
              </button>
              <button onClick={() => setShowChapters(false)} style={bigButton("#0ea5e9")}>Back</button>
            </>)}
            <p style={{ margin: "16px 0 0", color: "#57534e", fontWeight: 650 }}>
              Make it an app: Share, then Add to Home Screen. (v{BUILD_VERSION})
            </p>
          </div>
        </div>
      )}

      {started && part1Done && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(20,83,45,.4)", padding: 16 }}>
          <div style={{ background: "#fff", borderRadius: 28, padding: 28, textAlign: "center", maxWidth: 520 }}>
            <h2 style={{ fontSize: 38, margin: "0 0 8px", color: "#14532d" }}>Part 1 done</h2>
            <p style={{ fontSize: 20 }}>You made it to Cider Island. Survive 5 days and 5 nights.</p>
            <p style={{ fontSize: 18 }}>Quick waiting. Daytime 0:15. Night 0:25, monsters come out. Eat a coconut, stay by the fire, sleep on the mat. After night 5, swim to Clark's house.</p>
            <button onClick={() => setPart1Done(false)} style={bigButton("#16a34a")}>Keep exploring</button>
          </div>
        </div>
      )}
      {started && save.step === "done" && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(20,83,45,.45)", padding: 16 }}>
          <div style={{ background: "#fff", borderRadius: 28, padding: 28, textAlign: "center", maxWidth: 520 }}>
            <h2 style={{ fontSize: 40, margin: "0 0 8px", color: "#14532d" }}>Chapter 1 done</h2>
            <p style={{ fontSize: 20 }}>Mom says: park tomorrow. Sleep now.</p>
            <p style={{ fontSize: 20, fontWeight: 800 }}>Chapter 2: Park (locked, Bujji designs it)</p>
            <button onClick={restart} style={bigButton("#16a34a")}>Play Chapter 1 again</button>
          </div>
        </div>
      )}
    </div>
  );
}

function bigButton(color: string): React.CSSProperties {
  return {
    display: "block", width: "100%", margin: "10px 0", padding: "16px 20px",
    fontSize: 23, fontWeight: 900, color: "#fff", background: color,
    border: "none", borderRadius: 18, cursor: "pointer", minHeight: 64,
  };
}

// Raw-touch joystick + big buttons (newest touch wins, tracked by id).
function Controls({ step }: { step: Step }) {
  const joyId = useRef<number | null>(null);
  const joyCenter = useRef({ x: 0, y: 0 });
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const lookId = useRef<number | null>(null);
  const lookLast = useRef({ x: 0, y: 0 });

  const joyStart = (e: React.TouchEvent) => {
    const t = e.changedTouches[0]; if (!t) return;
    joyId.current = t.identifier;
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    joyCenter.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    joyMove(e);
  };
  const joyMove = (e: React.TouchEvent) => {
    for (const t of Array.from(e.changedTouches)) {
      if (t.identifier !== joyId.current) continue;
        const dx = clamp((t.clientX - joyCenter.current.x) / 52, -1, 1);
      const dy = clamp((t.clientY - joyCenter.current.y) / 52, -1, 1);
      input.moveX = Math.abs(dx) < 0.08 ? 0 : dx;
      input.moveZ = Math.abs(dy) < 0.08 ? 0 : -dy;
      setKnob({ x: dx * 36, y: dy * 36 });
    }
  };
  const joyEnd = (e: React.TouchEvent) => {
    for (const t of Array.from(e.changedTouches)) {
      if (t.identifier !== joyId.current) continue;
      joyId.current = null; input.moveX = 0; input.moveZ = 0; setKnob({ x: 0, y: 0 });
    }
  };
  const lookStart = (e: React.TouchEvent) => {
    const t = e.changedTouches[0]; if (!t) return;
    lookId.current = t.identifier; lookLast.current = { x: t.clientX, y: t.clientY };
  };
  const lookMove = (e: React.TouchEvent) => {
    for (const t of Array.from(e.changedTouches)) {
      if (t.identifier !== lookId.current) continue;
      input.cameraYaw -= (t.clientX - lookLast.current.x) * 0.005;
      input.cameraPitch = clamp(input.cameraPitch - (t.clientY - lookLast.current.y) * 0.004, -0.7, 0.7);
      lookLast.current = { x: t.clientX, y: t.clientY };
    }
  };
  const lookEnd = (e: React.TouchEvent) => {
    for (const t of Array.from(e.changedTouches)) if (t.identifier === lookId.current) lookId.current = null;
  };

  const hold = (set: (v: boolean) => void) => ({
    onTouchStart: () => { set(true); },
    onTouchEnd: () => { set(false); },
    onTouchCancel: () => set(false),
    onMouseDown: () => set(true), onMouseUp: () => set(false), onMouseLeave: () => set(false),
  });
  const lastTouchTap = useRef(0);
  const tap = (fn: () => void) => ({
    onTouchStart: () => { lastTouchTap.current = Date.now(); fn(); },
    onMouseDown: () => { if (Date.now() - lastTouchTap.current > 3000) fn(); },
  });
  const btn = (color: string): React.CSSProperties => ({
    width: 98, height: 98, borderRadius: "50%", border: "4px solid rgba(255,255,255,.85)",
    background: color, color: "#fff", fontSize: 19, fontWeight: 900,
    boxShadow: "0 6px 20px rgba(0,0,0,.3)", touchAction: "none", textShadow: "0 1px 3px rgba(0,0,0,.55)",
  });

  return (
    <>
      {/* Full-screen drag look: drag anywhere not on joystick/buttons.
          HUD banners are pointer-events none, so they never block it. */}
      <div aria-label="look" data-testid="look" onTouchStart={lookStart} onTouchMove={lookMove}
        onTouchEnd={lookEnd} onTouchCancel={lookEnd}
        style={{ position: "absolute", inset: 0, touchAction: "none" }} />
      <div aria-label="joystick" data-testid="joystick"
        onTouchStart={joyStart} onTouchMove={joyMove} onTouchEnd={joyEnd} onTouchCancel={joyEnd}
        onMouseDown={(e) => { joyCenter.current = { x: e.clientX, y: e.clientY }; }}
        style={{ position: "absolute", left: 22, bottom: 22, width: 148, height: 148, borderRadius: "50%", background: "rgba(255,255,255,.28)", border: "3px solid rgba(255,255,255,.8)", touchAction: "none" }}>
        <div style={{ position: "absolute", left: "50%", top: "50%", width: 64, height: 64, borderRadius: "50%", background: "rgba(20,83,45,.9)", transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 900, pointerEvents: "none", textShadow: "0 1px 4px #000" }}>MOVE</div>
        {step === "plane" && (<>
          <div data-testid="joy-up" style={{ position: "absolute", top: -14, left: "50%", transform: "translateX(-50%)", background: "#14532d", color: "#fff", fontWeight: 900, fontSize: 18, padding: "3px 14px", borderRadius: 999, pointerEvents: "none" }}>UP</div>
          <div data-testid="joy-down" style={{ position: "absolute", bottom: -14, left: "50%", transform: "translateX(-50%)", background: "#14532d", color: "#fff", fontWeight: 900, fontSize: 18, padding: "3px 14px", borderRadius: 999, pointerEvents: "none" }}>DOWN</div>
        </>)}
      </div>
      <div style={{ position: "absolute", right: 18, bottom: 18, display: "flex", gap: 14, alignItems: "flex-end" }}>
        {step === "plane" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <button style={btn("#7c3aed")} {...hold((v) => { input.climbUpHeld = v; })}>UP</button>
            <button style={btn("#0284c7")} {...hold((v) => { input.climbDownHeld = v; })}>DOWN</button>
          </div>
        )}
        {step === "car" && (<>
          <button style={btn("#dc2626")} {...hold((v) => { input.brakeHeld = v; })}>BRAKE</button>
          <button style={btn("#7c3aed")} {...hold((v) => { input.reverseHeld = v; })}>REVERSE</button>
        </>)}
        {(step === "plane" || step === "car") && (
          <button style={btn("#16a34a")} {...hold((v) => { input.gasHeld = v; })}>HOLD GAS</button>
        )}
        {step !== "plane" && step !== "car" && step !== "annaSister" && (
          <button style={btn("#0284c7")} {...tap(() => { input.jumpQueued = true; })}>JUMP</button>
        )}
        {step !== "plane" && step !== "car" && step !== "annaSister" && (
          <button style={btn("#d97706")} {...tap(() => { input.useQueued = true; })}>
            {step === "home" ? "SLEEP" : step === "diamond" ? "TAKE" : "USE"}
          </button>
        )}
      </div>
    </>
  );
}

interface SceneProps {
  step: Step; day: number; ateToday: boolean; started: boolean;
  tourPhase: number; setTourPhase: (n: number) => void;
  go: (step: Step, message?: string) => void;
  say: (text: string, ms?: number) => void;
  updateSave: (patch: Partial<SaveState>) => void;
  setMeters: React.Dispatch<React.SetStateAction<Meters>>;
  clock: ClockState;
  onSleep: () => void;
  onClarkArrive: () => void;
  onArrive: () => void;
}

function Scene(props: SceneProps) {
  const { step, started } = props;
  const { camera } = useThree();
  const vehicle = useRef<Group>(null);
  const annaRef = useRef<Group>(null);
  const clarkRef = useRef<Group>(null);
  const avatarRef = useRef<Group>(null);
  const monsterRefs = useRef<(Group | null)[]>([]);
  const state = useRef({
    vy: 0, grounded: true, annaIndex: 1, stopTime: 0, mazeTime: 0,
    tourTimer: 0, splash: 0, swimHop: 0, swimHopVy: 0, stepSeen: step as Step,
    monsters: [] as { x: number; z: number }[], monsterCooldown: 0, clarkTold: false,
  });

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1);
    const s = state.current;
    if (s.stepSeen !== step) {
      s.clarkTold = false; s.monsters = []; world.monsters = [];
      s.stepSeen = step; s.vy = 0; s.annaIndex = 1; s.stopTime = 0; s.mazeTime = 0; s.tourTimer = 0;
      world.anna = step === "maze" ? { x: MAZE_PATH[0]?.[0] ?? 0, z: MAZE_PATH[0]?.[1] ?? 14 } : world.anna;
    }
    if (!started) {
      camera.position.set(0, 3.2, 24);
      camera.lookAt(0, 1.4, 0);
      return;
    }
    const p = world.player;
    const yaw = input.cameraYaw;
    const sin = Math.sin(yaw); const cos = Math.cos(yaw);
    // Joystick relative to look: forward is -z at yaw 0.
    const wishX = input.moveX * cos - input.moveZ * sin;
    const wishZ = -input.moveX * sin - input.moveZ * cos;
    const moving = Math.hypot(input.moveX, input.moveZ) > 0.12;

    if (step === "plane") {
      world.speed = clamp(world.speed + (input.gasHeld ? 13 : -6) * delta, 0, 32);
      // Joystick up/down (or UP/DOWN buttons) pitch the plane. Climb works
      // even before full speed so Bujji sees it move at once.
      const climb = clamp(input.moveZ + (input.climbUpHeld ? 1 : 0) - (input.climbDownHeld ? 1 : 0), -1, 1);
      const authority = 0.45 + 0.55 * (world.speed / 32);
      p.x = clamp(p.x + input.moveX * 12 * delta * authority, -26, 26);
      p.y = clamp(p.y + climb * 9.5 * delta * authority, 1.2, 17);
      p.z -= world.speed * delta;
      if (vehicle.current) {
        vehicle.current.position.set(p.x, p.y, p.z);
        vehicle.current.rotation.z = -input.moveX * 0.45;
        vehicle.current.rotation.x = climb * 0.42;
      }
      // Camera lags altitude so the plane visibly rises/dives in frame,
      // and drag-look pitch/yaw moves the screen up/down here too.
      camera.position.set(p.x, 3.1 + p.y * 0.76, p.z + 8.4);
      camera.lookAt(
        p.x + input.moveX * 6 - Math.sin(input.cameraYaw) * 24,
        p.y * 0.96 + 0.4 + Math.sin(input.cameraPitch) * 24,
        p.z - 30,
      );
      if (p.z < -126) {
        props.go("swim", "Splash. We landed in the water. Swim to Cider Island.");
      }
      input.useQueued = false; input.jumpQueued = false;
      return;
    }

    if (step === "car") {
      if (input.gasHeld) world.speed = clamp(world.speed + 13 * delta, -7, 21);
      else if (input.reverseHeld) world.speed = clamp(world.speed - 11 * delta, -7, 21);
      else world.speed *= Math.max(0, 1 - 1.6 * delta);
      if (input.brakeHeld) world.speed *= Math.max(0, 1 - 5 * delta);
      p.x = clamp(p.x + input.moveX * 7 * delta * Math.min(1, Math.abs(world.speed) / 8 + 0.15), -4.4, 4.4);
      p.z = clamp(p.z - world.speed * delta, -94, 18);
      if (vehicle.current) {
        vehicle.current.position.set(p.x, 0, p.z);
        vehicle.current.rotation.y = -input.moveX * 0.22;
      }
      camera.position.set(p.x * 0.75, 4.6, p.z + 10.5);
      camera.lookAt(p.x, 1, p.z - 14);
      if (p.z <= -90) props.go("home", "Home. Mom: We will go to the park tomorrow. Sleep now.");
      input.useQueued = false; input.jumpQueued = false;
      return;
    }

    // Walking / swimming.
    const inClarkWater = step === "clarkWalk" && p.z < -14;
    const speed = step === "swim" || inClarkWater ? 4.2 : 6.4;
    p.x += wishX * speed * delta;
    p.z += wishZ * speed * delta;
    const bounds: Record<string, [number, number, number, number]> = {
      airport: [-15, 15, -14, 18], swim: [-16, 16, -12, 27],
      survive: [-16, 16, -16, 16], clarkWalk: [-14, 14, -24.5, 16],
      tour: [-7.4, 7.4, -6.4, 6.4], annaMonster: [-7.4, 7.4, -6.4, 6.4],
      annaSister: [-14, 14, -14, 16], maze: [-13, 13, -24, 19],
      diamond: [-13, 13, -24, 19], home: [-7, 7, -6, 6], done: [-7, 7, -6, 6],
    };
    const b = bounds[step] ?? [-16, 16, -16, 18];
    p.x = clamp(p.x, b[0], b[1]); p.z = clamp(p.z, b[2], b[3]);

    // Floor height: Clark upstairs platform + stairs ramp.
    let floorY = 0;
    if (step === "tour" || step === "annaMonster") {
      if (p.x > 5.8 && p.z < 4.5 && p.z > -4.5) floorY = clamp((4.5 - p.z) / 9, 0, 1) * 3;
      else if (p.x > 1.8 && p.z <= -2 && p.y > 1.5) floorY = 3;
      else if (p.x > 1.8 && p.z <= -2 && p.y <= 1.5) floorY = 0;
    }
    if (input.jumpQueued && step === "swim" && s.swimHop <= 0.01) {
      s.swimHopVy = 4.6; // splash hop out of the water
    } else if (input.jumpQueued && s.grounded) { s.vy = 6.4; s.grounded = false; }
    input.jumpQueued = false;
    s.vy -= 13 * delta;
    p.y += s.vy * delta;
    if (p.y <= floorY) { p.y = floorY; s.vy = 0; s.grounded = true; }
    if (step === "swim") {
      s.swimHopVy -= 11 * delta;
      s.swimHop = Math.max(0, s.swimHop + s.swimHopVy * delta);
      if (s.swimHop === 0) s.swimHopVy = 0;
      p.y = -0.25 + Math.sin(performance.now() / 420) * 0.12 + s.swimHop;
    }
    if (inClarkWater) p.y = -0.25 + Math.sin(performance.now() / 420) * 0.12;

    if (avatarRef.current) {
      const fx = -Math.sin(yaw); const fz = -Math.cos(yaw);
      const rx = Math.cos(yaw); const rz = -Math.sin(yaw);
      avatarRef.current.position.set(p.x + fx * 2.7 + rx * 1.15, step === "swim" ? -0.85 : p.y, p.z + fz * 2.7 + rz * 1.15);
      avatarRef.current.rotation.y = yaw + Math.PI;
    }
    const eye = step === "swim" ? 0.55 : 1.3;
    camera.position.set(p.x, p.y + eye, p.z);
    const look = new Vector3(
      p.x - Math.sin(yaw) * Math.cos(input.cameraPitch),
      p.y + eye + Math.sin(input.cameraPitch),
      p.z - Math.cos(yaw) * Math.cos(input.cameraPitch),
    );
    camera.lookAt(look);

    const use = input.useQueued;
    input.useQueued = false;

    if (step === "airport" && (dist2d(p.x, p.z, 0, -13) < 2.6 || (use && dist2d(p.x, p.z, 0, -13) < 5))) {
      props.go("plane", "Terminal 3. Pilot seat. Hold GAS. Push MOVE up to climb, down to dive.");
    } else if (step === "airport" && use) {
      props.say("Go to Terminal 3, then tap USE at the door.");
    } else if (step === "swim" && use) {
      p.z -= 1.6; props.say("Splash. Swim to Cider Island.");
    } else if (step === "swim" && p.z < -8.5) {
      props.onArrive(); props.go("survive", "Cider Island. Coconut trees. Day 1: survive.");
    } else if (step === "survive") {
      if (props.clock.phase === "night") {
        if (s.monsters.length === 0) {
          s.monsters = MONSTER_SPAWNS.slice(0, MONSTER_COUNT).map(([x, z]) => ({ x, z }));
        }
        if (s.monsters.length > MONSTER_COUNT) s.monsters = s.monsters.slice(0, MONSTER_COUNT);
        s.monsterCooldown = Math.max(0, s.monsterCooldown - delta);
        const safe = SAFE_SPOTS.some(([x, z]) => dist2d(p.x, p.z, x, z) < SAFE_RADIUS);
        s.monsters.forEach((m, i) => {
          // North-side slot only: monsters never ring the player, the
          // south way to the fire/mat stays open. In the safe zone they
          // drift back north and cannot enter the light.
          const [slotX, slotZ] = MONSTER_SLOTS[i] ?? [0, -6.5];
          const [spawnX, spawnZ] = MONSTER_SPAWNS[i] ?? [0, -16];
          const target = safe
            ? { x: spawnX, z: spawnZ }
            : { x: clamp(p.x + slotX, -15, 15), z: clamp(p.z + slotZ, -15, 15) };
          const dTarget = dist2d(m.x, m.z, target.x, target.z);
          if (dTarget > 0.25) {
            const stepLen = Math.min(dTarget, MONSTER_SPEED * delta);
            const nextX = m.x + ((target.x - m.x) / dTarget) * stepLen;
            const nextZ = m.z + ((target.z - m.z) / dTarget) * stepLen;
            const entersSafe = SAFE_SPOTS.some(([x, z]) => dist2d(nextX, nextZ, x, z) < SAFE_RADIUS);
            if (!entersSafe) { m.x = nextX; m.z = nextZ; }
          }
          const d = dist2d(m.x, m.z, p.x, p.z);
          if (!safe && d < 1.3 && s.monsterCooldown <= 0) {
            s.monsterCooldown = 4;
            props.setMeters((mm) => ({ ...mm, health: clamp(mm.health - 6, 5, 100), stamina: clamp(mm.stamina - 8, 0, 100) }));
            m.x = spawnX; m.z = spawnZ;
            props.say("Monster boop. No big hurt. It runs away. Sleep on the mat.", 3500);
          }
        });
      } else if (s.monsters.length) s.monsters = []; // dawn: all despawn
      world.monsters = s.monsters;
      monsterRefs.current.forEach((g, i) => {
        const m = s.monsters[i];
        if (g && m) { g.position.set(m.x, Math.abs(Math.sin(performance.now() / 260 + i)) * 0.14, m.z); g.rotation.y = Math.atan2(p.x - m.x, p.z - m.z); }
      });
      if (use) {
        const nearCoconut = [...COCONUTS, [3, 11] as [number, number], [-2, 13] as [number, number]].some(([x, z]) => dist2d(p.x, p.z, x, z) < 3.2);
        const nearMat = dist2d(p.x, p.z, 5, 6) < 3;
        if (nearMat && props.clock.phase === "night") props.onSleep();
        else if (nearCoconut) {
          props.setMeters((m) => ({ health: clamp(m.health + 8, 0, 100), stamina: clamp(m.stamina + 25, 0, 100), food: clamp(m.food + 48, 0, 100) }));
          props.updateSave({ ateToday: true });
          props.say("Yum. Coconut. Food and stamina up.");
        } else if (nearMat) {
          if (props.clock.phase === "night") props.onSleep();
          else if (!props.ateToday) props.say("Eat a coconut first. Sleep on the mat at night.");
          else {
            props.setMeters((m) => ({ health: clamp(m.health + 12, 0, 100), stamina: 100, food: m.food }));
            props.say("Rest by day. At night, tap USE on the mat to sleep safe.");
          }
        } else props.say(props.clock.phase === "night"
          ? "Monsters out. Go to the fire, or tap USE on the mat to sleep."
          : "Tap USE near a coconut to eat. At night tap USE on the mat to sleep.");
      }
    } else if (step === "clarkWalk" && dist2d(p.x, p.z, 0, -22.6) < 3.2) {
      if (!s.clarkTold) {
        s.clarkTold = true; props.onClarkArrive();
        props.say("Clark's house. You swam here. Tour is the next part.", 6500);
      }
    } else if (step === "tour") {
      const clarkTarget: [number, number] = props.tourPhase === 0 ? [-5, -3.2] : [5, -2.2];
      if (clarkRef.current) {
        const cp = clarkRef.current.position;
        const d = dist2d(cp.x, cp.z, clarkTarget[0], clarkTarget[1]);
        if (d > 0.2) {
          cp.x += ((clarkTarget[0] - cp.x) / d) * 2.4 * delta;
          cp.z += ((clarkTarget[1] - cp.z) / d) * 2.4 * delta;
        }
      }
      if (props.tourPhase === 0 && dist2d(p.x, p.z, -5, -3.2) < 3.4) {
        props.setTourPhase(1); props.say("Clark: Kitchen. Apple here. Now living room.");
      } else if (props.tourPhase === 1 && dist2d(p.x, p.z, 5, -2.2) < 3.4) {
        props.setTourPhase(2); props.say("Clark cuts the apple in the kitchen. Ding dong. Doorbell.");
        s.tourTimer = 0;
      } else if (props.tourPhase === 2) {
        s.tourTimer += delta;
        if (s.tourTimer > 2.6) {
          props.go("annaMonster", "The knife is gone. Anna the monster bursts through the door. Find her picture upstairs.");
        }
      }
    } else if (step === "annaMonster") {
      if (use && p.y > 1.5 && dist2d(p.x, p.z, 6, -5.6) < 3.2) {
        props.go("annaSister", "Picture found. Anna turns back. Anna is our sister.");
      } else if (use) props.say("Upstairs. Clark's bedroom cabinet. Tap USE there.");
    } else if (step === "maze" || step === "diamond") {
      s.mazeTime += delta;
      const target = MAZE_PATH[s.annaIndex];
      if (target && step === "maze") {
        const dAnnaPlayer = dist2d(world.anna.x, world.anna.z, p.x, p.z);
        if (dAnnaPlayer < 10) {
          const d = dist2d(world.anna.x, world.anna.z, target[0], target[1]);
          if (d < 0.35) s.annaIndex += 1;
          else {
            world.anna.x += ((target[0] - world.anna.x) / d) * 2.7 * delta;
            world.anna.z += ((target[1] - world.anna.z) / d) * 2.7 * delta;
          }
        }
        if (annaRef.current) annaRef.current.position.set(world.anna.x, 0, world.anna.z);
        if (s.annaIndex >= MAZE_PATH.length) props.go("diamond", "End of the maze. Earth's diamond.");
        if (!moving && s.mazeTime > 3) {
          s.stopTime += delta;
          if (s.stopTime > 5) {
            p.x = 0; p.z = 17; world.anna = { x: 0, z: 14 }; s.annaIndex = 1; s.stopTime = 0; s.mazeTime = 0;
            props.say("Monsters from the diamond. Gentle reset. Follow Anna, do not stop.");
          }
        } else s.stopTime = 0;
      }
      if (step === "diamond") {
        if (annaRef.current) annaRef.current.position.set(world.anna.x, 0, world.anna.z);
        if ((use || dist2d(p.x, p.z, 0, -21) < 1.8) && dist2d(p.x, p.z, 0, -21) < 3.4) {
          props.go("car", "Diamond taken. Anna brings our own car. You drive home.");
        }
      }
    } else if (step === "home" && use) {
      if (dist2d(p.x, p.z, -4.5, -3.5) < 3.4) props.go("done", "Sleep. Chapter 2 tomorrow: park.");
      else props.say("Go to the bed. Tap USE to sleep.");
    }
  });

  return (
    <group>
      {step === "airport" && <Airport />}
      {step === "plane" && (<>
        <OceanIsland />
        <group ref={vehicle} scale={0.72}><PlaneModel /></group>
      </>)}
      {(step === "swim" || step === "survive" || step === "clarkWalk" || step === "annaSister") && (<>
        <Island step={step} day={props.day} ateToday={props.ateToday} clock={props.clock} />
        {step === "survive" && props.clock.phase === "night" && MONSTER_SPAWNS.map(([x, z], i) => { const pos: [number, number, number] = [x, 0, z]; return (
          <group key={i} ref={(g) => { monsterRefs.current[i] = g; }} position={pos} scale={1.3}>
            <AnnaMonster position={[0, 0, 0]} />
          </group>
        ); })}
      </>)}
      {(step === "tour" || step === "annaMonster") && (
        <ClarkInterior step={step} tourPhase={props.tourPhase} clarkRef={clarkRef} />
      )}
      {(step === "maze" || step === "diamond") && (<>
        <Maze />
        <group ref={annaRef} position={[world.anna.x, 0, world.anna.z]}>
          <Person position={[0, 0, 0]} shirt="#ec4899" hair="#78350f" dress />
        </group>
      </>)}
      {step === "car" && (<>
        <RoadHome />
        <group ref={vehicle} position={[0, 0, 14]}><CarModel /></group>
      </>)}
      {(step === "home" || step === "done") && <HomeInterior />}
      {started && step !== "plane" && step !== "car" && step !== "annaSister" && (
        <group ref={avatarRef}>
          <Person position={[0, 0, 0]} shirt="#2563eb" scale={0.78} />
          <group position={[-1.05, 0, 0.15]}>
            <mesh position={[0, 0.42, 0]} castShadow><sphereGeometry args={[0.34, 16, 12]} />
              <meshStandardMaterial color="#1c1917" roughness={0.95} /></mesh>
            <mesh position={[0, 0.38, 0.24]}><sphereGeometry args={[0.19, 12, 10]} />
              <meshStandardMaterial color="#d6a35c" /></mesh>
            <mesh position={[0, 0.92, 0]} castShadow><sphereGeometry args={[0.27, 16, 12]} />
              <meshStandardMaterial color="#1c1917" roughness={0.95} /></mesh>
            <mesh position={[0, 0.84, 0.22]}><sphereGeometry args={[0.14, 12, 10]} />
              <meshStandardMaterial color="#d6a35c" /></mesh>
            {[-0.2, 0.2].map((x) => (
              <mesh key={x} position={[x, 1.16, 0]}><sphereGeometry args={[0.11, 10, 8]} />
                <meshStandardMaterial color="#1c1917" /></mesh>
            ))}
          </group>
        </group>
      )}
      {!started && <Island step="survive" day={1} />}
    </group>
  );
}

function Ground({ color, size = 90, y = 0 }: { color: string; size?: number; y?: number }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y - 0.02, -20]} receiveShadow>
      <planeGeometry args={[size, size * 1.6]} />
      <meshStandardMaterial color={color} roughness={1} />
    </mesh>
  );
}

function Airport() {
  return (
    <group>
      <Ground color="#d6d3d1" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow><planeGeometry args={[10, 42]} />
        <meshStandardMaterial color="#facc15" roughness={0.9} /></mesh>
      <mesh position={[0, 4, -20]} castShadow receiveShadow><boxGeometry args={[34, 8, 8]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.55} /></mesh>
      <mesh position={[0, 8.4, -20]}><boxGeometry args={[36, 0.8, 10]} />
        <meshStandardMaterial color="#0369a1" /></mesh>
      {[-12, -6, 6, 12].map((x) => (
        <mesh key={x} position={[x, 4.6, -15.9]}><boxGeometry args={[4.4, 3.4, 0.1]} />
          <meshStandardMaterial color="#7dd3fc" emissive="#bae6fd" emissiveIntensity={0.35} /></mesh>
      ))}
      <mesh position={[0, 2.2, -15.9]}><boxGeometry args={[4.6, 4.4, 0.12]} />
        <meshStandardMaterial color="#14532d" /></mesh>
      <mesh position={[0, 2.2, -15.82]}><boxGeometry args={[5.3, 5, 0.06]} />
        <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.65} /></mesh>
      {[8, 2, -4, -10].map((z) => (
        <mesh key={z} position={[0, 0.35, z]} rotation={[-Math.PI / 2, 0, Math.PI]}>
          <coneGeometry args={[0.85, 1.7, 3]} />
          <meshStandardMaterial color="#ffffff" emissive="#facc15" emissiveIntensity={0.35} /></mesh>
      ))}
      <Sign text="TERMINAL 3" position={[0, 7, -15.7]} width={11} color="#ffffff" bg="#15803d" />
      <Sign text="AIRPORT" position={[-10, 3.2, 8]} width={7} />
      <group position={[15, 1.2, -13]} rotation={[0, -0.5, 0]} scale={1.25}><PlaneModel /></group>
      <Person position={[-3, 0, 2]} shirt="#0ea5e9" />
      <Person position={[3.5, 0, -6]} shirt="#f59e0b" />
      {[-8, 8].map((x) => (
        <mesh key={x} position={[x, 1, 12]} castShadow><boxGeometry args={[1.2, 2, 0.7]} />
          <meshStandardMaterial color="#dc2626" /></mesh>
      ))}
    </group>
  );
}

function OceanIsland() {
  return (
    <group>
      <mesh position={[0, -0.4, -80]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[260, 300]} /><meshStandardMaterial color="#0284c7" roughness={0.25} /></mesh>
      <mesh position={[0, 0.15, -150]} receiveShadow><cylinderGeometry args={[34, 38, 1.2, 36]} />
        <meshStandardMaterial color="#fde68a" roughness={1} /></mesh>
      <mesh position={[0, 0.8, -152]}><cylinderGeometry args={[26, 30, 1, 36]} />
        <meshStandardMaterial color="#22c55e" roughness={1} /></mesh>
      <Dino position={[-12, 1.2, -148]} scale={1.5} rotationY={0.6} />
      <Dino position={[13, 1.2, -156]} color="#facc15" scale={1.15} rotationY={-0.7} />
      <Dino position={[2, 1.2, -166]} color="#fb923c" scale={1.8} rotationY={0.2} />
      {[-20, -8, 9, 20].map((x, i) => <PalmTree key={x} position={[x, 1, -140 - i * 6]} scale={1.4} />)}
      {[24, 62, 100].map((d) => (
        <mesh key={d} position={[0, 6, -d]} rotation={[0, 0, 0]}>
          <torusGeometry args={[5, 0.28, 10, 36]} />
          <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.55} />
        </mesh>
      ))}
      <Sign text="DINOSAUR ISLAND" position={[0, 9, -132]} width={16} />
    </group>
  );
}

function Island({ step, day, ateToday = false, clock }: { step: Step; day: number; ateToday?: boolean; clock?: ClockState }) {
  const night = step === "survive" && clock?.phase === "night";
  const progress = clock ? 1 - clock.secondsLeft / (clock.phase === "day" ? DAY_SECONDS : NIGHT_SECONDS) : 0;
  const sunX = -26 + progress * 52;
  const sunY = 7 + Math.sin(progress * Math.PI) * 15;
  return (
    <group>
      <mesh position={[0, -0.35, 16]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[90, 46]} /><meshStandardMaterial color="#0284c7" roughness={0.25} /></mesh>
      <mesh position={[0, -0.05, -2]} receiveShadow><cylinderGeometry args={[19, 21, 0.5, 40]} />
        <meshStandardMaterial color="#fde68a" roughness={1} /></mesh>
      <mesh position={[0, 0.16, -4]} receiveShadow><cylinderGeometry args={[15, 17, 0.35, 40]} />
        <meshStandardMaterial color="#4ade80" roughness={1} /></mesh>
      <Sign text="CIDER ISLAND" position={[-6.5, 3.4, -12]} width={9} />
      {step === "survive" && !night && (
        <group position={[sunX, sunY, -46]}>
          <mesh><sphereGeometry args={[2.6, 20, 16]} />
            <meshStandardMaterial color="#fde047" emissive="#eab308" emissiveIntensity={1.4} /></mesh>
        </group>
      )}
      {night && (<>
        <group position={[sunX, sunY, -46]}>
          <mesh><sphereGeometry args={[2.1, 20, 16]} />
            <meshStandardMaterial color="#f8fafc" emissive="#cbd5e1" emissiveIntensity={0.9} /></mesh>
          <mesh position={[0.9, 0.35, 0.6]}><sphereGeometry args={[1.75, 18, 14]} />
            <meshStandardMaterial color="#172554" /></mesh>
        </group>
        {Array.from({ length: 42 }, (_, i) => (
          <mesh key={i} position={[-38 + ((i * 37) % 76), 13 + ((i * 23) % 18), -48]}>
            <sphereGeometry args={[0.14, 6, 6]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.2} /></mesh>
        ))}
      </>)}
      {COCONUTS.map(([x, z], i) => (
        <group key={i}>
          <PalmTree position={[x, 0.2, z]} scale={1 + (i % 3) * 0.14} />
          <Coconut position={[x + 0.8, 0.45, z + 0.7]} />
          <Coconut position={[x - 0.7, 0.45, z + 0.9]} />
        </group>
      ))}
      <Coconut position={[-2, 0.05, 13]} /><Coconut position={[3, 0.05, 11]} />
      {step === "swim" && [19, 13, 7].map((z) => (
        <mesh key={z} position={[0, 0.12, z]} rotation={[-Math.PI / 2, 0, Math.PI]}>
          <coneGeometry args={[0.65, 1.3, 3]} />
          <meshStandardMaterial color="#fef08a" emissive="#eab308" emissiveIntensity={0.6} /></mesh>
      ))}
      {step === "survive" && !ateToday && (
        <mesh position={[3, 2.2, 11]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.55, 1.2, 4]} />
          <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.9} /></mesh>
      )}
      <Dino position={[-12, 0.2, -13]} scale={0.95} rotationY={0.8} />
      <Dino position={[12.5, 0.2, -12]} color="#facc15" scale={0.75} rotationY={-0.8} />
      {(step === "survive" || step === "clarkWalk") && (<>
        <mesh position={[5, 0.32, 6]} receiveShadow><boxGeometry args={[2.6, 0.18, 1.6]} />
          <meshStandardMaterial color="#7c3aed" /></mesh>
        <Sign text={night ? `NIGHT ${day} SLEEP` : `DAY ${day} SLEEP`} position={[5, 1.8, 7.6]} width={4.4} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.38, 6.5]}>
          <ringGeometry args={[4.4, 4.75, 40]} />
          <meshStandardMaterial color={night ? "#fbbf24" : "#ffffff"} emissive="#f59e0b" emissiveIntensity={night ? 0.9 : 0.25} /></mesh>
        {night && (<>
          <pointLight position={[-5, 2.2, 7]} color="#fb923c" intensity={42} distance={17} />
          <mesh position={[-5, 7, 7]}><cylinderGeometry args={[0.55, 0.9, 14, 12]} />
            <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={1.1} transparent opacity={0.4} /></mesh>
          <mesh position={[5, 7, 6]}><cylinderGeometry args={[0.45, 0.75, 14, 12]} />
            <meshStandardMaterial color="#a78bfa" emissive="#7c3aed" emissiveIntensity={1} transparent opacity={0.35} /></mesh>
        </>)}
        <Sign text="SAFE FIRE" position={[-5, 2.6, 8.6]} width={3.6} bg="#ffedd5" color="#9a3412" />
        <mesh position={[-5, 0.45, 7]} castShadow><cylinderGeometry args={[0.8, 1, 0.7, 10]} />
          <meshStandardMaterial color="#78716c" /></mesh>
        <mesh position={[-5, 1.05, 7]}><coneGeometry args={[0.55, 0.9, 10]} />
          <meshStandardMaterial color="#f97316" emissive="#ea580c" emissiveIntensity={0.8} /></mesh>
      </>)}
      {step === "clarkWalk" && (<>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.22, -15]} receiveShadow><planeGeometry args={[4, 18]} />
          <meshStandardMaterial color="#d6a35c" /></mesh>
        <House position={[0, 0, -27]} wall="#ffedd5" roof="#9a3412" width={12} depth={8} />
        <Person position={[2.2, 0, -22.4]} shirt="#16a34a" hair="#451a03" scale={1.1} />
        <Sign text="CLARK" position={[2.2, 2.9, -22.2]} width={3.2} />
        <Sign text="CLARK'S HOUSE" position={[0, 5.4, -22.8]} width={8} />
        <Sign text="SWIM TO CLARK'S HOUSE" position={[0, 3.4, -13]} width={9} bg="#e0f2fe" color="#075985" />
        {[-15.5, -18, -20.5].map((z) => (
          <mesh key={z} position={[0, 0.18, z]} rotation={[-Math.PI / 2, 0, Math.PI]}>
            <coneGeometry args={[0.8, 1.6, 3]} />
            <meshStandardMaterial color="#fef08a" emissive="#eab308" emissiveIntensity={0.8} /></mesh>
        ))}
      </>)}
      {step === "annaSister" && (<>
        <Person position={[2.5, 0.2, 4]} shirt="#ec4899" hair="#78350f" dress />
        <group position={[-3, 0.2, 2]} rotation={[0, 0.4, 0]}><CarModel color="#0ea5e9" /></group>
        <Sign text="ANNA OUR SISTER" position={[0, 3.6, -2]} width={8} bg="#fce7f3" color="#9d174d" />
      </>)}
    </group>
  );
}

function ClarkInterior({ step, tourPhase, clarkRef }:
  { step: Step; tourPhase: number; clarkRef: React.RefObject<Group | null> }) {
  const knifeGone = step === "annaMonster" || tourPhase === 2;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[17, 15]} />
        <meshStandardMaterial color="#d6a35c" roughness={0.9} /></mesh>
      <mesh position={[0, 3.4, -7.4]}><boxGeometry args={[17, 6.8, 0.4]} />
        <meshStandardMaterial color="#ffedd5" /></mesh>
      <mesh position={[-8.4, 3.4, 0]}><boxGeometry args={[0.4, 6.8, 15]} />
        <meshStandardMaterial color="#fed7aa" /></mesh>
      <mesh position={[8.4, 3.4, 0]}><boxGeometry args={[0.4, 6.8, 15]} />
        <meshStandardMaterial color="#fed7aa" /></mesh>
      <mesh position={[0, 1.6, 7.4]}><boxGeometry args={[17, 3.2, 0.4]} />
        <meshStandardMaterial color="#ffedd5" /></mesh>
      <mesh position={[0, 1.15, 7.15]} rotation={[0, step === "annaMonster" ? 0.9 : 0, 0]}>
        <boxGeometry args={[1.6, 2.3, 0.1]} /><meshStandardMaterial color="#9a3412" /></mesh>
      <Sign text="KITCHEN" position={[-5, 3.1, -7.1]} width={5} />
      <Sign text="LIVING ROOM" position={[4.6, 3.1, -7.1]} width={6} />
      {/* Kitchen counter, apple, knife */}
      <mesh position={[-5, 0.55, -5.2]} castShadow><boxGeometry args={[4.4, 1.1, 1.4]} />
        <meshStandardMaterial color="#f8fafc" /></mesh>
      <mesh position={[-5, 1.32, -5.2]}><sphereGeometry args={[0.3, 16, 12]} />
        <meshStandardMaterial color="#dc2626" roughness={0.35} /></mesh>
      <mesh position={[-5, 1.66, -5.2]}><cylinderGeometry args={[0.035, 0.035, 0.3]} />
        <meshStandardMaterial color="#78350f" /></mesh>
      {!knifeGone && (
        <group position={[-4.2, 1.22, -5.1]} rotation={[0, 0.5, 0]}>
          <mesh><boxGeometry args={[0.85, 0.05, 0.16]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.25} /></mesh>
          <mesh position={[0.62, 0, 0]}><boxGeometry args={[0.45, 0.08, 0.12]} />
            <meshStandardMaterial color="#292524" /></mesh>
        </group>
      )}
      {/* Living room sofa + TV */}
      <mesh position={[5, 0.55, -4.6]} castShadow><boxGeometry args={[4, 1.1, 1.5]} />
        <meshStandardMaterial color="#0ea5e9" roughness={0.9} /></mesh>
      <mesh position={[5, 1.15, -5.25]}><boxGeometry args={[4, 1.2, 0.4]} />
        <meshStandardMaterial color="#0284c7" /></mesh>
      <mesh position={[5, 1.7, -7]}><boxGeometry args={[3.2, 1.8, 0.12]} />
        <meshStandardMaterial color="#111827" emissive="#164e63" emissiveIntensity={0.5} /></mesh>
      {/* Stairs east wall + upstairs bedroom */}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[7, 0.18 + i * 0.36, 4 - i]} castShadow receiveShadow>
          <boxGeometry args={[1.7, 0.36, 1.05]} /><meshStandardMaterial color="#b45309" /></mesh>
      ))}
      <mesh position={[4.9, 2.92, -4.6]} receiveShadow><boxGeometry args={[6.6, 0.24, 5.4]} />
        <meshStandardMaterial color="#d6a35c" /></mesh>
      <Sign text="CLARK'S BEDROOM" position={[4.6, 5.6, -7.1]} width={6.4} />
      <mesh position={[3.2, 3.35, -5.6]} castShadow><boxGeometry args={[2.6, 0.55, 1.5]} />
        <meshStandardMaterial color="#3b82f6" /></mesh>
      <mesh position={[6.4, 4.05, -6.4]} castShadow><boxGeometry args={[1.7, 2.1, 0.8]} />
        <meshStandardMaterial color="#92400e" /></mesh>
      <mesh position={[6.4, 4.35, -5.95]}><planeGeometry args={[0.95, 1.15]} />
        <meshStandardMaterial color="#ede9fe" emissive="#8b5cf6" emissiveIntensity={0.25} /></mesh>
      <Sign text="ANNA PICTURE" position={[6.4, 5.45, -5.9]} width={3.4} bg="#ede9fe" color="#5b21b6" />
      <group ref={clarkRef} position={[0, 0, 3]}>
        <Person position={[0, 0, 0]} shirt="#16a34a" hair="#451a03" scale={1.08} />
      </group>
      {step === "annaMonster" && <AnnaMonster position={[0, 0, 6.2]} />}
    </group>
  );
}

function Maze() {
  const hedges: [number, number, number, number][] = [
    [-6, 10, 12, 1.4], [7, 10, 8, 1.4], [-11, 1, 1.4, 11], [3, 1, 15, 1.4],
    [11, -9, 1.4, 11], [-4, -9, 13, 1.4], [-8, -18, 9, 1.4], [8, -18, 9, 1.4],
  ];
  return (
    <group>
      <Ground color="#86efac" size={70} />
      <Sign text="DIAMOND MAZE 1885" position={[0, 4.2, 19]} width={10} bg="#cffafe" color="#155e75" />
      {hedges.map(([x, z, w, d], i) => (
        <mesh key={i} position={[x, 1.15, z]} castShadow receiveShadow>
          <boxGeometry args={[w, 2.3, d]} /><meshStandardMaterial color="#15803d" roughness={1} /></mesh>
      ))}
      {[-12, 12].map((x) => [-20, -8, 4, 16].map((z) => (
        <PalmTree key={`${x}-${z}`} position={[x, 0, z]} scale={0.9} />
      )))}
      <mesh position={[0, 0.5, -21]}><cylinderGeometry args={[1.5, 1.8, 1, 8]} />
        <meshStandardMaterial color="#a8a29e" /></mesh>
      <Diamond position={[0, 2, -21]} />
      <Sign text="EARTH'S DIAMOND" position={[0, 4.6, -23]} width={8} bg="#cffafe" color="#155e75" />
    </group>
  );
}

function RoadHome() {
  return (
    <group>
      <Ground color="#4ade80" size={150} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -42]} receiveShadow><planeGeometry args={[11, 125]} />
        <meshStandardMaterial color="#44403c" roughness={1} /></mesh>
      {Array.from({ length: 16 }, (_, i) => (
        <mesh rotation={[-Math.PI / 2, 0, 0]} key={i} position={[0, 0.04, 12 - i * 7]}><planeGeometry args={[0.45, 3.4]} />
          <meshStandardMaterial color="#fef08a" /></mesh>
      ))}
      {[-10, 10].map((x) => [-80, -55, -30, -5].map((z) => (
        <PalmTree key={`${x}-${z}`} position={[x, 0, z]} />
      )))}
      <House position={[9, 0, -101]} wall="#fef3c7" roof="#b45309" width={13} depth={9} height={4} />
      <Sign text="OUR HOUSE" position={[2, 5.8, -95]} width={8} />
      <Person position={[5, 0, -93]} shirt="#dc2626" hair="#292524" dress />
      <Sign text="MAP: STRAIGHT HOME" position={[0, 4.4, 18]} width={9} />
    </group>
  );
}

function HomeInterior() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[15, 13]} />
        <meshStandardMaterial color="#d6a35c" /></mesh>
      <mesh position={[0, 2.6, -6.4]}><boxGeometry args={[15, 5.2, 0.4]} />
        <meshStandardMaterial color="#fef3c7" /></mesh>
      <mesh position={[-7.4, 2.6, 0]}><boxGeometry args={[0.4, 5.2, 13]} />
        <meshStandardMaterial color="#fde68a" /></mesh>
      <mesh position={[7.4, 2.6, 0]}><boxGeometry args={[0.4, 5.2, 13]} />
        <meshStandardMaterial color="#fde68a" /></mesh>
      <Sign text="OUR HOUSE" position={[0, 4.2, -6.1]} width={7} />
      <Person position={[2.5, 0, -3]} shirt="#dc2626" hair="#292524" dress scale={1.08} />
      <mesh position={[-4.5, 0.45, -3.5]} castShadow><boxGeometry args={[3, 0.7, 1.8]} />
        <meshStandardMaterial color="#3b82f6" /></mesh>
      <mesh position={[-5.8, 0.95, -3.5]}><boxGeometry args={[0.8, 0.35, 1.3]} />
        <meshStandardMaterial color="#ffffff" /></mesh>
      <Sign text="BED - SLEEP" position={[-4.5, 2.4, -5.6]} width={5} bg="#dbeafe" color="#1e3a8a" />
      <mesh position={[4.8, 0.55, 1]} castShadow><boxGeometry args={[3.6, 1.1, 1.5]} />
        <meshStandardMaterial color="#16a34a" /></mesh>
    </group>
  );
}
