export const BUILD_TAG = "d20261231-4";
export const TUNING = {
  playerCruise: 37, playerCorner: 17, accel: 22,
  policeCruise: 36, policeChaseEdge: [-0.3, -0.1, 0.1, 0.2, 0.35],
  coneRange: 150, coneHalfAngle: 0.62, eyeFillSec: 1.1, eyeDrainSec: 2.2,
  bustFillSec: 3.2, bustDrainSec: 4, bustRange: 34,
  loseSightSec: 2, searchSec: 9, sirenRadius: 230,
  introZoomSec: 2, cameraHeight: 5.2, cameraBack: 10.5, cameraAhead: 22,
} as const;
