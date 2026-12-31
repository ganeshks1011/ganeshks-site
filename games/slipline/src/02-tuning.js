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
 bustStraightCap2:0.55,bustStraightCap3:0.75, /* predictable = deadly */chaseBonusByLevel:[-0.3,-0.15,0.05,0.2,0.35],bustWindowSec:1.5,bustWindowMax:0.5,
 ramDist:8.5,ramMeterSpike:0.08,ramSlowCap:19,ramSlowSec:0.55,ramCooldownSec:3.2,
 ramGlobalCooldownSec:1.1,ramClosingMin:2.2,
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
 spawnGraceSec:3,lateSwipeSec:0.15,lateSwipeMaxDist:9,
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

