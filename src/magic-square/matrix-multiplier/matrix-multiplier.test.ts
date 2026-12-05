import { describe, it, expect } from "bun:test";
import { multiplyMatrices } from "./matrix-multiplier.ts";
import { MatrixDimensionError, InvalidModulusError } from "../../domain/errors/index.ts";
import type { GridData } from "../../core/grid/grid.types.ts";

describe("TB-94: Magic Square Matrix Multiplier", () => {
  // Scenario 1: Dimension Mismatch Verification
  describe("Scenario 1: Dimension Mismatch Verification", () => {
    it("should throw MatrixDimensionError when inner dimensions do not match (2x3 multiplied by 4x2)", () => {
      const a: GridData = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      const b: GridData = [
        [1, 2],
        [3, 4],
        [5, 6],
        [7, 8],
      ];

      expect(() => multiplyMatrices(a, b)).toThrow(MatrixDimensionError);
      try {
        multiplyMatrices(a, b);
      } catch (err) {
        expect(err).toBeInstanceOf(MatrixDimensionError);
        const dimErr = err as MatrixDimensionError;
        expect(dimErr.expectedRows).toBe(3);
        expect(dimErr.actualRows).toBe(4);
      }
    });

    it("should throw MatrixDimensionError when matrix A is empty", () => {
      const a: GridData = [];
      const b: GridData = [[1, 2]];

      expect(() => multiplyMatrices(a, b)).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when matrix B is empty", () => {
      const a: GridData = [[1, 2]];
      const b: GridData = [];

      expect(() => multiplyMatrices(a, b)).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when matrix A has an empty row", () => {
      const a: GridData = [[]];
      const b: GridData = [[1]];

      expect(() => multiplyMatrices(a, b)).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when matrix B has an empty row", () => {
      const a: GridData = [[1]];
      const b: GridData = [[]];

      expect(() => multiplyMatrices(a, b)).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when matrix A is ragged", () => {
      const a: GridData = [
        [1, 2, 3],
        [4, 5],
      ];
      const b: GridData = [
        [1, 2],
        [3, 4],
        [5, 6],
      ];

      expect(() => multiplyMatrices(a, b)).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when matrix B is ragged", () => {
      const a: GridData = [
        [1, 2],
        [3, 4],
      ];
      const b: GridData = [
        [1, 2],
        [3],
      ];

      expect(() => multiplyMatrices(a, b)).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when a matrix contains non-finite values", () => {
      const a: GridData = [
        [1, Number.NaN],
        [3, 4],
      ];
      const b: GridData = [
        [1, 0],
        [0, 1],
      ];

      expect(() => multiplyMatrices(a, b)).toThrow(MatrixDimensionError);
    });
  });

  // Scenario 2: Standard Matrix Product
  describe("Scenario 2: Standard Matrix Product", () => {
    it("should preserve a 3x3 Lo Shu magic square when multiplied by 3x3 identity matrix", () => {
      const loShu: GridData = [
        [8, 1, 6],
        [3, 5, 7],
        [4, 9, 2],
      ];
      const identity: GridData = [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ];

      const product = multiplyMatrices(loShu, identity);

      expect(product).toEqual([
        [8, 1, 6],
        [3, 5, 7],
        [4, 9, 2],
      ]);
    });

    it("should compute accurate numerical dot products for known 2x2 matrices", () => {
      const a: GridData = [
        [1, 2],
        [3, 4],
      ];
      const b: GridData = [
        [5, 6],
        [7, 8],
      ];

      const product = multiplyMatrices(a, b);

      expect(product).toEqual([
        [19, 22],
        [43, 50],
      ]);
    });

    it("should compute accurate rectangular matrix product (2x3 multiplied by 3x2)", () => {
      const a: GridData = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      const b: GridData = [
        [7, 8],
        [9, 1],
        [2, 3],
      ];

      // Row 0: [1*7 + 2*9 + 3*2, 1*8 + 2*1 + 3*3] = [7 + 18 + 6, 8 + 2 + 9] = [31, 19]
      // Row 1: [4*7 + 5*9 + 6*2, 4*8 + 5*1 + 6*3] = [28 + 45 + 12, 32 + 5 + 18] = [85, 55]
      const product = multiplyMatrices(a, b);

      expect(product).toEqual([
        [31, 19],
        [85, 55],
      ]);
    });
  });

  // Scenario 3: Modular Reduction over Ring Z/22Z
  describe("Scenario 3: Modular Reduction over Ring Z/22Z", () => {
    it("should reduce all product cells into range [0 .. 21] when modulus is 22", () => {
      const a: GridData = [
        [8, 1, 6],
        [3, 5, 7],
        [4, 9, 2],
      ];

      const product = multiplyMatrices(a, a, { modulus: 22 });

      for (let r = 0; r < product.length; r++) {
        const row = product[r]!;
        for (let c = 0; c < row.length; c++) {
          const val = row[c]!;
          expect(val).toBeGreaterThanOrEqual(0);
          expect(val).toBeLessThan(22);
          expect(Number.isInteger(val)).toBe(true);
        }
      }

      // Check specific cell: row 0 dot col 0: 8*8 + 1*3 + 6*4 = 64 + 3 + 24 = 91
      // 91 mod 22: 91 = 4 * 22 + 3 => 3
      expect(product[0]![0]).toBe(3);
    });

    it("should correctly handle negative numbers with safe Euclidean modular reduction", () => {
      const a: GridData = [
        [-1, 0],
        [0, -22],
      ];
      const b: GridData = [
        [1, 0],
        [0, 1],
      ];

      const product = multiplyMatrices(a, b, { modulus: 22 });

      // -1 mod 22 = 21
      // -22 mod 22 = 0
      expect(product[0]![0]).toBe(21);
      expect(product[0]![1]).toBe(0);
      expect(product[1]![0]).toBe(0);
      expect(product[1]![1]).toBe(0);
    });

    it("should correctly handle negative linear combinations wrapping mod 22", () => {
      const a: GridData = [
        [-5, 3],
      ];
      const b: GridData = [
        [4],
        [1],
      ];

      // Dot product: (-5 * 4) + (3 * 1) = -20 + 3 = -17
      // -17 mod 22 = 5
      const product = multiplyMatrices(a, b, { modulus: 22 });
      expect(product[0]![0]).toBe(5);
    });

    it("should throw InvalidModulusError when modulus is invalid (<= 0 or non-integer)", () => {
      const a: GridData = [[1]];
      const b: GridData = [[1]];

      expect(() => multiplyMatrices(a, b, { modulus: 0 })).toThrow(InvalidModulusError);
      expect(() => multiplyMatrices(a, b, { modulus: -5 })).toThrow(InvalidModulusError);
      expect(() => multiplyMatrices(a, b, { modulus: 2.5 })).toThrow(InvalidModulusError);
    });
  });

  // Scenario 4: Vector Product
  describe("Scenario 4: Vector Product", () => {
    it("should compute vector-matrix product for a 1xN row vector and NxM matrix", () => {
      const rowVector: GridData = [
        [1, 2, 3],
      ];
      const matrix: GridData = [
        [8, 1, 6],
        [3, 5, 7],
        [4, 9, 2],
      ];

      // Product dimension: 1x3
      // Col 0: 1*8 + 2*3 + 3*4 = 8 + 6 + 12 = 26
      // Col 1: 1*1 + 2*5 + 3*9 = 1 + 10 + 27 = 38
      // Col 2: 1*6 + 2*7 + 3*2 = 6 + 14 + 6 = 26
      const product = multiplyMatrices(rowVector, matrix);

      expect(product).toEqual([
        [26, 38, 26],
      ]);
    });

    it("should compute vector-matrix product with modular reduction", () => {
      const rowVector: GridData = [
        [1, 2, 3],
      ];
      const matrix: GridData = [
        [8, 1, 6],
        [3, 5, 7],
        [4, 9, 2],
      ];

      // 26 mod 22 = 4, 38 mod 22 = 16, 26 mod 22 = 4
      const product = multiplyMatrices(rowVector, matrix, { modulus: 22 });

      expect(product).toEqual([
        [4, 16, 4],
      ]);
    });
  });

  // Scenario 5: Immutability of Output
  describe("Scenario 5: Immutability of Output", () => {
    it("should deeply freeze the output matrix and all its rows", () => {
      const a: GridData = [
        [1, 2],
        [3, 4],
      ];
      const b: GridData = [
        [1, 0],
        [0, 1],
      ];

      const product = multiplyMatrices(a, b);

      expect(Object.isFrozen(product)).toBe(true);
      for (const row of product) {
        expect(Object.isFrozen(row)).toBe(true);
      }
    });

    it("should prevent modification of elements in the frozen product matrix", () => {
      const a: GridData = [
        [2, 0],
        [0, 2],
      ];
      const b: GridData = [
        [3, 0],
        [0, 3],
      ];

      const product = multiplyMatrices(a, b);

      expect(() => {
        // Force attempt assignment to verify runtime freeze
        const row = product[0] as unknown as number[];
        row[0] = 999;
      }).toThrow();
    });
  });
});
