import {
  COYOTE_SECONDS,
  SCORE,
  DISTANCE_THEME_BAND_METRES,
  GRAZE_EDGE_TILES,
  METRES_PER_TILE,
  MODIFIER,
  START_PAD_TILES,
} from "../config";
import type {
  Heading,
  Phase,
  RunRequest,
  Segment,
  Track,
  TurnTier,
  Vec,
} from "../core";
import {
  TapBuffer,
  appendPathPoint,
  cornerOffset,
  createTrack,
  difficultyAt,
  distanceThemeIndex,
  edgeGraceForLevel,
  earlyLateLabel,
  endlessLevelAtTurns,
  ensureSegmentsAhead,
  framePosition,
  headingVector,
  lateralPush,
  perfectStreakBonus,
  otherHeading,
  rampFactor,
  scoreForRun,
  segmentPoint,
  slidingOffset,
  speedFactor,
  startEaseFactor,
  supportAt,
  surgeFactor,
  turnTier,
} from "../systems";
import type { GameEvent, GameEventListener } from "./events";

// Runtime state owner. No DOM, canvas, clock or storage here:
// time arrives as dt, taps arrive as method calls, and everything
// the outside world needs leaves as typed events or the snapshot.
//
// Scoring: one second survived is one point, stars add 1,
// corner stars add 4, Perfect/Graze streaks add bonusPoints
// (vs4, round-03 P2).

export interface RunResult {
  score: number;
  level: number;
  turns: number;
  perfects: number;
  stars: number;
  starPoints: number;
  bonusPoints: number;
  perfectStreak: number;
  elapsedSeconds: number;
  distanceMetres: number;
  fallTurn: number;
  feedback: string;
  finished: boolean;
}

export interface GameSnapshot {
  phase: Phase;
  mode: RunRequest["mode"];
  level: number;
  difficultyLevel: number;
  seed: string;
  beatScore: number | null;
  fallTurnFlag: number | null;
  track: Track;
  ball: Vec;
  heading: Heading;
  segmentIndex: number;
  score: number;
  turns: number;
  perfects: number;
  stars: number;
  starPoints: number;
  bonusPoints: number;
  perfectStreak: number;
  elapsedSeconds: number;
  distanceMetres: number;
  progress: number;
  timeSeconds: number;
  speed: number;
  fallProgress: number;
  fallSeconds: number;
  fallAt: Vec | null;
  fallSide: number;
  lean: number;
  grazing: boolean;
  grazeSide: number;
  edgeDistance: number;
  // 0 when supported; 0..1 while tipping in the coyote span.
  coyoteProgress: number;
  // Travelled contact path for the scorch seam (capped), Perfect
  // turn points for seam knots, and the full-run trace for the
  // game-over mini map.
  path: Vec[];
  knots: Vec[];
  trace: Vec[];
  result: RunResult | null;
}

const SUBSTEP_TILES = 0.02;
// vs2: 0.65s so the sad pose is seen settling beside the
// edge before the game-over card rises (reviewer P0).
const FALL_SECONDS = 0.65;
const GRAZE_EVENT_INTERVAL_SECONDS = 0.18;
const TRACE_SPACING_TILES = 0.45;
const TRACE_MAX_POINTS = 900;

export class GameController {
  private listeners = new Set<GameEventListener>();
  private extendTrack: (count: number) => void = () => undefined;
  private tapBuffer = new TapBuffer();

