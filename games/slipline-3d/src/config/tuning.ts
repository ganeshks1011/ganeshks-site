export const BUILD_TAG = "d20261231-6";
export const TUNING = {
  playerCruise: 34, playerCorner: 17, accel: 20, nitroSpeed: 47, brakeSpeed: 7, offRoadSpeed: 15,
  steerRate: 1.55, steerResponse: 7, nitroDrain: 0.34, nitroRegen: 0.09,
  policeCruise: 31, policeChaseEdge: [-0.3, -0.1, 0.1, 0.2, 0.35],
  coneRange: 150, coneHalfAngle: 0.62, eyeFillSec: 1.1, eyeDrainSec: 2.2,
  bustFillSec: 3.2, bustDrainSec: 4, bustRange: 34,
  loseSightSec: 2, searchSec: 9, sirenRadius: 230,
  introZoomSec: 2, cameraHeight: 4.9, cameraBack: 9.3, cameraAhead: 22,
} as const;
