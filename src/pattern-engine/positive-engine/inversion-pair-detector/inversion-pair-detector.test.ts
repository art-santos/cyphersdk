import { describe, expect, it } from "bun:test";
import type { Coordinate } from "../../../core/grid/grid.types.ts";
import { MatrixDimensionError } from "../../../domain/errors/index.ts";
import {
  detectInversionPairs,
  type GeometricPath,
  type InversionDetectionResult,
  type InversionDetectorOptions,
  type InversionPairRecord,
} from "./index.ts";

describe("TB-113: Inversion Pair Central Symmetry Detector Quad", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: Perfect Inversion Pair
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Perfect Inversion Pair", () => {
    it("detects pair mapped symmetrically across 4x4 grid center with equal values and balanceScore 1.0", () => {
      // Path 1: (0,0) -> (0,1)
      // On 4x4:
      // (0,0) -> (4-1-0, 4-1-0) = (3,3)
      // (0,1) -> (4-1-0, 4-1-1) = (3,2)
      // Path 2: (3,3) -> (3,2)
      const paths: readonly GeometricPath[] = [
        {
          id: "path-alpha",
          coordinates: [
            [0, 0],
            [0, 1],
          ],
          value: 50,
        },
        {
          id: "path-beta",
          coordinates: [
            [3, 3],
            [3, 2],
          ],
          value: 50,
        },
      ];

      const options: InversionDetectorOptions = {
        gridSize: [4, 4],
      };

      const result: InversionDetectionResult = detectInversionPairs(paths, options);

      expect(result.pairs.length).toBe(1);
      expect(result.unpairedPaths.length).toBe(0);
      expect(result.balanceScore).toBe(1.0);

      const pair: InversionPairRecord = result.pairs[0]!;
      expect(pair.pathA.id).toBe("path-alpha");
      expect(pair.pathB.id).toBe("path-beta");
      expect(pair.valueDifference).toBe(0);
      expect(pair.isValueConserved).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Reversed Direction Matching
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Reversed Direction Matching", () => {
    it("recognizes reversed direction paths as valid inversion pair when allowReversedOrder is true", () => {
      // Path 1: (0,0) -> (0,1) -> (0,2)
      // Forward inverse: (3,3) -> (3,2) -> (3,1)
      // Reversed inverse: (3,1) -> (3,2) -> (3,3)
      const paths: readonly GeometricPath[] = [
        {
          id: "path-forward",
          coordinates: [
            [0, 0],
            [0, 1],
            [0, 2],
          ],
          value: 120,
        },
        {
          id: "path-reversed",
          coordinates: [
            [3, 1],
            [3, 2],
            [3, 3],
          ],
          value: 120,
        },
      ];

      const resultWithReversed: InversionDetectionResult = detectInversionPairs(paths, {
        gridSize: [4, 4],
        allowReversedOrder: true,
      });

      expect(resultWithReversed.pairs.length).toBe(1);
      expect(resultWithReversed.unpairedPaths.length).toBe(0);
      expect(resultWithReversed.balanceScore).toBe(1.0);
      expect(resultWithReversed.pairs[0]!.isValueConserved).toBe(true);
    });

    it("rejects reversed direction paths when allowReversedOrder is false or undefined", () => {
      const paths: readonly GeometricPath[] = [
        {
          id: "path-forward",
          coordinates: [
            [0, 0],
            [0, 1],
            [0, 2],
          ],
          value: 120,
        },
        {
          id: "path-reversed",
          coordinates: [
            [3, 1],
            [3, 2],
            [3, 3],
          ],
          value: 120,
        },
      ];

      const resultDefault: InversionDetectionResult = detectInversionPairs(paths, {
        gridSize: [4, 4],
      });

      expect(resultDefault.pairs.length).toBe(0);
      expect(resultDefault.unpairedPaths.length).toBe(2);
      expect(resultDefault.balanceScore).toBe(0);

      const resultExplicitFalse: InversionDetectionResult = detectInversionPairs(paths, {
        gridSize: [4, 4],
        allowReversedOrder: false,
      });

      expect(resultExplicitFalse.pairs.length).toBe(0);
      expect(resultExplicitFalse.unpairedPaths.length).toBe(2);
      expect(resultExplicitFalse.balanceScore).toBe(0);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Unpaired Paths & Partial Score
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Unpaired Paths & Partial Score", () => {
    it("computes balanceScore of 0.5 when 2 paths pair and 2 paths remain unpaired", () => {
      const paths: readonly GeometricPath[] = [
        // Symmetrical pair:
        {
          id: "pair-1a",
          coordinates: [
            [0, 0],
            [0, 1],
          ],
          value: 80,
        },
        {
          id: "pair-1b",
          coordinates: [
            [3, 3],
            [3, 2],
          ],
          value: 80,
        },
        // Unpaired paths:
        {
          id: "orphan-1",
          coordinates: [
            [1, 1],
            [1, 2],
          ],
          value: 30,
        },
        {
          id: "orphan-2",
          coordinates: [
            [0, 2],
            [0, 3],
          ],
          value: 40,
        },
      ];

      const result: InversionDetectionResult = detectInversionPairs(paths, {
        gridSize: [4, 4],
      });

      expect(result.pairs.length).toBe(1);
      expect(result.unpairedPaths.length).toBe(2);
      expect(result.balanceScore).toBe(0.5);

      const unpairedIds = result.unpairedPaths.map((p) => p.id);
      expect(unpairedIds).toContain("orphan-1");
      expect(unpairedIds).toContain("orphan-2");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Value Difference Calculation
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Value Difference Calculation", () => {
    it("calculates absolute value divergence and sets isValueConserved to false when values differ", () => {
      const paths: readonly GeometricPath[] = [
        {
          id: "path-high",
          coordinates: [
            [0, 0],
            [0, 1],
          ],
          value: 150,
        },
        {
          id: "path-low",
          coordinates: [
            [3, 3],
            [3, 2],
          ],
          value: 90,
        },
      ];

      const result: InversionDetectionResult = detectInversionPairs(paths, {
        gridSize: [4, 4],
      });

      expect(result.pairs.length).toBe(1);
      const pair: InversionPairRecord = result.pairs[0]!;
      expect(pair.valueDifference).toBe(60);
      expect(pair.isValueConserved).toBe(false);
    });

    it("sets isValueConserved to true and valueDifference to 0 when values match identically", () => {
      const paths: readonly GeometricPath[] = [
        {
          id: "path-x",
          coordinates: [
            [1, 0],
            [2, 0],
          ],
          value: 400,
        },
        {
          id: "path-y",
          coordinates: [
            [2, 3],
            [1, 3],
          ],
          value: 400,
        },
      ];

      const result: InversionDetectionResult = detectInversionPairs(paths, {
        gridSize: [4, 4],
      });

      expect(result.pairs.length).toBe(1);
      const pair: InversionPairRecord = result.pairs[0]!;
      expect(pair.valueDifference).toBe(0);
      expect(pair.isValueConserved).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Deep Immutability
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Deep Immutability", () => {
    it("deeply freezes result, pairs array, pair records, coordinates, and unpairedPaths", () => {
      const paths: readonly GeometricPath[] = [
        {
          id: "p1",
          coordinates: [
            [0, 0],
            [1, 1],
          ],
          value: 10,
        },
        {
          id: "p2",
          coordinates: [
            [3, 3],
            [2, 2],
          ],
          value: 10,
        },
        {
          id: "orphan",
          coordinates: [[0, 3]],
          value: 5,
        },
      ];

      const result: InversionDetectionResult = detectInversionPairs(paths, {
        gridSize: [4, 4],
      });

      // Top-level result
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.pairs)).toBe(true);
      expect(Object.isFrozen(result.unpairedPaths)).toBe(true);

      // Pair records and children
      const pair = result.pairs[0]!;
      expect(Object.isFrozen(pair)).toBe(true);
      expect(Object.isFrozen(pair.pathA)).toBe(true);
      expect(Object.isFrozen(pair.pathA.coordinates)).toBe(true);
      expect(Object.isFrozen(pair.pathB)).toBe(true);
      expect(Object.isFrozen(pair.pathB.coordinates)).toBe(true);

      // Unpaired paths and children
      const orphan = result.unpairedPaths[0]!;
      expect(Object.isFrozen(orphan)).toBe(true);
      expect(Object.isFrozen(orphan.coordinates)).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Edge Cases & Dimensional Guards
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Edge Cases & Dimensional Guards", () => {
    it("returns empty result with balanceScore 1.0 when candidate paths array is empty", () => {
      const result = detectInversionPairs([], { gridSize: [4, 4] });
      expect(result.pairs.length).toBe(0);
      expect(result.unpairedPaths.length).toBe(0);
      expect(result.balanceScore).toBe(1.0);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("throws MatrixDimensionError if gridSize dimensions are non-positive", () => {
      const paths: readonly GeometricPath[] = [
        {
          id: "p1",
          coordinates: [[0, 0]],
          value: 1,
        },
      ];

      expect(() =>
        detectInversionPairs(paths, { gridSize: [0, 4] })
      ).toThrow(MatrixDimensionError);

      expect(() =>
        detectInversionPairs(paths, { gridSize: [4, -1] })
      ).toThrow(MatrixDimensionError);
    });

    it("correctly computes inversion on non-square rectangular grids", () => {
      // Grid: 3 rows x 5 cols
      // Reflection of (0, 1) is (3 - 1 - 0, 5 - 1 - 1) = (2, 3)
      // Reflection of (1, 2) is (3 - 1 - 1, 5 - 1 - 2) = (1, 2)
      const paths: readonly GeometricPath[] = [
        {
          id: "rect-a",
          coordinates: [
            [0, 1],
            [1, 2],
          ],
          value: 77,
        },
        {
          id: "rect-b",
          coordinates: [
            [2, 3],
            [1, 2],
          ],
          value: 77,
        },
      ];

      const result = detectInversionPairs(paths, { gridSize: [3, 5] });
      expect(result.pairs.length).toBe(1);
      expect(result.unpairedPaths.length).toBe(0);
      expect(result.balanceScore).toBe(1.0);
    });

    it("does not pair paths with different coordinate lengths", () => {
      const paths: readonly GeometricPath[] = [
        {
          id: "len-2",
          coordinates: [
            [0, 0],
            [0, 1],
          ],
          value: 10,
        },
        {
          id: "len-3",
          coordinates: [
            [3, 3],
            [3, 2],
            [3, 1],
          ],
          value: 10,
        },
      ];

      const result = detectInversionPairs(paths, { gridSize: [4, 4] });
      expect(result.pairs.length).toBe(0);
      expect(result.unpairedPaths.length).toBe(2);
      expect(result.balanceScore).toBe(0);
    });

    it("does not pair paths with empty coordinates", () => {
      const paths: readonly GeometricPath[] = [
        {
          id: "empty-1",
          coordinates: [],
          value: 10,
        },
        {
          id: "empty-2",
          coordinates: [],
          value: 10,
        },
      ];

      const result = detectInversionPairs(paths, { gridSize: [4, 4] });
      expect(result.pairs.length).toBe(0);
      expect(result.unpairedPaths.length).toBe(2);
      expect(result.balanceScore).toBe(0);
    });
  });
});
