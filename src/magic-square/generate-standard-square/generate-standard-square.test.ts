import { describe, expect, it } from "bun:test";
import { MatrixDimensionError } from "../../domain/errors/index.ts";
import {
  generateStandardSquare,
  computeMagicConstant,
  classifySquareOrder,
} from "./generate-standard-square.ts";

describe("generateStandardSquare - BDD Outside-In Behavioral Specifications", () => {
  describe("Scenario 1: Invalid Dimension Guard", () => {
    it("should throw MatrixDimensionError when order n is less than 3", () => {
      expect(() => generateStandardSquare(2)).toThrow(MatrixDimensionError);
      expect(() => generateStandardSquare(1)).toThrow(MatrixDimensionError);
      expect(() => generateStandardSquare(0)).toThrow(MatrixDimensionError);
      expect(() => generateStandardSquare(-1)).toThrow(MatrixDimensionError);
      expect(() => generateStandardSquare(-4)).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when order n is non-integer or NaN", () => {
      expect(() => generateStandardSquare(3.5)).toThrow(MatrixDimensionError);
      expect(() => generateStandardSquare(NaN)).toThrow(MatrixDimensionError);
      expect(() => generateStandardSquare(Infinity)).toThrow(MatrixDimensionError);
    });

    it("should attach descriptive message and dimension metadata to MatrixDimensionError", () => {
      try {
        generateStandardSquare(2);
        expect(true).toBe(false);
      } catch (err) {
        expect(err).toBeInstanceOf(MatrixDimensionError);
        const matrixErr = err as MatrixDimensionError;
        expect(matrixErr._tag).toBe("MatrixDimensionError");
        expect(matrixErr.message).toContain("Magic square order must be an integer >= 3");
        expect(matrixErr.expectedRows).toBe(3);
        expect(matrixErr.actualRows).toBe(2);
      }
    });
  });

  describe("Scenario 2: Odd Order Generation (Siamese Method)", () => {
    it("should generate canonical 3x3 normal magic square matching historical de la Loubere matrix", () => {
      const square = generateStandardSquare(3);

      expect(square.size).toBe(3);
      expect(square.orderType).toBe("odd");
      expect(square.magicConstant).toBe(15);
      expect(computeMagicConstant(3)).toBe(15);
      expect(classifySquareOrder(3)).toBe("odd");

      // Canonical Siamese 3x3 matrix verification
      const expectedMatrix = [
        [8, 1, 6],
        [3, 5, 7],
        [4, 9, 2],
      ];
      expect(square.matrix).toEqual(expectedMatrix);

      // Verify all integers 1..9 appear exactly once
      const flat = square.matrix.flat();
      expect(flat.length).toBe(9);
      const sorted = [...flat].sort((a, b) => a - b);
      expect(sorted).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);

      // Row, Column, Diagonal sums
      expect(square.getRowSums()).toEqual([15, 15, 15]);
      expect(square.getColSums()).toEqual([15, 15, 15]);
      expect(square.getDiagonalSums()).toEqual({ main: 15, anti: 15 });
      expect(square.isMagic()).toBe(true);
    });

    it("should generate valid 5x5 normal magic square with M=65", () => {
      const square = generateStandardSquare(5);

      expect(square.size).toBe(5);
      expect(square.orderType).toBe("odd");
      expect(square.magicConstant).toBe(65);

      const flat = square.matrix.flat();
      expect(flat.length).toBe(25);
      const sorted = [...flat].sort((a, b) => a - b);
      expect(sorted).toEqual(Array.from({ length: 25 }, (_, i) => i + 1));

      expect(square.getRowSums()).toEqual([65, 65, 65, 65, 65]);
      expect(square.getColSums()).toEqual([65, 65, 65, 65, 65]);
      expect(square.getDiagonalSums()).toEqual({ main: 65, anti: 65 });
      expect(square.isMagic()).toBe(true);
    });

    it("should generate valid 7x7 normal magic square with M=175", () => {
      const square = generateStandardSquare(7);

      expect(square.size).toBe(7);
      expect(square.orderType).toBe("odd");
      expect(square.magicConstant).toBe(175);
      expect(square.isMagic()).toBe(true);

      const verification = square.verify();
      expect(verification.isValid).toBe(true);
      expect(verification.magicConstant).toBe(175);
      expect(verification.mainDiagonalSum).toBe(175);
      expect(verification.antiDiagonalSum).toBe(175);
      expect(verification.rowSums.every((s) => s === 175)).toBe(true);
      expect(verification.colSums.every((s) => s === 175)).toBe(true);
    });
  });

  describe("Scenario 3: Doubly Even Order Generation (Durer Inversion)", () => {
    it("should generate valid 4x4 normal magic square with M=34", () => {
      const square = generateStandardSquare(4);

      expect(square.size).toBe(4);
      expect(square.orderType).toBe("doubly-even");
      expect(square.magicConstant).toBe(34);
      expect(computeMagicConstant(4)).toBe(34);
      expect(classifySquareOrder(4)).toBe("doubly-even");

      const flat = square.matrix.flat();
      expect(flat.length).toBe(16);
      const sorted = [...flat].sort((a, b) => a - b);
      expect(sorted).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));

      expect(square.getRowSums()).toEqual([34, 34, 34, 34]);
      expect(square.getColSums()).toEqual([34, 34, 34, 34]);
      expect(square.getDiagonalSums()).toEqual({ main: 34, anti: 34 });
      expect(square.isMagic()).toBe(true);
    });

    it("should generate valid 8x8 normal magic square with M=260", () => {
      const square = generateStandardSquare(8);

      expect(square.size).toBe(8);
      expect(square.orderType).toBe("doubly-even");
      expect(square.magicConstant).toBe(260);

      const flat = square.matrix.flat();
      expect(flat.length).toBe(64);
      const sorted = [...flat].sort((a, b) => a - b);
      expect(sorted).toEqual(Array.from({ length: 64 }, (_, i) => i + 1));

      expect(square.getRowSums()).toEqual(Array(8).fill(260));
      expect(square.getColSums()).toEqual(Array(8).fill(260));
      expect(square.getDiagonalSums()).toEqual({ main: 260, anti: 260 });
      expect(square.isMagic()).toBe(true);
    });
  });

  describe("Scenario 4: Singly Even Order Generation (Strachey Method)", () => {
    it("should generate valid 6x6 normal magic square with M=111", () => {
      const square = generateStandardSquare(6);

      expect(square.size).toBe(6);
      expect(square.orderType).toBe("singly-even");
      expect(square.magicConstant).toBe(111);
      expect(computeMagicConstant(6)).toBe(111);
      expect(classifySquareOrder(6)).toBe("singly-even");

      const flat = square.matrix.flat();
      expect(flat.length).toBe(36);
      const sorted = [...flat].sort((a, b) => a - b);
      expect(sorted).toEqual(Array.from({ length: 36 }, (_, i) => i + 1));

      expect(square.getRowSums()).toEqual([111, 111, 111, 111, 111, 111]);
      expect(square.getColSums()).toEqual([111, 111, 111, 111, 111, 111]);
      expect(square.getDiagonalSums()).toEqual({ main: 111, anti: 111 });
      expect(square.isMagic()).toBe(true);
    });

    it("should generate valid 10x10 normal magic square with M=505", () => {
      const square = generateStandardSquare(10);

      expect(square.size).toBe(10);
      expect(square.orderType).toBe("singly-even");
      expect(square.magicConstant).toBe(505);

      const flat = square.matrix.flat();
      expect(flat.length).toBe(100);
      const sorted = [...flat].sort((a, b) => a - b);
      expect(sorted).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));

      expect(square.getRowSums()).toEqual(Array(10).fill(505));
      expect(square.getColSums()).toEqual(Array(10).fill(505));
      expect(square.getDiagonalSums()).toEqual({ main: 505, anti: 505 });
      expect(square.isMagic()).toBe(true);
    });
  });

  describe("Scenario 5: Verification & Diagnostics API", () => {
    it("should produce complete diagnostic verification summary", () => {
      const square = generateStandardSquare(3);
      const report = square.verify();

      expect(report.isValid).toBe(true);
      expect(report.magicConstant).toBe(15);
      expect(report.rowSums).toEqual([15, 15, 15]);
      expect(report.colSums).toEqual([15, 15, 15]);
      expect(report.mainDiagonalSum).toBe(15);
      expect(report.antiDiagonalSum).toBe(15);
    });

    it("should guarantee deep immutability on matrix container and sub-arrays", () => {
      const square = generateStandardSquare(4);

      expect(Object.isFrozen(square)).toBe(true);
      expect(Object.isFrozen(square.matrix)).toBe(true);
      for (const row of square.matrix) {
        expect(Object.isFrozen(row)).toBe(true);
      }

      // Assert mutation throws on frozen rows
      expect(() => {
        Object.defineProperty(square.matrix[0] as object, "0", { value: 999 });
      }).toThrow();
    });
  });

  describe("Scenario 6: Grid Interoperability", () => {
    it("should seamlessly convert to GridInterface with preserved dimensions and values", () => {
      const square = generateStandardSquare(3);
      const grid = square.toGrid();

      expect(grid.rows).toBe(3);
      expect(grid.cols).toBe(3);
      expect(grid.isSquare).toBe(true);
      expect(grid.cellCount).toBe(9);
      expect(grid.data).toEqual(square.matrix);

      // Verify cell-by-cell indexing
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          expect(grid.at(r, c)).toBe(square.matrix[r]![c]!);
        }
      }

      // Verify Grid methods
      expect(grid.hasCoordinate([0, 0])).toBe(true);
      expect(grid.hasCoordinate([3, 3])).toBe(false);
      expect(grid.toString()).toBe("Grid(3x3, 9 cells)");
    });

    it("should allow grid multiplication using converted grid", () => {
      const square = generateStandardSquare(3);
      const grid = square.toGrid();
      const product = grid.multiply(grid);

      expect(product.rows).toBe(3);
      expect(product.cols).toBe(3);
      expect(product.isSquare).toBe(true);
    });
  });
});
