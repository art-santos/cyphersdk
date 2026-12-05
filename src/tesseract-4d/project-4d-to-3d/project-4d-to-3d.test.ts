import { describe, expect, it } from "bun:test";
import { project4Dto3D } from "./project-4d-to-3d.ts";
import {
  DEFAULT_4D_CAMERA_DISTANCE,
  MIN_4D_CAMERA_DISTANCE,
  PROJECTION_EPSILON,
  type Vector4D,
} from "./project-4d-to-3d.types.ts";

describe("project4Dto3D", () => {
  describe("Perspective Projection Formula: scale = d / (d - w)", () => {
    it("should project the 4D origin (0, 0, 0, 0) to 3D origin (0, 0, 0)", () => {
      const result = project4Dto3D([0, 0, 0, 0]);
      expect(result.x).toBeCloseTo(0, 9);
      expect(result.y).toBeCloseTo(0, 9);
      expect(result.z).toBeCloseTo(0, 9);
    });

    it("should keep x, y, z unchanged when w = 0 (scale = 1.0)", () => {
      const v: Vector4D = { x: 1.5, y: -2.5, z: 3.75, w: 0 };
      const result = project4Dto3D(v);

      // With w = 0 and d = 3.0, scale = 3.0 / (3.0 - 0) = 1.0
      expect(result.x).toBeCloseTo(1.5, 9);
      expect(result.y).toBeCloseTo(-2.5, 9);
      expect(result.z).toBeCloseTo(3.75, 9);
    });

    it("should keep x, y, z unchanged when w = 0 for any camera distance d", () => {
      const point = [2.0, -3.0, 4.0, 0] as const;
      const distances = [2.001, 2.5, 3.0, 5.0, 10.0, 100.0];

      for (const d of distances) {
        const result = project4Dto3D(point, d);
        // scale = d / (d - 0) = 1.0
        expect(result.x).toBeCloseTo(2.0, 9);
        expect(result.y).toBeCloseTo(-3.0, 9);
        expect(result.z).toBeCloseTo(4.0, 9);
      }
    });

    it("should magnify coordinates when w > 0 (scale > 1.0)", () => {
      // With d = 3.0 and w = 1.0: denom = 3.0 - 1.0 = 2.0, scale = 3.0 / 2.0 = 1.5
      const point = [2, -4, 6, 1.0] as const;
      const result = project4Dto3D(point, 3.0);

      expect(result.x).toBeCloseTo(2 * 1.5, 9);
      expect(result.y).toBeCloseTo(-4 * 1.5, 9);
      expect(result.z).toBeCloseTo(6 * 1.5, 9);
    });

    it("should diminish coordinates when w < 0 (scale < 1.0)", () => {
      // With d = 3.0 and w = -1.0: denom = 3.0 - (-1.0) = 4.0, scale = 3.0 / 4.0 = 0.75
      const point = [2, -4, 6, -1.0] as const;
      const result = project4Dto3D(point, 3.0);

      expect(result.x).toBeCloseTo(2 * 0.75, 9);
      expect(result.y).toBeCloseTo(-4 * 0.75, 9);
      expect(result.z).toBeCloseTo(6 * 0.75, 9);
    });

    it("should demonstrate foreshortening where points with larger w appear magnified relative to smaller w", () => {
      const vFront = [1, 1, 1, 0.8] as const;
      const vBack = [1, 1, 1, -0.8] as const;

      const pFront = project4Dto3D(vFront, 3.0);
      const pBack = project4Dto3D(vBack, 3.0);

      const magFront = Math.hypot(pFront.x, pFront.y, pFront.z);
      const magBack = Math.hypot(pBack.x, pBack.y, pBack.z);

      expect(magFront).toBeGreaterThan(magBack);
      // scale front: 3.0 / (3.0 - 0.8) = 3.0 / 2.2 ≈ 1.3636
      // scale back:  3.0 / (3.0 - (-0.8)) = 3.0 / 3.8 ≈ 0.7895
      expect(pFront.x).toBeCloseTo(1 * (3.0 / 2.2), 9);
      expect(pBack.x).toBeCloseTo(1 * (3.0 / 3.8), 9);
    });
  });

  describe("Camera Distance Clamping & Singularity Prevention", () => {
    it("should clamp cameraDistance when less than MIN_4D_CAMERA_DISTANCE", () => {
      const point = [1, 1, 1, 1.0] as const;

      // With cameraDistance = 1.0 (below MIN_4D_CAMERA_DISTANCE 2.001):
      // clampedDistance should be 2.001
      // denom = 2.001 - 1.0 = 1.001, scale = 2.001 / 1.001
      const result = project4Dto3D(point, 1.0);
      const expectedScale = 2.001 / (2.001 - 1.0);

      expect(result.x).toBeCloseTo(expectedScale, 6);
      expect(result.y).toBeCloseTo(expectedScale, 6);
      expect(result.z).toBeCloseTo(expectedScale, 6);
      expect(Number.isFinite(result.x)).toBe(true);
      expect(Number.isNaN(result.x)).toBe(false);
    });

    it("should clamp cameraDistance of 0.0 or negative values", () => {
      const point = [1, 1, 1, 1.0] as const;
      const resultZero = project4Dto3D(point, 0.0);
      const resultNegative = project4Dto3D(point, -10.0);

      const expectedScale = 2.001 / (2.001 - 1.0);
      expect(resultZero.x).toBeCloseTo(expectedScale, 6);
      expect(resultNegative.x).toBeCloseTo(expectedScale, 6);
    });

    it("should respect custom minDistance parameter when provided", () => {
      const point = [1, 1, 1, 0.5] as const;
      const customMin = 4.0;
      // cameraDistance 2.5 is clamped to customMin 4.0
      // scale = 4.0 / (4.0 - 0.5) = 4.0 / 3.5 = 8 / 7
      const result = project4Dto3D(point, 2.5, customMin);

      expect(result.x).toBeCloseTo(4.0 / 3.5, 9);
      expect(result.y).toBeCloseTo(4.0 / 3.5, 9);
      expect(result.z).toBeCloseTo(4.0 / 3.5, 9);
    });

    it("should prevent division by zero using PROJECTION_EPSILON", () => {
      // Point with w equal to clamped cameraDistance
      // cameraDistance = 2.5, w = 2.5 -> denom = 0
      const point = [1, 2, 3, 2.5] as const;
      const result = project4Dto3D(point, 2.5);

      expect(Number.isFinite(result.x)).toBe(true);
      expect(Number.isFinite(result.y)).toBe(true);
      expect(Number.isFinite(result.z)).toBe(true);
      expect(Number.isNaN(result.x)).toBe(false);
      // scale should be 2.5 / PROJECTION_EPSILON
      expect(result.x).toBeCloseTo(2.5 / PROJECTION_EPSILON, 0);
    });
  });

  describe("Dual Signatures (Positional & Parameter Object)", () => {
    const testPoint: Vector4D = { x: 2, y: -3, z: 5, w: 0.5 };

    it("should produce identical results for positional arguments and parameter object", () => {
      const resPositional = project4Dto3D(testPoint, 3.5);
      const resParams = project4Dto3D({
        point4D: testPoint,
        cameraDistance: 3.5,
      });

      expect(resPositional.x).toBeCloseTo(resParams.x, 12);
      expect(resPositional.y).toBeCloseTo(resParams.y, 12);
      expect(resPositional.z).toBeCloseTo(resParams.z, 12);
    });

    it("should support parameter object with default camera distance", () => {
      const resDefaultPos = project4Dto3D(testPoint);
      const resDefaultObj = project4Dto3D({ point4D: testPoint });

      expect(resDefaultObj.x).toBeCloseTo(resDefaultPos.x, 12);
      expect(resDefaultObj.y).toBeCloseTo(resDefaultPos.y, 12);
      expect(resDefaultObj.z).toBeCloseTo(resDefaultPos.z, 12);
    });

    it("should support parameter object with array coordinates", () => {
      const arrayPoint = [2, -3, 5, 0.5] as const;
      const res = project4Dto3D({
        point4D: arrayPoint,
        cameraDistance: 3.0,
      });

      const expectedScale = 3.0 / (3.0 - 0.5);
      expect(res.x).toBeCloseTo(2 * expectedScale, 9);
      expect(res.y).toBeCloseTo(-3 * expectedScale, 9);
      expect(res.z).toBeCloseTo(5 * expectedScale, 9);
    });

    it("should support parameter object with custom minDistance", () => {
      const res = project4Dto3D({
        point4D: testPoint,
        cameraDistance: 1.0,
        minDistance: 5.0,
      });

      // cameraDistance 1.0 clamped to minDistance 5.0
      // scale = 5.0 / (5.0 - 0.5) = 5.0 / 4.5 = 10 / 9
      expect(res.x).toBeCloseTo(2 * (10 / 9), 9);
      expect(res.y).toBeCloseTo(-3 * (10 / 9), 9);
      expect(res.z).toBeCloseTo(5 * (10 / 9), 9);
    });
  });

  describe("Input Representation & Immutability", () => {
    it("should accept Vector4D interface", () => {
      const v: Vector4D = { x: 1, y: 2, z: 3, w: -1 };
      const res = project4Dto3D(v, 3.0);
      expect(res.x).toBeCloseTo(1 * 0.75, 9);
      expect(res.y).toBeCloseTo(2 * 0.75, 9);
      expect(res.z).toBeCloseTo(3 * 0.75, 9);
    });

    it("should accept 4-element number array / tuple", () => {
      const arr = [1, 2, 3, -1] as const;
      const res = project4Dto3D(arr, 3.0);
      expect(res.x).toBeCloseTo(0.75, 9);
      expect(res.y).toBeCloseTo(1.5, 9);
      expect(res.z).toBeCloseTo(2.25, 9);
    });

    it("should not mutate the input point", () => {
      const original: Vector4D = { x: 10, y: 20, z: 30, w: 0.5 };
      const frozen = Object.freeze({ ...original });
      expect(() => project4Dto3D(frozen)).not.toThrow();
      expect(frozen.x).toBe(10);
      expect(frozen.y).toBe(20);
      expect(frozen.z).toBe(30);
      expect(frozen.w).toBe(0.5);
    });
  });
});
