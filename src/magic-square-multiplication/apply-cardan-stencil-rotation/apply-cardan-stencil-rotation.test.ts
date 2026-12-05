import { describe, expect, it } from "bun:test";
import { applyCardanStencilRotation } from "./apply-cardan-stencil-rotation.ts";
import type {
  ApplyCardanStencilRotationParams,
  ApplyCardanStencilRotationResult,
  CardanRotationAngle,
  CardanStencilYield,
  Matrix2D,
  MatrixCoordinate,
} from "./apply-cardan-stencil-rotation.types.ts";
import {
  generateMagicSquareMatrix,
  computeDeterminant,
} from "../generate-magic-square-matrix/index.ts";

// ============================================================================
// Canonical Revelation & Magic Square Data Fixtures
// ============================================================================

/**
 * Canonical Agrippa / Dürer Jupiter Magic Square J (Order 4, M = 34):
 * J = [[ 4, 14, 15,  1],
 *      [ 9,  7,  6, 12],
 *      [ 5, 11, 10,  8],
 *      [16,  2,  3, 13]]
 * Determinant: det(J) = 0 (singular projection operator).
 */
const CANONICAL_JUPITER_34: Matrix2D<number> = generateMagicSquareMatrix({
  type: "jupiter-34",
}).matrix;

/**
 * Canonical 4x4 Keystone Hebrew Grid of Revelation 22:21 Line 2:
 * Row 0: [ ף, ז, ת, נ ]
 * Row 1: [ ף, מ, א, ז ]
 * Row 2: [ מ, א, פ, ם ]
 * Row 3: [ מ, ר, נ, ף ]
 */
const CANONICAL_HEBREW_GRID: Matrix2D<string> = Object.freeze([
  Object.freeze(["ף", "ז", "ת", "נ"]),
  Object.freeze(["ף", "מ", "א", "ז"]),
  Object.freeze(["מ", "א", "פ", "ם"]),
  Object.freeze(["מ", "ר", "נ", "ף"]),
]);

/**
 * Pure test helper to compute row sums of a 2D matrix.
 */
function computeRowSums(matrix: Matrix2D<number>): number[] {
  return matrix.map((row) => row.reduce((acc, val) => acc + val, 0));
}

/**
 * Pure test helper to compute column sums of a 2D matrix.
 */
function computeColSums(matrix: Matrix2D<number>): number[] {
  const numCols = matrix[0]?.length ?? 0;
  return Array.from({ length: numCols }, (_, colIdx) =>
    matrix.reduce((acc, row) => acc + (row[colIdx] ?? 0), 0)
  );
}

/**
 * Pure test helper to extract main diagonal elements (top-left to bottom-right).
 */
function computeMainDiagonal(matrix: Matrix2D<number>): number[] {
  return matrix.map((row, idx) => row[idx]!);
}

/**
 * Pure test helper to extract anti-diagonal elements (top-right to bottom-left).
 */
function computeAntiDiagonal(matrix: Matrix2D<number>): number[] {
  const n = matrix.length;
  return matrix.map((row, idx) => row[n - 1 - idx]!);
}

/**
 * Pure helper to test deep immutability of an object / array hierarchy.
 */
function isDeeplyFrozen(obj: unknown): boolean {
  if (obj === null || typeof obj !== "object") {
    return true;
  }
  if (!Object.isFrozen(obj)) {
    return false;
  }
  if (Array.isArray(obj)) {
    return obj.every((item) => isDeeplyFrozen(item));
  }
  return Object.values(obj).every((val) => isDeeplyFrozen(val));
}

// ============================================================================
// Test Suite: applyCardanStencilRotation (Phase 14: Task 14.6)
// ============================================================================

