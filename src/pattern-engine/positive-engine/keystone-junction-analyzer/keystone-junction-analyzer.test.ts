import { describe, expect, it } from "bun:test";
import type { Coordinate } from "../../../core/grid/grid.types.ts";
import { MatrixDimensionError } from "../../../domain/errors/index.ts";
import {
  analyzeKeystoneDistribution,
  analyzeKeystoneJunctions,
  type KeystoneAnalysisReport,
  type KeystoneHub,
  type KeystonePathInput,
} from "./index.ts";

describe("TB-114: Keystone Junction Nodal Degree Analyzer Quad", () => {
  // Canonical 3x3 test fixture with 3 intersecting paths converging at center [1, 1]
  const fixturePaths: readonly KeystonePathInput[] = [
    {
      id: "ray-1",
      coordinates: [
        [0, 0],
        [1, 1],
        [2, 2],
      ],
    },
    {
      id: "ray-2",
      coordinates: [
        [0, 2],
        [1, 1],
        [2, 0],
      ],
    },
    {
      id: "ray-3",
      coordinates: [
        [1, 0],
        [1, 1],
        [1, 2],
      ],
    },
  ];

  // ---------------------------------------------------------------------------
  // Scenario 1: Nodal Degree Matrix Computation
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Nodal Degree Matrix Computation", () => {
    it("computes cell-by-cell path occupancy counts matching 2D degree heatmap matrix", () => {
      const report: KeystoneAnalysisReport = analyzeKeystoneDistribution(
        fixturePaths,
        [3, 3]
      );

      // Expected matrix:
      // Row 0: [0,0]=ray-1 (1), [0,1]=none (0), [0,2]=ray-2 (1)
      // Row 1: [1,0]=ray-3 (1), [1,1]=ray-1,2,3 (3), [1,2]=ray-3 (1)
      // Row 2: [2,0]=ray-2 (1), [2,1]=none (0), [2,2]=ray-1 (1)
      expect(report.degreeMatrix.length).toBe(3);
      expect(report.degreeMatrix[0]).toEqual([1, 0, 1]);
      expect(report.degreeMatrix[1]).toEqual([1, 3, 1]);
      expect(report.degreeMatrix[2]).toEqual([1, 0, 1]);

      // Assert grid metadata
      expect(report.gridSize).toEqual([3, 3]);
      expect(report.totalCells).toBe(9);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Max Degree & Primary Hub Identification
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Max Degree & Primary Hub Identification", () => {
    it("identifies maxDegree === 3 and primaryHub coordinate at [1, 1]", () => {
      const report: KeystoneAnalysisReport = analyzeKeystoneDistribution(
        fixturePaths,
        [3, 3]
      );

      expect(report.maxDegree).toBe(3);
      expect(report.hubCount).toBe(1);
      expect(report.primaryHub).toBeDefined();

      const primary: KeystoneHub = report.primaryHub!;
      expect(primary.coordinate).toEqual([1, 1]);
      expect(primary.degree).toBe(3);
      expect(primary.passingPathIds).toEqual(["ray-1", "ray-2", "ray-3"]);

      // Invariant: hubs collection contains primaryHub
      expect(report.hubs.length).toBe(1);
      expect(report.hubs[0]).toEqual(primary);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Average Degree & Network Density
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Average Degree & Network Density", () => {
    it("computes averageDegree equal to total cell traversals / totalCells and density in [0.0, 1.0]", () => {
      const report: KeystoneAnalysisReport = analyzeKeystoneDistribution(
        fixturePaths,
        [3, 3]
      );

      // Total traversed cell occurrences: 1 + 0 + 1 + 1 + 3 + 1 + 1 + 0 + 1 = 9
      // Total grid cells: 9
      // averageDegree = 9 / 9 = 1.0
      expect(report.averageDegree).toBe(1.0);

      // networkDensity = 9 / (9 cells * 3 paths) = 9 / 27 = 1/3
      expect(report.networkDensity).toBeCloseTo(1 / 3, 6);
      expect(report.networkDensity).toBeGreaterThanOrEqual(0.0);
      expect(report.networkDensity).toBeLessThanOrEqual(1.0);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Empty Paths Case
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Empty Paths Case", () => {
    it("returns zeroed metrics, empty hubs, and undefined primaryHub when paths is empty", () => {
      const emptyPaths: readonly KeystonePathInput[] = [];
      const report: KeystoneAnalysisReport = analyzeKeystoneDistribution(
        emptyPaths,
        [3, 3]
      );

      expect(report.maxDegree).toBe(0);
      expect(report.averageDegree).toBe(0);
      expect(report.networkDensity).toBe(0);
      expect(report.hubCount).toBe(0);
      expect(report.primaryHub).toBeUndefined();
      expect(report.hubs).toEqual([]);
      expect(report.totalCells).toBe(9);
      expect(report.gridSize).toEqual([3, 3]);

      // Degree matrix should be 3x3 filled with 0
      expect(report.degreeMatrix).toEqual([
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Deep Immutability Invariant
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Deep Immutability Invariant", () => {
    it("enforces Object.isFrozen across report, degreeMatrix, rows, hubs, and primaryHub", () => {
      const report: KeystoneAnalysisReport = analyzeKeystoneDistribution(
        fixturePaths,
        [3, 3]
      );

      expect(Object.isFrozen(report)).toBe(true);
      expect(Object.isFrozen(report.gridSize)).toBe(true);
      expect(Object.isFrozen(report.degreeMatrix)).toBe(true);
      expect(Object.isFrozen(report.degreeMatrix[0])).toBe(true);
      expect(Object.isFrozen(report.degreeMatrix[1])).toBe(true);
      expect(Object.isFrozen(report.degreeMatrix[2])).toBe(true);
      expect(Object.isFrozen(report.hubs)).toBe(true);

      expect(report.primaryHub).toBeDefined();
      expect(Object.isFrozen(report.primaryHub)).toBe(true);
      expect(Object.isFrozen(report.primaryHub!.coordinate)).toBe(true);
      expect(Object.isFrozen(report.primaryHub!.passingPathIds)).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Grid Dimension Validation Guards
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Grid Dimension Validation Guards", () => {
    it("throws MatrixDimensionError for non-positive row dimensions", () => {
      expect(() => analyzeKeystoneDistribution(fixturePaths, [0, 3])).toThrow(
        MatrixDimensionError
      );
    });

    it("throws MatrixDimensionError for non-positive column dimensions", () => {
      expect(() => analyzeKeystoneDistribution(fixturePaths, [3, 0])).toThrow(
        MatrixDimensionError
      );
    });

    it("throws MatrixDimensionError for negative dimensions", () => {
      expect(() =>
        analyzeKeystoneDistribution(fixturePaths, [-2, 3])
      ).toThrow(MatrixDimensionError);
    });

    it("throws MatrixDimensionError for non-integer dimensions", () => {
      expect(() =>
        analyzeKeystoneDistribution(fixturePaths, [3.5, 3])
      ).toThrow(MatrixDimensionError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Multiple Hubs & Deterministic Ranking / Tie-Breaking
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Multiple Hubs & Deterministic Ranking / Tie-Breaking", () => {
    it("ranks multiple hubs by degree descending, breaking ties by row then column ascending", () => {
      // Create paths creating two hubs:
      // Hub Alpha at [0, 1] with degree 3
      // Hub Beta at [1, 2] with degree 3
      // Hub Gamma at [2, 2] with degree 4 (primary)
      const multiHubPaths: readonly KeystonePathInput[] = [
        {
          id: "p1",
          coordinates: [
            [0, 1],
            [1, 2],
            [2, 2],
          ],
        },
        {
          id: "p2",
          coordinates: [
            [0, 1],
            [1, 2],
            [2, 2],
          ],
        },
        {
          id: "p3",
          coordinates: [
            [0, 1],
            [1, 2],
            [2, 2],
          ],
        },
        {
          id: "p4",
          coordinates: [[2, 2]],
        },
      ];

      const report: KeystoneAnalysisReport = analyzeKeystoneDistribution(
        multiHubPaths,
        [3, 3]
      );

      expect(report.hubCount).toBe(3);
      expect(report.maxDegree).toBe(4);

      // Primary hub should be [2, 2] with degree 4
      expect(report.primaryHub).toBeDefined();
      expect(report.primaryHub!.coordinate).toEqual([2, 2]);
      expect(report.primaryHub!.degree).toBe(4);

      // Hubs order: [2, 2] (deg 4), then tie between [0, 1] and [1, 2] (both deg 3)
      // Tie broken by row ascending: [0, 1] precedes [1, 2]
      expect(report.hubs[0]?.coordinate).toEqual([2, 2]);
      expect(report.hubs[0]?.degree).toBe(4);

      expect(report.hubs[1]?.coordinate).toEqual([0, 1]);
      expect(report.hubs[1]?.degree).toBe(3);

      expect(report.hubs[2]?.coordinate).toEqual([1, 2]);
      expect(report.hubs[2]?.degree).toBe(3);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: Out-of-Bounds Coordinate Filtering
  // ---------------------------------------------------------------------------
  describe("Scenario 8: Out-of-Bounds Coordinate Filtering", () => {
    it("safely ignores out-of-bounds coordinates without crashing", () => {
      const outOfBoundsPaths: readonly KeystonePathInput[] = [
        {
          id: "oob-1",
          coordinates: [
            [-1, 0],
            [0, 0],
            [3, 3], // out of bounds for 2x2 grid
            [1, 1],
          ],
        },
      ];

      const report: KeystoneAnalysisReport = analyzeKeystoneDistribution(
        outOfBoundsPaths,
        [2, 2]
      );

      expect(report.gridSize).toEqual([2, 2]);
      expect(report.degreeMatrix).toEqual([
        [1, 0],
        [0, 1],
      ]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 9: Duplicate Coordinates Within Same Path
  // ---------------------------------------------------------------------------
  describe("Scenario 9: Duplicate Coordinates Within Same Path", () => {
    it("counts each path at most once per cell according to set cardinality D(r, c)", () => {
      const loopPath: readonly KeystonePathInput[] = [
        {
          id: "loop-1",
          coordinates: [
            [0, 0],
            [0, 0],
            [0, 0],
            [1, 1],
          ],
        },
      ];

      const report: KeystoneAnalysisReport = analyzeKeystoneDistribution(
        loopPath,
        [2, 2]
      );

      // [0, 0] should have degree 1, NOT 3
      expect(report.degreeMatrix[0]?.[0]).toBe(1);
      expect(report.degreeMatrix[1]?.[1]).toBe(1);
      expect(report.maxDegree).toBe(1);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 10: Canonical 4x4 Keystone Tav (0, 2) Invariant
  // ---------------------------------------------------------------------------
  describe("Scenario 10: Canonical 4x4 Keystone Tav (0, 2) Invariant", () => {
    it("correctly identifies Keystone Tav (0, 2) as high-degree hub from canonical rays", () => {
      // Canonical rays passing through (0, 2)ת in the 4x4 matrix:
      // Row 0 ray: (0, 0) -> (0, 3)
      // Col 2 ray: (0, 2) -> (3, 2)
      // Chevron ray: (1, 1) -> (0, 2) -> (1, 3)
      // Diagonal ray passing through (0, 2)
      const canonicalPaths: readonly KeystonePathInput[] = [
        {
          id: "row-0-ray",
          coordinates: [
            [0, 0],
            [0, 1],
            [0, 2],
            [0, 3],
          ],
        },
        {
          id: "col-2-ray",
          coordinates: [
            [0, 2],
            [1, 2],
            [2, 2],
            [3, 2],
          ],
        },
        {
          id: "keystone-chevron",
          coordinates: [
            [1, 1],
            [0, 2],
            [1, 3],
          ],
        },
      ];

      const report: KeystoneAnalysisReport = analyzeKeystoneDistribution(
        canonicalPaths,
        [4, 4]
      );

      expect(report.maxDegree).toBe(3);
      expect(report.primaryHub).toBeDefined();
      expect(report.primaryHub!.coordinate).toEqual([0, 2]);
      expect(report.primaryHub!.degree).toBe(3);
      expect(report.primaryHub!.passingPathIds).toEqual([
        "row-0-ray",
        "col-2-ray",
        "keystone-chevron",
      ]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 11: Custom Hub Threshold
  // ---------------------------------------------------------------------------
  describe("Scenario 11: Custom Hub Threshold", () => {
    it("respects custom minHubDegree parameter", () => {
      const paths: readonly KeystonePathInput[] = [
        {
          id: "p1",
          coordinates: [
            [0, 0],
            [1, 1],
          ],
        },
        {
          id: "p2",
          coordinates: [
            [0, 1],
            [1, 1],
          ],
        },
      ];

      // Default threshold 3: no hubs qualify (maxDegree is 2)
      const reportDefault: KeystoneAnalysisReport = analyzeKeystoneDistribution(
        paths,
        [2, 2]
      );
      expect(reportDefault.hubCount).toBe(0);
      expect(reportDefault.primaryHub).toBeUndefined();

      // Custom threshold 2: [1, 1] qualifies as hub
      const reportCustom: KeystoneAnalysisReport = analyzeKeystoneDistribution(
        paths,
        [2, 2],
        2
      );
      expect(reportCustom.hubCount).toBe(1);
      expect(reportCustom.primaryHub).toBeDefined();
      expect(reportCustom.primaryHub!.coordinate).toEqual([1, 1]);
      expect(reportCustom.primaryHub!.degree).toBe(2);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 12: Functional Alias Equivalence
  // ---------------------------------------------------------------------------
  describe("Scenario 12: Functional Alias Equivalence", () => {
    it("asserts analyzeKeystoneJunctions produces identical output to analyzeKeystoneDistribution", () => {
      const res1 = analyzeKeystoneDistribution(fixturePaths, [3, 3]);
      const res2 = analyzeKeystoneJunctions(fixturePaths, [3, 3]);

      expect(res1).toEqual(res2);
    });
  });
});
