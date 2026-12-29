// Bot regression: same seeds, same Gaussian tap noise, v1 vs v2.
// The bot taps at each corner apex plus noise (sigma in ms),
// through the real GameController, so speed ease, surge, buffer,
// coyote, modifiers and support physics are all exercised.
// Usage: bun tests/bot-regression.ts [controller-module-path]
// Default is the current src/game/controller.ts; pass the v1
// worktree path for the baseline.

const modulePath = process.argv[2]
  ?? new URL("../src/game/controller.ts", import.meta.url).pathname;
const { GameController } = await import(modulePath);

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rng: () => number): number {
  const u = Math.max(1e-9, rng());
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

interface RunOutcome {
  died: boolean;
  seconds: number;
  score: number;
}

function runBot(level: number, sigmaMs: number, run: number): RunOutcome {
  const game = new GameController();
  game.loadRun({
    mode: "levels",
    level,
    seed: `bot-${level}-${run}`,
    beatScore: null,
    fallTurn: null,
  });
  const rng = mulberry32(level * 100000 + sigmaMs * 1000 + run);
  game.start();
  const dt = 1 / 240;
  let noiseSeconds = gaussian(rng) * (sigmaMs / 1000);
  let lastTurns = 0;
  let lastSegment = 0;
  let previousBall = { ...game.snapshot().ball };
  let measuredSpeed = 2.6;
  for (let frame = 0; frame < 240 * 180; frame += 1) {
    const snapshot = game.snapshot();
    if (snapshot.phase === "complete") {
      return { died: false, seconds: frame * dt, score: snapshot.score };
    }
    if (snapshot.phase === "falling" || snapshot.phase === "gameover") {
      return { died: true, seconds: frame * dt, score: snapshot.score };
    }
    if (snapshot.turns !== lastTurns
      || snapshot.segmentIndex > lastSegment + 1) {
      lastTurns = snapshot.turns;
      noiseSeconds = gaussian(rng) * (sigmaMs / 1000);
    }
    lastSegment = snapshot.segmentIndex;
    const moved = Math.hypot(
      snapshot.ball.u - previousBall.u,
      snapshot.ball.v - previousBall.v);
    if (moved > 0 && moved < 0.2) measuredSpeed = moved / dt;
    previousBall = { ...snapshot.ball };

    // Nearest corner along the current heading.
    let bestOffset = Infinity;
    for (let i = snapshot.segmentIndex - 1;
      i <= snapshot.segmentIndex + 2; i += 1) {
      const segment = snapshot.track.segments[i];
      if (!segment || segment.heading !== snapshot.heading) continue;
      const endU = segment.start.u
        + (segment.heading === "u" ? segment.length : 0);
      const endV = segment.start.v
        + (segment.heading === "v" ? segment.length : 0);
      const offset = snapshot.heading === "u"
        ? snapshot.ball.u - endU
        : snapshot.ball.v - endV;
      if (Math.abs(offset) < Math.abs(bestOffset)) bestOffset = offset;
    }
    if (bestOffset >= noiseSeconds * measuredSpeed
      && bestOffset < 1.2) {
      // v1 tap takes a clock, v2 ignores the argument.
      (game as { tap: (ms: number) => void }).tap(frame * dt * 1000);
    }
    game.update(dt);
  }
  const snapshot = game.snapshot();
  return { died: false, seconds: 180, score: snapshot.score };
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)]!;
}

const RUNS = 300;
console.log(`controller: ${modulePath}`);
console.log("level sigma death% medianSurvivalS medianScore meanScore");
for (const level of [1, 10, 50, 100]) {
  for (const sigmaMs of [40, 70]) {
    const outcomes: RunOutcome[] = [];
    for (let run = 0; run < RUNS; run += 1) {
      outcomes.push(runBot(level, sigmaMs, run));
    }
    const deaths = outcomes.filter((o) => o.died).length;
    const meanScore = outcomes.reduce((sum, o) => sum + o.score, 0)
      / RUNS;
    console.log(
      `${level} ${sigmaMs}ms ${(deaths / RUNS * 100).toFixed(1)} `
      + `${median(outcomes.map((o) => o.seconds)).toFixed(1)} `
      + `${median(outcomes.map((o) => o.score))} `
      + `${meanScore.toFixed(1)}`);
  }
}
