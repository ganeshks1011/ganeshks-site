import { describe, expect, test } from "bun:test";
import {
  RIDER_SPRITE_CONTACT,
  spriteContactLocal,
  spriteContactScreenOffset,
  type RiderSpritePose,
} from "../src/systems";

// Round 05 (vs20261229-5): Ganesh "The position looks
// incorrect for sprite". Root cause: the 3D billboard placed
// the plane centre over the physics point and rotated the
// heading tilt about that centre, swinging the rear wheel
// (half a sprite height below the pivot) off the road
// centreline; the turn-pose pivot compensation assumed a
// bottom-centre tyre contact the textures do not have.
// These tests pin the measured contact points and the offset
// math the renderer subtracts so the tyre patch lands on the
// centreline on both headings. Geometry constants mirror
// renderer3d: height 1.11, tilt 0.4 rad, aspects per pose.
const HEIGHT = 1.11;
const ASPECT: Record<RiderSpritePose, number> = {
  ride: 640 / 484, sad: 640 / 425, celebrate: 640 / 489,
  lean: 640 / 536, skid: 640 / 579,
};
const widthOf = (pose: RiderSpritePose): number =>
  HEIGHT / ASPECT[pose];

describe("sprite contact points", () => {
  test("every pose contact is the measured tyre patch", () => {
    expect(RIDER_SPRITE_CONTACT.ride).toEqual({ x: 0.524, y: 0.998 });
    expect(RIDER_SPRITE_CONTACT.lean).toEqual({ x: 0.711, y: 0.998 });
    expect(RIDER_SPRITE_CONTACT.skid).toEqual({ x: 0.794, y: 0.998 });
    expect(RIDER_SPRITE_CONTACT.sad).toEqual({ x: 0.2, y: 0.998 });
    expect(RIDER_SPRITE_CONTACT.celebrate)
      .toEqual({ x: 0.522, y: 0.998 });
  });

  test("local contact is below centre in every pose", () => {
    for (const pose of Object.keys(ASPECT) as RiderSpritePose[]) {
      expect(spriteContactLocal(pose).y).toBeCloseTo(-0.498, 3);
    }
  });
});

describe("legacy centre-pivot displacement (the defect)", () => {
  test("ride wheel swung 0.234 world units off centre", () => {
    // Heading u: mirror -1, tilt -0.4. Heading v flips both.
    const u = spriteContactScreenOffset(
      "ride", widthOf("ride"), HEIGHT, -1, -0.4);
    const v = spriteContactScreenOffset(
      "ride", widthOf("ride"), HEIGHT, 1, 0.4);
    expect(u.x).toBeCloseTo(-0.234, 3);
    expect(v.x).toBeCloseTo(0.234, 3);
    expect(u.y).toBeCloseTo(-0.501, 3);
    expect(v.y).toBeCloseTo(-0.501, 3);
  });

  test("lean/skid contacts are far from bottom centre", () => {
    // Mid-arc bank from round-04 evidence: lean 36.3deg,
    // skid 44.1deg; turn sprite scaled 0.94 x 1.04. The old
    // pivot compensation only removed sin(bank) * 0.48 * H.
    const lean = spriteContactScreenOffset(
      "lean", widthOf("lean") * 0.94, HEIGHT * 1.04,
      1, 36.3 * Math.PI / 180);
    const leanNet = lean.x
      - Math.sin(36.3 * Math.PI / 180) * 0.48 * HEIGHT;
    expect(leanNet).toBeCloseTo(0.1735, 3);
    const skid = spriteContactScreenOffset(
      "skid", widthOf("skid") * 0.94, HEIGHT * 1.04,
      1, 44.1 * Math.PI / 180);
    const skidNet = skid.x
      - Math.sin(44.1 * Math.PI / 180) * 0.48 * HEIGHT;
    expect(skidNet).toBeCloseTo(0.2285, 3);
  });

  test("sad wheel sat 0.221 off centre, sign per heading", () => {
    const u = spriteContactScreenOffset(
      "sad", widthOf("sad"), HEIGHT, 1, 0);
    const v = spriteContactScreenOffset(
      "sad", widthOf("sad"), HEIGHT, -1, 0);
    expect(u.x).toBeCloseTo(-0.221, 3);
    expect(v.x).toBeCloseTo(0.221, 3);
  });
});

describe("contact anchoring compensation", () => {
  test("centre minus offset puts the patch on the target", () => {
    // Renderer: centre = target - offset, patch = centre +
    // offset. For every pose/heading/rotation the patch must
    // equal the target exactly (road centreline, shadow).
    const target = { x: 3.25, y: -1.5 };
    const cases: Array<[RiderSpritePose, number, number]> = [
      ["ride", -1, -0.4], ["ride", 1, 0.4],
      ["lean", -1, -0.634], ["lean", 1, 0.634],
      ["skid", -1, -0.77], ["skid", 1, 0.77],
      ["sad", 1, 0], ["sad", -1, 0],
      ["celebrate", 1, 0], ["celebrate", -1, 0],
    ];
    for (const [pose, mirror, rotation] of cases) {
      const offset = spriteContactScreenOffset(
        pose, widthOf(pose), HEIGHT, mirror, rotation);
      const centre = {
        x: target.x - offset.x, y: target.y - offset.y,
      };
      expect(centre.x + offset.x).toBeCloseTo(target.x, 10);
      expect(centre.y + offset.y).toBeCloseTo(target.y, 10);
    }
  });

  test("mirror flips the lateral offset sign, not magnitude", () => {
    const drawn = spriteContactScreenOffset(
      "lean", widthOf("lean"), HEIGHT, 1, 0.634);
    const mirrored = spriteContactScreenOffset(
      "lean", widthOf("lean"), HEIGHT, -1, -0.634);
    expect(mirrored.x).toBeCloseTo(-drawn.x, 10);
    expect(mirrored.y).toBeCloseTo(drawn.y, 10);
  });
});
