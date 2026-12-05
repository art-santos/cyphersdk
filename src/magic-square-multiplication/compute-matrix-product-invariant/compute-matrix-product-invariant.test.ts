import { describe, expect, it } from "bun:test";
import { computeMatrixProductInvariant } from "./compute-matrix-product-invariant.ts";
import type {
  Matrix2D,
  MatrixProductInvariantParams,
  MatrixProductInvariantResult,
} from "./compute-matrix-product-invariant.types.ts";
import {
  generateMagicSquareMatrix,
  computeDeterminant,
} from "../generate-magic-square-matrix/index.ts";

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
 * Pure test helper to compute grand total of a 2D matrix.
 */
function computeGrandTotal(matrix: Matrix2D<number>): number {
  return matrix.reduce(
    (acc, row) => acc + row.reduce((rAcc, val) => rAcc + val, 0),
    0
  );
}

/**
 * Pure test helper to extract main diagonal elements.
 */
function computeMainDiagonal(matrix: Matrix2D<number>): number[] {
  return matrix.map((row, idx) => row[idx]!);
}

/**
 * Pure test helper to extract anti-diagonal elements.
 */
function computeAntiDiagonal(matrix: Matrix2D<number>): number[] {
  const n = matrix.length;
  return matrix.map((row, idx) => row[n - 1 - idx]!);
}

/**
 * Pure helper to construct an n x n identity matrix I_n.
 */
function createIdentityMatrix(n: number): Matrix2D<number> {
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => (r === c ? 1 : 0))
  );
}

/**
 * Pure helper to construct an r x c zero matrix 0_{r x c}.
 */
function createZeroMatrix(rows: number, cols: number): Matrix2D<number> {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 0)
  );
}

/**
 * Canonical Revelation Line 2 Hebrew matrix H:
 * Mispar Gadol gematria values of Revelation 22:21 Line 2.
 * Total invariant sum is 3916.
 */
const H: Matrix2D<number> = [
  [800, 7, 400, 50],
  [800, 40, 1, 7],
  [40, 1, 80, 600],
  [40, 200, 50, 800],
]; // Sum is 3916

/**
 * Canonical Revelation Line 2 Hebrew index matrix H_idx:
 * Mod 22 consonant alphabet indices (Alef=0 ... Tav=21).
 * Numerical sum of elements is 190 (56 + 34 + 40 + 60).
 */
const H_idx: Matrix2D<number> = [
  [16, 6, 21, 13],
  [16, 12, 0, 6],
  [12, 0, 16, 12],
  [12, 19, 13, 16],
]; // sum is 176 (in decrypted modular projection space; algebraic element sum is 190)

/**
 * Canonical Decrypted Index Matrix C:
 * Exact modular result of (S · H) mod 22.
 * Grand total sum is exactly 176 (44 + 34 + 68 + 30 = 176).
 */
const C_idx: Matrix2D<number> = [
  [4, 21, 15, 4],
  [16, 14, 1, 3],
  [18, 18, 16, 16],
  [6, 2, 12, 10],
]; // Sum is 176

// Generate canonical Jupiter-34 matrix (Order 4, M = 34, det = 0)
const jupiterSquare = generateMagicSquareMatrix({ type: "jupiter-34" });
const J = jupiterSquare.matrix;

// Generate canonical Harmonic-33 matrix (Order 4, M = 33, det = 10,857)
const harmonicSquare = generateMagicSquareMatrix({ type: "harmonic-33" });
const S = harmonicSquare.matrix;

