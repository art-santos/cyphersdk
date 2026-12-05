/**
 * @file d4-symmetries.spec.ts
 * @description Outside-In BDD Behavioral Specification for Magic Square Multiplication & D4 Symmetries Migration (TB-183).
 *
 * Asserts:
 * 1. Ring Z/22Z Euclidean safe reduction invariants (safeMod22, safeMod across negative, zero, and positive bounds).
 * 2. Canonical Magic Square generation (Jupiter-34 singular det=0, Harmonic-33 invertible det=10,857 unimodular mod 23, Saturn-15 det=360).
 * 3. Exact matrix determinant computation via recursive Laplace cofactor expansion.
 * 4. Full Dihedral Group D_4 symmetry orbit transformations (R0, R90, R180, R270, FV, FH, T, FA).
 * 5. D_4 algebraic group properties: Cayley table closure, identity preservation, inverse operations, and non-commutativity.
 * 6. Magic square invariant preservation under all 8 D_4 symmetries (row sums, col sums, diagonals equal M, distinctness of all 8 matrices).
 * 7. Modular matrix multiplication (C = A * B mod m, closure in [0, m-1], negative wrapping, associativity, asymmetry).
 * 8. Decrypt matrix by magic square (left C = S * M mod m, right C = M * S mod m, mapping residues to 22 Hebrew alphabet characters).
 * 9. Grand invariant auditing across the canonical 4x4 matrix (Grand Total 3916, Corners 1690, Tr 1720, AntiTr 92).
 * 10. DevEx system inspection primitives (.toString(), .toJSON(), .toDebugTable()).
 * 11. Boundary and schema validation via strict Effect schemas.
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  safeMod22,
  safeMod,
  computeDeterminant,
  generateMagicSquareMatrix,
  transformMatrix,
  isMagicSquare,
  generateD4MagicMatrices,
  composeD4Symmetries,
  invertD4Symmetry,
  getD4CayleyTable,
  multiplyMatrixModular,
  decryptMatrixByMagicSquare,
  verifyRingInvariants,
  createMagicSquareD4System,
  MagicSquareD4System,
  CANONICAL_GRAND_TOTAL,
  CANONICAL_CORNER_SUM,
  CANONICAL_MAIN_DIAGONAL_SUM,
  CANONICAL_ANTI_DIAGONAL_SUM,
  CANONICAL_CIPHER_MATRIX,
  CANONICAL_JUPITER_34,
  CANONICAL_HARMONIC_33,
  CANONICAL_SATURN_15,
  D4_SYMMETRIES,
  D4_SYMMETRY_NAMES,
  STANDARD_HEBREW_ALPHABET_22,
} from "./d4-symmetries.service.ts";
import type {
  Matrix2D,
  D4SymmetryType,
  MagicSquareType,
  GenerateD4MagicMatricesParams,
  MultiplyMatrixModularParams,
  DecryptMatrixByMagicSquareParams,
} from "./d4-symmetries.models.ts";
import {
  D4SymmetryTypeSchema,
  MagicSquareTypeSchema,
  Matrix2DNumberSchema,
  GenerateMagicSquareMatrixParamsSchema,
  MagicSquareMatrixResultSchema,
  D4MagicSquareEntrySchema,
  GenerateD4MagicMatricesResultSchema,
  MultiplyMatrixModularParamsSchema,
  MultiplyMatrixModularResultSchema,
  DecryptMatrixByMagicSquareParamsSchema,
  DecryptMatrixByMagicSquareResultSchema,
  RingInvariantsReportSchema,
} from "./d4-symmetries.schema.ts";

describe("Feature: Magic Square Multiplication & D4 Symmetries Migration (TB-183)", () => {
  describe("Scenario 1: Ring Z/22Z Euclidean Safe Modulo Invariants", () => {
    it("Given: positive integers, When: safeMod22 is evaluated, Then: returns canonical residue in [0, 21]", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(1)).toBe(1);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(23)).toBe(1);
      expect(safeMod22(44)).toBe(0);
      expect(safeMod22(45)).toBe(1);
    });

    it("Given: negative integers, When: safeMod22 is evaluated, Then: maps to non-negative Euclidean residue in [0, 21]", () => {
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
      expect(safeMod22(-44)).toBe(0);
      expect(safeMod22(-45)).toBe(21);
    });

    it("Given: arbitrary modulus m, When: safeMod is evaluated, Then: correctly reduces with non-negative wrapping", () => {
      expect(safeMod(7, 5)).toBe(2);
      expect(safeMod(-1, 5)).toBe(4);
      expect(safeMod(-5, 5)).toBe(0);
      expect(safeMod(23, 23)).toBe(0);
      expect(safeMod(10857, 23)).toBe(1);
    });
  });

  describe("Scenario 2: Canonical Magic Square Matrix Generation", () => {
    it("Given: default archetype request, When: generateMagicSquareMatrix is invoked, Then: produces canonical Jupiter-34", () => {
      const result = generateMagicSquareMatrix();
      expect(result.magicConstant).toBe(34);
      expect(result.grandTotal).toBe(136);
      expect(result.determinant).toBe(0);
      expect(result.isSingular).toBe(true);
      expect(result.isUnimodularMod23).toBe(false);
      expect(result.matrix.length).toBe(4);
      expect(result.matrix[0]!.length).toBe(4);
      expect(result.numberSet).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
    });

    it("Given: 'harmonic-33' archetype request, When: generateMagicSquareMatrix is invoked, Then: produces Harmonic-33 with det=10857 and det ≡ 1 (mod 23)", () => {
      const result = generateMagicSquareMatrix({ type: "harmonic-33" });
      expect(result.magicConstant).toBe(33);
      expect(result.grandTotal).toBe(132);
      expect(result.determinant).toBe(10857);
      expect(result.isSingular).toBe(false);
      expect(result.isUnimodularMod23).toBe(true);
      expect(result.matrix).toEqual(CANONICAL_HARMONIC_33);
    });

    it("Given: 'saturn-15' archetype request, When: generateMagicSquareMatrix is invoked, Then: produces 3x3 Lo Shu with M=15 and det=360", () => {
      const result = generateMagicSquareMatrix({ type: "saturn-15" });
      expect(result.magicConstant).toBe(15);
      expect(result.grandTotal).toBe(45);
      expect(result.determinant).toBe(360);
      expect(result.isSingular).toBe(false);
      expect(result.matrix.length).toBe(3);
      expect(result.matrix).toEqual(CANONICAL_SATURN_15);
    });

    it("Given: an invalid archetype name, When: generateMagicSquareMatrix is invoked, Then: throws descriptive error", () => {
      expect(() =>
        generateMagicSquareMatrix({ type: "invalid-type" as unknown as MagicSquareType })
      ).toThrow(/Unsupported magic square archetype/);
    });
  });

  describe("Scenario 3: Determinant Computation via Recursive Laplace Cofactor Expansion", () => {
    it("Given: 1x1, 2x2, 3x3, and 4x4 matrices, When: computeDeterminant is invoked, Then: returns exact integer determinant", () => {
      expect(computeDeterminant([[7]])).toBe(7);
      expect(
        computeDeterminant([
          [1, 2],
          [3, 4],
        ])
      ).toBe(-2);
      expect(
        computeDeterminant([
          [6, 1, 1],
          [4, -2, 5],
          [2, 8, 7],
        ])
      ).toBe(-306);
      expect(computeDeterminant(CANONICAL_HARMONIC_33)).toBe(10857);
      expect(computeDeterminant(CANONICAL_JUPITER_34)).toBe(0);
    });

    it("Given: empty matrix, When: computeDeterminant is invoked, Then: returns 1", () => {
      expect(computeDeterminant([])).toBe(1);
    });
  });

  describe("Scenario 4: D4 Dihedral Group Planar Transformations", () => {
    const base: Matrix2D<number> = [
      [1, 2],
      [3, 4],
    ];

    it("Given: a 2x2 matrix, When: transformed through R0, R90, R180, R270, Then: produces exact rotational coordinates", () => {
      expect(transformMatrix(base, "R0")).toEqual([
        [1, 2],
        [3, 4],
      ]);
      expect(transformMatrix(base, "R90")).toEqual([
        [3, 1],
        [4, 2],
      ]);
      expect(transformMatrix(base, "R180")).toEqual([
        [4, 3],
        [2, 1],
      ]);
      expect(transformMatrix(base, "R270")).toEqual([
        [2, 4],
        [1, 3],
      ]);
    });

    it("Given: a 2x2 matrix, When: transformed through reflections FV, FH, T, FA, Then: produces exact reflections", () => {
      expect(transformMatrix(base, "FV")).toEqual([
        [3, 4],
        [1, 2],
      ]);
      expect(transformMatrix(base, "FH")).toEqual([
        [2, 1],
        [4, 3],
      ]);
      expect(transformMatrix(base, "T")).toEqual([
        [1, 3],
        [2, 4],
      ]);
      expect(transformMatrix(base, "FA")).toEqual([
        [4, 2],
        [3, 1],
      ]);
    });
  });

  describe("Scenario 5: D4 Dihedral Group Algebra & Cayley Properties", () => {
    it("Given: identity symmetry R0, When: composed with any symmetry S, Then: returns S (neutral element)", () => {
      for (const sym of D4_SYMMETRIES) {
        expect(composeD4Symmetries("R0", sym)).toBe(sym);
        expect(composeD4Symmetries(sym, "R0")).toBe(sym);
      }
    });

    it("Given: all 8 symmetries, When: inverted, Then: S * S^(-1) = R0", () => {
      for (const sym of D4_SYMMETRIES) {
        const inv = invertD4Symmetry(sym);
        expect(composeD4Symmetries(sym, inv)).toBe("R0");
        expect(composeD4Symmetries(inv, sym)).toBe("R0");
      }
    });

    it("Given: Cayley table generation, When: table is generated, Then: contains 64 entries and exhibits group closure", () => {
      const table = getD4CayleyTable();
      expect(table.length).toBe(64);
      for (const entry of table) {
        expect(D4_SYMMETRIES.includes(entry.product)).toBe(true);
      }
    });

    it("Given: non-commutative symmetries R90 and FV, When: composed in different orders, Then: yields different results", () => {
      const p1 = composeD4Symmetries("R90", "FV");
      const p2 = composeD4Symmetries("FV", "R90");
      expect(p1).not.toBe(p2);
    });
  });

  describe("Scenario 6: Magic Square Invariant Preservation under all 8 D4 Symmetries", () => {
    it("Given: Harmonic-33 magic square, When: generateD4MagicMatrices is executed, Then: preserves magic constant 33 across all 8 variants", () => {
      const result = generateD4MagicMatrices({ type: "harmonic-33" });
      expect(result.magicConstant).toBe(33);
      expect(result.entries.length).toBe(8);
      expect(result.isMagicConstantPreserved).toBe(true);
      expect(result.areAllDistinct).toBe(true);

      for (const entry of result.entries) {
        expect(isMagicSquare(entry.matrix, 33)).toBe(true);
        expect(Math.abs(entry.determinant)).toBe(10857);
      }
    });

    it("Given: custom base matrix, When: generateD4MagicMatrices is called with valid square, Then: operates deterministically", () => {
      const customSquare: Matrix2D<number> = [
        [2, 7, 6],
        [9, 5, 1],
        [4, 3, 8],
      ];
      const result = generateD4MagicMatrices({ baseMatrix: customSquare });
      expect(result.magicConstant).toBe(15);
      expect(result.entries.length).toBe(8);
      expect(result.isMagicConstantPreserved).toBe(true);
    });

    it("Given: invalid baseMatrix (ragged or rectangular or non-finite), When: invoked, Then: throws validation error", () => {
      expect(() =>
        generateD4MagicMatrices({
          baseMatrix: [
            [1, 2],
            [3, 4, 5],
          ],
        })
      ).toThrow(/ragged/i);

      expect(() =>
        generateD4MagicMatrices({
          baseMatrix: [
            [1, 2, 3],
            [4, 5, 6],
          ],
        })
      ).toThrow(/square/i);

      expect(() =>
        generateD4MagicMatrices({
          baseMatrix: [
            [1, NaN],
            [3, 4],
          ],
        })
      ).toThrow(/finite/i);
    });
  });

  describe("Scenario 7: Modular Matrix Multiplication (C = A * B mod m)", () => {
    it("Given: two 2x2 matrices over Z/5Z, When: multiplied modularly, Then: yields canonical residue in [0, 4]", () => {
      const a: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const b: Matrix2D<number> = [
        [2, 0],
        [1, 2],
      ];
      const result = multiplyMatrixModular({ a, b, modulus: 5 });
      // Row 0: 1*2 + 2*1 = 4 mod 5 = 4; 1*0 + 2*2 = 4 mod 5 = 4
      // Row 1: 3*2 + 4*1 = 10 mod 5 = 0; 3*0 + 4*2 = 8 mod 5 = 3
      expect(result.matrix).toEqual([
        [4, 4],
        [0, 3],
      ]);
      expect(result.modulus).toBe(5);
      expect(result.rows).toBe(2);
      expect(result.cols).toBe(2);
    });

    it("Given: negative entries in matrices, When: multiplied, Then: Euclidean modulo produces non-negative values", () => {
      const a: Matrix2D<number> = [[-2, -1]];
      const b: Matrix2D<number> = [[3], [4]];
      // (-2)*3 + (-1)*4 = -10. -10 mod 7 = 4.
      const result = multiplyMatrixModular({ a, b, modulus: 7 });
      expect(result.matrix).toEqual([[4]]);
    });

    it("Given: inner dimension mismatch, When: multiplyMatrixModular is invoked, Then: throws descriptive error", () => {
      const a: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      const b: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      expect(() => multiplyMatrixModular({ a, b, modulus: 22 })).toThrow(/dimension mismatch/i);
    });

    it("Given: non-positive or non-integer modulus, When: multiplyMatrixModular is invoked, Then: throws error", () => {
      const a: Matrix2D<number> = [[1]];
      const b: Matrix2D<number> = [[1]];
      expect(() => multiplyMatrixModular({ a, b, modulus: 0 })).toThrow(/Invalid modulus/i);
      expect(() => multiplyMatrixModular({ a, b, modulus: -5 })).toThrow(/Invalid modulus/i);
      expect(() => multiplyMatrixModular({ a, b, modulus: 2.5 })).toThrow(/Invalid modulus/i);
    });
  });

  describe("Scenario 8: Decrypt Matrix by Magic Square", () => {
    it("Given: message matrix and magic square, When: decrypting with direction 'left', Then: computes S * M mod 22 and maps to Hebrew letters", () => {
      const messageMatrix: Matrix2D<number> = [
        [1, 0],
        [0, 1],
      ];
      const magicSquare: Matrix2D<number> = [
        [0, 1],
        [2, 3],
      ];
      const result = decryptMatrixByMagicSquare({
        messageMatrix,
        magicSquare,
        modulus: 22,
        direction: "left",
      });
      // S * I = S mod 22:
      // indexMatrix: [[0, 1], [2, 3]]
      // alphabet[0]='א', alphabet[1]='ב', alphabet[2]='ג', alphabet[3]='ד'
      expect(result.indexMatrix).toEqual([
        [0, 1],
        [2, 3],
      ]);
      expect(result.characterMatrix).toEqual([
        ["א", "ב"],
        ["ג", "ד"],
      ]);
      expect(result.direction).toBe("left");
    });

    it("Given: direction 'right', When: decryptMatrixByMagicSquare is invoked, Then: computes M * S mod m", () => {
      const messageMatrix: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const magicSquare: Matrix2D<number> = [
        [1, 0],
        [0, 1],
      ];
      const result = decryptMatrixByMagicSquare({
        messageMatrix,
        magicSquare,
        modulus: 22,
        direction: "right",
      });
      expect(result.indexMatrix).toEqual([
        [1, 2],
        [3, 4],
      ]);
      expect(result.characterMatrix).toEqual([
        ["ב", "ג"],
        ["ד", "ה"],
      ]);
      expect(result.direction).toBe("right");
    });

    it("Given: alphabet length less than modulus, When: invoked, Then: throws descriptive error", () => {
      expect(() =>
        decryptMatrixByMagicSquare({
          messageMatrix: [[1]],
          magicSquare: [[1]],
          modulus: 5,
          alphabet: ["A", "B", "C"],
        })
      ).toThrow(/alphabet length/i);
    });
  });

  describe("Scenario 9: Monorepo Master Algebraic Invariants Verification", () => {
    it("Given: the canonical 4x4 cipher matrix, When: verified, Then: satisfies all four master invariants (3916, 1690, 1720, 92)", () => {
      const report = verifyRingInvariants(CANONICAL_CIPHER_MATRIX);
      expect(report.grandTotal).toBe(CANONICAL_GRAND_TOTAL);
      expect(report.cornerSum).toBe(CANONICAL_CORNER_SUM);
      expect(report.mainDiagonalTrace).toBe(CANONICAL_MAIN_DIAGONAL_SUM);
      expect(report.antiDiagonalTrace).toBe(CANONICAL_ANTI_DIAGONAL_SUM);
      expect(report.isGrandTotalValid).toBe(true);
      expect(report.isCornerSumValid).toBe(true);
      expect(report.isMainDiagonalValid).toBe(true);
      expect(report.isAntiDiagonalValid).toBe(true);
      expect(report.isModuloPreserved).toBe(true);
    });

    it("Given: an arbitrary non-canonical matrix, When: verified, Then: flags invalid invariants accordingly", () => {
      const report = verifyRingInvariants([
        [1, 2],
        [3, 4],
      ]);
      expect(report.isGrandTotalValid).toBe(false);
      expect(report.isCornerSumValid).toBe(false);
    });
  });

  describe("Scenario 10: DevEx System Inspection Primitives (.toString(), .toJSON(), .toDebugTable())", () => {
    it("Given: MagicSquareD4System instance, When: inspection primitives are called, Then: returns properly formatted outputs", () => {
      const system = createMagicSquareD4System({ type: "harmonic-33" });
      expect(system).toBeInstanceOf(MagicSquareD4System);

      // .toString()
      const str = system.toString();
      expect(typeof str).toBe("string");
      expect(str).toContain("Harmonic-33");
      expect(str).toContain("33");

      // .toJSON()
      const json = system.toJSON();
      expect(json.magicConstant).toBe(33);
      expect(json.entries.length).toBe(8);

      // .toDebugTable()
      const table = system.toDebugTable();
      expect(typeof table).toBe("string");
      expect(table).toContain("+");
      expect(table).toContain("SYMMETRY");
      expect(table).toContain("R0");
      expect(table).toContain("FA");

      // .getSymmetry()
      const r90 = system.getSymmetry("R90");
      expect(r90.symmetry).toBe("R90");
      expect(r90.magicConstant).toBe(33);

      // .decrypt()
      const msg: Matrix2D<number> = [
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
      ];
      const decrypted = system.decrypt(msg);
      expect(decrypted.indexMatrix.length).toBe(4);
    });
  });

  describe("Scenario 11: Boundary Validation via Strict Effect Schemas", () => {
    it("Given: valid and invalid symmetry types, When: validated with D4SymmetryTypeSchema, Then: decodes valid and rejects invalid", () => {
      expect(Schema.decodeUnknownSync(D4SymmetryTypeSchema)("R0")).toBe("R0");
      expect(Schema.decodeUnknownSync(D4SymmetryTypeSchema)("FA")).toBe("FA");
      expect(() => Schema.decodeUnknownSync(D4SymmetryTypeSchema)("INVALID")).toThrow();
    });

    it("Given: valid MagicSquareType, When: validated with MagicSquareTypeSchema, Then: decodes properly", () => {
      expect(Schema.decodeUnknownSync(MagicSquareTypeSchema)("harmonic-33")).toBe("harmonic-33");
      expect(Schema.decodeUnknownSync(MagicSquareTypeSchema)("jupiter-34")).toBe("jupiter-34");
      expect(() => Schema.decodeUnknownSync(MagicSquareTypeSchema)("mars-65")).toThrow();
    });

    it("Given: valid MultiplyMatrixModularParams payload, When: validated with MultiplyMatrixModularParamsSchema, Then: succeeds", () => {
      const payload = {
        a: [[1, 2]],
        b: [[1], [2]],
        modulus: 22,
      };
      const decoded = Schema.decodeUnknownSync(MultiplyMatrixModularParamsSchema)(payload);
      expect(decoded.modulus).toBe(22);
    });

    it("Given: valid RingInvariantsReport, When: validated with RingInvariantsReportSchema, Then: parses without error", () => {
      const payload = {
        grandTotal: 3916,
        cornerSum: 1690,
        mainDiagonalTrace: 1720,
        antiDiagonalTrace: 92,
        isGrandTotalValid: true,
        isCornerSumValid: true,
        isMainDiagonalValid: true,
        isAntiDiagonalValid: true,
        isModuloPreserved: true,
      };
      const decoded = Schema.decodeUnknownSync(RingInvariantsReportSchema)(payload);
      expect(decoded.grandTotal).toBe(3916);
    });
  });
});
