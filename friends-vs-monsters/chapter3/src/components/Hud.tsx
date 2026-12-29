import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { GAME_VERSION, LAND_MAX, MODEL_PATHS, STAGE_SPAWNS } from "../constants";
import { input, queueJump, queueUse } from "../input";
import { useGameStore } from "../store";

const JOYSTICK_RADIUS_PX = 52;
const JOYSTICK_DEADZONE = 0.08;

const pill: React.CSSProperties = {
  background: "rgba(16,32,44,0.82)", color: "#fff", borderRadius: 999,
  padding: "8px 16px", fontWeight: 700, fontSize: 16,
};
const bigButton: React.CSSProperties = {
  border: "none", borderRadius: 999, color: "#fff", fontWeight: 800,
  fontSize: 17, padding: "14px 26px", cursor: "pointer", touchAction: "none",
  boxShadow: "0 4px 14px rgba(0,0,0,0.28)",
};

function isStandaloneApp(): boolean {
  const navigatorWithStandalone = navigator as Navigator & { standalone?: boolean };
  return window.matchMedia("(display-mode: standalone)").matches
    || navigatorWithStandalone.standalone === true;
}

// Touch-first HUD: hold-drag joystick (newest touch takes over),
// big JUMP and USE/SPRAY buttons, objective banner, money/hearts.
// No full-screen button, no emoji (Bujji rules).
export function Hud() {
  const save = useGameStore((state) => state.save);
  const stage = useGameStore((state) => state.stage);
  const objective = useGameStore((state) => state.objective);
  const toast = useGameStore((state) => state.toast);
  const hearts = useGameStore((state) => state.hearts);
  const counterLabel = useGameStore((state) => state.counterLabel);
  const kingSpeech = useGameStore((state) => state.kingSpeech);
  const monsterHp = useGameStore((state) => state.monsterHp);
  const monsterMaxHp = useGameStore((state) => state.monsterMaxHp);
  const nearest = useGameStore((state) => state.nearestInteractable);
  const paused = useGameStore((state) => state.paused);
  const showChapters = useGameStore((state) => state.showChapters);
  const confirmRestart = useGameStore((state) => state.confirmRestart);
  const store = useGameStore;

  const [nameDraft, setNameDraft] = useState(save.name);
  const [thumb, setThumb] = useState<readonly [number, number]>([0, 0]);
  const joystickId = useRef<number | null>(null);
  const joystickCenter = useRef<readonly [number, number]>([0, 0]);

  const joystickElement = useRef<HTMLDivElement>(null);
  const jumpPressedAt = useRef(0);

  const applyJoystick = (clientX: number, clientY: number) => {
    let dx = clientX - joystickCenter.current[0];
    let dy = clientY - joystickCenter.current[1];
    const length = Math.hypot(dx, dy);
    if (length > JOYSTICK_RADIUS_PX) {
      dx = (dx / length) * JOYSTICK_RADIUS_PX;
      dy = (dy / length) * JOYSTICK_RADIUS_PX;
    }
    setThumb([dx, dy]);
    const moveX = dx / JOYSTICK_RADIUS_PX;
    const moveZ = -dy / JOYSTICK_RADIUS_PX;
    input.moveX = Math.abs(moveX) < JOYSTICK_DEADZONE ? 0 : moveX;
    input.moveZ = Math.abs(moveZ) < JOYSTICK_DEADZONE ? 0 : moveZ;
  };
  const releaseJoystick = () => {
    joystickId.current = null;
    setThumb([0, 0]);
    input.moveX = 0;
    input.moveZ = 0;
  };
  const grabJoystick = (id: number, clientX: number, clientY: number) => {
    joystickId.current = id; // newest touch takes over (v10 lesson)
    const rect = joystickElement.current?.getBoundingClientRect();
    if (rect) joystickCenter.current = [rect.left + rect.width / 2, rect.top + rect.height / 2];
    applyJoystick(clientX, clientY);
  };

  // Raw touch events, not pointer events: v10 proved raw touch on
  // Bujji's iPad; pointer-only joystick left him unable to move in
  // the refactor (Dec 26 playtest). Window-level move/end tracking by
  // touch identifier, non-passive so preventDefault stops iOS scroll
  // and gesture takeover. Pointer path kept for mouse/pen only.
  useEffect(() => {
    const element = joystickElement.current;
    if (!element) return;
    const onTouchStart = (event: TouchEvent) => {
      const touch = event.changedTouches[0];
      if (!touch) return;
      event.preventDefault();
      grabJoystick(touch.identifier, touch.clientX, touch.clientY);
    };
    const onTouchMove = (event: TouchEvent) => {
      for (const touch of Array.from(event.changedTouches)) {
        if (touch.identifier !== joystickId.current) continue;
        event.preventDefault();
        applyJoystick(touch.clientX, touch.clientY);
      }
    };
    const onTouchEnd = (event: TouchEvent) => {
      for (const touch of Array.from(event.changedTouches)) {
        if (touch.identifier === joystickId.current) releaseJoystick();
      }
    };
    element.addEventListener("touchstart", onTouchStart, { passive: false });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchcancel", onTouchEnd);
    return () => {
      element.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [stage]);

  const joystickDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return; // raw touch path owns touch
    event.currentTarget.setPointerCapture(event.pointerId);
    grabJoystick(event.pointerId, event.clientX, event.clientY);
  };
  const joystickMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    if (joystickId.current !== event.pointerId) return;
    applyJoystick(event.clientX, event.clientY);
  };
  const joystickEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    if (joystickId.current !== event.pointerId) return;
    releaseJoystick();
  };

  const startWorld = () => {
    const name = nameDraft.trim() || "Friend";
    store.getState().patchSave({ name });
    const resumeStage = save.started && save.stage !== "title" ? save.stage : "world";
    store.getState().goToStage(resumeStage, STAGE_SPAWNS[resumeStage]);
  };

  // Chapter entry always starts that chapter from its first step.
  // Bujji Dec 29: "Why is the penguin not showing me the tour? And I
  // don't see the clown. Nor the park." Root cause: cards only reset
  // a finished chapter, so a mid-chapter save landed in the start
  // stage with a later step and its tour/clown prompts gated off.
  const startChapter3 = () => {
    store.getState().patchSave({ ch3Step: 0, ch3Done: false });
    store.getState().goToStage("snow", STAGE_SPAWNS.snow);
    store.getState().showToast("Gummy the penguin is at his house. Ride the sled boat to his tour.");
  };
  const startChapter4 = () => {
    store.getState().patchSave({ ch4Step: 0, ch4Done: false, owned: true });
    store.getState().goToStage("park", STAGE_SPAWNS.park);
    store.getState().showToast("This is the park. Talk to Mom, play, then watch for the clown.");
  };

  if (stage === "title") {
    return (
      <div style={{
        position: "absolute", inset: 0, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", gap: 14, padding: 20,
        background: "linear-gradient(rgba(10,30,50,0.25), rgba(10,30,50,0.55))",
        color: "#fff", textAlign: "center", zIndex: 5,
      }}>
        <h1 style={{ margin: 0, fontSize: "clamp(34px, 7vw, 64px)", textShadow: "0 3px 12px rgba(0,0,0,0.5)" }}>
          Friends <span style={{ color: "#ffd166" }}>VERSUS</span> Monsters
        </h1>
        <p style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>
          {save.started ? `Welcome back, ${save.name || "friend"}.` : "Best friends win together."}
        </p>
        <input
          value={nameDraft}
          onChange={(event) => setNameDraft(event.target.value)}
          placeholder="Name"
          aria-label="Your name"
          style={{
            fontSize: 20, padding: "12px 18px", borderRadius: 999, border: "none",
            textAlign: "center", width: "min(320px, 80vw)",
          }}
        />
        <button type="button" style={{ ...bigButton, background: "#2e9e5b", fontSize: 22 }} onClick={startWorld}>
          {save.started ? "Continue" : "Go to world"}
        </button>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
          <button type="button" style={{ ...bigButton, background: "#2e86ab", fontSize: 20, minHeight: 60 }} onClick={startChapter3}>
            Gummy Penguin Tour
          </button>
          <button type="button" style={{ ...bigButton, background: "#c0392b", fontSize: 20, minHeight: 60 }} onClick={startChapter4}>
            Park Clown
          </button>
        </div>
        <button type="button" style={{ ...bigButton, background: "#38618c" }} onClick={() => store.getState().setShowChapters(true)}>
          Chapters
        </button>
        <p style={{ margin: 0, opacity: 0.85, fontSize: 14 }}>
          Tap Gummy or Park Clown to play. Name is just for you. (v{GAME_VERSION})
        </p>
        {!isStandaloneApp() && (
          <p style={{ margin: 0, opacity: 0.85, fontSize: 14 }}>
            Make it an app: Share, then Add to Home Screen.
          </p>
        )}
        {showChapters && <ChapterSelect onClose={() => store.getState().setShowChapters(false)} />}
      </div>
    );
  }

  // Home hub action buttons restored from v10 (Bujji Dec 27: "I don't
  // see keep fighting monsters button and the bank one"). The refactor
  // hid fight behind shop->field and bank at a far corner interactable
  // with no building; both are big labelled buttons at home now.
  const startFightFromHome = () => {
    const state = store.getState();
    if (!state.save.owned) {
      state.showToast("Adopt the free elephant first, then keep fighting monsters.");
      state.goToStage("shop", [0, 1.2, 10]);
      return;
    }
    state.goToStage("fight", [0, 1.2, 9], 0);
  };
  const openBankFromHome = () => {
    const state = store.getState();
    if (state.save.land < LAND_MAX) {
      state.showToast(`Finish all the land first. Land ${state.save.land} of ${LAND_MAX}. Keep fighting monsters to earn money.`);
      return;
    }
    state.goToStage("bank", [0, 1.2, 10], 0);
  };

  const fighting = stage === "fight" || stage === "boss";
  // Chapter 4 attacks (Bujji: "too easy, monsters attack us"): SPRAY
  // is the defense in the clown house, at the spaceship guards and
  // in the kayak chase. Tap = use, hold = spray, same big button.
  const ch4Attack =
    (stage === "clownhouse" && save.ch4Step >= 3 && save.ch4Step <= 5)
    || (stage === "spaceship" && save.ch4Step === 7)
    || (stage === "malta" && save.ch4Step === 10);
  const spraying = fighting || ch4Attack;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 5, fontFamily: "system-ui, sans-serif" }}>
      <div style={{ position: "absolute", top: 12, left: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
        {!["park", "clownhouse", "spaceship", "malta"].includes(stage) && <span style={pill}>${save.money}</span>}
        {counterLabel && <span style={pill}>{counterLabel}</span>}
        {(fighting || ch4Attack) && (
          <span style={pill} aria-label={`${hearts} hearts`}>
            {[0, 1, 2].map((index) => (
              <span key={index} style={{ color: index < hearts ? "#ff5d73" : "#5a6b78", fontSize: 27, lineHeight: 1 }}>&#9829;</span>
            ))}
          </span>
        )}
      </div>
      <button
        type="button"
        aria-label="Pause"
        onClick={() => store.getState().setPaused(true)}
        style={{
          ...bigButton, position: "absolute", top: 12, right: 12, pointerEvents: "auto",
          background: "rgba(16,32,44,0.82)", padding: "10px 18px",
        }}
      >
        ||
      </button>
      {objective && !showChapters && !paused && (
        <div style={{
          position: "absolute", top: 60, left: "50%", transform: "translateX(-50%)",
          ...pill, maxWidth: "92vw", textAlign: "center", pointerEvents: "none",
        }}>
          {objective}
        </div>
      )}
      {stage === "home" && !paused && !showChapters && (
        <div style={{
          position: "absolute", bottom: 24, left: "50%", transform: "translateX(-50%)",
          display: "flex", flexDirection: "column", gap: 12, alignItems: "stretch",
          width: "min(330px, 46vw)", pointerEvents: "auto",
        }}>
          <button
            type="button"
            style={{ ...bigButton, background: "#c0392b", fontSize: 21, padding: "16px 18px", minHeight: 64, border: "3px solid rgba(60,10,5,0.55)" }}
            onTouchStart={() => startFightFromHome()}
            onPointerDown={(event) => { if (event.pointerType === "touch") return; event.preventDefault(); startFightFromHome(); }}
          >
            Keep fighting monsters
          </button>
          <button
            type="button"
            style={{
              ...bigButton, fontSize: 21, padding: "16px 18px", minHeight: 64,
              border: "4px solid #ffd166",
              background: save.land >= LAND_MAX ? "#b8860b" : "#6b4a12",
            }}
            onTouchStart={() => openBankFromHome()}
            onPointerDown={(event) => { if (event.pointerType === "touch") return; event.preventDefault(); openBankFromHome(); }}
          >
            {save.land >= LAND_MAX ? "Bank" : (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                <svg width="20" height="24" viewBox="0 0 20 24" aria-hidden="true">
                  <rect x="2" y="10" width="16" height="12" rx="3" fill="#ffd166" />
                  <path d="M5 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="#ffd166" strokeWidth="3" />
                  <circle cx="10" cy="16" r="2.4" fill="#6b4a12" />
                </svg>
                Bank locked {save.land}/{LAND_MAX}
              </span>
            )}
          </button>
        </div>
      )}
      {toast && !showChapters && !paused && (
        <div style={{
          position: "absolute", bottom: stage === "home" ? 176 : 150, left: "50%", transform: "translateX(-50%)",
          ...pill, background: "rgba(46,94,52,0.92)", maxWidth: "92vw", textAlign: "center",
        }}>
          {toast}
        </div>
      )}
      {kingSpeech && (
        <div style={{
          position: "absolute", top: "22%", left: "50%", transform: "translateX(-50%)",
          background: "rgba(43,18,66,0.92)", color: "#ffe9a8", borderRadius: 20,
          padding: "18px 26px", fontSize: "clamp(19px, 3.4vw, 30px)", fontWeight: 800,
          maxWidth: "92vw", textAlign: "center", pointerEvents: "none",
        }}>
          {kingSpeech}
        </div>
      )}
      {fighting && monsterMaxHp > 0 && (
        <div style={{ position: "absolute", top: 158, left: "50%", transform: "translateX(-50%)", width: "min(420px, 80vw)" }}>
          <div style={{ height: 16, borderRadius: 999, background: "rgba(0,0,0,0.45)", overflow: "hidden" }}>
            <div style={{
              height: "100%", width: `${Math.max(0, (monsterHp / monsterMaxHp) * 100)}%`,
              background: "#e05252", transition: "width 0.25s",
            }} />
          </div>
        </div>
      )}
      {(fighting || ch4Attack) && (
        <div style={{
          position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)",
          color: "#fff", fontSize: 26, fontWeight: 300, textShadow: "0 1px 4px #000",
        }}>+</div>
      )}

      {!showChapters && !paused && (<>
      <div
        ref={joystickElement}
        role="application"
        aria-label="Move joystick"
        onPointerDown={joystickDown}
        onPointerMove={joystickMove}
        onPointerUp={joystickEnd}
        onPointerCancel={joystickEnd}
        style={{
          position: "absolute", left: 22, bottom: 26, width: 132, height: 132,
          borderRadius: "50%", background: "rgba(16,32,44,0.45)",
          border: "2px solid rgba(255,255,255,0.65)", pointerEvents: "auto", touchAction: "none",
        }}
      >
        <div style={{
          position: "absolute", left: "50%", top: "50%", width: 58, height: 58,
          borderRadius: "50%", background: "rgba(90,180,240,0.95)", pointerEvents: "none",
          transform: `translate(calc(-50% + ${thumb[0]}px), calc(-50% + ${thumb[1]}px))`,
        }} />
      </div>

      <div style={{ position: "absolute", right: 22, bottom: 26, display: "flex", gap: 14, pointerEvents: "auto" }}>
        <button
          type="button"
          style={{
            ...bigButton, background: "#2e9e5b", width: 96, height: 96, borderRadius: "50%",
            visibility: stage === "malta" && save.ch4Step >= 9 ? "hidden" : "visible",
          }}
          onTouchStart={() => { jumpPressedAt.current = performance.now(); queueJump(); }}
          onTouchEnd={() => {
            // Short kid taps can be missed between slow frames;
            // re-queue on release. Lockout in Player prevents a
            // double jump, and a long hold release queues nothing.
            if (performance.now() - jumpPressedAt.current < 400) queueJump();
          }}
          onPointerDown={(event) => { if (event.pointerType === "touch") return; event.preventDefault(); queueJump(); }}
        >
          JUMP
        </button>
        <button
          type="button"
          style={{
            ...bigButton, width: 96, height: 96, borderRadius: "50%",
            background: spraying && !nearest ? "#2e86ab" : nearest ? "#e0684a" : "rgba(90,107,120,0.75)",
            visibility: stage === "home" && !nearest ? "hidden" : "visible",
          }}
          onTouchStart={() => {
            if (spraying) input.sprayHeld = true;
            queueUse(); // tap uses at once; holding keeps spraying
          }}
          onTouchEnd={() => {
            input.sprayHeld = false;
          }}
          onTouchCancel={() => { input.sprayHeld = false; }}
          onPointerDown={(event) => {
            if (event.pointerType === "touch") return;
            event.preventDefault();
            if (spraying) input.sprayHeld = true;
            queueUse(); // tap uses at once; holding keeps spraying
          }}
          onPointerUp={() => {
            input.sprayHeld = false;
          }}
          onPointerCancel={() => { input.sprayHeld = false; }}
        >
          {spraying && !nearest ? "SPRAY" : (nearest?.action ?? (spraying ? "SPRAY" : "USE"))}
        </button>
      </div>

      </>)}
      {paused && (
        <Overlay>
          <h2 style={{ margin: 0 }}>Paused</h2>
          <p style={{ margin: 0 }}>Land {save.land} of {LAND_MAX}. Money ${save.money}.</p>
          <button type="button" style={{ ...bigButton, background: "#2e9e5b" }} onClick={() => store.getState().setPaused(false)}>
            Keep playing
          </button>
          <button type="button" style={{ ...bigButton, background: "#38618c" }} onClick={() => { store.getState().setPaused(false); store.getState().setShowChapters(true); }}>
            Chapters
          </button>
          <button type="button" style={{ ...bigButton, background: "#b03a3a" }} onClick={() => store.getState().setConfirmRestart(true)}>
            Restart Chapters 1 and 2
          </button>
        </Overlay>
      )}
      {showChapters && <ChapterSelect onClose={() => store.getState().setShowChapters(false)} />}
      {confirmRestart && (
        <Overlay>
          <h2 style={{ margin: 0 }}>Restart from the beginning?</h2>
          <p style={{ margin: 0 }}>Money, pets, land and chapters reset.</p>
          <button type="button" style={{ ...bigButton, background: "#b03a3a" }} onClick={() => store.getState().restartChapters()}>
            Yes, restart
          </button>
          <button type="button" style={{ ...bigButton, background: "#2e9e5b" }} onClick={() => store.getState().setConfirmRestart(false)}>
            Keep playing
          </button>
        </Overlay>
      )}
    </div>
  );
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      position: "absolute", inset: 0, display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: 14, padding: 20,
      background: "rgba(10,24,38,0.94)", color: "#fff", textAlign: "center",
      pointerEvents: "auto", zIndex: 9999, overflowY: "auto",
    }}>
      {children}
    </div>
  );
}

