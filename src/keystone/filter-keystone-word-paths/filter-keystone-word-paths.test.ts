import { describe, it, expect } from "bun:test";
import {
  filterKeystoneWordPaths,
  matchesCoordinate,
  normalizeKeystoneCoordinate,
  createCoordinateSelectionMatrix,
  computePathKeystoneIncidence,
} from "./filter-keystone-word-paths.ts";
import {
  KEYSTONE_COORDINATE,
  KEYSTONE_CHARACTER,
  KEYSTONE_VALUE,
  CANONICAL_KEYSTONE_HEBREW_MATRIX,
  CANONICAL_KEYSTONE_NUMERICAL_GRID,
  type MatrixCoordinate,
  type CoordinateTuple,
  type AlternateCoordinate,
  type FlexibleCoordinate,
  type FilterKeystoneWordPathsParams,
} from "./filter-keystone-word-paths.types.ts";
import { bilinearSum } from "../../matrix-engine/bilinear-sum/index.ts";

describe("filter-keystone-word-paths component", () => {
  // Test sample word paths
  const samplePaths = [
    {
      word: "פתר",
      gematriaSum: 680,
      coordinates: [
        { row: 2, col: 2 },
        { row: 0, col: 2 },
        { row: 3, col: 1 },
      ],
    },
    {
      word: "מרנ",
      gematriaSum: 290,
      coordinates: [
        { row: 3, col: 0 },
        { row: 3, col: 1 },
        { row: 3, col: 2 },
      ],
    },
    {
      word: "מפת",
      gematriaSum: 520,
      coordinates: [
        { row: 1, col: 1 },
        { row: 2, col: 2 },
        { row: 0, col: 2 },
      ],
    },
    {
      word: "נזם",
      gematriaSum: 657,
      coordinates: [
        { row: 0, col: 3 },
        { row: 1, col: 3 },
        { row: 2, col: 3 },
      ],
    },
    {
      word: "נתז",
      gematriaSum: 457,
      coordinates: [
        { row: 0, col: 3 },
        { row: 0, col: 2 },
        { row: 0, col: 1 },
      ],
    },
  ];

  describe("1. Keystone Coordinate & Matrix Invariants", () => {
    it("should export canonical Keystone coordinate as (0, 2)", () => {
      expect(KEYSTONE_COORDINATE.row).toBe(0);
      expect(KEYSTONE_COORDINATE.col).toBe(2);
      expect(Object.isFrozen(KEYSTONE_COORDINATE)).toBe(true);
    });

    it("should export canonical Keystone character Tav (ת) and value 400", () => {
      expect(KEYSTONE_CHARACTER).toBe("ת");
      expect(KEYSTONE_VALUE).toBe(400);
    });

    it("should match Tav (ת) and 400 at coordinate (0, 2) in canonical matrices", () => {
      expect(CANONICAL_KEYSTONE_HEBREW_MATRIX[0]?.[2]).toBe("ת");
      expect(CANONICAL_KEYSTONE_NUMERICAL_GRID[0]?.[2]).toBe(400);
    });

    it("should verify total bilinear sum of canonical numerical grid is 3916", () => {
      const sum = bilinearSum({ matrix: CANONICAL_KEYSTONE_NUMERICAL_GRID });
      expect(sum.total).toBe(3916);
    });
  });

  describe("2. Filtering Paths Intersecting Keystone (0, 2)", () => {
    it("should filter word paths strictly to those intersecting cell (0, 2)", () => {
      const result = filterKeystoneWordPaths(samplePaths);
      expect(result.length).toBe(3);

      const words = result.map((p) => p.word);
      expect(words).toContain("פתר");
      expect(words).toContain("מפת");
      expect(words).toContain("נתז");
      expect(words).not.toContain("מרנ");
      expect(words).not.toContain("נזם");
    });

    it("should ensure every filtered path contains the target coordinate", () => {
      const result = filterKeystoneWordPaths(samplePaths);
      for (const path of result) {
        const containsKeystone = path.coordinates.some(
          (c) => c.row === KEYSTONE_COORDINATE.row && c.col === KEYSTONE_COORDINATE.col
        );
        expect(containsKeystone).toBe(true);
      }
    });

    it("should reject paths that do not pass through Keystone (0, 2)", () => {
      const nonKeystonePaths = [
        {
          word: "מרנ",
          coordinates: [
            { row: 3, col: 0 },
            { row: 3, col: 1 },
            { row: 3, col: 2 },
          ],
        },
        {
          word: "נזם",
          coordinates: [
            { row: 0, col: 3 },
            { row: 1, col: 3 },
            { row: 2, col: 3 },
          ],
        },
      ];

      const result = filterKeystoneWordPaths(nonKeystonePaths);
      expect(result.length).toBe(0);
      expect(result).toEqual([]);
    });
  });

  describe("3. Dual Invocation Signatures", () => {
    it("should support positional invocation: filterKeystoneWordPaths(paths, target)", () => {
      const result = filterKeystoneWordPaths(samplePaths, KEYSTONE_COORDINATE);
      expect(result.length).toBe(3);
    });

    it("should support parameter object invocation: filterKeystoneWordPaths({ wordPaths, keystoneCoord })", () => {
      const params: FilterKeystoneWordPathsParams<typeof samplePaths[number]> = {
        wordPaths: samplePaths,
        keystoneCoord: KEYSTONE_COORDINATE,
      };
      const result = filterKeystoneWordPaths(params);
      expect(result.length).toBe(3);
      expect(result.map((p) => p.word)).toEqual(["פתר", "מפת", "נתז"]);
    });

    it("should support parameter object without keystoneCoord (defaulting to (0, 2))", () => {
      const result = filterKeystoneWordPaths({ wordPaths: samplePaths });
      expect(result.length).toBe(3);
    });
  });

  describe("4. Custom Keystone Coordinates", () => {
    it("should support custom target coordinate as MatrixCoordinate { row, col }", () => {
      const paths = [
        {
          word: "רמז",
          coordinates: [
            { row: 3, col: 1 },
            { row: 2, col: 1 },
            { row: 1, col: 1 },
            { row: 0, col: 1 },
          ],
        },
        {
          word: "פאת",
          coordinates: [
            { row: 2, col: 2 },
            { row: 1, col: 2 },
            { row: 0, col: 2 },
          ],
        },
      ];

      const result = filterKeystoneWordPaths(paths, { row: 1, col: 1 });
      expect(result.length).toBe(1);
      expect(result[0]?.word).toBe("רמז");
    });

    it("should support custom target coordinate as tuple [row, col]", () => {
      const result = filterKeystoneWordPaths(samplePaths, [0, 3]);
      expect(result.length).toBe(2);
      expect(result.map((p) => p.word)).toContain("נזם");
      expect(result.map((p) => p.word)).toContain("נתז");
    });

    it("should support custom target coordinate as { r, c }", () => {
      const result = filterKeystoneWordPaths(samplePaths, { r: 3, c: 0 });
      expect(result.length).toBe(1);
      expect(result[0]?.word).toBe("מרנ");
    });
  });

  describe("5. Support Diverse Coordinate Representations in Paths", () => {
    it("should correctly handle tuple coordinates [row, col] within paths", () => {
      const tuplePaths = [
        {
          word: "טסט_1",
          coordinates: [
            [2, 2],
            [0, 2],
            [3, 1],
          ] as readonly CoordinateTuple[],
        },
        {
          word: "טסט_2",
          coordinates: [
            [1, 0],
            [1, 1],
          ] as readonly CoordinateTuple[],
        },
      ];

      const result = filterKeystoneWordPaths(tuplePaths);
      expect(result.length).toBe(1);
      expect(result[0]?.word).toBe("טסט_1");
    });

    it("should correctly handle alternate coordinates { r, c } within paths", () => {
      const altPaths = [
        {
          word: "אלט_1",
          coordinates: [
            { r: 0, c: 2 },
            { r: 1, c: 2 },
          ] as readonly AlternateCoordinate[],
        },
        {
          word: "אלט_2",
          coordinates: [
            { r: 2, c: 1 },
            { r: 3, c: 1 },
          ] as readonly AlternateCoordinate[],
        },
      ];

      const result = filterKeystoneWordPaths(altPaths);
      expect(result.length).toBe(1);
      expect(result[0]?.word).toBe("אלט_1");
    });

    it("should handle mixed coordinate representations across and within paths", () => {
      const mixedPaths = [
        {
          word: "מעורב",
          coordinates: [
            { row: 1, col: 1 } as MatrixCoordinate,
            [0, 2] as CoordinateTuple,
            { r: 3, c: 1 } as AlternateCoordinate,
          ] as readonly FlexibleCoordinate[],
        },
      ];

      const result = filterKeystoneWordPaths(mixedPaths);
      expect(result.length).toBe(1);
      expect(result[0]?.word).toBe("מעורב");
    });
  });

  describe("6. Edge Cases & Robustness", () => {
    it("should return empty array for empty wordPaths", () => {
      expect(filterKeystoneWordPaths([])).toEqual([]);
      expect(filterKeystoneWordPaths({ wordPaths: [] })).toEqual([]);
    });

    it("should return empty array for null or undefined input", () => {
      expect((filterKeystoneWordPaths as (input: unknown) => unknown[])(null)).toEqual([]);
      expect((filterKeystoneWordPaths as (input: unknown) => unknown[])(undefined)).toEqual([]);
    });

    it("should ignore paths with missing or empty coordinates", () => {
      const defectivePaths = [
        { word: "חסר_קואורדינטות" },
        { word: "קואורדינטות_ריקות", coordinates: [] },
        {
          word: "תקין",
          coordinates: [{ row: 0, col: 2 }],
        },
      ];

      const result = filterKeystoneWordPaths(defectivePaths);
      expect(result.length).toBe(1);
      expect(result[0]?.word).toBe("תקין");
    });

    it("should gracefully handle non-object items in wordPaths", () => {
      const mixedInvalid = [
        null,
        undefined,
        "not an object",
        42,
        { word: "תקין", coordinates: [{ row: 0, col: 2 }] },
      ];

      const result = (filterKeystoneWordPaths as (input: unknown) => Array<{ word?: string }>)(mixedInvalid);
      expect(result.length).toBe(1);
      expect(result[0]?.word).toBe("תקין");
    });
  });

  describe("7. Immutability & Determinism", () => {
    it("should return a frozen, immutable array result", () => {
      const result = filterKeystoneWordPaths(samplePaths);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should not mutate the input array", () => {
      const inputCopy = [...samplePaths];
      Object.freeze(inputCopy);
      const result = filterKeystoneWordPaths(inputCopy);
      expect(result.length).toBe(3);
      expect(inputCopy.length).toBe(5);
    });

    it("should produce identical results on repeated calls (strict determinism)", () => {
      const res1 = filterKeystoneWordPaths(samplePaths);
      const res2 = filterKeystoneWordPaths(samplePaths);
      expect(res1).toEqual(res2);
    });
  });

  describe("8. Selection Matrix Operator S_(0, 2) & Matrix Engine Integration", () => {
    it("should generate a 4x4 coordinate selection matrix with single 1 at (0, 2)", () => {
      const selectionMatrix = createCoordinateSelectionMatrix();
      expect(selectionMatrix.length).toBe(4);
      expect(selectionMatrix[0]?.length).toBe(4);

      // Check that only (0, 2) is 1
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (r === 0 && c === 2) {
            expect(selectionMatrix[r]?.[c]).toBe(1);
          } else {
            expect(selectionMatrix[r]?.[c]).toBe(0);
          }
        }
      }

      // Total bilinear sum of selection matrix must be exactly 1
      const total = bilinearSum({ matrix: selectionMatrix }).total;
      expect(total).toBe(1);
    });

    it("should support custom target coordinates for selection matrix", () => {
      const sm = createCoordinateSelectionMatrix({ row: 1, col: 3 }, 4, 4);
      expect(sm[1]?.[3]).toBe(1);
      expect(sm[0]?.[2]).toBe(0);
      expect(bilinearSum({ matrix: sm }).total).toBe(1);
    });

    it("should correctly compute path keystone incidence via matrix multiplication", () => {
      const pathWithKeystone = {
        word: "פתר",
        coordinates: [{ row: 2, col: 2 }, { row: 0, col: 2 }, { row: 3, col: 1 }],
      };
      const pathWithoutKeystone = {
        word: "מרנ",
        coordinates: [{ row: 3, col: 0 }, { row: 3, col: 1 }, { row: 3, col: 2 }],
      };

      expect(computePathKeystoneIncidence(pathWithKeystone, KEYSTONE_COORDINATE)).toBe(1);
      expect(computePathKeystoneIncidence(pathWithoutKeystone, KEYSTONE_COORDINATE)).toBe(0);
    });
  });

  describe("9. Helper Function Unit Tests", () => {
    it("normalizeKeystoneCoordinate should normalize all input formats", () => {
      expect(normalizeKeystoneCoordinate(undefined)).toEqual({ row: 0, col: 2 });
      expect(normalizeKeystoneCoordinate(null)).toEqual({ row: 0, col: 2 });
      expect(normalizeKeystoneCoordinate({ row: 1, col: 3 })).toEqual({ row: 1, col: 3 });
      expect(normalizeKeystoneCoordinate([2, 1])).toEqual({ row: 2, col: 1 });
      expect(normalizeKeystoneCoordinate({ r: 3, c: 0 })).toEqual({ row: 3, col: 0 });
    });

    it("matchesCoordinate should accurately test coordinate equivalence", () => {
      const target: MatrixCoordinate = { row: 0, col: 2 };
      expect(matchesCoordinate({ row: 0, col: 2 }, target)).toBe(true);
      expect(matchesCoordinate([0, 2], target)).toBe(true);
      expect(matchesCoordinate({ r: 0, c: 2 }, target)).toBe(true);

      expect(matchesCoordinate({ row: 0, col: 1 }, target)).toBe(false);
      expect(matchesCoordinate([1, 2], target)).toBe(false);
      expect(matchesCoordinate({ r: 2, c: 2 }, target)).toBe(false);
      expect(matchesCoordinate(null, target)).toBe(false);
      expect(matchesCoordinate(undefined, target)).toBe(false);
    });
  });
});