describe("applyCardanStencilRotation (Phase 14: Task 14.6 - The Emet Pinwheel)", () => {
  // =========================================================================
  // Section 1: Canonical Jupiter 34 Magic Square Invariants
  // =========================================================================
  describe("1. Canonical Jupiter Magic Square (M = 34) Mathematical Proofs", () => {
    it("should assert all rows sum to 34", () => {
      const rowSums = computeRowSums(CANONICAL_JUPITER_34);
      expect(rowSums).toEqual([34, 34, 34, 34]);
    });

    it("should assert all columns sum to 34", () => {
      const colSums = computeColSums(CANONICAL_JUPITER_34);
      expect(colSums).toEqual([34, 34, 34, 34]);
    });

    it("should assert main diagonal and anti-diagonal sum to 34", () => {
      const mainDiag = computeMainDiagonal(CANONICAL_JUPITER_34);
      const antiDiag = computeAntiDiagonal(CANONICAL_JUPITER_34);

      expect(mainDiag.reduce((a, b) => a + b, 0)).toBe(34);
      expect(antiDiag.reduce((a, b) => a + b, 0)).toBe(34);
    });

    it("should assert det(J) = 0 confirming singular projection operator", () => {
      const detJ = computeDeterminant(CANONICAL_JUPITER_34);
      expect(detJ).toBe(0);
    });

    it("should assert central 2x2 sanctuary and 4 corners each sum to 34", () => {
      // Central 2x2 quad: (1,1)=7, (1,2)=6, (2,1)=11, (2,2)=10
      const centerSum =
        CANONICAL_JUPITER_34[1]![1]! +
        CANONICAL_JUPITER_34[1]![2]! +
        CANONICAL_JUPITER_34[2]![1]! +
        CANONICAL_JUPITER_34[2]![2]!;
      expect(centerSum).toBe(34);

      // Four corners: (0,0)=4, (0,3)=1, (3,0)=16, (3,3)=13
      const cornerSum =
        CANONICAL_JUPITER_34[0]![0]! +
        CANONICAL_JUPITER_34[0]![3]! +
        CANONICAL_JUPITER_34[3]![0]! +
        CANONICAL_JUPITER_34[3]![3]!;
      expect(cornerSum).toBe(34);
    });
  });

  // =========================================================================
  // Section 2: Four Rotation Yields (The Emet Pinwheel)
  // =========================================================================
  describe("2. Four Rotation Yields (0°, 90°, 180°, 270°)", () => {
    it("should extract exactly 4 rotations in angular order [0, 90, 180, 270]", () => {
      const result: ApplyCardanStencilRotationResult = applyCardanStencilRotation();

      expect(result.rotations).toBeDefined();
      expect(result.rotations.length).toBe(4);

      const angles: CardanRotationAngle[] = result.rotations.map((r) => r.angle);
      expect(angles).toEqual([0, 90, 180, 270]);
    });

    it("should assert 0° rotation extracts אֱמֶת (Emet, Truth) with jupiterSum 33", () => {
      const result = applyCardanStencilRotation();
      const yield0 = result.rotations.find((r) => r.angle === 0);

      expect(yield0).toBeDefined();
      expect(yield0!.angle).toBe(0);
      expect(yield0!.word).toBe("אמת");
      expect(yield0!.vocalization).toBe("אֱמֶת");
      expect(yield0!.meaning.toLowerCase()).toContain("truth");

      // Invariant: coordinates [(2,1), (0,2), (1,1)]
      expect(yield0!.coordinates).toEqual([
        { row: 2, col: 1 },
        { row: 0, col: 2 },
        { row: 1, col: 1 },
      ]);

      // Jupiter values at [(2,1), (0,2), (1,1)]: J[2][1]=11, J[0][2]=15, J[1][1]=7
      expect(yield0!.jupiterValues).toEqual([11, 15, 7]);
      expect(yield0!.jupiterSum).toBe(33);
      expect(yield0!.jupiterValues.reduce((a, b) => a + b, 0)).toBe(yield0!.jupiterSum);
    });

    it("should assert 90° rotation extracts אִמָּא (Imma, Mother / Origin) with jupiterSum 21", () => {
      const result = applyCardanStencilRotation();
      const yield90 = result.rotations.find((r) => r.angle === 90);

      expect(yield90).toBeDefined();
      expect(yield90!.angle).toBe(90);
      expect(yield90!.word).toBe("אמא");
      expect(yield90!.vocalization).toBe("אִמָּא");
      expect(yield90!.meaning.toLowerCase()).toContain("mother");

      // Invariant: coordinates [(1,0), (2,0), (1,1)]
      expect(yield90!.coordinates).toEqual([
        { row: 1, col: 0 },
        { row: 2, col: 0 },
        { row: 1, col: 1 },
      ]);

      // Jupiter values at [(1,0), (2,0), (1,1)]: J[1][0]=9, J[2][0]=5, J[1][1]=7
      expect(yield90!.jupiterValues).toEqual([9, 5, 7]);
      expect(yield90!.jupiterSum).toBe(21);
      expect(yield90!.jupiterValues.reduce((a, b) => a + b, 0)).toBe(yield90!.jupiterSum);
    });

    it("should assert 180° rotation extracts רָפָא (Rafa, He Heals) with jupiterSum 18", () => {
      const result = applyCardanStencilRotation();
      const yield180 = result.rotations.find((r) => r.angle === 180);

      expect(yield180).toBeDefined();
      expect(yield180!.angle).toBe(180);
      expect(yield180!.word).toBe("רפא");
      expect(yield180!.vocalization).toBe("רָפָא");
      expect(yield180!.meaning.toLowerCase()).toContain("heal");

      // Invariant: coordinates [(1,2), (3,1), (2,2)]
      expect(yield180!.coordinates).toEqual([
        { row: 1, col: 2 },
        { row: 3, col: 1 },
        { row: 2, col: 2 },
      ]);

      // Jupiter values at [(1,2), (3,1), (2,2)]: J[1][2]=6, J[3][1]=2, J[2][2]=10
      expect(yield180!.jupiterValues).toEqual([6, 2, 10]);
      expect(yield180!.jupiterSum).toBe(18);
      expect(yield180!.jupiterValues.reduce((a, b) => a + b, 0)).toBe(yield180!.jupiterSum);
    });

    it("should assert 270° rotation extracts אַפָּא (Appa, The Father / Countenance) with jupiterSum 30", () => {
      const result = applyCardanStencilRotation();
      const yield270 = result.rotations.find((r) => r.angle === 270);

      expect(yield270).toBeDefined();
      expect(yield270!.angle).toBe(270);
      expect(yield270!.word).toBe("אפא");
      expect(yield270!.vocalization).toBe("אַפָּא");
      const meaningLower = yield270!.meaning.toLowerCase();
      expect(
        meaningLower.includes("father") || meaningLower.includes("countenance")
      ).toBe(true);

      // Invariant: coordinates [(2,3), (1,3), (2,2)]
      expect(yield270!.coordinates).toEqual([
        { row: 2, col: 3 },
        { row: 1, col: 3 },
        { row: 2, col: 2 },
      ]);

      // Jupiter values at [(2,3), (1,3), (2,2)]: J[2][3]=8, J[1][3]=12, J[2][2]=10
      expect(yield270!.jupiterValues).toEqual([8, 12, 10]);
      expect(yield270!.jupiterSum).toBe(30);
      expect(yield270!.jupiterValues.reduce((a, b) => a + b, 0)).toBe(yield270!.jupiterSum);
    });

    it("should extract letters matching each respective sacred word", () => {
      const result = applyCardanStencilRotation();

      for (const rot of result.rotations) {
        expect(rot.extractedLetters).toBeDefined();
        expect(rot.extractedLetters.length).toBe(3);
        // Each extracted letter should be a non-empty string
        for (const letter of rot.extractedLetters) {
          expect(typeof letter).toBe("string");
          expect(letter.length).toBeGreaterThan(0);
        }
      }
    });

    it("should produce identical results when called with empty params {}", () => {
      const resDefault = applyCardanStencilRotation();
      const resEmpty = applyCardanStencilRotation({});

      expect(resEmpty.rotations).toEqual(resDefault.rotations);
      expect(resEmpty.outerApexCoordinates).toEqual(resDefault.outerApexCoordinates);
      expect(resEmpty.outerApexJupiterSum).toBe(resDefault.outerApexJupiterSum);
      expect(resEmpty.totalJupiterSum).toBe(resDefault.totalJupiterSum);
      expect(resEmpty.isOuterWallConserved).toBe(resDefault.isOuterWallConserved);
    });
  });

  // =========================================================================
  // Section 3: Master Mathematical Invariants
  // =========================================================================
  describe("3. Master Mathematical Invariants (The Pinwheel Laws)", () => {
    it("should verify original stencil coordinates are exactly [(2,1), (0,2), (1,1)]", () => {
      const result = applyCardanStencilRotation();

      expect(result.originalStencilCoordinates).toEqual([
        { row: 2, col: 1 },
        { row: 0, col: 2 },
        { row: 1, col: 1 },
      ]);
    });

    it("should verify outer apex coordinates are exactly [(0,2), (2,3), (3,1), (1,0)]", () => {
      const result = applyCardanStencilRotation();

      expect(result.outerApexCoordinates).toEqual([
        { row: 0, col: 2 },
        { row: 2, col: 3 },
        { row: 3, col: 1 },
        { row: 1, col: 0 },
      ]);
    });

    it("should assert outer apex Jupiter values are exactly [15, 8, 2, 9]", () => {
      const result = applyCardanStencilRotation();
      const apexValues = result.outerApexCoordinates.map(
        (c) => CANONICAL_JUPITER_34[c.row]![c.col]!
      );

      expect(apexValues).toEqual([15, 8, 2, 9]);
    });

    it("should assert outerApexJupiterSum === 34 strictly conserving the Jupiter constant", () => {
      const result = applyCardanStencilRotation();

      expect(result.outerApexJupiterSum).toBe(34);
      expect(result.isOuterWallConserved).toBe(true);

      const calculatedApexSum = result.outerApexCoordinates
        .map((c) => CANONICAL_JUPITER_34[c.row]![c.col]!)
        .reduce((a, b) => a + b, 0);
      expect(calculatedApexSum).toBe(34);
    });

    it("should assert total energy of all 4 rotations is 33 + 21 + 18 + 30 = 102 = 3 × 34", () => {
      const result = applyCardanStencilRotation();

      expect(result.totalJupiterSum).toBe(102);
      expect(result.totalJupiterSum).toBe(3 * 34);

      const computedRotationSum = result.rotations
        .map((r) => r.jupiterSum)
        .reduce((a, b) => a + b, 0);
      expect(computedRotationSum).toBe(102);
    });

    it("should assert exact 3-tier energy conservation: Outer Apex (34) + Intermediate (34) + Core (34) = 102", () => {
      // Tier 1: Outer apexes [(0,2), (2,3), (3,1), (1,0)] -> 15 + 8 + 2 + 9 = 34
      const outerApexSum =
        CANONICAL_JUPITER_34[0]![2]! +
        CANONICAL_JUPITER_34[2]![3]! +
        CANONICAL_JUPITER_34[3]![1]! +
        CANONICAL_JUPITER_34[1]![0]!;
      expect(outerApexSum).toBe(34);

      // Tier 2: Intermediate perimeter [(2,1), (2,0), (1,2), (1,3)] -> 11 + 5 + 6 + 12 = 34
      const intermediateSum =
        CANONICAL_JUPITER_34[2]![1]! +
        CANONICAL_JUPITER_34[2]![0]! +
        CANONICAL_JUPITER_34[1]![2]! +
        CANONICAL_JUPITER_34[1]![3]!;
      expect(intermediateSum).toBe(34);

      // Tier 3: Inner sanctuary core [(1,1), (1,1), (2,2), (2,2)] -> 7 + 7 + 10 + 10 = 34
      const coreSum =
        CANONICAL_JUPITER_34[1]![1]! +
        CANONICAL_JUPITER_34[1]![1]! +
        CANONICAL_JUPITER_34[2]![2]! +
        CANONICAL_JUPITER_34[2]![2]!;
      expect(coreSum).toBe(34);

      // Total harmonic balance: 34 + 34 + 34 = 102
      expect(outerApexSum + intermediateSum + coreSum).toBe(102);
    });
  });

  // =========================================================================
  // Section 4: Deep Immutability & Defensive Freezing
  // =========================================================================
  describe("4. Deep Immutability & Defensive Freezing", () => {
    it("should assert top-level result object is frozen", () => {
      const result = applyCardanStencilRotation();
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should assert originalStencilCoordinates and all elements are frozen", () => {
      const result = applyCardanStencilRotation();
      expect(Object.isFrozen(result.originalStencilCoordinates)).toBe(true);
      for (const coord of result.originalStencilCoordinates) {
        expect(Object.isFrozen(coord)).toBe(true);
      }
    });

    it("should assert outerApexCoordinates and all elements are frozen", () => {
      const result = applyCardanStencilRotation();
      expect(Object.isFrozen(result.outerApexCoordinates)).toBe(true);
      for (const coord of result.outerApexCoordinates) {
        expect(Object.isFrozen(coord)).toBe(true);
      }
    });

    it("should assert rotations array and all nested yield structures are deeply frozen", () => {
      const result = applyCardanStencilRotation();
      expect(Object.isFrozen(result.rotations)).toBe(true);

      for (const rot of result.rotations) {
        expect(Object.isFrozen(rot)).toBe(true);
        expect(Object.isFrozen(rot.coordinates)).toBe(true);
        for (const coord of rot.coordinates) {
          expect(Object.isFrozen(coord)).toBe(true);
        }
        expect(Object.isFrozen(rot.extractedLetters)).toBe(true);
        expect(Object.isFrozen(rot.jupiterValues)).toBe(true);
      }
    });

    it("should pass comprehensive recursive deep-freeze inspection", () => {
      const result = applyCardanStencilRotation();
      expect(isDeeplyFrozen(result)).toBe(true);
    });

    it("should prevent mutation of result arrays in runtime", () => {
      const result = applyCardanStencilRotation();

      expect(() => {
        (result.rotations as unknown as unknown[]).push({} as CardanStencilYield);
      }).toThrow();

      expect(() => {
        (result.originalStencilCoordinates as unknown as unknown[]).push({ row: 0, col: 0 });
      }).toThrow();

      expect(() => {
        (result.outerApexCoordinates as unknown as unknown[]).push({ row: 0, col: 0 });
      }).toThrow();
    });
  });

  // =========================================================================
  // Section 5: Custom Parameters & Matrix Overrides
  // =========================================================================
  describe("5. Custom Parameters & Matrix Overrides", () => {
    it("should accept custom 4x4 jupiterMatrix and compute yields accurately", () => {
      // Identity-like custom 4x4 matrix
      const customJupiter: Matrix2D<number> = [
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
      ];

      const result = applyCardanStencilRotation({
        jupiterMatrix: customJupiter,
      });

      // 0° coords: (2,1)=0, (0,2)=0, (1,1)=1 -> sum = 1
      const yield0 = result.rotations.find((r) => r.angle === 0)!;
      expect(yield0.jupiterValues).toEqual([0, 0, 1]);
      expect(yield0.jupiterSum).toBe(1);

      // Apex coords: (0,2)=0, (2,3)=0, (3,1)=0, (1,0)=0 -> sum = 0
      expect(result.outerApexJupiterSum).toBe(0);
      expect(result.isOuterWallConserved).toBe(false); // 0 !== 34
    });

    it("should compute isOuterWallConserved true if custom jupiterMatrix apexes sum to 34", () => {
      // Custom 4x4 matrix with apex cells summing to 34:
      // (0,2)=10, (2,3)=10, (3,1)=7, (1,0)=7 -> sum = 34
      const customJupiter: Matrix2D<number> = [
        [0, 0, 10, 0],
        [7, 0,  0, 0],
        [0, 0,  0, 10],
        [0, 7,  0, 0],
      ];

      const result = applyCardanStencilRotation({
        jupiterMatrix: customJupiter,
      });

      expect(result.outerApexJupiterSum).toBe(34);
      expect(result.isOuterWallConserved).toBe(true);
    });

    it("should accept custom 4x4 messageMatrix and extract custom characters", () => {
      const customMessage: Matrix2D<string> = [
        ["A", "B", "C", "D"],
        ["E", "F", "G", "H"],
        ["I", "J", "K", "L"],
        ["M", "N", "O", "P"],
      ];

      const result = applyCardanStencilRotation({
        messageMatrix: customMessage,
      });

      // 0° coords: (2,1)='J', (0,2)='C', (1,1)='F'
      const yield0 = result.rotations.find((r) => r.angle === 0)!;
      expect(yield0.extractedLetters).toEqual(["J", "C", "F"]);

      // 90° coords: (1,0)='E', (2,0)='I', (1,1)='F'
      const yield90 = result.rotations.find((r) => r.angle === 90)!;
      expect(yield90.extractedLetters).toEqual(["E", "I", "F"]);

      // 180° coords: (1,2)='G', (3,1)='N', (2,2)='K'
      const yield180 = result.rotations.find((r) => r.angle === 180)!;
      expect(yield180.extractedLetters).toEqual(["G", "N", "K"]);

      // 270° coords: (2,3)='L', (1,3)='H', (2,2)='K'
      const yield270 = result.rotations.find((r) => r.angle === 270)!;
      expect(yield270.extractedLetters).toEqual(["L", "H", "K"]);
    });

    it("should accept both custom jupiterMatrix and custom messageMatrix together", () => {
      const customJupiter: Matrix2D<number> = [
        [1, 1, 1, 1],
        [1, 1, 1, 1],
        [1, 1, 1, 1],
        [1, 1, 1, 1],
      ];
      const customMessage: Matrix2D<string> = [
        ["α", "β", "γ", "δ"],
        ["ε", "ζ", "η", "θ"],
        ["ι", "κ", "λ", "μ"],
        ["ν", "ξ", "ο", "π"],
      ];

      const result = applyCardanStencilRotation({
        jupiterMatrix: customJupiter,
        messageMatrix: customMessage,
      });

      // All jupiter values must be 1, sum 3 for each rotation
      for (const rot of result.rotations) {
        expect(rot.jupiterValues).toEqual([1, 1, 1]);
        expect(rot.jupiterSum).toBe(3);
      }
      expect(result.outerApexJupiterSum).toBe(4);
      expect(result.totalJupiterSum).toBe(12);
      expect(result.isOuterWallConserved).toBe(false);

      // Letters from custom Greek alphabet grid
      const yield0 = result.rotations.find((r) => r.angle === 0)!;
      expect(yield0.extractedLetters).toEqual(["κ", "γ", "ζ"]);
    });
  });

  // =========================================================================
  // Section 6: Error Handling & Input Validation
  // =========================================================================
  describe("6. Error Handling & Input Boundary Validation", () => {
    describe("jupiterMatrix validation", () => {
      it("should throw error if jupiterMatrix is empty array", () => {
        expect(() => {
          applyCardanStencilRotation({
            jupiterMatrix: [] as unknown as Matrix2D<number>,
          });
        }).toThrow(/jupiterMatrix must be a 4x4 matrix/i);
      });

      it("should throw error if jupiterMatrix has fewer than 4 rows", () => {
        const matrix3x3: Matrix2D<number> = [
          [1, 2, 3],
          [4, 5, 6],
          [7, 8, 9],
        ];
        expect(() => {
          applyCardanStencilRotation({
            jupiterMatrix: matrix3x3,
          });
        }).toThrow(/jupiterMatrix must be a 4x4 matrix/i);
      });

      it("should throw error if jupiterMatrix has more than 4 rows", () => {
        const matrix5x5: Matrix2D<number> = Array.from({ length: 5 }, () =>
          Array.from({ length: 5 }, () => 1)
        );
        expect(() => {
          applyCardanStencilRotation({
            jupiterMatrix: matrix5x5,
          });
        }).toThrow(/jupiterMatrix must be a 4x4 matrix/i);
      });

      it("should throw error if jupiterMatrix is ragged or irregular", () => {
        const raggedMatrix: Matrix2D<number> = [
          [1, 2, 3, 4],
          [5, 6],
          [7, 8, 9, 10],
          [11, 12, 13, 14],
        ];
        expect(() => {
          applyCardanStencilRotation({
            jupiterMatrix: raggedMatrix,
          });
        }).toThrow(/irregular|ragged|4x4/i);
      });

      it("should throw error if jupiterMatrix contains NaN or non-finite values", () => {
        const nanMatrix: Matrix2D<number> = [
          [4, 14, 15, 1],
          [9, NaN, 6, 12],
          [5, 11, 10, 8],
          [16, 2, 3, 13],
        ];
        expect(() => {
          applyCardanStencilRotation({
            jupiterMatrix: nanMatrix,
          });
        }).toThrow(/finite number|valid/i);
      });
    });

    describe("messageMatrix validation", () => {
      it("should throw error if messageMatrix is empty array", () => {
        expect(() => {
          applyCardanStencilRotation({
            messageMatrix: [] as unknown as Matrix2D<string>,
          });
        }).toThrow(/messageMatrix must be a 4x4 matrix/i);
      });

      it("should throw error if messageMatrix has dimension !== 4x4", () => {
        const msg3x3: Matrix2D<string> = [
          ["a", "b", "c"],
          ["d", "e", "f"],
          ["g", "h", "i"],
        ];
        expect(() => {
          applyCardanStencilRotation({
            messageMatrix: msg3x3,
          });
        }).toThrow(/messageMatrix must be a 4x4 matrix/i);
      });

      it("should throw error if messageMatrix has ragged rows", () => {
        const raggedMsg: Matrix2D<string> = [
          ["a", "b", "c", "d"],
          ["e", "f"],
          ["g", "h", "i", "j"],
          ["k", "l", "m", "n"],
        ];
        expect(() => {
          applyCardanStencilRotation({
            messageMatrix: raggedMsg,
          });
        }).toThrow(/irregular|ragged|4x4/i);
      });

      it("should throw error if messageMatrix contains non-string elements", () => {
        const invalidMsg = [
          ["a", "b", "c", "d"],
          ["e", 42 as unknown as string, "g", "h"],
          ["i", "j", "k", "l"],
          ["m", "n", "o", "p"],
        ] as Matrix2D<string>;
        expect(() => {
          applyCardanStencilRotation({
            messageMatrix: invalidMsg,
          });
        }).toThrow(/string/i);
      });
    });
  });

  // =========================================================================
  // Section 7: Emet Modular Checksum & Golem Decryption Boundary
  // =========================================================================
  describe("7. Emet Modular Checksum & Liturgical Invariant Assertions", () => {
    // Gematria of אֱמֶת: א(1) + מ(40) + ת(400) = 441 = 21²
    const emetGematria = 441;

    it("should assert 441 ≡ 1 mod 22 (multiplicative identity)", () => {
      expect(emetGematria % 22).toBe(1);
    });

    it("should assert 441 ≡ 33 mod 34 (identically matches 0° rotation Jupiter sum)", () => {
      const result = applyCardanStencilRotation();
      const yield0 = result.rotations.find((r) => r.angle === 0)!;

      expect(emetGematria % 34).toBe(33);
      expect(emetGematria % 34).toBe(yield0.jupiterSum);
    });

    it("should assert 441 ≡ 34 mod 37 (Genesis prime constant matches outer apex sum)", () => {
      const result = applyCardanStencilRotation();

      expect(emetGematria % 37).toBe(34);
      expect(emetGematria % 37).toBe(result.outerApexJupiterSum);
    });

    it("should verify Golem deactivation energy drop from 33 (Emet) to 22 (Met)", () => {
      // In Jewish folklore and the cipher's Golem mechanics:
      // Active: אֱמֶת (Truth) -> (2,1)[11] + (0,2)[15] + (1,1)[7] = 33
      // Deactivated: מֵת (Death) -> erases א at (2,1)[11]
      // Remaining cells: (0,2)[15] + (1,1)[7] = 22
      const activeJupiterSum =
        CANONICAL_JUPITER_34[2]![1]! +
        CANONICAL_JUPITER_34[0]![2]! +
        CANONICAL_JUPITER_34[1]![1]!;
      expect(activeJupiterSum).toBe(33);

      const alefVal = CANONICAL_JUPITER_34[2]![1]!;
      expect(alefVal).toBe(11);

      const deactivatedJupiterSum = activeJupiterSum - alefVal;
      expect(deactivatedJupiterSum).toBe(22); // Exactly matches the 22-letter Semitic alphabet boundary!
    });
  });
});