function ChapterSelect({ onClose }: { onClose: () => void }) {
  const save = useGameStore((state) => state.save);
  const store = useGameStore;
  const startChapter3 = () => {
    store.getState().patchSave({ ch3Step: 0, ch3Done: false });
    store.getState().goToStage("snow", STAGE_SPAWNS.snow);
    store.getState().showToast("Gummy the penguin is at his house. Ride the sled boat to his tour.");
  };
  const startChapter4 = () => {
    store.getState().patchSave({ ch4Step: 0, ch4Done: false, owned: true });
    store.getState().goToStage("park", STAGE_SPAWNS.park);
    store.getState().showToast("This is the park. Talk to Mom, play, then watch for the clown.");
  };
  const card: React.CSSProperties = {
    background: "rgba(255,255,255,0.96)", color: "#173042", borderRadius: 18,
    padding: 14, width: "min(262px, 86vw)", display: "flex", flexDirection: "column", gap: 10,
  };
  return (
    <Overlay>
      <h2 style={{ margin: 0 }}>Chapters</h2>
      <p style={{ margin: 0 }}>All chapters open. Play any chapter.</p>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
        <div style={card}>
          <strong>Chapter 1</strong>
          <span>World, pets, land, bank.</span>
          <button type="button" style={{ ...bigButton, background: "#2e9e5b" }} onClick={() => store.getState().goToStage("world", [0, 1.2, 6])}>
            Play
          </button>
        </div>
        <div style={card}>
          <strong>Chapter 2</strong>
          <img src={MODEL_PATHS.chapter2Keyart} alt="Chapter 2 island" style={{ width: "100%", borderRadius: 12 }} />
          <span>Island, lagoon, museum, Monster King.</span>
          <button
            type="button"
            style={{ ...bigButton, background: "#2e9e5b" }}
            onClick={() => store.getState().goToStage("island", [0, 1.2, 14])}
          >
            {save.ch2Done ? "Replay" : "Start"}
          </button>
        </div>
        <div style={card}>
          <strong style={{ fontSize: 21 }}>Chapter 3: Gummy Penguin Tour</strong>
          <span>See Gummy the penguin. Follow his house tour.</span>
          <button
            type="button"
            style={{ ...bigButton, background: "#2e9e5b" }}
            onClick={startChapter3}
          >
            Play Gummy Tour
          </button>
        </div>
        <div style={card}>
          <strong style={{ fontSize: 21 }}>Chapter 4: Park Clown</strong>
          <span>Go to the park. Play, then see the clown.</span>
          <button
            type="button"
            style={{ ...bigButton, background: "#c0392b" }}
            onClick={startChapter4}
          >
            Play Park Clown
          </button>
        </div>
      </div>
      <button type="button" style={{ ...bigButton, background: "#5a6b78", fontSize: 13, padding: "8px 16px" }} onClick={() => store.getState().setConfirmRestart(true)}>
        Restart Chapters 1 and 2
      </button>
      <button type="button" style={{ ...bigButton, background: "#38618c" }} onClick={onClose}>
        Back
      </button>
    </Overlay>
  );
}
