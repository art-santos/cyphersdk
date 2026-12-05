import { describe, expect, it } from "bun:test";
import { formatFramedMatrix } from "./format-framed-matrix.ts";
import type { NumericalGridResult } from "../matrix-to-numerical-grid/index.ts";
import type { FormatFramedMatrixParams } from "./format-framed-matrix.types.ts";

describe("formatFramedMatrix", () => {
  // Canonical Revelation 22:21 Line 2 reference dataset
  const canonicalHebrewMatrix: readonly (readonly string[])[] = [
    ["ת", "ר", "נ", "ז"],
    ["צ", "ד", "ע", "ק"],
    ["פ", "ע", "ס", "נ"],
    ["מ", "ל", "י", "ט"]
  ];

  const canonicalNumGrid: NumericalGridResult = {
    grid: [
      [400, 200, 50, 7],
      [90, 4, 70, 100],
      [80, 70, 60, 50],
      [40, 30, 10, 9]
    ],
    rowSums: [1257, 848, 721, 1090],
    colSums: [1680, 248, 531, 1457],
    mainDiagonalSum: 1720,
    antiDiagonalSum: 92,
    totalSum: 3916
  };

  describe("4x4 Canonical Matrix Formatting", () => {
    it("should format 4x4 matrix with row sums, col sums, diagonals, and grand total", () => {
      const output = formatFramedMatrix(canonicalHebrewMatrix, canonicalNumGrid);

      expect(output).toContain("Row 0: [    ת    ר    נ    ז ]  | Row Sum:  1257");
      expect(output).toContain("Row 1: [    צ    ד    ע    ק ]  | Row Sum:   848");
      expect(output).toContain("Row 2: [    פ    ע    ס    נ ]  | Row Sum:   721");
      expect(output).toContain("Row 3: [    מ    ל    י    ט ]  | Row Sum:  1090");
      expect(output).toContain("Col Σ: [ 1680  248  531 1457 ]  | Main Diag (↘):  1720");
      expect(output).toContain("Grand Total:  3916");
      expect(output).toContain("| Anti Diag (↙):    92");
    });

    it("should format numeric matrix correctly", () => {
      const output = formatFramedMatrix(canonicalNumGrid.grid, canonicalNumGrid);

      expect(output).toContain("Row 0: [  400  200   50    7 ]  | Row Sum:  1257");
      expect(output).toContain("Row 1: [   90    4   70  100 ]  | Row Sum:   848");
      expect(output).toContain("Row 2: [   80   70   60   50 ]  | Row Sum:   721");
      expect(output).toContain("Row 3: [   40   30   10    9 ]  | Row Sum:  1090");
      expect(output).toContain("Col Σ: [ 1680  248  531 1457 ]");
      expect(output).toContain("Main Diag (↘):  1720");
      expect(output).toContain("Anti Diag (↙):    92");
      expect(output).toContain("Grand Total:  3916");
    });

    it("should include divider between rows and col sums", () => {
      const output = formatFramedMatrix(canonicalHebrewMatrix, canonicalNumGrid);
      const lines = output.split("\n");

      expect(lines.length).toBe(7); // 4 rows + 1 divider + 1 colSums + 1 grandTotal
      expect(lines[4]).toMatch(/^ {2}-+$/);
    });
  });

  describe("Options (title and cellWidth)", () => {
    it("should prepend title when provided", () => {
      const title = "=== CANONICAL HEBREW REVELATION 22:21 ===";
      const output = formatFramedMatrix(canonicalHebrewMatrix, canonicalNumGrid, {
        title
      });
      const lines = output.split("\n");

      expect(lines[0]).toBe(title);
      expect(lines[1]).toContain("Row 0:");
      expect(lines.length).toBe(8); // Title + 4 rows + 1 divider + 1 colSums + 1 grandTotal
    });

    it("should not include title line when title is omitted or undefined", () => {
      const outputWithoutOptions = formatFramedMatrix(canonicalHebrewMatrix, canonicalNumGrid);
      expect(outputWithoutOptions.startsWith("  Row 0:")).toBe(true);

      const outputWithEmptyOptions = formatFramedMatrix(canonicalHebrewMatrix, canonicalNumGrid, {});
      expect(outputWithEmptyOptions.startsWith("  Row 0:")).toBe(true);
    });

    it("should pad cells according to custom cellWidth", () => {
      const output2 = formatFramedMatrix(canonicalHebrewMatrix, canonicalNumGrid, {
        cellWidth: 2
      });
      expect(output2).toContain("Row 0: [  ת  ר  נ  ז ]  | Row Sum:  1257");

      const output6 = formatFramedMatrix(canonicalHebrewMatrix, canonicalNumGrid, {
        cellWidth: 6
      });
      expect(output6).toContain("Row 0: [      ת      ר      נ      ז ]  | Row Sum:  1257");
    });

    it("should adjust divider length with larger cellWidth", () => {
      const cellWidth = 8;
      const dim = canonicalHebrewMatrix.length;
      const expectedDividerLength = Math.max(cellWidth * dim + dim + 15, 36);
      const output = formatFramedMatrix(canonicalHebrewMatrix, canonicalNumGrid, {
        cellWidth
      });
      const lines = output.split("\n");
      const dividerLine = lines[4]!;

      expect(dividerLine.trim()).toBe("-".repeat(expectedDividerLength));
      expect(dividerLine.trim().length).toBe(expectedDividerLength);
    });
  });

  describe("Empty Matrix Handling", () => {
    it("should return an empty string for an empty matrix (positional)", () => {
      const emptyNumGrid: NumericalGridResult = {
        grid: [],
        rowSums: [],
        colSums: [],
        mainDiagonalSum: 0,
        antiDiagonalSum: 0,
        totalSum: 0
      };

      const result = formatFramedMatrix([], emptyNumGrid);
      expect(result).toBe("");
    });

    it("should return an empty string for empty matrix even if title is given", () => {
      const emptyNumGrid: NumericalGridResult = {
        grid: [],
        rowSums: [],
        colSums: [],
        mainDiagonalSum: 0,
        antiDiagonalSum: 0,
        totalSum: 0
      };

      const result = formatFramedMatrix([], emptyNumGrid, { title: "Empty Title" });
      expect(result).toBe("");
    });

    it("should return an empty string for empty matrix via params object", () => {
      const emptyNumGrid: NumericalGridResult = {
        grid: [],
        rowSums: [],
        colSums: [],
        mainDiagonalSum: 0,
        antiDiagonalSum: 0,
        totalSum: 0
      };

      const result = formatFramedMatrix({
        matrix: [],
        numGrid: emptyNumGrid,
        options: { title: "Ignored" }
      });
      expect(result).toBe("");
    });
  });

  describe("Dual Signature Support", () => {
    it("should return identical output for positional and parameter object calls", () => {
      const positionalOutput = formatFramedMatrix(
        canonicalHebrewMatrix,
        canonicalNumGrid,
        { cellWidth: 5, title: "Test Matrix" }
      );

      const params: FormatFramedMatrixParams = {
        matrix: canonicalHebrewMatrix,
        numGrid: canonicalNumGrid,
        options: { cellWidth: 5, title: "Test Matrix" }
      };
      const paramsOutput = formatFramedMatrix(params);

      expect(paramsOutput).toBe(positionalOutput);
    });

    it("should support parameter object without options", () => {
      const positionalOutput = formatFramedMatrix(canonicalHebrewMatrix, canonicalNumGrid);
      const paramsOutput = formatFramedMatrix({
        matrix: canonicalHebrewMatrix,
        numGrid: canonicalNumGrid
      });

      expect(paramsOutput).toBe(positionalOutput);
    });
  });

  describe("Various Matrix Dimensions", () => {
    it("should format 1x1 matrix properly", () => {
      const matrix1x1 = [["Ω"]];
      const numGrid1x1: NumericalGridResult = {
        grid: [[800]],
        rowSums: [800],
        colSums: [800],
        mainDiagonalSum: 800,
        antiDiagonalSum: 800,
        totalSum: 800
      };

      const output = formatFramedMatrix(matrix1x1, numGrid1x1);
      expect(output).toContain("Row 0: [    Ω ]  | Row Sum:   800");
      expect(output).toContain("Col Σ: [  800 ]  | Main Diag (↘):   800");
      expect(output).toContain("Grand Total:   800");
      expect(output).toContain("| Anti Diag (↙):   800");
    });

    it("should format 2x2 matrix properly", () => {
      const matrix2x2 = [
        ["A", "B"],
        ["Γ", "Δ"]
      ];
      const numGrid2x2: NumericalGridResult = {
        grid: [
          [1, 2],
          [3, 4]
        ],
        rowSums: [3, 7],
        colSums: [4, 6],
        mainDiagonalSum: 5,
        antiDiagonalSum: 5,
        totalSum: 10
      };

      const output = formatFramedMatrix(matrix2x2, numGrid2x2);
      expect(output).toContain("Row 0: [    A    B ]  | Row Sum:     3");
      expect(output).toContain("Row 1: [    Γ    Δ ]  | Row Sum:     7");
      expect(output).toContain("Col Σ: [    4    6 ]  | Main Diag (↘):     5");
      expect(output).toContain("Grand Total:    10");
      expect(output).toContain("| Anti Diag (↙):     5");
    });
  });

  describe("Immutability and Purity", () => {
    it("should not mutate frozen input matrices or numGrid objects", () => {
      const frozenRow0 = Object.freeze(["Α", "Β", "Γ", "Δ"]);
      const frozenRow1 = Object.freeze(["Ε", "Ζ", "Η", "Θ"]);
      const frozenRow2 = Object.freeze(["Ι", "Κ", "Λ", "Μ"]);
      const frozenRow3 = Object.freeze(["Ν", "Ξ", "Ο", "Π"]);
      const frozenMatrix = Object.freeze([
        frozenRow0,
        frozenRow1,
        frozenRow2,
        frozenRow3
      ]);

      const frozenNumGrid: NumericalGridResult = Object.freeze({
        grid: Object.freeze([
          Object.freeze([1, 2, 3, 4]),
          Object.freeze([5, 7, 8, 9]),
          Object.freeze([10, 20, 30, 40]),
          Object.freeze([50, 60, 70, 80])
        ]),
        rowSums: Object.freeze([10, 29, 100, 260]),
        colSums: Object.freeze([66, 89, 111, 133]),
        mainDiagonalSum: 118,
        antiDiagonalSum: 84,
        totalSum: 399
      });

      const options = Object.freeze({ cellWidth: 4, title: "Frozen Test" });

      expect(() => formatFramedMatrix(frozenMatrix, frozenNumGrid, options)).not.toThrow();
      expect(() =>
        formatFramedMatrix({
          matrix: frozenMatrix,
          numGrid: frozenNumGrid,
          options
        })
      ).not.toThrow();
    });

    it("should be pure and deterministic: identical inputs yield identical output strings", () => {
      const run1 = formatFramedMatrix(canonicalHebrewMatrix, canonicalNumGrid, {
        cellWidth: 4,
        title: "Deterministic"
      });
      const run2 = formatFramedMatrix(canonicalHebrewMatrix, canonicalNumGrid, {
        cellWidth: 4,
        title: "Deterministic"
      });

      expect(run1).toBe(run2);
    });
  });

  describe("Error Handling", () => {
    it("should throw error if matrix is not a 2D array", () => {
      expect(() => (formatFramedMatrix as (m: unknown, g: unknown) => string)("invalid", canonicalNumGrid)).toThrow(
        "Invalid input: matrix must be a 2D array."
      );
    });

    it("should throw error if numGrid is missing when matrix is non-empty", () => {
      expect(() => (formatFramedMatrix as (m: unknown, g: unknown) => string)(canonicalHebrewMatrix, undefined)).toThrow(
        "Invalid input: numGrid is required when matrix is non-empty."
      );
    });
  });
});