  private request: RunRequest = {
    mode: "levels", level: 1, seed: "level-1",
    beatScore: null, fallTurn: null,
  };
  private phase: Phase = "ready";
  private track!: Track;
  private ball: Vec = { u: 0, v: 0 };
  private heading: Heading = "u";
  private segmentIndex = 0;
  private starPoints = 0;
  private starsCollected = 0;
  private turns = 0;
  private perfects = 0;
  private bonusPoints = 0;
  private perfectStreak = 0;
  private grazeRunSeconds = 0;
  private grazeStreak = 0;
  private timeSeconds = 0;
  private distanceTiles = 0;
  private lastMilestoneBand = 0;
  private lastTurnOffsetTiles = 0;
  private lastTurnAtSeconds = -Infinity;
  private lastTurnTier: TurnTier | null = null;
  private tempoFactor = 1;
  private drift: Vec = { u: 0, v: 0 };
  private previousSlidingOffset = 0;
  private grazeEventCooldown = 0;
  private fallProgress = 0;
  private fallSeconds = 0;
  private fallAt: Vec | null = null;
  private fallSpeed = 0;
  private fallSide = 1;
  private lean = 0;
  private grazing = false;
  private grazeSide = 1;
  private edgeDistance = 1;
  private coyoteActive = false;
  private coyoteStartedAt = 0;
  private coyoteCornerIndex = -1;
  private coyoteUsedCornerIndex = -1;
  private path: Vec[] = [];
  private knots: Vec[] = [];
  private trace: Vec[] = [];
  private traceSpacing = TRACE_SPACING_TILES;
  private result: RunResult | null = null;
  private announcedLevel = 1;

  constructor() {
    this.loadRun(this.request);
  }