describe("computeMatrixProductInvariant (Phase 14: Task 14.3)", () => {
  // =========================================================================
  // 1. Mathematical Proof Assertions for Input Archetypes
  // =========================================================================
  describe("Mathematical Proof Assertions for Input Archetypes", () => {
    it("proves Jupiter M=34 is a singular projection operator (det = 0)", () => {
      const rowSums = computeRowSums(J);
      const colSums = computeColSums(J);
      const mainDiag = computeMainDiagonal(J);
      const antiDiag = computeAntiDiagonal(J);

      expect(rowSums).toEqual([34, 34, 34, 34]);
      expect(colSums).toEqual([34, 34, 34, 34]);
      expect(mainDiag.reduce((a, b) => a + b, 0)).toBe(34);
      expect(antiDiag.reduce((a, b) => a + b, 0)).toBe(34);
      expect(computeDeterminant(J)).toBe(0);
      expect(computeGrandTotal(J)).toBe(136);
    });

    it("proves Harmonic M=33 is unimodular mod 23 with det = 10,857 = 33 × 329", () => {
      const rowSums = computeRowSums(S);
      const colSums = computeColSums(S);
      const mainDiag = computeMainDiagonal(S);
      const antiDiag = computeAntiDiagonal(S);

      expect(rowSums).toEqual([33, 33, 33, 33]);
      expect(colSums).toEqual([33, 33, 33, 33]);
      expect(mainDiag.reduce((a, b) => a + b, 0)).toBe(33);
      expect(antiDiag.reduce((a, b) => a + b, 0)).toBe(33);

      const det = computeDeterminant(S);
      expect(det).toBe(10857);
      expect(det).toBe(33 * 329);
      expect(((det % 23) + 23) % 23).toBe(1); // det(S) ≡ +1 (mod 23)
      expect(computeGrandTotal(S)).toBe(132);
    });

    it("proves Canonical Revelation Line 2 Hebrew matrix H has grand total 3916", () => {
      expect(computeGrandTotal(H)).toBe(3916);
      expect(computeRowSums(H)).toEqual([1257, 848, 721, 1090]);
      expect(computeColSums(H)).toEqual([1680, 248, 531, 1457]);

      // Corner sum = 800 + 50 + 40 + 800 = 1690 (Greek plaintext diagonal match)
      const cornerSum = H[0]![0]! + H[0]![3]! + H[3]![0]! + H[3]![3]!;
      expect(cornerSum).toBe(1690);

      // Anti-diagonal sum = 50 + 1 + 1 + 40 = 92 (matches Ne'um / Me'en)
      const antiDiagSum = computeAntiDiagonal(H).reduce((a, b) => a + b, 0);
      expect(antiDiagSum).toBe(92);
    });
  });

  // =========================================================================
  // 2. Invariant 1: Left Jupiter Multiplication (J · H) with M = 34
  // =========================================================================
  describe("Invariant 1: Left Jupiter Multiplication (J · H) with M = 34", () => {
    it("conserves bilinear energy: 1^T · J · H · 1 = 34 × 3916 = 133,144", () => {
      const result: MatrixProductInvariantResult = computeMatrixProductInvariant({
        keyMatrix: J,
        messageMatrix: H,
      });

      // Bilinear invariant expectation
      expect(result.expectedBilinearTotal).toBe(133144);
      expect(result.grandTotal).toBe(133144);
      expect(result.isConserved).toBe(true);

      // Exact product matrix entries
      expect(result.productMatrix).toEqual([
        [15040, 803, 2864, 10098],
        [13520, 2749, 4687, 13699],
        [13520, 2085, 3211, 12727],
        [15040, 2795, 7292, 13014],
      ]);

      // Marginal row and column sums
      expect(result.rowSums).toEqual([28805, 34655, 31543, 38141]);
      expect(result.colSums).toEqual([57120, 8432, 18054, 49538]);

      // Cross-check marginal totals
      expect(result.rowSums.reduce((a, b) => a + b, 0)).toBe(133144);
      expect(result.colSums.reduce((a, b) => a + b, 0)).toBe(133144);
    });
  });

  // =========================================================================
  // 3. Invariant 2: Right Jupiter Multiplication (H · J) with M = 34
  // =========================================================================
  describe("Invariant 2: Right Jupiter Multiplication (H · J) with M = 34", () => {
    it("conserves bilinear energy: 1^T · H · J · 1 = 3916 × 34 = 133,144", () => {
      const result: MatrixProductInvariantResult = computeMatrixProductInvariant({
        keyMatrix: H,
        messageMatrix: J,
      });

      // Bilinear invariant expectation
      expect(result.expectedBilinearTotal).toBe(133144);
      expect(result.grandTotal).toBe(133144);
      expect(result.isConserved).toBe(true);

      // Exact product matrix entries
      expect(result.productMatrix).toEqual([
        [6063, 15749, 16192, 4734],
        [3677, 11505, 12271, 1379],
        [10169, 2647, 3206, 8492],
        [15010, 4110, 4700, 13240],
      ]);

      // Marginal row and column sums
      expect(result.rowSums).toEqual([42738, 28832, 24514, 37060]);
      expect(result.colSums).toEqual([34919, 34011, 36369, 27845]);

      // Cross-check marginal totals
      expect(result.rowSums.reduce((a, b) => a + b, 0)).toBe(133144);
      expect(result.colSums.reduce((a, b) => a + b, 0)).toBe(133144);
    });

    it("proves non-commutativity: (J · H) ≠ (H · J) despite identical grand sum", () => {
      const resultJH = computeMatrixProductInvariant({
        keyMatrix: J,
        messageMatrix: H,
      });
      const resultHJ = computeMatrixProductInvariant({
        keyMatrix: H,
        messageMatrix: J,
      });

      // Both strictly conserve bilinear energy to 133,144
      expect(resultJH.grandTotal).toBe(133144);
      expect(resultHJ.grandTotal).toBe(133144);
      expect(resultJH.isConserved).toBe(true);
      expect(resultHJ.isConserved).toBe(true);

      // Matrices are non-commutative: J · H ≠ H · J
      expect(resultJH.productMatrix).not.toEqual(resultHJ.productMatrix);
      expect(resultJH.rowSums).not.toEqual(resultHJ.rowSums);
      expect(resultJH.colSums).not.toEqual(resultHJ.colSums);
    });
  });

  // =========================================================================
  // 4. Invariant 3: Left Harmonic Multiplication (S · H) with M = 33
  // =========================================================================
  describe("Invariant 3: Left Harmonic Multiplication (S · H) with M = 33", () => {
    it("conserves bilinear energy: 1^T · S · H · 1 = 33 × 3916 = 129,228", () => {
      const result: MatrixProductInvariantResult = computeMatrixProductInvariant({
        keyMatrix: S,
        messageMatrix: H,
      });

      // Bilinear invariant expectation
      expect(result.expectedBilinearTotal).toBe(129228);
      expect(result.grandTotal).toBe(129228);
      expect(result.isConserved).toBe(true);

      // Exact product matrix entries
      expect(result.productMatrix).toEqual([
        [2080, 3853, 1991, 23007],
        [21080, 1480, 4855, 5655],
        [17280, 722, 7305, 8435],
        [15000, 2129, 3372, 10984],
      ]);

      // Marginal row and column sums
      expect(result.rowSums).toEqual([30931, 33070, 33742, 31485]);
      expect(result.colSums).toEqual([55440, 8184, 17523, 48081]);

      // Cross-check marginal totals
      expect(result.rowSums.reduce((a, b) => a + b, 0)).toBe(129228);
      expect(result.colSums.reduce((a, b) => a + b, 0)).toBe(129228);
    });
  });

  // =========================================================================
  // 5. Invariant 4: Right Harmonic Multiplication (H · S) with M = 33
  // =========================================================================
  describe("Invariant 4: Right Harmonic Multiplication (H · S) with M = 33", () => {
    it("conserves bilinear energy: 1^T · H · S · 1 = 3916 × 33 = 129,228", () => {
      const result: MatrixProductInvariantResult = computeMatrixProductInvariant({
        keyMatrix: H,
        messageMatrix: S,
      });

      // Bilinear invariant expectation
      expect(result.expectedBilinearTotal).toBe(129228);
      expect(result.grandTotal).toBe(129228);
      expect(result.isConserved).toBe(true);

      // Exact product matrix entries
      expect(result.productMatrix).toEqual([
        [6777, 3505, 14771, 16428],
        [498, 1489, 10579, 15418],
        [4891, 7655, 5523, 5724],
        [7800, 12890, 7220, 8060],
      ]);

      // Marginal row and column sums
      expect(result.rowSums).toEqual([41481, 27984, 23793, 35970]);
      expect(result.colSums).toEqual([19966, 25539, 38093, 45630]);

      // Cross-check marginal totals
      expect(result.rowSums.reduce((a, b) => a + b, 0)).toBe(129228);
      expect(result.colSums.reduce((a, b) => a + b, 0)).toBe(129228);
    });

    it("proves non-commutativity: (S · H) ≠ (H · S) despite identical grand sum", () => {
      const resultSH = computeMatrixProductInvariant({
        keyMatrix: S,
        messageMatrix: H,
      });
      const resultHS = computeMatrixProductInvariant({
        keyMatrix: H,
        messageMatrix: S,
      });

      // Both strictly conserve bilinear energy to 129,228
      expect(resultSH.grandTotal).toBe(129228);
      expect(resultHS.grandTotal).toBe(129228);
      expect(resultSH.isConserved).toBe(true);
      expect(resultHS.isConserved).toBe(true);

      // Matrices are non-commutative: S · H ≠ H · S
      expect(resultSH.productMatrix).not.toEqual(resultHS.productMatrix);
      expect(resultSH.rowSums).not.toEqual(resultHS.rowSums);
      expect(resultSH.colSums).not.toEqual(resultHS.colSums);
    });
  });

  // =========================================================================
  // 6. Invariant 5: Index Matrix H_idx Evaluation
  // =========================================================================
  describe("Invariant 5: Index Matrix Bilinear Invariants", () => {
    it("conserves bilinear energy for Canonical Line 2 Hebrew index matrix H_idx (33 × 190 = 6,270)", () => {
      const result: MatrixProductInvariantResult = computeMatrixProductInvariant({
        keyMatrix: S,
        messageMatrix: H_idx,
      });

      // Numerical element sum of H_idx is 190
      // Expected bilinear total: 33 * 190 = 6,270
      expect(result.expectedBilinearTotal).toBe(6270);
      expect(result.grandTotal).toBe(6270);
      expect(result.isConserved).toBe(true);

      // Exact product matrix S · H_idx
      expect(result.productMatrix).toEqual([
        [400, 373, 455, 466],
        [500, 322, 331, 333],
        [480, 194, 522, 390],
        [468, 332, 342, 362],
      ]);

      // Marginal sums
      expect(result.rowSums).toEqual([1694, 1486, 1586, 1504]);
      expect(result.colSums).toEqual([1848, 1221, 1650, 1551]);
      expect(result.rowSums.reduce((a, b) => a + b, 0)).toBe(6270);
      expect(result.colSums.reduce((a, b) => a + b, 0)).toBe(6270);
    });

    it("conserves bilinear energy for index matrix with grand sum 176 (33 × 176 = 5,808)", () => {
      // The decrypted index matrix C has grand sum exactly 176 (44 + 34 + 68 + 30 = 176)
      const result: MatrixProductInvariantResult = computeMatrixProductInvariant({
        keyMatrix: S,
        messageMatrix: C_idx,
      });

      // Expected bilinear total: 33 * 176 = 5,808
      expect(result.expectedBilinearTotal).toBe(5808);
      expect(result.grandTotal).toBe(5808);
      expect(result.isConserved).toBe(true);

      // Exact product matrix S · C_idx
      expect(result.productMatrix).toEqual([
        [364, 286, 437, 401],
        [362, 503, 276, 177],
        [336, 590, 429, 259],
        [390, 436, 310, 252],
      ]);

      // Marginal sums
      expect(result.rowSums).toEqual([1488, 1318, 1614, 1388]);
      expect(result.colSums).toEqual([1452, 1815, 1452, 1089]);
      expect(result.rowSums.reduce((a, b) => a + b, 0)).toBe(5808);
      expect(result.colSums.reduce((a, b) => a + b, 0)).toBe(5808);
    });

    it("evaluates custom messageGrandTotal parameter override (33 × 176 = 5,808)", () => {
      // When explicitly supplying messageGrandTotal = 176 with H_idx
      const result: MatrixProductInvariantResult = computeMatrixProductInvariant({
        keyMatrix: S,
        messageMatrix: H_idx,
        messageGrandTotal: 176,
      });

      expect(result.expectedBilinearTotal).toBe(5808); // 33 * 176
      expect(result.grandTotal).toBe(6270); // Pure algebraic S · H_idx sum is 6270
      expect(result.isConserved).toBe(false); // 6270 !== 5808
    });
  });

  // =========================================================================
  // 7. Automatic Derivation of Parameters (magicConstant & messageGrandTotal)
  // =========================================================================
  describe("Automatic Derivation of Parameters", () => {
    it("automatically derives magicConstant (34) and messageGrandTotal (3916) for J · H", () => {
      const result = computeMatrixProductInvariant({
        keyMatrix: J,
        messageMatrix: H,
      });

      expect(result.expectedBilinearTotal).toBe(133144);
      expect(result.grandTotal).toBe(133144);
      expect(result.isConserved).toBe(true);
    });

    it("automatically derives magicConstant (33) and messageGrandTotal (3916) for S · H", () => {
      const result = computeMatrixProductInvariant({
        keyMatrix: S,
        messageMatrix: H,
      });

      expect(result.expectedBilinearTotal).toBe(129228);
      expect(result.grandTotal).toBe(129228);
      expect(result.isConserved).toBe(true);
    });

    it("automatically derives magicConstant from 3x3 Saturn-15 magic square", () => {
      const saturn = generateMagicSquareMatrix({ type: "saturn-15" }).matrix;
      const testMsg: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ]; // Grand total = 45

      const result = computeMatrixProductInvariant({
        keyMatrix: saturn,
        messageMatrix: testMsg,
      });

      // Saturn M = 15, msg sum = 45 -> 15 * 45 = 675
      expect(result.expectedBilinearTotal).toBe(675);
      expect(result.grandTotal).toBe(675);
      expect(result.isConserved).toBe(true);
    });
  });

  // =========================================================================
  // 8. Explicit Parameter Overrides & Custom Valuation Testing
  // =========================================================================
  describe("Explicit Parameter Overrides", () => {
    it("overrides magicConstant when explicitly provided", () => {
      const result = computeMatrixProductInvariant({
        keyMatrix: J,
        messageMatrix: H,
        magicConstant: 50,
      });

      // Explicit magicConstant = 50 overrides auto-detected 34
      expect(result.expectedBilinearTotal).toBe(50 * 3916); // 195,800
      expect(result.grandTotal).toBe(133144); // Actual product sum is unchanged
      expect(result.isConserved).toBe(false); // 133,144 !== 195,800
    });

    it("overrides messageGrandTotal when explicitly provided", () => {
      const result = computeMatrixProductInvariant({
        keyMatrix: J,
        messageMatrix: H,
        messageGrandTotal: 1000,
      });

      // Explicit messageGrandTotal = 1000 overrides auto-detected 3916
      expect(result.expectedBilinearTotal).toBe(34 * 1000); // 34,000
      expect(result.grandTotal).toBe(133144);
      expect(result.isConserved).toBe(false);
    });

    it("overrides both magicConstant and messageGrandTotal when provided", () => {
      const result = computeMatrixProductInvariant({
        keyMatrix: J,
        messageMatrix: H,
        magicConstant: 34,
        messageGrandTotal: 3916,
      });

      expect(result.expectedBilinearTotal).toBe(133144);
      expect(result.grandTotal).toBe(133144);
      expect(result.isConserved).toBe(true);
    });

    it("evaluates custom matching values as conserved", () => {
      const customKey: Matrix2D<number> = [
        [2, 2],
        [2, 2],
      ]; // M = 4
      const customMsg: Matrix2D<number> = [
        [3, 5],
        [7, 11],
      ]; // sum = 26

      const result = computeMatrixProductInvariant({
        keyMatrix: customKey,
        messageMatrix: customMsg,
        magicConstant: 4,
        messageGrandTotal: 26,
      });

      // Product:
      // [2*3+2*7, 2*5+2*11] = [20, 32]
      // [2*3+2*7, 2*5+2*11] = [20, 32]
      // Total = 20 + 32 + 20 + 32 = 104 = 4 * 26
      expect(result.expectedBilinearTotal).toBe(104);
      expect(result.grandTotal).toBe(104);
      expect(result.isConserved).toBe(true);
      expect(result.productMatrix).toEqual([
        [20, 32],
        [20, 32],
      ]);
    });
  });

  // =========================================================================
  // 9. Algebraic Properties & Special Matrices
  // =========================================================================
  describe("Algebraic Properties & Special Matrices", () => {
    it("conserves energy with the 4x4 Identity matrix I_4 (magic constant = 1)", () => {
      const I4 = createIdentityMatrix(4);
      const result = computeMatrixProductInvariant({
        keyMatrix: I4,
        messageMatrix: H,
      });

      expect(result.productMatrix).toEqual(H);
      expect(result.expectedBilinearTotal).toBe(1 * 3916);
      expect(result.grandTotal).toBe(3916);
      expect(result.isConserved).toBe(true);
      expect(result.rowSums).toEqual([1257, 848, 721, 1090]);
      expect(result.colSums).toEqual([1680, 248, 531, 1457]);
    });

    it("conserves energy with 4x4 Zero matrix message 0_{4x4}", () => {
      const zero4 = createZeroMatrix(4, 4);
      const result = computeMatrixProductInvariant({
        keyMatrix: J,
        messageMatrix: zero4,
      });

      expect(result.productMatrix).toEqual(zero4);
      expect(result.expectedBilinearTotal).toBe(0);
      expect(result.grandTotal).toBe(0);
      expect(result.isConserved).toBe(true);
      expect(result.rowSums).toEqual([0, 0, 0, 0]);
      expect(result.colSums).toEqual([0, 0, 0, 0]);
    });

    it("preserves scalar linearity: 1^T · J · (k · H) · 1 = k × (1^T · J · H · 1)", () => {
      const k = 3;
      const scaledH = H.map((row) => row.map((val) => val * k));
      const result = computeMatrixProductInvariant({
        keyMatrix: J,
        messageMatrix: scaledH,
      });

      expect(result.expectedBilinearTotal).toBe(34 * (3916 * k));
      expect(result.grandTotal).toBe(133144 * k);
      expect(result.isConserved).toBe(true);
    });
  });

  // =========================================================================
  // 10. Error Handling & Dimensional Validation
  // =========================================================================
  describe("Error Handling & Dimensional Validation", () => {
    it("throws an error when matrix dimensions do not match for multiplication", () => {
      const saturn3x3 = generateMagicSquareMatrix({ type: "saturn-15" }).matrix;

      // Key is 3x3, message is 4x4 -> columns(key)=3 !== rows(msg)=4
      expect(() =>
        computeMatrixProductInvariant({
          keyMatrix: saturn3x3,
          messageMatrix: H,
        })
      ).toThrow();
    });

    it("throws an error when keyMatrix is empty", () => {
      expect(() =>
        computeMatrixProductInvariant({
          keyMatrix: [],
          messageMatrix: H,
        })
      ).toThrow();
    });

    it("throws an error when messageMatrix is empty", () => {
      expect(() =>
        computeMatrixProductInvariant({
          keyMatrix: J,
          messageMatrix: [],
        })
      ).toThrow();
    });

    it("throws an error when keyMatrix contains empty rows", () => {
      expect(() =>
        computeMatrixProductInvariant({
          keyMatrix: [[]],
          messageMatrix: H,
        })
      ).toThrow();
    });

    it("throws an error when matrix has ragged / jagged rows", () => {
      const raggedMatrix: Matrix2D<number> = [
        [1, 2, 3, 4],
        [5, 6],
        [7, 8, 9, 10],
        [11, 12, 13, 14],
      ];

      expect(() =>
        computeMatrixProductInvariant({
          keyMatrix: raggedMatrix,
          messageMatrix: H,
        })
      ).toThrow();
    });
  });

  // =========================================================================
  // 11. Immutability Guarantees
  // =========================================================================
  describe("Immutability Guarantees", () => {
    it("ensures the result and all nested arrays are deeply frozen", () => {
      const result: MatrixProductInvariantResult = computeMatrixProductInvariant({
        keyMatrix: J,
        messageMatrix: H,
      });

      // Top-level object is frozen
      expect(Object.isFrozen(result)).toBe(true);

      // Product matrix is frozen
      expect(Object.isFrozen(result.productMatrix)).toBe(true);

      // Every row of the product matrix is frozen
      for (const row of result.productMatrix) {
        expect(Object.isFrozen(row)).toBe(true);
      }

      // Marginal sums are frozen
      expect(Object.isFrozen(result.rowSums)).toBe(true);
      expect(Object.isFrozen(result.colSums)).toBe(true);
    });

    it("throws in strict mode when attempting mutation of product matrix", () => {
      const result: MatrixProductInvariantResult = computeMatrixProductInvariant({
        keyMatrix: J,
        messageMatrix: H,
      });

      expect(() => {
        (result.productMatrix as number[][])[0]![0] = 99999;
      }).toThrow();
    });

    it("throws in strict mode when attempting mutation of rowSums", () => {
      const result: MatrixProductInvariantResult = computeMatrixProductInvariant({
        keyMatrix: J,
        messageMatrix: H,
      });

      expect(() => {
        (result.rowSums as number[])[0] = 99999;
      }).toThrow();
    });

    it("does not mutate the input keyMatrix or messageMatrix", () => {
      const keyCopy = J.map((r) => [...r]);
      const msgCopy = H.map((r) => [...r]);

      computeMatrixProductInvariant({
        keyMatrix: J,
        messageMatrix: H,
      });

      expect(J).toEqual(keyCopy);
      expect(H).toEqual(msgCopy);
    });
  });
});
