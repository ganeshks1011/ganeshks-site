"use strict";
/* =====================================================================
   MODULE 2 · TUNING CONFIG — every pace/difficulty constant in one place
   ===================================================================== */
var TUNING={
 /* Escape fix (Ganesh: once chase starts, no way to escape; make the
    car faster): cruise 31 -> 37 m/s (tested 31/34/37/38 in sim),
    chase edge ~0 early so corners + LOS breaks shed the tail instead
    of the cop locking on at player+bonus forever. */
 playerSpeed:37,playerBoost:6,playerAccel:14,playerBrake:44,
 playerStartSpeed:23,turnSpeed:24,shallowTurnSpeed:26,
 uTurnSpeed:13.5,uTurnSlowCap:15.5,uTurnSlowSec:0.85,
 roadblockSlowCap:10,roadblockSlowSec:0.9,
 policeSpeed:34.5,policeSpeedTopLevel:35.5,policeStartSpeed:26,
 policeAccel:11.5,policeBrake:40,policeTurnSpeed:20,policeSharpTurnSpeed:13,
 policeTailGap:8.5,spawnMinDist:165,spawnMinRoadDist:255,tailDesiredGap:19,chaseSpeedBoost:0.5,chaseAccel:13,
 coneRange:132,coneHalfAngle:0.6,hearingRange:18,
 detectNearDist:60,detectMidDist:110,
 detectGraceSec:0.25,detectFillNearSec:0.7,detectFillMidSec:1.0,detectFillFarSec:1.3,
 eyeDecayPerSec:1.15,chaseMemorySec:2.0,investigateSec:3.2,
 /* Follow-from-first-sighting: a cop that can see you (cone/hearing +
    LOS) steers after you immediately at suspicion speed, escalating to
    chase speed only when the eye fills. Suspicion speed stays just
    under the player's so a brief far cone crossing stays escapable;
    the mid-edge U-turn needs a real sighting (eye past the graze
    threshold) and a route that is genuinely shorter reversed. */
 followEyeMin:0.18,followSpeedCap:35.6,uturnCooldownSec:2.8,
 uturnMinEdgeDist:12,uturnRouteSaving:20,
 searchSecByLevel:[8,9,10,11,13],searchGraceSec:1.6,
 /* Catch meter: fills only while a cop holds line of sight inside tail
    range; faster closer, faster again with 2+ cops on you. Breaking sight
    drains it (full drain ~2.5s unseen). Rates are per-second. */
  /* Threat band (R5 P0, median-run pressure): the meter is cumulative
     pursuer pressure, not an instant tail gauge. It fills from the
     moment a cop is filling its eye on you (scaled by eye), sums
     every pursuer holding sight with diminishing returns, and rises
     faster when a cop is closing. While they are still hunting
     (chase grace / search / fresh pin) it drains slowly, so repeated
     refinds accumulate through the 20-70% band; only truly losing
     them drains it fast. Fill eases as the meter climbs (sticky
     band): busting needs a sustained close tail, a pin, rams, or
     predictable straight driving, which bypasses the easing. */
 tailRange:105,bustRateEdge:0.026,bustRateClose:0.22,bustCloseDist:18,
 bustMultiCopMult:1.2,pinnedSpeed:12,pinnedDist:26,bustRatePinned:1.0,
 bustDrainClear:0.44,bustDrainHunted:0.16,bustDrainSeenFar:0.09,
 bustBandEase:0.75, /* fill *= 1-ease*busted, unless straight/pinned */
 bustRateMultByLevel:[0.8,0.85,0.92,0.92,0.95],
 bustFillCap:0.34,bustStraight2Mult:3,bustStraight3Mult:4.5,
 /* Multiplier clamp (human tuning): per-city/level data may tilt
    the catch meter, never multiply it into a different game.
    Difficulty comes from police count/skill/geometry; a data
    bustRateMult of 3-4.5 (old L1/L2 cells) made the opening
    level the hardest for a human while the planner still
    escaped, and 0.06 made breather levels pressure-free. */
 bustRateMultMin:0.15,bustRateMultMax:1.6,
 singleCopFillCapMin:0.07,singleCopFillCapMax:0.17,
 bustDrainMultMin:0.65,bustDrainMultMax:2.6,
 bustStraightCap2:0.55,bustStraightCap3:0.75, /* predictable = deadly */chaseBonusByLevel:[-0.3,-0.15,0.05,0.2,0.35],bustWindowSec:1.5,bustWindowMax:0.5,
 ramDist:8.5,ramMeterSpike:0.08,ramSlowCap:19,ramSlowSec:0.55,ramCooldownSec:3.2,
 ramGlobalCooldownSec:1.1,ramClosingMin:2.2,
 /* Contact mechanics (Ganesh + council): traffic bump taxes only
    on actual body contact during a chase; clean pass is free,
    non-chase traffic yields. Two-way shunt: clip a cop's rear
    quarter to slow THEM, head-on costs the player. Threading
    pays a clean tight pass. One anti-chain grace covers every
    contact tax so a cluster cannot chain-drain the meter. */
 trafficBumpSlowCap:16,trafficBumpSlowSec:0.7,trafficBumpMeter:0.05,
 trafficBumpGraceSec:1.6,trafficBumpCarCooldownSec:2.5,
 shuntPoliceSlowCap:13,shuntPoliceSlowSec:1.5,shuntPlayerSlowCap:15,
 shuntPlayerSlowSec:0.8,shuntMeter:0.06,shuntCooldownSec:2.2,
 threadPts:150,threadMeterRelief:0.03,threadCooldownSec:6,
 threadChainWindowSec:4,threadMinSpeed:22,
 /* Predictable-driver response + heat: turning always beats both. */
 avenueStreak:2,avenueCooldownSec:5,avenueAssignSec:14,
 avenueRoadblockWarnSec:3.5,avenueRoadblockSec:18,spawnCoverageDist:75,
 avenueRoadblockSlowCap:2.5,avenueRoadblockSlowSec:3.4,roadblockMeterSpike:0.24,
 heat1At:72,heat2At:108,
 closeCallDist:11,closeCallSpeed:24,closeCallCooldownSec:5,boostSec:0.8,
 /* Route trade-offs (Bit3): avenue = fast but exposed, narrow =
    slow but concealing. Single answers: contact = ram (<8.5m,
    aligned, closing); close call = head-on pass <11m; near miss =
    side pass 11-15m at speed, never a bust. */
 avenueSpeedMult:1.08,narrowSpeedMult:0.88,
 avenueDetectMult:1.3,narrowDetectMult:0.55,narrowEyeDecayMult:1.7,
 nearMissDist:21,nearMissSpeed:22,nearMissCooldownSec:6,nearMissPts:100,
 /* Start fairness (Ganesh: police not too close at the start):
    every unit starts >=270m Euclidean from the player (beyond the
    230m siren radius and the ~262m screen diagonal, so nobody is
    visible/audible/in cone at t=0) and the scripted/beat cop waits
    >=330m of road ahead. Enforced in pickSpawns, the beat-cop
    placement, and a final startLevel pass over every unit. */
 startMinPoliceDist:270,startMinBeatRoadDist:330,
 spawnGraceSec:4,lateSwipeSec:0.15,lateSwipeMaxDist:9,
 garageRadius:42,garageHideSec:1.4,garageCooldownSec:25,
 blockSightDist:24, /* metres from a road that counts as inside a block */
 /* Car centred on screen (Ganesh): no look-ahead offset pushing it
    low; zoomed out instead so ~205m shows ahead AND behind at
    390x844 (siren radius 230m, edge markers cover the last metres). */
 /* Tighter view so speed reads on screen (~95px/s at cruise on a
    phone vs 64 before); car stays centred by default (Ganesh), the
    0.62 lower-third anchor is a pause-menu A/B toggle only. */
 cameraViewHeightM:300,cameraViewWidthM:430,
 cameraLookAheadBase:0,cameraLookAheadPerSpeed:0,cameraLookAheadMax:0
};


