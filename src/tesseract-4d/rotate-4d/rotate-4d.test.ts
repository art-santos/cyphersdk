import { describe, it, expect } from "bun:test";
import { rotate4D, extractVec4 } from "./rotate-4d.ts";
import type {
  Vector4D,
  RotationPlane4D,
  Rotate4DParams,
} from "./rotate-4d.types.ts";

function calcNorm4D(v: Vector4D | readonly number[]): number {
  const [x, y, z, w] = extractVec4(v);
  return Math.sqrt(x * x + y * y + z * z + w * w);
}

describe("rotate4D - 4D SO(4) Givens Rotation Engine", () => {
  const EPSILON = 1e-9;

  describe("1. All 6 Principal Rotation Planes", () => {
    it("should rotate by pi/2 on (1,0,0,0) in XY plane yielding (0,1,0,0) and preserving z, w", () => {
      const v: Vector4D = { x: 1, y: 0, z: 0, w: 0 };
      const res = rotate4D(v, "XY", Math.PI / 2);

      expect(Math.abs(res.x - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(res.y - 1)).toBeLessThan(EPSILON);
      expect(Math.abs(res.z - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(res.w - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(calcNorm4D(res) - 1.0)).toBeLessThan(EPSILON);
    });

    it("should rotate by pi/2 on (1,0,0,0) in XZ plane yielding (0,0,1,0) and preserving y, w", () => {
      const v: Vector4D = { x: 1, y: 0, z: 0, w: 0 };
      const res = rotate4D(v, "XZ", Math.PI / 2);

      expect(Math.abs(res.x - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(res.y - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(res.z - 1)).toBeLessThan(EPSILON);
      expect(Math.abs(res.w - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(calcNorm4D(res) - 1.0)).toBeLessThan(EPSILON);
    });

    it("should rotate by pi/2 on (0,1,0,0) in YZ plane yielding (0,0,1,0) and preserving x, w", () => {
      const v: Vector4D = { x: 0, y: 1, z: 0, w: 0 };
      const res = rotate4D(v, "YZ", Math.PI / 2);

      expect(Math.abs(res.x - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(res.y - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(res.z - 1)).toBeLessThan(EPSILON);
      expect(Math.abs(res.w - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(calcNorm4D(res) - 1.0)).toBeLessThan(EPSILON);
    });

    it("should rotate in XW plane affecting x and w coordinates while preserving y and z", () => {
      const v: Vector4D = { x: 1, y: 0, z: 0, w: 0 };
      const res = rotate4D(v, "XW", Math.PI / 2);

      // (1, 0, 0, 0) rotated by pi/2 in XW yields (0, 0, 0, 1)
      expect(Math.abs(res.x - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(res.y - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(res.z - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(res.w - 1)).toBeLessThan(EPSILON);
      expect(Math.abs(calcNorm4D(res) - 1.0)).toBeLessThan(EPSILON);

      // Arbitrary point testing coordinate coupling in XW
      const p: Vector4D = { x: 3, y: 7, z: 11, w: 4 };
      const angle = Math.PI / 4;
      const rotP = rotate4D(p, "XW", angle);
      const expectedX = 3 * Math.cos(angle) - 4 * Math.sin(angle);
      const expectedW = 3 * Math.sin(angle) + 4 * Math.cos(angle);

      expect(Math.abs(rotP.x - expectedX)).toBeLessThan(EPSILON);
      expect(rotP.y).toBe(7); // Unaffected
      expect(rotP.z).toBe(11); // Unaffected
      expect(Math.abs(rotP.w - expectedW)).toBeLessThan(EPSILON);
    });

    it("should rotate by pi/2 on (0,1,0,0) in YW plane yielding (0,0,0,1) and preserving x, z", () => {
      const v: Vector4D = { x: 0, y: 1, z: 0, w: 0 };
      const res = rotate4D(v, "YW", Math.PI / 2);

      expect(Math.abs(res.x - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(res.y - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(res.z - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(res.w - 1)).toBeLessThan(EPSILON);
      expect(Math.abs(calcNorm4D(res) - 1.0)).toBeLessThan(EPSILON);
    });

    it("should rotate by pi/2 on (0,0,1,0) in ZW plane yielding (0,0,0,1) and preserving x, y", () => {
      const v: Vector4D = { x: 0, y: 0, z: 1, w: 0 };
      const res = rotate4D(v, "ZW", Math.PI / 2);

      expect(Math.abs(res.x - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(res.y - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(res.z - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(res.w - 1)).toBeLessThan(EPSILON);
      expect(Math.abs(calcNorm4D(res) - 1.0)).toBeLessThan(EPSILON);
    });
  });

  describe("2. Euclidean Norm Conservation", () => {
    const planes: readonly RotationPlane4D[] = ["XY", "XZ", "YZ", "XW", "YW", "ZW"];
    const testAngles = [0.1, Math.PI / 7, -Math.PI / 3, 1.234, 2.718, -2.1];

    it("should strictly preserve Euclidean norm ||R(p)|| = ||p|| across all 6 planes for arbitrary angles", () => {
      const testVectors: readonly Vector4D[] = [
        { x: 1, y: 0, z: 0, w: 0 },
        { x: 0, y: 2, z: 0, w: 0 },
        { x: -1, y: 1, z: -1, w: 1 },
        { x: 3, y: -4, z: 12, w: -84 },
      ];

      for (const vec of testVectors) {
        const initialNorm = calcNorm4D(vec);
        for (const plane of planes) {
          for (const angle of testAngles) {
            const rot = rotate4D(vec, plane, angle);
            const rotNorm = calcNorm4D(rot);
            expect(Math.abs(rotNorm - initialNorm)).toBeLessThan(EPSILON);
          }
        }
      }
    });

    it("should preserve Euclidean norm on 4D centered hypercube vertices", () => {
      const centeredVertex: Vector4D = { x: -1, y: 1, z: 1, w: -1 };
      const initialNorm = calcNorm4D(centeredVertex);
      expect(Math.abs(initialNorm - 2.0)).toBeLessThan(EPSILON);

      for (const plane of planes) {
        const rot = rotate4D(centeredVertex, plane, Math.PI / 3);
        expect(Math.abs(calcNorm4D(rot) - 2.0)).toBeLessThan(EPSILON);
      }
    });
  });

  describe("3. Identity Rotations", () => {
    const planes: readonly RotationPlane4D[] = ["XY", "XZ", "YZ", "XW", "YW", "ZW"];
    const testVector: Vector4D = { x: 2.5, y: -1.7, z: 0.8, w: 4.2 };

    it("should act as exact identity when rotating by 0 radians", () => {
      for (const plane of planes) {
        const res = rotate4D(testVector, plane, 0);
        expect(Math.abs(res.x - testVector.x)).toBeLessThan(EPSILON);
        expect(Math.abs(res.y - testVector.y)).toBeLessThan(EPSILON);
        expect(Math.abs(res.z - testVector.z)).toBeLessThan(EPSILON);
        expect(Math.abs(res.w - testVector.w)).toBeLessThan(EPSILON);
      }
    });

    it("should act as identity when rotating by 2*pi radians", () => {
      for (const plane of planes) {
        const res = rotate4D(testVector, plane, 2 * Math.PI);
        expect(Math.abs(res.x - testVector.x)).toBeLessThan(EPSILON);
        expect(Math.abs(res.y - testVector.y)).toBeLessThan(EPSILON);
        expect(Math.abs(res.z - testVector.z)).toBeLessThan(EPSILON);
        expect(Math.abs(res.w - testVector.w)).toBeLessThan(EPSILON);
      }
    });

    it("should act as identity when rotating by -2*pi radians", () => {
      for (const plane of planes) {
        const res = rotate4D(testVector, plane, -2 * Math.PI);
        expect(Math.abs(res.x - testVector.x)).toBeLessThan(EPSILON);
        expect(Math.abs(res.y - testVector.y)).toBeLessThan(EPSILON);
        expect(Math.abs(res.z - testVector.z)).toBeLessThan(EPSILON);
        expect(Math.abs(res.w - testVector.w)).toBeLessThan(EPSILON);
      }
    });
  });

  describe("4. Dual Signatures Support", () => {
    it("should support positional arguments: rotate4D(point, plane, angle)", () => {
      const pt: Vector4D = { x: 1, y: 2, z: 3, w: 4 };
      const res = rotate4D(pt, "XY", Math.PI / 4);

      expect(typeof res.x).toBe("number");
      expect(typeof res.y).toBe("number");
      expect(res.z).toBe(3);
      expect(res.w).toBe(4);
    });

    it("should support parameter object with angle: rotate4D({ point, plane, angle })", () => {
      const pt: Vector4D = { x: 1, y: 2, z: 3, w: 4 };
      const params: Rotate4DParams = {
        point: pt,
        plane: "XY",
        angle: Math.PI / 4,
      };
      const res = rotate4D(params);

      const expected = rotate4D(pt, "XY", Math.PI / 4);
      expect(Math.abs(res.x - expected.x)).toBeLessThan(EPSILON);
      expect(Math.abs(res.y - expected.y)).toBeLessThan(EPSILON);
      expect(Math.abs(res.z - expected.z)).toBeLessThan(EPSILON);
      expect(Math.abs(res.w - expected.w)).toBeLessThan(EPSILON);
    });

    it("should support parameter object with theta alias", () => {
      const pt: Vector4D = { x: 2, y: 3, z: 5, w: 7 };
      const res = rotate4D({
        point: pt,
        plane: "XW",
        angle: Math.PI / 3,
        theta: Math.PI / 3,
      });

      const expected = rotate4D(pt, "XW", Math.PI / 3);
      expect(Math.abs(res.x - expected.x)).toBeLessThan(EPSILON);
      expect(Math.abs(res.y - expected.y)).toBeLessThan(EPSILON);
      expect(Math.abs(res.z - expected.z)).toBeLessThan(EPSILON);
      expect(Math.abs(res.w - expected.w)).toBeLessThan(EPSILON);
    });

    it("should accept tuple coordinates [x, y, z, w]", () => {
      const tuple = [1, 0, 0, 0] as const;
      const resPos = rotate4D(tuple, "XY", Math.PI / 2);
      expect(Math.abs(resPos.x - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(resPos.y - 1)).toBeLessThan(EPSILON);

      const resObj = rotate4D({ point: tuple, plane: "XY", angle: Math.PI / 2 });
      expect(Math.abs(resObj.x - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(resObj.y - 1)).toBeLessThan(EPSILON);
    });
  });

  describe("5. Inverse Rotations and Group Properties", () => {
    it("should satisfy R(-theta) · R(theta) · v = v", () => {
      const v: Vector4D = { x: 1.5, y: -2.3, z: 4.1, w: -0.9 };
      const angle = 1.15;

      for (const plane of ["XY", "XZ", "YZ", "XW", "YW", "ZW"] as const) {
        const forward = rotate4D(v, plane, angle);
        const inverse = rotate4D(forward, plane, -angle);

        expect(Math.abs(inverse.x - v.x)).toBeLessThan(EPSILON);
        expect(Math.abs(inverse.y - v.y)).toBeLessThan(EPSILON);
        expect(Math.abs(inverse.z - v.z)).toBeLessThan(EPSILON);
        expect(Math.abs(inverse.w - v.w)).toBeLessThan(EPSILON);
      }
    });

    it("should be additive: R(a) · R(b) · v = R(a + b) · v within the same plane", () => {
      const v: Vector4D = { x: 1, y: 2, z: 3, w: 4 };
      const a = 0.6;
      const b = 0.9;

      for (const plane of ["XY", "XZ", "YZ", "XW", "YW", "ZW"] as const) {
        const step1 = rotate4D(v, plane, a);
        const step2 = rotate4D(step1, plane, b);
        const combined = rotate4D(v, plane, a + b);

        expect(Math.abs(step2.x - combined.x)).toBeLessThan(EPSILON);
        expect(Math.abs(step2.y - combined.y)).toBeLessThan(EPSILON);
        expect(Math.abs(step2.z - combined.z)).toBeLessThan(EPSILON);
        expect(Math.abs(step2.w - combined.w)).toBeLessThan(EPSILON);
      }
    });
  });
});
