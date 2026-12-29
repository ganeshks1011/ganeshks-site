import {
  InstancedMesh,
  Matrix4,
  Quaternion,
  Vector3,
  type BufferGeometry,
  type Material,
} from "three";

// One draw call for N copies of the same prop. This is the single
// biggest draw-call lever for trees, rocks, gems, houses.

export interface PropTransform {
  readonly position: readonly [number, number, number];
  readonly rotationY?: number;
  readonly scale?: number;
}

const scratchMatrix = new Matrix4();
const scratchPosition = new Vector3();
const scratchQuaternion = new Quaternion();
const scratchScale = new Vector3();
const UP = new Vector3(0, 1, 0);

/**
 * Build an InstancedMesh from transforms. Allocate for the maximum
 * count you will ever show; use setVisibleCount to scale density
 * per quality tier without reallocating.
 */
export function createInstancedProps(
  geometry: BufferGeometry,
  material: Material,
  transforms: readonly PropTransform[],
): InstancedMesh {
  const mesh = new InstancedMesh(geometry, material, transforms.length);
  transforms.forEach((transform, index) => {
    const scale = transform.scale ?? 1;
    scratchPosition.set(...transform.position);
    scratchQuaternion.setFromAxisAngle(UP, transform.rotationY ?? 0);
    scratchScale.setScalar(scale);
    scratchMatrix.compose(scratchPosition, scratchQuaternion, scratchScale);
    mesh.setMatrixAt(index, scratchMatrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

/** Show a fraction of the allocated instances (tier propScale). */
export function setVisibleFraction(
  mesh: InstancedMesh,
  fraction: number,
  allocatedCount: number,
): void {
  const clamped = Math.min(1, Math.max(0, fraction));
  mesh.count = Math.floor(allocatedCount * clamped);
}