/* Per-city parity overrides (round-01 council: Vegas L5 near-0,
   Tokyo L1 spotted-never-escapes, Pondicherry too calm, Sydney
   L3/L5 0% in baseline sim). Merged over map.tuningByLevel in
   loadMap; only outlier city/levels listed, defaults elsewhere.
   Indexed L1..L5, null = no override. Tuned against seeded
   autoplay sim (seed 101, 16 runs) in loop/slipline-overall-9. */
var CITY_TUNING={
 /* Round-02 parity: L1 escape 50-92 / L3 35-78 / L5 18-52 pooled
    over 3 seeds, monotonic, spotted<100 in half of L1 cells.
    L1 detect/cone eased so a clean line can stay unseen; bust
    pressure carries difficulty instead of guaranteed sightings. */
 "seattle-downtown":[{bustRateMult:3.2,bustDrainMult:0.8,singleCopFillCap:0.4,detectMult:0.32,coneRange:102,encounterDist:135,exitUnlockSec:6},
   null,{detectMult:1.05},null,null],
 "toronto-downtown":[{bustRateMult:3.4,bustDrainMult:0.8,singleCopFillCap:0.42,detectMult:0.34,coneRange:104,encounterDist:110,exitUnlockSec:8},
   null,{bustRateMult:1.15},null,
   {bustRateMult:0.38,bustDrainMult:1.55}],
 "mumbai-fort":[{bustRateMult:2.6,bustDrainMult:0.9,singleCopFillCap:0.32,detectMult:0.2,coneRange:98},
   null,null,null,null],
 "delhi-cp":[{bustRateMult:2.2,bustDrainMult:0.85,singleCopFillCap:0.34,losBreakBonus:0.1,detectMult:0.3,coneRange:102,encounterDist:130,exitUnlockSec:7},
   null,{bustRateMult:0.85,bustDrainMult:1.15},null,
   {bustRateMult:0.3,bustDrainMult:1.9,chaseBonus:-0.2,losBreakBonus:0.2,singleCopFillCap:0.07,pursuerCap:2,avenueSpeedMult:1.12}],
 "bengaluru-mg":[{bustRateMult:1.7,bustDrainMult:0.95,singleCopFillCap:0.3,losBreakBonus:0.1,detectMult:0.2,coneRange:98},
   null,{bustRateMult:0.85,bustDrainMult:1.15},null,null],
 "chennai-anna-salai":[
   {bustRateMult:1.5,bustDrainMult:1.3,singleCopFillCap:0.27,detectMult:0.3,coneRange:100},
   null,null,null,null],
 /* Human-tuning pass (degraded driver, loop/slipline-human-tuning):
    Pondicherry L2 map data (bust 3.8) was the wall and L3/L4 the
    breather; Tokyo L1 was unseen-only while L4/L5 crushed; Vegas
    and Dubai L1 were harder than L2-L4. L1 keeps a clean unseen
    line (detect/cone eased) but a spotted L1 run must still be
    escapable: low fill cap + real drain, pressure from sightings
    not from a multiplied meter. */
 "pondicherry-white-town":[
   {bustRateMult:1.1,bustDrainMult:1.0,singleCopFillCap:0.16,losBreakBonus:0.1,detectMult:0.45,coneRange:108},
   {bustRateMult:0.6,bustDrainMult:1.4,singleCopFillCap:0.12,losBreakBonus:0.1,avenueSpeedMult:1.12},
   {bustRateMult:1.35,bustDrainMult:0.8},
   {bustRateMult:0.4,bustDrainMult:1.7,singleCopFillCap:0.09,losBreakBonus:0.22},
   {bustRateMult:1.0,bustDrainMult:0.85,detectMult:1.35,encounterDist:140,exitUnlockSec:6}],
 "london-mayfair":[{bustRateMult:4.5,bustDrainMult:0.7,singleCopFillCap:0.45,detectMult:0.3,coneRange:100,avenueSpeedMult:1.12,encounterDist:120,exitUnlockSec:8},
   null,null,null,
   {bustRateMult:0.58,bustDrainMult:1.2,losBreakBonus:0.14}],
 "nyc-midtown":[{bustRateMult:3.0,bustDrainMult:0.8,singleCopFillCap:0.36,detectMult:0.26,coneRange:100,encounterDist:140,exitUnlockSec:5},
   null,null,null,
   {bustRateMult:1.55,bustDrainMult:0.8,detectMult:1.15,losBreakBonus:0.05}],
 "tokyo-ginza":[{bustRateMult:0.7,bustDrainMult:1.4,singleCopFillCap:0.13,chaseBonus:-0.5,detectMult:0.95,coneRange:132,losBreakBonus:0.18,exitUnlockSec:2.2,avenueSpeedMult:1.04},
   null,null,
   {bustRateMult:0.35,bustDrainMult:1.9,singleCopFillCap:0.08,losBreakBonus:0.22,chaseBonus:-0.5,detectMult:0.8,coneRange:128},
   {bustRateMult:0.8,bustDrainMult:1.25,detectMult:0.95,encounterDist:140,exitUnlockSec:4}],
 "paris-marais":[{bustRateMult:3.8,bustDrainMult:0.75,singleCopFillCap:0.4,detectMult:0.24,coneRange:98,encounterDist:140,exitUnlockSec:5},
   null,{bustRateMult:0.85,bustDrainMult:1.15},null,
   {bustRateMult:1.45,bustDrainMult:0.85,detectMult:1.1}],
 /* Blockers2 Sydney (degraded human-proxy, 12 runs/cell):
    baseline 83/25/50/0/33, L3 median 103s. L2/L4 had no override
    and inherited full-pressure defaults; eased meter+drain+detect
    like L3/L5, L3 detect 0.55->0.5 ends the hide loop sooner.
    Result 83/67/58/50/25 monotonic, medians <=90s. */
 "sydney-cbd":[{bustRateMult:0.34,bustDrainMult:1.9,losBreakBonus:0.2,chaseBonus:-0.6,detectMult:0.36,coneRange:104},
   {bustRateMult:0.3,bustDrainMult:2.0,singleCopFillCap:0.085,losBreakBonus:0.23,chaseBonus:-0.6,detectMult:0.5,coneRange:109,avenueSpeedMult:1.11},
   {bustRateMult:0.16,bustDrainMult:2.8,singleCopFillCap:0.06,chaseBonus:-0.9,detectMult:0.5,losBreakBonus:0.3,avenueSpeedMult:1.15},
   {bustRateMult:0.16,bustDrainMult:2.5,singleCopFillCap:0.07,losBreakBonus:0.29,chaseBonus:-0.92,detectMult:0.5,coneRange:112,avenueSpeedMult:1.15},
   {bustRateMult:0.2,bustDrainMult:2.4,singleCopFillCap:0.06,chaseBonus:-0.7,detectMult:0.65,losBreakBonus:0.26,avenueSpeedMult:1.15}],
 "las-vegas-strip":[{bustRateMult:0.35,bustDrainMult:1.9,singleCopFillCap:0.1,losBreakBonus:0.2,detectMult:0.7,coneRange:116,avenueSpeedMult:1.1,chaseBonus:-0.7,exitUnlockSec:1.6},
   {bustRateMult:1.1},
   {bustRateMult:0.22,bustDrainMult:2.4,losBreakBonus:0.26,avenueSpeedMult:1.2,chaseBonus:-0.4},
   {bustRateMult:1.25,bustDrainMult:0.9,singleCopFillCap:0.14},
   {bustRateMult:0.18,bustDrainMult:2.6,chaseBonus:-0.5,pursuerCap:2,avenueSpeedMult:1.22,losBreakBonus:0.22}],
 "dubai-business-bay":[{bustRateMult:0.8,bustDrainMult:1.25,singleCopFillCap:0.12,losBreakBonus:0.18,detectMult:0.4,coneRange:104,encounterDist:150,exitUnlockSec:3,avenueSpeedMult:1.08,chaseBonus:-0.6},
   {bustRateMult:0.7,bustDrainMult:1.3,singleCopFillCap:0.11,losBreakBonus:0.14,avenueSpeedMult:1.12},
   {bustRateMult:0.85,bustDrainMult:1.15},
   {bustRateMult:0.65,bustDrainMult:1.35,singleCopFillCap:0.11,losBreakBonus:0.14,avenueSpeedMult:1.12},
   {bustRateMult:0.38,bustDrainMult:1.7,losBreakBonus:0.2,avenueSpeedMult:1.15}]
};
