import { describe, expect, it } from "bun:test";
import {
  calculateFrobeniusDistance,
  calculateModularFrobeniusDistance,
  calculateStateVelocity,
} from "./frobenius-norm.ts";
import {
  InsufficientHistoryError,
  MatrixDimensionMismatchError,
  type Matrix2D,
} from "./frobenius-norm.types.ts";

describe("FrobeniusNormCalculator (TB-118 State Velocity Quad)", () => {
  // Scenario 1: Zero Distance on Identical Matrices Scenario
  describe("Scenario 1: Zero Distance on Identical Matrices", () => {
    it("returns strictly 0.0 for identical 2x2 matrices in Euclidean space", () => {
      const a: Matrix2D = [
        [1, 2],
        [3, 4],
      ];
      const b: Matrix2D = [
        [1, 2],
        [3, 4],
      ];

      const distance = calculateFrobeniusDistance(a, b);
      expect(distance).toBe(0.0);
    });

    it("returns strictly 0.0 for identical 3x3 matrices in modular space", () => {
      const a: Matrix2D = [
        [0, 5, 10],
        [15, 20, 21],
        [7, 14, 2],
      ];
      const b: Matrix2D = [
        [0, 5, 10],
        [15, 20, 21],
        [7, 14, 2],
      ];

      const distance = calculateModularFrobeniusDistance(a, b, 22);
      expect(distance).toBe(0.0);
    });

    it("returns strictly 0.0 for empty 0x0 matrices", () => {
      const a: Matrix2D = [];
      const b: Matrix2D = [];

      expect(calculateFrobeniusDistance(a, b)).toBe(0.0);
      expect(calculateModularFrobeniusDistance(a, b)).toBe(0.0);
    });
  });

  // Scenario 2: Known Euclidean Distance Scenario
  describe("Scenario 2: Known Euclidean Distance", () => {
    it("computes exact Pythagorean distance 5.0 for [0, 0; 0, 0] and [3, 4; 0, 0]", () => {
      const a: Matrix2D = [
        [0, 0],
        [0, 0],
      ];
      const b: Matrix2D = [
        [3, 4],
        [0, 0],
      ];

      // sqrt(3^2 + 4^2 + 0^2 + 0^2) = sqrt(25) = 5.0
      const distance = calculateFrobeniusDistance(a, b);
      expect(distance).toBe(5.0);
    });

    it("computes accurate distance for non-square 2x3 rectangular matrices", () => {
      const a: Matrix2D = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      const b: Matrix2D = [
        [2, 2, 3],
        [4, 5, 8],
      ];

      // (1-2)^2 + (6-8)^2 = 1 + 4 = 5 -> sqrt(5)
      const expected = Math.sqrt(5);
      const distance = calculateFrobeniusDistance(a, b);
      expect(Math.abs(distance - expected)).toBeLessThan(1e-9);
    });

    it("satisfies metric symmetry: dist(A, B) === dist(B, A)", () => {
      const a: Matrix2D = [
        [7, 12],
        [3, 9],
      ];
      const b: Matrix2D = [
        [1, 4],
        [8, 2],
      ];

      expect(calculateFrobeniusDistance(a, b)).toBe(calculateFrobeniusDistance(b, a));
    });
  });

  // Scenario 3: Dimension Mismatch Rejection Scenario
  describe("Scenario 3: Dimension Mismatch Rejection", () => {
    it("throws MatrixDimensionMismatchError when row counts differ (2x3 vs 3x2)", () => {
      const a: Matrix2D = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      const b: Matrix2D = [
        [1, 2],
        [3, 4],
        [5, 6],
      ];

      expect(() => calculateFrobeniusDistance(a, b)).toThrow(MatrixDimensionMismatchError);

      try {
        calculateFrobeniusDistance(a, b);
        expect.unreachable();
      } catch (err) {
        expect(err).toBeInstanceOf(MatrixDimensionMismatchError);
        const typed = err as MatrixDimensionMismatchError;
        expect(typed.expectedRows).toBe(2);
        expect(typed.actualRows).toBe(3);
      }
    });

    it("throws MatrixDimensionMismatchError when column counts differ", () => {
      const a: Matrix2D = [
        [1, 2],
        [3, 4],
      ];
      const b: Matrix2D = [
        [1, 2, 3],
        [4, 5, 6],
      ];

      expect(() => calculateFrobeniusDistance(a, b)).toThrow(MatrixDimensionMismatchError);
      expect(() => calculateModularFrobeniusDistance(a, b)).toThrow(MatrixDimensionMismatchError);
    });

    it("throws MatrixDimensionMismatchError when a matrix has jagged rows", () => {
      const jaggedA: Matrix2D = [
        [1, 2, 3],
        [4, 5],
      ];
      const b: Matrix2D = [
        [1, 2, 3],
        [4, 5, 6],
      ];

      expect(() => calculateFrobeniusDistance(jaggedA, b)).toThrow(MatrixDimensionMismatchError);
    });
  });

  // Scenario 4: Cyclic Modular Distance in Ring Z/22Z Scenario
  describe("Scenario 4: Cyclic Modular Distance in Ring Z/22Z", () => {
    it("computes minimal cyclic distance 1.0 between 0 (Alef) and 21 (Tav)", () => {
      const a: Matrix2D = [[0]];
      const b: Matrix2D = [[21]];

      // In Z/22Z: min(|0-21|, 22 - 21) = min(21, 1) = 1.0
      const modularDist = calculateModularFrobeniusDistance(a, b, 22);
      expect(modularDist).toBe(1.0);

      // Contrast with Euclidean distance which is 21.0
      const euclideanDist = calculateFrobeniusDistance(a, b);
      expect(euclideanDist).toBe(21.0);
    });

    it("defaults to modulus 22 when omitted", () => {
      const a: Matrix2D = [[0]];
      const b: Matrix2D = [[21]];

      expect(calculateModularFrobeniusDistance(a, b)).toBe(1.0);
    });

    it("computes accurate cyclic distances across 2x2 modular matrix", () => {
      // Cell (0,0): 0 to 21 -> dist 1
      // Cell (0,1): 5 to 5 -> dist 0
      // Cell (1,0): 10 to 10 -> dist 0
      // Cell (1,1): 21 to 0 -> dist 1
      const a: Matrix2D = [
        [0, 5],
        [10, 21],
      ];
      const b: Matrix2D = [
        [21, 5],
        [10, 0],
      ];

      // sqrt(1^2 + 0^2 + 0^2 + 1^2) = sqrt(2)
      const distance = calculateModularFrobeniusDistance(a, b, 22);
      expect(Math.abs(distance - Math.sqrt(2))).toBeLessThan(1e-9);
    });

    it("correctly handles arbitrary custom modulus (e.g. Ring Z/26Z)", () => {
      const a: Matrix2D = [[0]];
      const b: Matrix2D = [[25]];

      // In Z/26Z: min(25, 26 - 25) = 1.0
      expect(calculateModularFrobeniusDistance(a, b, 26)).toBe(1.0);
    });

    it("correctly normalizes negative input values modulo m", () => {
      const a: Matrix2D = [[-1]]; // -1 mod 22 = 21
      const b: Matrix2D = [[0]];  // 0 mod 22 = 0

      // Distance between 21 and 0 is 1.0
      expect(calculateModularFrobeniusDistance(a, b, 22)).toBe(1.0);
    });
  });

  // Scenario 5: Empty & Insufficient History Handling Scenario
  describe("Scenario 5: Empty & Insufficient History Handling", () => {
    it("returns zero stationary profile for empty history array in default non-strict mode", () => {
      const profile = calculateStateVelocity([]);

      expect(profile.stepsCount).toBe(0);
      expect(profile.stepVelocities.length).toBe(0);
      expect(profile.averageVelocity).toBe(0);
      expect(profile.maxVelocity).toBe(0);
      expect(profile.minVelocity).toBe(0);
      expect(profile.totalDisplacement).toBe(0);
      expect(profile.isStationary).toBe(true);
    });

    it("returns zero stationary profile for single-state history in default non-strict mode", () => {
      const singleState: Matrix2D = [
        [1, 2],
        [3, 4],
      ];
      const profile = calculateStateVelocity([singleState]);

      expect(profile.stepsCount).toBe(0);
      expect(profile.stepVelocities.length).toBe(0);
      expect(profile.averageVelocity).toBe(0);
      expect(profile.isStationary).toBe(true);
    });

    it("throws InsufficientHistoryError when strict mode is enabled and history length < 2", () => {
      expect(() => calculateStateVelocity([], { strict: true })).toThrow(
        InsufficientHistoryError
      );

      const singleState: Matrix2D = [[1, 2]];
      expect(() => calculateStateVelocity([singleState], { strict: true })).toThrow(
        InsufficientHistoryError
      );

      try {
        calculateStateVelocity([singleState], { strict: true });
        expect.unreachable();
      } catch (err) {
        expect(err).toBeInstanceOf(InsufficientHistoryError);
        const typed = err as InsufficientHistoryError;
        expect(typed.historyLength).toBe(1);
      }
    });
  });

  // Scenario 6: Multi-Step Trajectory Velocity Scenario
  describe("Scenario 6: Multi-Step Trajectory Velocity", () => {
    it("computes accurate step velocities, mean, max, min, and displacement in Euclidean mode", () => {
      const m0: Matrix2D = [
        [0, 0],
        [0, 0],
      ];
      const m1: Matrix2D = [
        [2, 0],
        [0, 0],
      ]; // dist m0->m1 = 2.0
      const m2: Matrix2D = [
        [2, 4],
        [0, 0],
      ]; // dist m1->m2 = 4.0

      const profile = calculateStateVelocity([m0, m1, m2], { modular: false });

      expect(profile.stepsCount).toBe(2);
      expect(profile.stepVelocities).toEqual([2.0, 4.0]);
      expect(profile.averageVelocity).toBe(3.0);
      expect(profile.maxVelocity).toBe(4.0);
      expect(profile.minVelocity).toBe(2.0);
      expect(profile.totalDisplacement).toBe(6.0);
      expect(profile.isStationary).toBe(false);
    });

    it("computes modular trajectory velocities across 3 steps in Ring Z/22Z", () => {
      const m0: Matrix2D = [[0]];
      const m1: Matrix2D = [[1]];  // dist 0->1 = 1
      const m2: Matrix2D = [[21]]; // dist 1->21 = min(20, 22-20) = 2

      const profile = calculateStateVelocity([m0, m1, m2], {
        modular: true,
        modulus: 22,
      });

      expect(profile.stepsCount).toBe(2);
      expect(profile.stepVelocities).toEqual([1.0, 2.0]);
      expect(profile.averageVelocity).toBe(1.5);
      expect(profile.maxVelocity).toBe(2.0);
      expect(profile.minVelocity).toBe(1.0);
      expect(profile.totalDisplacement).toBe(3.0);
      expect(profile.isStationary).toBe(false);
    });
  });

  // Scenario 7: Stationary Convergence Detection Scenario
  describe("Scenario 7: Stationary Convergence Detection", () => {
    it("flags isStationary === true when matrices undergo zero change", () => {
      const state: Matrix2D = [
        [10, 11],
        [12, 13],
      ];
      const profile = calculateStateVelocity([state, state, state]);

      expect(profile.stepsCount).toBe(2);
      expect(profile.stepVelocities).toEqual([0.0, 0.0]);
      expect(profile.averageVelocity).toBe(0.0);
      expect(profile.isStationary).toBe(true);
    });

    it("respects custom numerical epsilon tolerance for convergence threshold", () => {
      const m0: Matrix2D = [[0]];
      const m1: Matrix2D = [[0.01]]; // delta = 0.01

      // With epsilon = 0.1, delta 0.01 is stationary
      const stationaryProfile = calculateStateVelocity([m0, m1], {
        modular: false,
        epsilon: 0.1,
      });
      expect(stationaryProfile.isStationary).toBe(true);

      // With epsilon = 0.001, delta 0.01 is non-stationary
      const nonStationaryProfile = calculateStateVelocity([m0, m1], {
        modular: false,
        epsilon: 0.001,
      });
      expect(nonStationaryProfile.isStationary).toBe(false);
    });
  });

  // Scenario 8: DevEx Inspection Diagnostics Scenario
  describe("Scenario 8: DevEx Inspection Diagnostics", () => {
    it("formats toString() as a clean diagnostic summary", () => {
      const m0: Matrix2D = [[0]];
      const m1: Matrix2D = [[1]];
      const m2: Matrix2D = [[2]];

      const profile = calculateStateVelocity([m0, m1, m2], { modular: false });
      const str = profile.toString();

      expect(str).toBe("StateVelocityProfile(steps: 2, avgVel: 1.000, maxVel: 1.000)");
    });

    it("exports toJSON() as a complete serializable record", () => {
      const m0: Matrix2D = [[0]];
      const m1: Matrix2D = [[1]];
      const profile = calculateStateVelocity([m0, m1], { modular: false });

      const json = profile.toJSON();
      expect(json).toEqual({
        stepVelocities: [1.0],
        averageVelocity: 1.0,
        maxVelocity: 1.0,
        minVelocity: 1.0,
        totalDisplacement: 1.0,
        stepsCount: 1,
        isStationary: false,
      });
    });

    it("enforces deep immutability with Object.freeze on profile and arrays", () => {
      const m0: Matrix2D = [[0]];
      const m1: Matrix2D = [[1]];
      const profile = calculateStateVelocity([m0, m1], { modular: false });

      expect(Object.isFrozen(profile)).toBe(true);
      expect(Object.isFrozen(profile.stepVelocities)).toBe(true);
    });
  });
});
