import { describe, it, expect } from "bun:test";
import { calculateCoordinateDistance } from "./calculate-coordinate-distance.ts";
import type {
  MatrixCoordinate,
  CalculateCoordinateDistanceParams,
} from "./calculate-coordinate-distance.types.ts";

describe("calculateCoordinateDistance (Chebyshev Distance Metric L_∞)", () => {
  // ==========================================================================
  // 1. Fundamental Chebyshev Metric Cases (max(|Δr|, |Δc|))
  // ==========================================================================
  describe("Chebyshev Metric Adjacencies and Distances", () => {
    it("calculates horizontal adjacency: (0,1) to (0,2) -> 1", () => {
      const c1: MatrixCoordinate = { row: 0, col: 1 };
      const c2: MatrixCoordinate = { row: 0, col: 2 };
      expect(calculateCoordinateDistance(c1, c2)).toBe(1);
    });

    it("calculates vertical adjacency: (1,1) to (2,1) -> 1", () => {
      const c1: MatrixCoordinate = { row: 1, col: 1 };
      const c2: MatrixCoordinate = { row: 2, col: 1 };
      expect(calculateCoordinateDistance(c1, c2)).toBe(1);
    });

    it("calculates diagonal adjacency: (1,1) to (2,2) -> 1", () => {
      const c1: MatrixCoordinate = { row: 1, col: 1 };
      const c2: MatrixCoordinate = { row: 2, col: 2 };
      expect(calculateCoordinateDistance(c1, c2)).toBe(1);
    });

    it("calculates identical coordinates: (1,1) to (1,1) -> 0", () => {
      const c1: MatrixCoordinate = { row: 1, col: 1 };
      const c2: MatrixCoordinate = { row: 1, col: 1 };
      expect(calculateCoordinateDistance(c1, c2)).toBe(0);
    });

    it("calculates distant coordinates: (0,0) to (3,3) -> 3", () => {
      const c1: MatrixCoordinate = { row: 0, col: 0 };
      const c2: MatrixCoordinate = { row: 3, col: 3 };
      expect(calculateCoordinateDistance(c1, c2)).toBe(3);
    });

    it("calculates Knight's move: (0,0) to (1,2) -> 2", () => {
      const c1: MatrixCoordinate = { row: 0, col: 0 };
      const c2: MatrixCoordinate = { row: 1, col: 2 };
      // Δr = |0 - 1| = 1, Δc = |0 - 2| = 2 => max(1, 2) = 2
      expect(calculateCoordinateDistance(c1, c2)).toBe(2);
    });
  });

  // ==========================================================================
  // 2. 8-Neighbor Directional Adjacency Verification (King Moves)
  // ==========================================================================
  describe("All 8-directional neighbor distances from central cell (1,1)", () => {
    const center: MatrixCoordinate = { row: 1, col: 1 };

    const neighbors: { name: string; coord: MatrixCoordinate }[] = [
      { name: "North (-1, 0)", coord: { row: 0, col: 1 } },
      { name: "South (+1, 0)", coord: { row: 2, col: 1 } },
      { name: "East (0, +1)", coord: { row: 1, col: 2 } },
      { name: "West (0, -1)", coord: { row: 1, col: 0 } },
      { name: "North-West (-1, -1)", coord: { row: 0, col: 0 } },
      { name: "North-East (-1, +1)", coord: { row: 0, col: 2 } },
      { name: "South-West (+1, -1)", coord: { row: 2, col: 0 } },
      { name: "South-East (+1, +1)", coord: { row: 2, col: 2 } },
    ];

    for (const { name, coord } of neighbors) {
      it(`verifies neighbor distance is exactly 1 for ${name}`, () => {
        expect(calculateCoordinateDistance(center, coord)).toBe(1);
      });
    }
  });

  // ==========================================================================
  // 3. Metric Axioms: Non-negativity, Identity, Symmetry, Triangle Inequality
  // ==========================================================================
  describe("Metric Space Axioms", () => {
    const testPoints: readonly MatrixCoordinate[] = [
      { row: 0, col: 0 },
      { row: 0, col: 3 },
      { row: 1, col: 1 },
      { row: 1, col: 2 },
      { row: 2, col: 1 },
      { row: 2, col: 2 },
      { row: 3, col: 0 },
      { row: 3, col: 3 },
    ];

    it("satisfies non-negativity: d(c1, c2) >= 0 for all pairs", () => {
      for (const c1 of testPoints) {
        for (const c2 of testPoints) {
          expect(calculateCoordinateDistance(c1, c2)).toBeGreaterThanOrEqual(0);
        }
      }
    });

    it("satisfies identity of indiscernibles: d(c, c) = 0 for all points", () => {
      for (const c of testPoints) {
        expect(calculateCoordinateDistance(c, c)).toBe(0);
      }
    });

    it("satisfies symmetry: d(c1, c2) = d(c2, c1) for all coordinate pairs", () => {
      for (let i = 0; i < testPoints.length; i++) {
        for (let j = 0; j < testPoints.length; j++) {
          const c1 = testPoints[i]!;
          const c2 = testPoints[j]!;
          expect(calculateCoordinateDistance(c1, c2)).toBe(
            calculateCoordinateDistance(c2, c1)
          );
        }
      }
    });

    it("satisfies triangle inequality: d(a, c) <= d(a, b) + d(b, c)", () => {
      // Test over multiple triplets
      const triplets: [MatrixCoordinate, MatrixCoordinate, MatrixCoordinate][] = [
        [{ row: 0, col: 0 }, { row: 1, col: 2 }, { row: 3, col: 3 }],
        [{ row: 0, col: 3 }, { row: 2, col: 1 }, { row: 3, col: 0 }],
        [{ row: 1, col: 1 }, { row: 0, col: 2 }, { row: 3, col: 1 }],
        [{ row: 2, col: 2 }, { row: 0, col: 0 }, { row: 3, col: 2 }],
        [{ row: 3, col: 0 }, { row: 3, col: 1 }, { row: 3, col: 2 }],
        [{ row: 0, col: 1 }, { row: 2, col: 1 }, { row: 0, col: 3 }],
      ];

      for (const [a, b, c] of triplets) {
        const dAC = calculateCoordinateDistance(a, c);
        const dAB = calculateCoordinateDistance(a, b);
        const dBC = calculateCoordinateDistance(b, c);
        expect(dAC).toBeLessThanOrEqual(dAB + dBC);
      }
    });
  });

  // ==========================================================================
  // 4. Dual Call Signatures
  // ==========================================================================
  describe("Dual Call Signatures", () => {
    const c1: MatrixCoordinate = { row: 0, col: 3 };
    const c2: MatrixCoordinate = { row: 3, col: 0 };

    it("accepts positional arguments: calculateCoordinateDistance(c1, c2)", () => {
      const distance = calculateCoordinateDistance(c1, c2);
      expect(distance).toBe(3);
    });

    it("accepts wrapped parameter object: calculateCoordinateDistance({ c1, c2 })", () => {
      const params: CalculateCoordinateDistanceParams = { c1, c2 };
      const distance = calculateCoordinateDistance(params);
      expect(distance).toBe(3);
    });

    it("produces identical results across both positional and parameter signatures", () => {
      const pairs: [MatrixCoordinate, MatrixCoordinate][] = [
        [{ row: 0, col: 1 }, { row: 0, col: 2 }],
        [{ row: 1, col: 1 }, { row: 2, col: 2 }],
        [{ row: 0, col: 0 }, { row: 1, col: 2 }],
        [{ row: 3, col: 1 }, { row: 2, col: 2 }],
        [{ row: 2, col: 1 }, { row: 0, col: 2 }],
      ];

      for (const [p1, p2] of pairs) {
        const posResult = calculateCoordinateDistance(p1, p2);
        const objResult = calculateCoordinateDistance({ c1: p1, c2: p2 });
        expect(posResult).toBe(objResult);
      }
    });
  });

  // ==========================================================================
  // 5. Immutability & Purity
  // ==========================================================================
  describe("Immutability & Purity", () => {
    it("preserves input objects without mutation (Object.freeze)", () => {
      const c1: MatrixCoordinate = Object.freeze({ row: 1, col: 2 });
      const c2: MatrixCoordinate = Object.freeze({ row: 3, col: 1 });

      const dist1 = calculateCoordinateDistance(c1, c2);
      const dist2 = calculateCoordinateDistance({ c1, c2 });

      expect(dist1).toBe(2);
      expect(dist2).toBe(2);
      expect(c1.row).toBe(1);
      expect(c1.col).toBe(2);
      expect(c2.row).toBe(3);
      expect(c2.col).toBe(1);
    });

    it("is strictly deterministic: identical inputs yield identical outputs", () => {
      const c1: MatrixCoordinate = { row: 0, col: 2 };
      const c2: MatrixCoordinate = { row: 3, col: 1 };

      const r1 = calculateCoordinateDistance(c1, c2);
      const r2 = calculateCoordinateDistance(c1, c2);
      const r3 = calculateCoordinateDistance({ c1, c2 });

      expect(r1).toBe(r2);
      expect(r2).toBe(r3);
    });
  });

  // ==========================================================================
  // 6. Matrix Keystone & Corner Boundary Cases
  // ==========================================================================
  describe("Matrix Keystone & Corner Boundaries", () => {
    it("calculates distance between Keystone (0,2) and Center (1,1) -> 1", () => {
      const keystone: MatrixCoordinate = { row: 0, col: 2 };
      const center: MatrixCoordinate = { row: 1, col: 1 };
      expect(calculateCoordinateDistance(keystone, center)).toBe(1);
    });

    it("calculates distance between opposing corners (0,0) and (3,3) -> 3", () => {
      expect(
        calculateCoordinateDistance({ row: 0, col: 0 }, { row: 3, col: 3 })
      ).toBe(3);
    });

    it("calculates distance between anti-diagonal corners (0,3) and (3,0) -> 3", () => {
      expect(
        calculateCoordinateDistance({ row: 0, col: 3 }, { row: 3, col: 0 })
      ).toBe(3);
    });
  });
});