  on(listener: GameEventListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(event: GameEvent): void {
    for (const listener of this.listeners) listener(event);
  }

  loadRun(request: RunRequest): void {
    this.request = request;
    const created = createTrack(request.mode, request.level, request.seed);
    this.track = created.track;
    this.extendTrack = created.extend;
    this.phase = "ready";
    this.ball = { u: 0, v: 0 };
    this.heading = "u";
    this.segmentIndex = 0;
    this.starPoints = 0;
    this.starsCollected = 0;
    this.turns = 0;
    this.perfects = 0;
    this.bonusPoints = 0;
    this.perfectStreak = 0;
    this.grazeRunSeconds = 0;
    this.grazeStreak = 0;
    this.timeSeconds = 0;
    this.distanceTiles = 0;
    this.lastMilestoneBand = 0;
    this.lastTurnOffsetTiles = 0;
    this.lastTurnAtSeconds = -Infinity;
    this.lastTurnTier = null;
    this.tempoFactor = 1;
    this.tapBuffer.reset();
    this.drift = { u: 0, v: 0 };
    this.previousSlidingOffset = 0;
    this.fallProgress = 0;
    this.fallSeconds = 0;
    this.fallAt = null;
    this.lean = 0;
    this.grazing = false;
    this.edgeDistance = 1;
    this.coyoteActive = false;
    this.coyoteCornerIndex = -1;
    this.coyoteUsedCornerIndex = -1;
    this.path = [{ ...this.ball }];
    this.knots = [];
    this.trace = [{ ...this.ball }];
    this.traceSpacing = TRACE_SPACING_TILES;
    this.result = null;
    this.announcedLevel = this.difficultyLevel();
  }

  get currentRequest(): RunRequest {
    return this.request;
  }

  get currentPhase(): Phase {
    return this.phase;
  }

  difficultyLevel(): number {
    if (this.request.mode === "levels") return this.request.level;
    return endlessLevelAtTurns(this.turns);
  }

  private get score(): number {
    return scoreForRun(
      this.timeSeconds, this.starPoints, this.bonusPoints);
  }

  start(): void {
    if (this.phase !== "ready") return;
    this.phase = "playing";
    this.tapBuffer.noteStart(0);
    this.emit({ type: "started" });
  }

  pause(): void {
    if (this.phase === "playing") this.phase = "paused";
  }

  resume(): void {
    if (this.phase === "paused") this.phase = "playing";
  }

  // One tap, judged on the game clock. In ready it starts; in
  // play it turns (or buffers inside the lockout); during the
  // coyote window it is the rescue turn. The caller owns pause,
  // restart guard and button routing.
  tap(): void {
    if (this.phase === "ready") {
      this.start();
      return;
    }
    if (this.phase !== "playing") return;
    if (this.coyoteActive) {
      this.coyoteTurn();
      return;
    }
    const outcome = this.tapBuffer.tap(this.timeSeconds * 1000);
    if (outcome === "turn") this.turn();
  }

  private currentSegment(): Segment {
    return this.track.segments[this.segmentIndex]!;
  }

  // The corner the player is aiming at: the nearest segment end
  // along the current heading. Support may already have moved to
  // the next segment on a late turn, so this is not always the
  // segment under the ball.
  private cornerSegment(): Segment {
    let best = this.currentSegment();
    let bestDistance = Infinity;
    for (let i = this.segmentIndex - 1; i <= this.segmentIndex + 1; i += 1) {
      const candidate = this.track.segments[i];
      if (!candidate || candidate.heading !== this.heading) continue;
      const distance = Math.abs(cornerOffset(candidate, this.ball));
      if (distance < bestDistance) {
        bestDistance = distance;
        best = candidate;
      }
    }
    return best;
  }

  private turn(forcedTier?: TurnTier): void {
    const segment = this.cornerSegment();
    const offset = cornerOffset(segment, this.ball);
    const tier: TurnTier = forcedTier ?? turnTier(offset);
    const oldHeading = this.heading;
    this.heading = otherHeading(this.heading);
    this.turns += 1;
    this.lastTurnOffsetTiles = offset;
    this.lastTurnAtSeconds = this.timeSeconds;
    this.lastTurnTier = tier;
    let bonus = 0;
    if (tier === "perfect") {
      this.perfects += 1;
      this.perfectStreak += 1;
      bonus = perfectStreakBonus(this.perfectStreak);
      this.bonusPoints += bonus;
      this.knots.push({ ...this.ball });
    } else {
      this.perfectStreak = 0;
    }
    this.lean = this.heading === "u" ? 1 : -1;

    // Slick stone: momentum carries the ball along its old heading
    // after the turn, a fixed 0.22 tile of drift, telegraphed by
    // the pale surface and skid marks.
    if (this.currentSegment().modifier === "slick") {
      const old = headingVector(oldHeading);
      const initial = MODIFIER.slickDriftTiles
        / MODIFIER.slickDriftTauSeconds;
      this.drift = { u: old.u * initial, v: old.v * initial };
    }

    const level = this.difficultyLevel();
    if (level > this.announcedLevel) {
      this.announcedLevel = level;
      this.emit({ type: "levelUp", level });
    }
    this.emit({
      type: "turn", tier, at: { ...this.ball },
      heading: this.heading, bonus,
      streak: this.perfectStreak,
    });
  }

  // Rescue turn inside the coyote window: always Edge quality,
  // and it only saves the run if the new heading is supported
  // within grace + 0.04 tile at the tap position.
  private coyoteTurn(): void {
    this.coyoteUsedCornerIndex = this.coyoteCornerIndex;
    this.coyoteActive = false;
    this.tapBuffer.noteStart(this.timeSeconds * 1000);
    this.turn("edge");
    const support = supportAt(
      this.track, this.ball, this.timeSeconds, this.segmentIndex,
      edgeGraceForLevel(this.difficultyLevel()) + 0.04);
    if (support.supported && support.segment !== null) {
      this.segmentIndex = support.segment.index;
      ensureSegmentsAhead(
        this.track, this.extendTrack, this.segmentIndex);
    } else {
      this.fall(this.cornerSegment(), this.currentSpeed());
    }
  }

  update(dtSeconds: number): void {
    if (this.phase === "falling") {
      this.fallSeconds += dtSeconds;
      // Horizontal velocity decays fast while tipping: the
      // hero settles beside the exit edge instead of sailing
      // off screen (vs2 reviewer P0); renderer adds gravity.
      const dir = headingVector(this.heading);
      this.ball.u += dir.u * this.fallSpeed * dtSeconds;
      this.ball.v += dir.v * this.fallSpeed * dtSeconds;
      this.fallSpeed *= Math.exp(-dtSeconds / 0.16);
      this.fallProgress = Math.min(1, this.fallSeconds / FALL_SECONDS);
      if (this.fallSeconds >= FALL_SECONDS) this.phase = "gameover";
      return;
    }
    if (this.phase !== "playing") return;

    if (this.tapBuffer.poll(this.timeSeconds * 1000)) {
      if (this.coyoteActive) this.coyoteTurn();
      else this.turn();
      if (this.phase !== "playing") return;
    }
    this.tempoFactor = rampFactor(
      this.tempoFactor,
      speedFactor(this.currentSegment()),
      dtSeconds);
    const speed = this.currentSpeed();
    const steps = Math.max(
      1, Math.ceil((speed * dtSeconds) / SUBSTEP_TILES));
    const stepDt = dtSeconds / steps;
    for (let i = 0; i < steps && this.phase === "playing"; i += 1) {
      this.step(stepDt);
    }
    this.lean *= Math.exp(-dtSeconds / 0.07);
  }

  private currentSpeed(): number {
    const difficulty = difficultyAt(this.difficultyLevel());
    return difficulty.speedTilesPerSecond
      * this.tempoFactor
      * startEaseFactor(this.timeSeconds)
      * surgeFactor(
        this.lastTurnTier, this.timeSeconds - this.lastTurnAtSeconds);
  }

  private step(dt: number): void {
    this.timeSeconds += dt;
    const segment = this.currentSegment();
    const speed = this.currentSpeed();
    const dir = headingVector(this.heading);

    this.ball.u += dir.u * speed * dt;
    this.ball.v += dir.v * speed * dt;
    this.distanceTiles += speed * dt;
    this.checkDistanceMilestone();

    // Slick drift decays exponentially; total drift is fixed.
    this.ball.u += this.drift.u * dt;
    this.ball.v += this.drift.v * dt;
    const decay = Math.exp(-dt / MODIFIER.slickDriftTauSeconds);
    this.drift.u *= decay;
    this.drift.v *= decay;

    // Wind pushes sideways along the lane axis.
    const push = lateralPush(segment);
    if (push !== 0) {
      if (segment.heading === "u") this.ball.v += push * dt;
      else this.ball.u += push * dt;
    }

    // A sliding bridge carries the ball with it.
    if (segment.modifier === "sliding") {
      const offset = slidingOffset(segment, this.timeSeconds);
      const delta = offset - this.previousSlidingOffset;
      if (segment.heading === "u") this.ball.v += delta;
      else this.ball.u += delta;
      this.previousSlidingOffset = offset;
    } else {
      this.previousSlidingOffset = 0;
    }

    appendPathPoint(this.path, this.ball);
    this.recordTrace();

    const support = supportAt(
      this.track, this.ball, this.timeSeconds, this.segmentIndex,
      edgeGraceForLevel(this.difficultyLevel()));
    if (!support.supported || support.segment === null) {
      this.handleUnsupported(speed);
      return;
    }
    // Support regained on its own (a sliding bridge came back):
    // the coyote window closes unused.
    this.coyoteActive = false;
    this.edgeDistance = support.edgeDistance;
    if (support.segment.index !== this.segmentIndex) {
      this.segmentIndex = support.segment.index;
      ensureSegmentsAhead(this.track, this.extendTrack, this.segmentIndex);
    }

    this.collectStars(support.segment);
    this.checkPortal(support.segment, support.along, support.lane);
    if (this.phase !== "playing") return;
    this.checkGraze(support.edgeDistance, support.lane, dt);
    this.checkFinish(support.segment, support.along);
  }

  private recordTrace(): void {
    const added = appendPathPoint(
      this.trace, this.ball, this.traceSpacing, TRACE_MAX_POINTS + 1);
    if (added && this.trace.length > TRACE_MAX_POINTS) {
      // Very long endless run: downsample so the mini trace keeps
      // the whole run shape instead of only the tail.
      this.trace = this.trace.filter((_, index) => index % 2 === 0);
      this.traceSpacing *= 2;
    }
  }

  private handleUnsupported(speed: number): void {
    this.grazing = false;
    this.edgeDistance = -1;
    if (!this.coyoteActive) {
      const corner = this.cornerSegment();
      if (this.coyoteUsedCornerIndex !== corner.index) {
        this.coyoteActive = true;
        this.coyoteStartedAt = this.timeSeconds;
        this.coyoteCornerIndex = corner.index;
        return;
      }
      this.fall(corner, speed);
      return;
    }
    if (this.timeSeconds - this.coyoteStartedAt >= COYOTE_SECONDS) {
      this.coyoteActive = false;
      this.fall(this.cornerSegment(), speed);
    }
  }

  private checkDistanceMilestone(): void {
    const metres = this.distanceTiles * METRES_PER_TILE;
    const band = Math.floor(metres / DISTANCE_THEME_BAND_METRES);
    if (band > this.lastMilestoneBand) {
      this.lastMilestoneBand = band;
      this.emit({
        type: "distanceMilestone",
        metres: band * DISTANCE_THEME_BAND_METRES,
        themeIndex: distanceThemeIndex(metres),
      });
    }
  }

  private collectStars(segment: Segment): void {
    for (const star of segment.sparks) {
      if (star.taken) continue;
      const at = segmentPoint(segment, star.along, star.lane);
      const distance = Math.hypot(
        at.u - this.ball.u, at.v - this.ball.v);
      const radius = star.corner
        ? MODIFIER.cornerStarCollectRadiusTiles
        : MODIFIER.starCollectRadiusTiles;
      if (distance <= radius) {
        star.taken = true;
        this.starsCollected += 1;
        this.starPoints += star.value;
        this.emit({
          type: "star", at, points: star.value, corner: star.corner,
        });
      }
    }
  }

  private checkPortal(
    segment: Segment,
    along: number,
    lane: number,
  ): void {
    if (segment.modifier !== "portal") return;
    if (along < segment.length - 0.6) return;
    if (Math.abs(lane) > MODIFIER.portalRingLaneTiles) return;
    const exit = this.track.segments[Math.round(segment.variant)];
    if (!exit) return;
    this.ball = segmentPoint(exit, 0.4, 0);
    this.heading = exit.heading;
    this.segmentIndex = exit.index;
    this.drift = { u: 0, v: 0 };
    // The seam must not streak across the jump.
    this.path = [{ ...this.ball }];
    ensureSegmentsAhead(this.track, this.extendTrack, this.segmentIndex);
    this.emit({ type: "portal", at: { ...this.ball } });
  }

  private checkGraze(edgeDistance: number, lane: number, dt: number): void {
    this.grazeEventCooldown -= dt;
    this.grazing = edgeDistance >= 0
      && edgeDistance <= GRAZE_EDGE_TILES;
    if (!this.grazing) {
      // Leaving the edge band ends the graze run and its streak.
      this.grazeRunSeconds = 0;
      this.grazeStreak = 0;
      return;
    }
    this.grazeSide = lane >= 0 ? 1 : -1;
    // vs4: a sustained graze pays +1 per full second in the
    // band; brief edge brushes pay nothing, so it cannot be
    // farmed by tapping along the curb.
    this.grazeRunSeconds += dt;
    let bonus = 0;
    if (this.grazeRunSeconds >= SCORE.grazeBonusSeconds) {
      this.grazeRunSeconds -= SCORE.grazeBonusSeconds;
      this.grazeStreak += 1;
      bonus = SCORE.grazeBonusPoints;
      this.bonusPoints += bonus;
    }
    if (bonus > 0 || this.grazeEventCooldown <= 0) {
      this.grazeEventCooldown = GRAZE_EVENT_INTERVAL_SECONDS;
      this.emit({
        type: "graze", at: { ...this.ball },
        side: this.grazeSide, bonus, streak: this.grazeStreak,
      });
    }
  }

  private checkFinish(segment: Segment, along: number): void {
    if (this.request.mode !== "levels") return;
    if (segment.index !== this.track.finishSegmentIndex) return;
    if (along < this.track.finishAlong) return;
    this.phase = "complete";
    this.result = this.buildResult(true, "Ridge complete");
    this.emit({ type: "finished" });
  }

  private fall(segment: Segment, speed: number): void {
    const frame = framePosition(segment, this.ball);
    this.fallSide = frame.lane >= 0 ? 1 : -1;
    this.phase = "falling";
    this.fallProgress = 0;
    this.fallSeconds = 0;
    this.fallAt = { ...this.ball };
    this.fallSpeed = speed;

    const sinceTurn = this.timeSeconds - this.lastTurnAtSeconds;
    let feedback: string;
    if (this.turns > 0 && sinceTurn < 1.2
      && Math.abs(this.lastTurnOffsetTiles) > 0.05) {
      feedback = earlyLateLabel(this.lastTurnOffsetTiles, speed);
    } else if (this.turns === 0 && frame.along > segment.length) {
      feedback = "No turn before the edge";
    } else if (frame.along > segment.length) {
      feedback = earlyLateLabel(frame.along - segment.length, speed);
    } else {
      feedback = "Off the edge";
    }
    this.result = this.buildResult(false, feedback);
    this.emit({ type: "fell", at: { ...this.ball } });
  }

  private buildResult(finished: boolean, feedback: string): RunResult {
    return {
      score: this.score,
      level: this.difficultyLevel(),
      turns: this.turns,
      perfects: this.perfects,
      stars: this.starsCollected,
      starPoints: this.starPoints,
      bonusPoints: this.bonusPoints,
      perfectStreak: this.perfectStreak,
      elapsedSeconds: this.timeSeconds,
      distanceMetres: this.distanceTiles * METRES_PER_TILE,
      fallTurn: this.turns,
      feedback,
      finished,
    };
  }

  snapshot(): GameSnapshot {
    const progress = this.request.mode === "levels"
      ? Math.min(1, this.turns / Math.max(1, this.track.totalTurns))
      : this.difficultyLevel() / 100;
    return {
      phase: this.phase,
      mode: this.request.mode,
      level: this.request.level,
      difficultyLevel: this.difficultyLevel(),
      seed: this.request.seed,
      beatScore: this.request.beatScore,
      fallTurnFlag: this.request.fallTurn,
      track: this.track,
      ball: { ...this.ball },
      heading: this.heading,
      segmentIndex: this.segmentIndex,
      score: this.score,
      turns: this.turns,
      perfects: this.perfects,
      stars: this.starsCollected,
      starPoints: this.starPoints,
      bonusPoints: this.bonusPoints,
      perfectStreak: this.perfectStreak,
      elapsedSeconds: this.timeSeconds,
      distanceMetres: this.distanceTiles * METRES_PER_TILE,
      progress,
      timeSeconds: this.timeSeconds,
      speed: this.phase === "playing" ? this.currentSpeed() : 0,
      fallProgress: this.fallProgress,
      fallSeconds: this.fallSeconds,
      fallAt: this.fallAt ? { ...this.fallAt } : null,
      fallSide: this.fallSide,
      lean: this.lean,
      grazing: this.grazing,
      grazeSide: this.grazeSide,
      edgeDistance: this.edgeDistance,
      coyoteProgress: this.coyoteActive
        ? Math.min(
          1, (this.timeSeconds - this.coyoteStartedAt) / COYOTE_SECONDS)
        : 0,
      path: this.path,
      knots: this.knots,
      trace: this.trace,
      result: this.result,
    };
  }

  // Dev hooks, only wired behind ?dev=1 by the app layer.
  devForceFinish(): void {
    if (this.request.mode !== "levels") return;
    const last = this.track.segments[this.track.finishSegmentIndex]!;
    // Teleporting must not report a 0m complete card (vs2
    // reviewer P1): credit the full ridge distance, turns
    // and a plausible elapsed time for the skipped ride.
    const ridgeTiles = this.track.segments
      .slice(0, this.track.finishSegmentIndex)
      .reduce((sum, segment) => sum + segment.length, 0)
      + this.track.finishAlong - START_PAD_TILES;
    this.distanceTiles = Math.max(this.distanceTiles, ridgeTiles);
    this.turns = Math.max(this.turns, this.track.totalTurns);
    this.timeSeconds = Math.max(
      this.timeSeconds, ridgeTiles / 3);
    this.ball = segmentPoint(last, this.track.finishAlong - 0.05, 0);
    this.heading = last.heading;
    this.segmentIndex = last.index;
    // Revive from any phase: headless e2e may fall during the
    // evaluate roundtrip before this hook lands.
    if (this.phase === "ready") this.start();
    else this.phase = "playing";
  }

  devForceFall(): void {
    if (this.phase === "ready") this.start();
    // v26 frequent bends: +3 landed on a later segment and
    // the bot survived its own forced fall. Teleport clear.
    this.ball = { u: this.ball.u + 30, v: this.ball.v + 30 };
  }

  devPlaceAtCorner(offsetTiles: number): void {
    if (this.phase === "ready") this.start();
    const segment = this.cornerSegment();
    const frame = framePosition(segment, this.ball);
    this.ball = segmentPoint(
      segment, segment.length + offsetTiles, frame.lane);
    this.segmentIndex = segment.index;
  }

  // Deterministic coyote scene for e2e: place past the corner,
  // step the game clock in fixed increments until the tip
  // starts, then rescue-tap. Driving this from rAF polls is
  // flaky headless, where one slow frame (dt capped at 50ms)
  // can eat the whole 52ms window before a poll observes it.
  devCoyoteRescue(): { tipped: boolean; phase: Phase } {
    // Past half-width + early grace (0.775 + 0.26) so the tip
    // starts, inside rescue grace + 0.04 so the tap saves.
    this.devPlaceAtCorner(1.06);
    const stepSeconds = 1 / 240;
    for (let step = 0; step < 480; step += 1) {
      this.update(stepSeconds);
      if (this.coyoteActive) {
        this.tap();
        return { tipped: true, phase: this.phase };
      }
      if (this.phase !== "playing") break;
    }
    return { tipped: false, phase: this.phase };
  }

  devSetDistanceMetres(metres: number): void {
    this.distanceTiles = metres / METRES_PER_TILE;
    this.lastMilestoneBand = Math.floor(
      metres / DISTANCE_THEME_BAND_METRES);
  }

  devAddStarPoints(points: number): void {
    this.starPoints += points;
  }

  // Deterministic modifier scene for evidence: stand at the
  // start of segment `index` so its tell (lantern dark, wind
  // streaks, glyph) is in frame before arrival.
  devPlaceAtSegment(index: number, alongTiles = 0.4): void {
    if (this.phase === "ready") this.start();
    const segment = this.track.segments[
      Math.max(0, Math.min(
        index, this.track.segments.length - 1))]!;
    this.ball = segmentPoint(segment, alongTiles, 0);
    this.heading = segment.heading;
    this.segmentIndex = segment.index;
    this.phase = "playing";
  }

  devSetLane(lane: number): void {
    if (this.phase === "ready") this.start();
    const segment = this.currentSegment();
    const frame = framePosition(segment, this.ball);
    this.ball = segmentPoint(segment, frame.along, lane);
  }
}

export function createGameController(): GameController {
  return new GameController();
}
