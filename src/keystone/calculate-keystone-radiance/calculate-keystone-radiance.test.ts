import { describe, it, expect } from "bun:test";
import {
  calculateKeystoneRadiance,
  KEYSTONE_COORDINATE,
  KEYSTONE_CHARACTER,
  KEYSTONE_VALUE,
  CANONICAL_KEYSTONE_HEBREW_MATRIX,
  CANONICAL_KEYSTONE_NUMERICAL_GRID,
} from "./index.ts";

describe("calculateKeystoneRadiance", () => {
  describe("Canonical Keystone Matrix Evaluation", () => {
    it("should calculate exactly 16 radiance vectors originating at Keystone (0, 2)ת", () => {
      const result = calculateKeystoneRadiance();

      expect(result).toBeDefined();
      expect(result.keystoneCoord).toEqual({ row: 0, col: 2 });
      expect(result.keystoneChar).toBe("ת");
      expect(result.keystoneValue).toBe(400);
      expect(result.vectors.length).toBe(16);

      // Verify every cell coordinate is covered
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const vec = result.vectors.find((v) => v.coord.row === r && v.coord.col === c);
          expect(vec).toBeDefined();
          expect(vec?.char).toBe(CANONICAL_KEYSTONE_HEBREW_MATRIX[r]![c]!);
          expect(vec?.value).toBe(CANONICAL_KEYSTONE_NUMERICAL_GRID[r]![c]!);
        }
      }
    });

    it("should assert distance at Keystone (0, 2) is exactly 0", () => {
      const result = calculateKeystoneRadiance();

      const originVec = result.vectors.find((v) => v.coord.row === 0 && v.coord.col === 2);
      expect(originVec).toBeDefined();
      expect(originVec?.distance).toBe(0);
      expect(originVec?.deltaRow).toBe(0);
      expect(originVec?.deltaCol).toBe(0);
      expect(originVec?.dr).toBe(0);
      expect(originVec?.dc).toBe(0);
      expect(originVec?.normalized.dr).toBe(0);
      expect(originVec?.normalized.dc).toBe(0);
      expect(originVec?.weightedVector.dr).toBe(0);
      expect(originVec?.weightedVector.dc).toBe(0);
      expect(result.minDistance).toBe(0);
    });

    it("should assert maximum radiance distance occurs at opposite corner (3, 0) with value sqrt(13) ~= 3.60555", () => {
      const result = calculateKeystoneRadiance();

      const maxVec = result.vectors.find((v) => v.coord.row === 3 && v.coord.col === 0);
      expect(maxVec).toBeDefined();

      const expectedDistance = Math.hypot(3 - 0, 0 - 2); // sqrt(9 + 4) = sqrt(13)
      expect(expectedDistance).toBeCloseTo(Math.sqrt(13), 5);
      expect(maxVec?.distance).toBeCloseTo(Math.sqrt(13), 5);
      expect(Math.abs((maxVec?.distance ?? 0) - 3.60555)).toBeLessThan(0.001);
      expect(result.maxDistance).toBeCloseTo(Math.sqrt(13), 5);
      expect(result.maxDistance).toBe(maxVec!.distance);
    });

    it("should calculate average radiance distance approximately 1.906 to 2.018 across the grid", () => {
      const result = calculateKeystoneRadiance();

      expect(typeof result.averageDistance).toBe("number");
      expect(result.averageDistance).toBeGreaterThan(1.8);
      expect(result.averageDistance).toBeLessThan(2.2);

      const computedAverage =
        result.vectors.reduce((acc, v) => acc + v.distance, 0) / 16;
      expect(result.averageDistance).toBeCloseTo(computedAverage, 6);
    });

    it("should compute exact net vector resultant from Keystone Tav: [ΔRow: 24, ΔCol: -8]", () => {
      const result = calculateKeystoneRadiance();

      expect(result.netVector).toBeDefined();
      // Row sum of dr: 4 * (0 + 1 + 2 + 3) = 24
      expect(result.netVector.deltaRow).toBe(24);
      expect(result.netVector.dr).toBe(24);
      expect(result.netVector.y).toBe(24);

      // Col sum of dc: 4 * (-2 + -1 + 0 + 1) = -8
      expect(result.netVector.deltaCol).toBe(-8);
      expect(result.netVector.dc).toBe(-8);
      expect(result.netVector.x).toBe(-8);

      // Magnitude: sqrt(24^2 + (-8)^2) = sqrt(576 + 64) = sqrt(640)
      const expectedMagnitude = Math.hypot(24, -8);
      expect(result.netVector.magnitude).toBeCloseTo(expectedMagnitude, 5);
    });

    it("should compute exact weighted net vector: [ΔRow: 5560, ΔCol: -2151]", () => {
      const result = calculateKeystoneRadiance();

      expect(result.weightedNetVector).toBeDefined();
      expect(result.weightedNetVector.deltaRow).toBe(5560);
      expect(result.weightedNetVector.dr).toBe(5560);
      expect(result.weightedNetVector.y).toBe(5560);

      expect(result.weightedNetVector.deltaCol).toBe(-2151);
      expect(result.weightedNetVector.dc).toBe(-2151);
      expect(result.weightedNetVector.x).toBe(-2151);

      const expectedWeightedMagnitude = Math.hypot(5560, -2151);
      expect(result.weightedNetVector.magnitude).toBeCloseTo(expectedWeightedMagnitude, 5);
    });

    it("should calculate correct directional angles (screen angle vs mathematical angle)", () => {
      const result = calculateKeystoneRadiance();

      // Right neighbor (0, 3): dr = 0, dc = +1
      const eastVec = result.vectors.find((v) => v.coord.row === 0 && v.coord.col === 3);
      expect(eastVec).toBeDefined();
      expect(eastVec?.screenAngle).toBe(0);
      expect(eastVec?.mathAngle).toBe(0);

      // Down neighbor (1, 2): dr = +1, dc = 0
      const southVec = result.vectors.find((v) => v.coord.row === 1 && v.coord.col === 2);
      expect(southVec).toBeDefined();
      expect(southVec?.screenAngle).toBe(90);
      expect(southVec?.mathAngle).toBe(270);

      // Left neighbor (0, 1): dr = 0, dc = -1
      const westVec = result.vectors.find((v) => v.coord.row === 0 && v.coord.col === 1);
      expect(westVec).toBeDefined();
      expect(westVec?.screenAngle).toBe(180);
      expect(westVec?.mathAngle).toBe(180);
    });
  });

  describe("Dual Signatures & Invocations", () => {
    it("should support invocation without arguments", () => {
      const res = calculateKeystoneRadiance();
      expect(res.keystoneChar).toBe(KEYSTONE_CHARACTER);
      expect(res.keystoneValue).toBe(KEYSTONE_VALUE);
      expect(res.keystoneCoord).toEqual(KEYSTONE_COORDINATE);
    });

    it("should support positional invocation with matrix and numerical grid", () => {
      const res = calculateKeystoneRadiance(
        CANONICAL_KEYSTONE_HEBREW_MATRIX,
        CANONICAL_KEYSTONE_NUMERICAL_GRID
      );
      expect(res.vectors.length).toBe(16);
      expect(res.keystoneChar).toBe("ת");
      expect(res.keystoneValue).toBe(400);
    });

    it("should support positional invocation with custom keystone coordinates", () => {
      const customCoord = { row: 1, col: 1 };
      const res = calculateKeystoneRadiance(
        CANONICAL_KEYSTONE_HEBREW_MATRIX,
        CANONICAL_KEYSTONE_NUMERICAL_GRID,
        customCoord
      );
      expect(res.keystoneCoord).toEqual({ row: 1, col: 1 });
      expect(res.keystoneChar).toBe(CANONICAL_KEYSTONE_HEBREW_MATRIX[1]![1]!); // "מ"
      expect(res.keystoneValue).toBe(CANONICAL_KEYSTONE_NUMERICAL_GRID[1]![1]!); // 40
      expect(res.minDistance).toBe(0);
    });

    it("should support parameter object invocation", () => {
      const res = calculateKeystoneRadiance({
        matrix: CANONICAL_KEYSTONE_HEBREW_MATRIX,
        numGrid: CANONICAL_KEYSTONE_NUMERICAL_GRID,
        keystoneCoord: { row: 0, col: 2 },
      });
      expect(res.keystoneCoord).toEqual({ row: 0, col: 2 });
      expect(res.vectors.length).toBe(16);
      expect(res.netVector.deltaRow).toBe(24);
      expect(res.netVector.deltaCol).toBe(-8);
    });

    it("should support empty parameter object invocation", () => {
      const res = calculateKeystoneRadiance({});
      expect(res.keystoneCoord).toEqual({ row: 0, col: 2 });
      expect(res.keystoneChar).toBe("ת");
      expect(res.vectors.length).toBe(16);
    });
  });

  describe("Purity & Immutability", () => {
    it("should return frozen, immutable objects", () => {
      const res = calculateKeystoneRadiance();
      expect(Object.isFrozen(res)).toBe(true);
      expect(Object.isFrozen(res.vectors)).toBe(true);
      expect(Object.isFrozen(res.netVector)).toBe(true);
      expect(Object.isFrozen(res.weightedNetVector)).toBe(true);
      expect(Object.isFrozen(res.vectors[0])).toBe(true);
    });

    it("should be purely deterministic (identical inputs produce identical outputs)", () => {
      const run1 = calculateKeystoneRadiance();
      const run2 = calculateKeystoneRadiance();
      expect(run1).toEqual(run2);
    });
  });
});
