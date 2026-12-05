import { describe, expect, it } from "bun:test";
import type { GridData } from "../../../core/grid/grid.types.ts";
import {
  verifyAlgebraicInvariants,
  type AlgebraicInvariantsReport,
} from "./index.ts";

describe("TB-110: Algebraic Invariants & Tri-Matrix Pole Verifier Quad", () => {
  /**
   * Canonical 4x4 Decrypted Hebrew Atbash Matrix (Revelation 22:21).
   * Values correspond to Mispar Gadol gematria:
   * Row 0: [ ף:800, ז:7,   ת:400, נ:50  ] -> Sum: 1257
   * Row 1: [ ף:800, מ:40,  א:1,   ז:7   ] -> Sum:  848
   * Row 2: [ מ:40,  א:1,   פ:80,  ם:600 ] -> Sum:  721
   * Row 3: [ מ:40,  ר:200, נ:50,  ף:800 ] -> Sum: 1090
   * Grand Total: 3916
   * Four Corners: (0,0)=800 + (0,3)=50 + (3,0)=40 + (3,3)=800 = 1690
   * Anti-Diagonal: (0,3)=50 + (1,2)=1 + (2,1)=1 + (3,0)=40 = 92
   * Main Diagonal: (0,0)=800 + (1,1)=40 + (2,2)=80 + (3,3)=800 = 1720
   * Outer Perimeter (12 cells): 3794
   * Inner Sanctuary (4 cells): 122
   */
  const CANONICAL_ATBASH_MATRIX: GridData = Object.freeze([
    Object.freeze([800, 7, 400, 50]),
    Object.freeze([800, 40, 1, 7]),
    Object.freeze([40, 1, 80, 600]),
    Object.freeze([40, 200, 50, 800]),
  ]);

  /**
   * Greek Plaintext Matrix (Revelation 22:21):
   * Row 0: [ Μ:40,  Ε:5,   Τ:300, Α:1  ] -> 346
   * Row 1: [ Τ:300, Ω:800, Ν:50,  Α:1  ] -> 1151
   * Row 2: [ Γ:3,   Ι:10,  Ω:800, Ν:50 ] -> 863
   * Row 3: [ Α:1,   Μ:40,  Η:8,   Ν:50 ] -> 99
   * Grand Total: 2459 (Prime)
   * Main Diagonal: 40 + 800 + 800 + 50 = 1690
   * Four Corners: 40 + 1 + 1 + 50 = 92
   */
  const GREEK_PLAINTEXT_MATRIX: GridData = Object.freeze([
    Object.freeze([40, 5, 300, 1]),
    Object.freeze([300, 800, 50, 1]),
    Object.freeze([3, 10, 800, 50]),
    Object.freeze([1, 40, 8, 50]),
  ]);

  /**
   * Direct Semitic Transcription Matrix:
   * Anti-Diagonal: 40 + 800 + 800 + 50 = 1690
   * Four Corners: 1 + 40 + 50 + 1 = 92
   */
  const DIRECT_SEMITIC_MATRIX: GridData = Object.freeze([
    Object.freeze([1, 300, 5, 40]),
    Object.freeze([1, 50, 800, 300]),
    Object.freeze([50, 800, 10, 3]),
    Object.freeze([50, 8, 40, 1]),
  ]);

  // Helper function to rotate a square matrix clockwise by 90 degrees
  function rotateMatrix90Clockwise(matrix: GridData): GridData {
    const n = matrix.length;
    return Array.from({ length: n }, (_, r) =>
      Array.from({ length: n }, (_, c) => {
        const sourceRow = matrix[n - 1 - c];
        return sourceRow ? (sourceRow[r] ?? 0) : 0;
      })
    );
  }

  // ---------------------------------------------------------------------------
  // Scenario 1: Canonical Matrix Invariant Verification
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Canonical Matrix Invariant Verification", () => {
    it("verifies exact conservation of grand total (3916), corners (1690), and anti-diagonal (92)", () => {
      const report: AlgebraicInvariantsReport = verifyAlgebraicInvariants(
        CANONICAL_ATBASH_MATRIX
      );

      // Grand Total: S = 3916
      expect(report.grandTotal).toBe(3916);
      expect(report.isGrandTotalConserved).toBe(true);

      // Four Corners: C = 1690
      expect(report.fourCornersSum).toBe(1690);
      expect(report.isFourCornersConserved).toBe(true);

      // Anti-Diagonal Trace: AntiTr = 92
      expect(report.antiDiagonalTrace).toBe(92);
      expect(report.isAntiDiagonalConserved).toBe(true);

      // Main Diagonal Trace: Tr = 1720
      expect(report.mainDiagonalTrace).toBe(1720);

      // Determinant modulo 22
      expect(report.modularDeterminantMod22).toBe(2);

      // Pole Rotated Congruence
      expect(report.isPoleRotatedCongruent).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Failed Conservation Flags
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Failed Conservation Flags", () => {
    it("flags isGrandTotalConserved as false when sum is perturbed to 3915", () => {
      const perturbedMatrix: GridData = [
        [800, 7, 400, 50],
        [800, 40, 1, 7],
        [40, 1, 80, 600],
        [40, 200, 50, 799], // Perturbed by -1
      ];

      const report = verifyAlgebraicInvariants(perturbedMatrix);
      expect(report.grandTotal).toBe(3915);
      expect(report.isGrandTotalConserved).toBe(false);
      expect(report.fourCornersSum).toBe(1689);
      expect(report.isFourCornersConserved).toBe(false);
    });

    it("flags isFourCornersConserved as false when corners do not sum to 1690", () => {
      const perturbedCornersMatrix: GridData = [
        [799, 8, 400, 50], // Shifted 1 between corners and non-corners
        [800, 40, 1, 7],
        [40, 1, 80, 600],
        [40, 200, 50, 800],
      ];

      const report = verifyAlgebraicInvariants(perturbedCornersMatrix);
      expect(report.grandTotal).toBe(3916);
      expect(report.isGrandTotalConserved).toBe(true);
      expect(report.fourCornersSum).toBe(1689);
      expect(report.isFourCornersConserved).toBe(false);
    });

    it("flags isAntiDiagonalConserved as false when anti-diagonal does not sum to 92", () => {
      const perturbedAntiDiagMatrix: GridData = [
        [800, 7, 400, 51], // Anti-diagonal perturbed (+1 at 0,3, -1 at 0,1)
        [800, 40, 1, 6],
        [40, 1, 80, 600],
        [40, 200, 50, 800],
      ];

      const report = verifyAlgebraicInvariants(perturbedAntiDiagMatrix);
      expect(report.antiDiagonalTrace).toBe(93);
      expect(report.isAntiDiagonalConserved).toBe(false);
    });

    it("handles degenerate empty matrix gracefully", () => {
      const emptyMatrix: GridData = [];
      const report = verifyAlgebraicInvariants(emptyMatrix);

      expect(report.grandTotal).toBe(0);
      expect(report.fourCornersSum).toBe(0);
      expect(report.mainDiagonalTrace).toBe(0);
      expect(report.antiDiagonalTrace).toBe(0);
      expect(report.outerWallSum).toBe(0);
      expect(report.innerSanctuarySum).toBe(0);
      expect(report.modularDeterminantMod22).toBe(0);
      expect(report.isGrandTotalConserved).toBe(false);
      expect(report.isFourCornersConserved).toBe(false);
      expect(report.isAntiDiagonalConserved).toBe(false);
      expect(report.isPoleRotatedCongruent).toBe(false);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Concentric Temple Shell Partition
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Concentric Temple Shell Partition", () => {
    it("partitions 4x4 matrix into 12 perimeter cells and 4 central sanctuary cells", () => {
      const report = verifyAlgebraicInvariants(CANONICAL_ATBASH_MATRIX);

      // Outer perimeter: 800+7+400+50 + 800+7 + 40+600 + 40+200+50+800 = 3794
      expect(report.outerWallSum).toBe(3794);

      // Inner sanctuary: 40 + 1 + 1 + 80 = 122
      expect(report.innerSanctuarySum).toBe(122);

      // Invariant conservation: Outer + Inner = Grand Total
      expect(report.outerWallSum + report.innerSanctuarySum).toBe(report.grandTotal);
      expect(report.outerWallSum + report.innerSanctuarySum).toBe(3916);
    });

    it("correctly partitions a 3x3 matrix into 8 outer cells and 1 inner sanctuary cell", () => {
      const matrix3x3: GridData = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ];

      const report = verifyAlgebraicInvariants(matrix3x3);
      expect(report.grandTotal).toBe(45);
      expect(report.innerSanctuarySum).toBe(5);
      expect(report.outerWallSum).toBe(40);
      expect(report.outerWallSum + report.innerSanctuarySum).toBe(45);
    });

    it("evaluates a 2x2 matrix as having 4 outer cells and 0 inner sanctuary cells", () => {
      const matrix2x2: GridData = [
        [10, 20],
        [30, 40],
      ];

      const report = verifyAlgebraicInvariants(matrix2x2);
      expect(report.grandTotal).toBe(100);
      expect(report.outerWallSum).toBe(100);
      expect(report.innerSanctuarySum).toBe(0);
      expect(report.fourCornersSum).toBe(100);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Tri-Matrix Pole Rotation Theorem
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Tri-Matrix Pole Rotation Theorem", () => {
    it("cycles 1690 and 92 poles consistently across successive 90° planar rotations", () => {
      // 0° rotation (Identity): Corners = 1690, AntiDiag = 92
      const rot0 = verifyAlgebraicInvariants(CANONICAL_ATBASH_MATRIX);
      expect(rot0.fourCornersSum).toBe(1690);
      expect(rot0.antiDiagonalTrace).toBe(92);
      expect(rot0.isPoleRotatedCongruent).toBe(true);

      // 90° rotation: Corners = 1690, MainDiag = 92, AntiDiag = 1720
      const mat90 = rotateMatrix90Clockwise(CANONICAL_ATBASH_MATRIX);
      const rot90 = verifyAlgebraicInvariants(mat90);
      expect(rot90.fourCornersSum).toBe(1690);
      expect(rot90.mainDiagonalTrace).toBe(92);
      expect(rot90.antiDiagonalTrace).toBe(1720);
      expect(rot90.isPoleRotatedCongruent).toBe(true);

      // 180° rotation: Corners = 1690, AntiDiag = 92, MainDiag = 1720
      const mat180 = rotateMatrix90Clockwise(mat90);
      const rot180 = verifyAlgebraicInvariants(mat180);
      expect(rot180.fourCornersSum).toBe(1690);
      expect(rot180.antiDiagonalTrace).toBe(92);
      expect(rot180.mainDiagonalTrace).toBe(1720);
      expect(rot180.isPoleRotatedCongruent).toBe(true);

      // 270° rotation: Corners = 1690, MainDiag = 92, AntiDiag = 1720
      const mat270 = rotateMatrix90Clockwise(mat180);
      const rot270 = verifyAlgebraicInvariants(mat270);
      expect(rot270.fourCornersSum).toBe(1690);
      expect(rot270.mainDiagonalTrace).toBe(92);
      expect(rot270.isPoleRotatedCongruent).toBe(true);
    });

    it("verifies pole rotated congruence on Greek Plaintext matrix (MainDiag 1690, Corners 92)", () => {
      const report = verifyAlgebraicInvariants(GREEK_PLAINTEXT_MATRIX);
      expect(report.mainDiagonalTrace).toBe(1690);
      expect(report.fourCornersSum).toBe(92);
      expect(report.isPoleRotatedCongruent).toBe(true);
    });

    it("verifies pole rotated congruence on Direct Semitic Transcription matrix (AntiDiag 1690, Corners 92)", () => {
      const report = verifyAlgebraicInvariants(DIRECT_SEMITIC_MATRIX);
      expect(report.antiDiagonalTrace).toBe(1690);
      expect(report.fourCornersSum).toBe(92);
      expect(report.isPoleRotatedCongruent).toBe(true);
    });

    it("rejects pole rotated congruence when poles 1690 or 92 are missing", () => {
      const matrixWithoutPoles: GridData = [
        [100, 200, 300, 400],
        [500, 600, 700, 800],
        [900, 1000, 1100, 1200],
        [1300, 1400, 1500, 1600],
      ];

      const report = verifyAlgebraicInvariants(matrixWithoutPoles);
      expect(report.isPoleRotatedCongruent).toBe(false);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Modular Determinant Modulo 22
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Modular Determinant Modulo 22", () => {
    it("computes exact modular determinant in residue class [0..21]", () => {
      const report = verifyAlgebraicInvariants(CANONICAL_ATBASH_MATRIX);
      expect(report.modularDeterminantMod22).toBeGreaterThanOrEqual(0);
      expect(report.modularDeterminantMod22).toBeLessThanOrEqual(21);
      expect(report.modularDeterminantMod22).toBe(2);
    });

    it("computes modular determinant for a 4x4 identity matrix as 1", () => {
      const identity4: GridData = [
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
      ];

      const report = verifyAlgebraicInvariants(identity4);
      expect(report.modularDeterminantMod22).toBe(1);
    });

    it("normalizes negative determinants to positive residue in ring Z/22Z", () => {
      // 2x2 matrix with det = 1*1 - 2*1 = -1 => mod 22 = 21
      const negativeDetMatrix: GridData = [
        [1, 2],
        [1, 1],
      ];

      const report = verifyAlgebraicInvariants(negativeDetMatrix);
      expect(report.modularDeterminantMod22).toBe(21);
    });

    it("computes determinant as 0 for singular matrix with dependent rows", () => {
      const singularMatrix: GridData = [
        [2, 4],
        [1, 2],
      ];

      const report = verifyAlgebraicInvariants(singularMatrix);
      expect(report.modularDeterminantMod22).toBe(0);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Report Immutability & DevEx
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Report Immutability & DevEx", () => {
    it("ensures the returned report object is deeply frozen", () => {
      const report = verifyAlgebraicInvariants(CANONICAL_ATBASH_MATRIX);

      expect(Object.isFrozen(report)).toBe(true);

      // Attempting to modify frozen report throws in strict mode
      expect(() => {
        Object.assign(report, { grandTotal: 9999 });
      }).toThrow();
    });

    it("provides complete report with all required properties populated", () => {
      const report = verifyAlgebraicInvariants(CANONICAL_ATBASH_MATRIX);

      const keys: (keyof AlgebraicInvariantsReport)[] = [
        "grandTotal",
        "mainDiagonalTrace",
        "antiDiagonalTrace",
        "fourCornersSum",
        "isGrandTotalConserved",
        "isFourCornersConserved",
        "isAntiDiagonalConserved",
        "modularDeterminantMod22",
        "outerWallSum",
        "innerSanctuarySum",
        "isPoleRotatedCongruent",
      ];

      for (const key of keys) {
        expect(report[key]).toBeDefined();
      }
    });
  });
});
