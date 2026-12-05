import { describe, expect, it } from "bun:test";
import {
  calculateDualSealCoupling,
} from "./calculate-dual-seal-coupling.ts";
import {
  DUAL_SEAL_COMBINED_INVARIANT,
  RECIPROCAL_ENERGY_SQUARE,
  INTERLOCK_ENERGY_DAAT,
  DEFAULT_CUBE_TEXT,
  DEFAULT_MATRIX_TEXT,
  type CalculateDualSealCouplingParams,
  type CalculateDualSealCouplingResult,
} from "./calculate-dual-seal-coupling.types.ts";

describe("calculate-dual-seal-coupling", () => {
  const canonicalLine1 = "Ἡ χάρις τοῦ κυρίου Ἰησοῦ Χριστοῦ.";
  const canonicalLine2 = "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.";

  describe("Constants & Mathematical Invariants", () => {
    it("should export correct canonical constants", () => {
      expect(DUAL_SEAL_COMBINED_INVARIANT).toBe(8973);
      expect(RECIPROCAL_ENERGY_SQUARE).toBe(4225);
      expect(INTERLOCK_ENERGY_DAAT).toBe(470);
    });

    it("should satisfy algebraic relations among constants", () => {
      // 4225 is 65^2
      const sqrtRecip = Math.sqrt(RECIPROCAL_ENERGY_SQUARE);
      expect(sqrtRecip).toBe(65);
      expect(Number.isInteger(sqrtRecip)).toBe(true);

      // 8973 is 3^2 * 997
      expect(DUAL_SEAL_COMBINED_INVARIANT % 9).toBe(0);
      expect(DUAL_SEAL_COMBINED_INVARIANT / 9).toBe(997);
    });
  });

  describe("Canonical Evaluation with Default Arguments", () => {
    it("should calculate correct dual seal coupling values when invoked with no arguments", () => {
      const result = calculateDualSealCoupling();

      // Line 1 Plaintext Sum = 5057
      expect(result.cubePlaintextSum).toBe(5057);

      // Line 2 Atbash Sum = 3916
      expect(result.matrixAtbashSum).toBe(3916);

      // Master Combined Invariant: 5057 + 3916 = 8973
      expect(result.combinedInvariant).toBe(8973);
      expect(result.combinedInvariant).toBe(DUAL_SEAL_COMBINED_INVARIANT);
      expect(result.cubePlaintextSum + result.matrixAtbashSum).toBe(8973);
      expect(result.isInvariantSatisfied).toBe(true);

      // Reciprocal Energy: 1766 (Cube Atbash) + 2459 (Matrix Plaintext) = 4225 = 65^2
      expect(result.cubeAtbashSum).toBe(1766);
      expect(result.matrixPlaintextSum).toBe(2459);
      expect(result.reciprocalEnergy).toBe(4225);
      expect(result.reciprocalEnergy).toBe(RECIPROCAL_ENERGY_SQUARE);
      expect(result.cubeAtbashSum + result.matrixPlaintextSum).toBe(4225);
      expect(result.isReciprocalSquare).toBe(true);

      // Centroid: Line 1 (1, 1, 1) = 'Ο' (70)
      expect(result.cubeCentroid).toEqual({
        char: "Ο",
        value: 70,
        z: 1,
        y: 1,
        x: 1,
      });

      // Keystone: Line 2 (0, 2) = 'ת' (400)
      expect(result.matrixKeystone).toEqual({
        char: "ת",
        value: 400,
        row: 0,
        col: 2,
      });

      // Da'at Interlock Energy: 70 + 400 = 470
      expect(result.interlockEnergy).toBe(470);
      expect(result.interlockEnergy).toBe(INTERLOCK_ENERGY_DAAT);
      expect(result.cubeCentroid.value + result.matrixKeystone.value).toBe(470);

      // Coupling Vector: (1, 1, 1) -> (0, 2)
      expect(result.couplingVector).toEqual({
        from: { z: 1, y: 1, x: 1 },
        to: { row: 0, col: 2, y: 0, x: 2 },
      });
    });

    it("should produce identical results with explicit canonical text strings", () => {
      const defaultResult = calculateDualSealCoupling();
      const explicitResult = calculateDualSealCoupling(canonicalLine1, canonicalLine2);

      expect(explicitResult).toEqual(defaultResult);
    });
  });

  describe("Dual Calling Signatures", () => {
    it("supports positional argument signature: (cubeText, matrixText)", () => {
      const result = calculateDualSealCoupling(canonicalLine1, canonicalLine2);
      expect(result.combinedInvariant).toBe(8973);
      expect(result.isInvariantSatisfied).toBe(true);
    });

    it("supports parameter object signature: ({ cubeText, matrixText })", () => {
      const params: CalculateDualSealCouplingParams = {
        cubeText: canonicalLine1,
        matrixText: canonicalLine2,
      };
      const result: CalculateDualSealCouplingResult = calculateDualSealCoupling(params);
      expect(result.combinedInvariant).toBe(8973);
      expect(result.isInvariantSatisfied).toBe(true);
      expect(result.reciprocalEnergy).toBe(4225);
      expect(result.isReciprocalSquare).toBe(true);
      expect(result.interlockEnergy).toBe(470);
    });

    it("supports empty parameter object signature: ({})", () => {
      const result = calculateDualSealCoupling({});
      expect(result.combinedInvariant).toBe(8973);
      expect(result.isInvariantSatisfied).toBe(true);
    });

    it("supports partial parameter object with only cubeText", () => {
      const result = calculateDualSealCoupling({ cubeText: canonicalLine1 });
      expect(result.combinedInvariant).toBe(8973);
      expect(result.matrixAtbashSum).toBe(3916);
    });

    it("supports partial parameter object with only matrixText", () => {
      const result = calculateDualSealCoupling({ matrixText: canonicalLine2 });
      expect(result.combinedInvariant).toBe(8973);
      expect(result.cubePlaintextSum).toBe(5057);
    });
  });

  describe("Custom Text Inputs", () => {
    it("should compute correct coupling for uniform custom texts", () => {
      // 27 Alphas (each isopsephy = 1) -> Cube plaintext sum = 27
      // 16 Alphas -> Matrix plaintext sum = 16
      // In Greek Atbash: Alpha ('Α') maps to Omega ('Ω', isopsephy = 800)
      // Cube Atbash sum = 27 * 800 = 21600
      // Matrix Atbash sum = 16 * 800 = 12800
      const customLine1 = "Α".repeat(27);
      const customLine2 = "Α".repeat(16);

      const result = calculateDualSealCoupling(customLine1, customLine2);

      expect(result.cubePlaintextSum).toBe(27);
      expect(result.matrixPlaintextSum).toBe(16);
      expect(result.cubeAtbashSum).toBe(21600);
      expect(result.matrixAtbashSum).toBe(12800);
      expect(result.combinedInvariant).toBe(27 + 12800);
      expect(result.isInvariantSatisfied).toBe(false);
      expect(result.reciprocalEnergy).toBe(21600 + 16);
      expect(result.cubeCentroid.char).toBe("Α");
      expect(result.cubeCentroid.value).toBe(1);
    });

    it("should correctly handle custom texts via parameter object", () => {
      const customLine1 = "Α".repeat(27);
      const customLine2 = "Α".repeat(16);

      const result = calculateDualSealCoupling({
        cubeText: customLine1,
        matrixText: customLine2,
      });

      expect(result.cubePlaintextSum).toBe(27);
      expect(result.matrixPlaintextSum).toBe(16);
      expect(result.combinedInvariant).toBe(12827);
    });
  });

  describe("Immutability, Determinism & Purity", () => {
    it("should return frozen objects guaranteeing immutability", () => {
      const result = calculateDualSealCoupling();

      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.cubeCentroid)).toBe(true);
      expect(Object.isFrozen(result.matrixKeystone)).toBe(true);
      expect(Object.isFrozen(result.couplingVector)).toBe(true);
      expect(Object.isFrozen(result.couplingVector.from)).toBe(true);
      expect(Object.isFrozen(result.couplingVector.to)).toBe(true);
    });

    it("should produce strictly identical outputs across repeated calls (purity)", () => {
      const call1 = calculateDualSealCoupling();
      const call2 = calculateDualSealCoupling();

      expect(call1).toEqual(call2);
      expect(call1).not.toBe(call2); // Fresh object reference
    });

    it("should not mutate parameter objects passed to it", () => {
      const params = Object.freeze({
        cubeText: DEFAULT_CUBE_TEXT,
        matrixText: DEFAULT_MATRIX_TEXT,
      });

      expect(() => calculateDualSealCoupling(params)).not.toThrow();
    });
  });
});
