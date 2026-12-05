import { describe, expect, it } from "bun:test";
import { bilinearSum } from "../../matrix-engine/bilinear-sum/index.ts";
import { traceOperator } from "../../matrix-engine/trace-operator/index.ts";
import { antitraceOperator } from "../../matrix-engine/antitrace-operator/index.ts";
import {
  matrixToNumericalGrid,
  HEBREW_MISPAR_GADOL_TO_VALUE,
} from "./matrix-to-numerical-grid.ts";
import type {
  MatrixToNumericalGridParams,
  NumericalGridResult,
} from "./matrix-to-numerical-grid.types.ts";

describe("matrixToNumericalGrid", () => {
  // Line 2 Greek Matrix G (Revelation 22:21 Line 2: "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ")
  const LINE_2_GREEK_G: readonly (readonly string[])[] = Object.freeze([
    Object.freeze(["Μ", "Ε", "Τ", "Α"]),
    Object.freeze(["Τ", "Ω", "Ν", "Α"]),
    Object.freeze(["Γ", "Ι", "Ω", "Ν"]),
    Object.freeze(["Α", "Μ", "Η", "Ν"]),
  ]);

  // Line 2 Hebrew Keystone Matrix H
  const LINE_2_HEBREW_H: readonly (readonly string[])[] = Object.freeze([
    Object.freeze(["ף", "ז", "ת", "נ"]),
    Object.freeze(["ף", "מ", "א", "ז"]),
    Object.freeze(["מ", "א", "פ", "ם"]),
    Object.freeze(["מ", "ר", "נ", "ף"]),
  ]);

  // Line 2 Direct Mirrored Greek Matrix D (horizontal mirror of G: LTR -> RTL)
  const LINE_2_MIRRORED_GREEK_D: readonly (readonly string[])[] = Object.freeze([
    Object.freeze(["Α", "Τ", "Ε", "Μ"]),
    Object.freeze(["Α", "Ν", "Ω", "Τ"]),
    Object.freeze(["Ν", "Ω", "Ι", "Γ"]),
    Object.freeze(["Ν", "Η", "Μ", "Α"]),
  ]);

  describe("Line 2 Greek Matrix G Invariants", () => {
    it("computes exact Greek Matrix G invariants: totalSum = 2459, Tr(G) = 1690, AntiTr(G) = 62", () => {
      const result = matrixToNumericalGrid(LINE_2_GREEK_G, "greek");

      // Invariant grand total sum (Sophie Germain Prime)
      expect(result.totalSum).toBe(2459);

      // Main diagonal trace Tr(G) = Μ(40) + Ω(800) + Ω(800) + Ν(50) = 1690
      expect(result.mainDiagonalSum).toBe(1690);

      // Anti-diagonal trace AntiTr(G) = Α(1) + Ν(50) + Ι(10) + Α(1) = 62
      expect(result.antiDiagonalSum).toBe(62);

      // Row sums: [ΜΕΤΑ=346, ΤΩΝΑ=1151, ΓΙΩΝ=863, ΑΜΗΝ=99]
      expect(result.rowSums).toEqual([346, 1151, 863, 99]);

      // Column sums: [344, 855, 1158, 102]
      expect(result.colSums).toEqual([344, 855, 1158, 102]);

      // Numerical grid matrix
      expect(result.grid).toEqual([
        [40, 5, 300, 1],
        [300, 800, 50, 1],
        [3, 10, 800, 50],
        [1, 40, 8, 50],
      ]);
    });

    it("verifies sum of rowSums equals totalSum (2459) and sum of colSums equals totalSum (2459)", () => {
      const result = matrixToNumericalGrid(LINE_2_GREEK_G, "greek");

      const sumOfRowSums = result.rowSums.reduce((acc, v) => acc + v, 0);
      const sumOfColSums = result.colSums.reduce((acc, v) => acc + v, 0);

      expect(sumOfRowSums).toBe(2459);
      expect(sumOfColSums).toBe(2459);
      expect(result.totalSum).toBe(2459);
    });
  });

  describe("Line 2 Hebrew Keystone Matrix H Invariants", () => {
    it("computes exact Hebrew Keystone Matrix H invariants: totalSum = 3916, Tr(H) = 1720, AntiTr(H) = 92, CornerSum = 1690", () => {
      const result = matrixToNumericalGrid(LINE_2_HEBREW_H, "hebrew");

      // Invariant grand total sum: 44 × 89 = 3916
      expect(result.totalSum).toBe(3916);

      // Main diagonal trace Tr(H) = ף(800) + מ(40) + פ(80) + ף(800) = 1720
      expect(result.mainDiagonalSum).toBe(1720);

      // Anti-diagonal trace AntiTr(H) = נ(50) + א(1) + א(1) + מ(40) = 92 (נאם / מאן)
      expect(result.antiDiagonalSum).toBe(92);

      // Corner cells sum: (0,0)ף:800 + (0,3)נ:50 + (3,0)מ:40 + (3,3)ף:800 = 1690 (conserves Tr(G))
      const cornerSum =
        result.grid[0]![0]! +
        result.grid[0]![3]! +
        result.grid[3]![0]! +
        result.grid[3]![3]!;
      expect(cornerSum).toBe(1690);

      // Row sums: [1257, 848, 721, 1090]
      expect(result.rowSums).toEqual([1257, 848, 721, 1090]);

      // Column sums: [1680, 248, 531, 1457]
      expect(result.colSums).toEqual([1680, 248, 531, 1457]);

      // Exact numerical grid values
      expect(result.grid).toEqual([
        [800, 7, 400, 50],
        [800, 40, 1, 7],
        [40, 1, 80, 600],
        [40, 200, 50, 800],
      ]);
    });

    it("verifies sum of rowSums and colSums for Keystone H equals 3916", () => {
      const result = matrixToNumericalGrid(LINE_2_HEBREW_H, "hebrew");

      const sumOfRowSums = result.rowSums.reduce((acc, v) => acc + v, 0);
      const sumOfColSums = result.colSums.reduce((acc, v) => acc + v, 0);

      expect(sumOfRowSums).toBe(3916);
      expect(sumOfColSums).toBe(3916);
      expect(result.totalSum).toBe(3916);
    });
  });

  describe("Line 2 Direct Mirrored Greek Matrix D Invariants", () => {
    it("computes mirrored Greek Matrix D invariants: totalSum = 2459, Tr(D) = 62, AntiTr(D) = 1690", () => {
      const result = matrixToNumericalGrid(LINE_2_MIRRORED_GREEK_D, "greek");

      expect(result.totalSum).toBe(2459);
      // Mirrored main diagonal is 62: Α(1) + Ν(50) + Ι(10) + Α(1) = 62
      expect(result.mainDiagonalSum).toBe(62);
      // Mirrored anti-diagonal is 1690: Μ(40) + Ω(800) + Ω(800) + Ν(50) = 1690
      expect(result.antiDiagonalSum).toBe(1690);

      expect(result.rowSums).toEqual([346, 1151, 863, 99]);
      expect(result.colSums).toEqual([102, 1158, 855, 344]);

      expect(result.grid).toEqual([
        [1, 300, 5, 40],
        [1, 50, 800, 300],
        [50, 800, 10, 3],
        [50, 8, 40, 1],
      ]);
    });
  });

  describe("Equivalence with Matrix Engine Primitives", () => {
    it("matches bilinearSum total, rowSums, and colSums exactly on Greek Matrix G", () => {
      const result = matrixToNumericalGrid(LINE_2_GREEK_G, "greek");
      const engineBilinear = bilinearSum({ matrix: result.grid });

      expect(result.totalSum).toBe(engineBilinear.total);
      expect(result.rowSums).toEqual(engineBilinear.rowSums);
      expect(result.colSums).toEqual(engineBilinear.colSums);
    });

    it("matches traceOperator and antitraceOperator exactly on Greek Matrix G", () => {
      const result = matrixToNumericalGrid(LINE_2_GREEK_G, "greek");
      const engineTrace = traceOperator({ matrix: result.grid });
      const engineAntiTrace = antitraceOperator({ matrix: result.grid });

      expect(result.mainDiagonalSum).toBe(engineTrace.trace);
      expect(result.antiDiagonalSum).toBe(engineAntiTrace.antitrace);
    });

    it("matches bilinearSum total, rowSums, and colSums exactly on Hebrew Keystone H", () => {
      const result = matrixToNumericalGrid(LINE_2_HEBREW_H, "hebrew");
      const engineBilinear = bilinearSum({ matrix: result.grid });

      expect(result.totalSum).toBe(engineBilinear.total);
      expect(result.rowSums).toEqual(engineBilinear.rowSums);
      expect(result.colSums).toEqual(engineBilinear.colSums);
    });

    it("matches traceOperator and antitraceOperator exactly on Hebrew Keystone H", () => {
      const result = matrixToNumericalGrid(LINE_2_HEBREW_H, "hebrew");
      const engineTrace = traceOperator({ matrix: result.grid });
      const engineAntiTrace = antitraceOperator({ matrix: result.grid });

      expect(result.mainDiagonalSum).toBe(engineTrace.trace);
      expect(result.antiDiagonalSum).toBe(engineAntiTrace.antitrace);
    });
  });

  describe("Dual Signatures & Calling Conventions", () => {
    it("supports direct arguments: matrixToNumericalGrid(matrix, language)", () => {
      const resGreek = matrixToNumericalGrid(LINE_2_GREEK_G, "greek");
      const resHebrew = matrixToNumericalGrid(LINE_2_HEBREW_H, "hebrew");

      expect(resGreek.totalSum).toBe(2459);
      expect(resHebrew.totalSum).toBe(3916);
    });

    it("supports parameter object: matrixToNumericalGrid({ matrix, language })", () => {
      const resGreek = matrixToNumericalGrid({
        matrix: LINE_2_GREEK_G,
        language: "greek",
      });
      const resHebrew = matrixToNumericalGrid({
        matrix: LINE_2_HEBREW_H,
        language: "hebrew",
      });

      expect(resGreek.totalSum).toBe(2459);
      expect(resHebrew.totalSum).toBe(3916);
    });

    it("defaults language to 'greek' when omitted in direct invocation", () => {
      const resDefault = matrixToNumericalGrid(LINE_2_GREEK_G);
      const resExplicit = matrixToNumericalGrid(LINE_2_GREEK_G, "greek");

      expect(resDefault).toEqual(resExplicit);
    });

    it("defaults language to 'greek' when omitted in parameter object invocation", () => {
      const resDefault = matrixToNumericalGrid({ matrix: LINE_2_GREEK_G });
      const resExplicit = matrixToNumericalGrid({
        matrix: LINE_2_GREEK_G,
        language: "greek",
      });

      expect(resDefault).toEqual(resExplicit);
    });
  });

  describe("Empty Matrix & Edge Cases", () => {
    it("handles empty matrix [] in direct invocation", () => {
      const result = matrixToNumericalGrid([]);

      expect(result.grid).toEqual([]);
      expect(result.rowSums).toEqual([]);
      expect(result.colSums).toEqual([]);
      expect(result.mainDiagonalSum).toBe(0);
      expect(result.antiDiagonalSum).toBe(0);
      expect(result.totalSum).toBe(0);
    });

    it("handles empty matrix [] in parameter object invocation", () => {
      const result = matrixToNumericalGrid({ matrix: [] });

      expect(result.grid).toEqual([]);
      expect(result.rowSums).toEqual([]);
      expect(result.colSums).toEqual([]);
      expect(result.mainDiagonalSum).toBe(0);
      expect(result.antiDiagonalSum).toBe(0);
      expect(result.totalSum).toBe(0);
    });

    it("handles 1x1 scalar Greek matrix", () => {
      const matrix: readonly (readonly string[])[] = [["Ω"]];
      const result = matrixToNumericalGrid(matrix, "greek");

      expect(result.grid).toEqual([[800]]);
      expect(result.rowSums).toEqual([800]);
      expect(result.colSums).toEqual([800]);
      expect(result.mainDiagonalSum).toBe(800);
      expect(result.antiDiagonalSum).toBe(800);
      expect(result.totalSum).toBe(800);
    });

    it("handles 1x1 scalar Hebrew matrix", () => {
      const matrix: readonly (readonly string[])[] = [["ץ"]];
      const result = matrixToNumericalGrid(matrix, "hebrew");

      expect(result.grid).toEqual([[900]]);
      expect(result.rowSums).toEqual([900]);
      expect(result.colSums).toEqual([900]);
      expect(result.mainDiagonalSum).toBe(900);
      expect(result.antiDiagonalSum).toBe(900);
      expect(result.totalSum).toBe(900);
    });

    it("handles 2x2 Greek matrix", () => {
      const matrix = [
        ["Α", "Β"],
        ["Γ", "Δ"],
      ];
      const result = matrixToNumericalGrid(matrix, "greek");

      expect(result.grid).toEqual([
        [1, 2],
        [3, 4],
      ]);
      expect(result.rowSums).toEqual([3, 7]);
      expect(result.colSums).toEqual([4, 6]);
      expect(result.mainDiagonalSum).toBe(5); // 1 + 4
      expect(result.antiDiagonalSum).toBe(5); // 2 + 3
      expect(result.totalSum).toBe(10);
    });

    it("maps unrecognized/non-alphabetic characters to 0", () => {
      const matrix = [
        [" ", "!"],
        ["?", "0"],
      ];
      const result = matrixToNumericalGrid(matrix, "greek");

      expect(result.grid).toEqual([
        [0, 0],
        [0, 0],
      ]);
      expect(result.totalSum).toBe(0);
      expect(result.mainDiagonalSum).toBe(0);
      expect(result.antiDiagonalSum).toBe(0);
    });

    it("maps lowercase Greek letters to their canonical isopsephy values", () => {
      const matrix = [
        ["α", "β"],
        ["γ", "δ"],
      ];
      const result = matrixToNumericalGrid(matrix, "greek");

      expect(result.grid).toEqual([
        [1, 2],
        [3, 4],
      ]);
      expect(result.totalSum).toBe(10);
    });
  });

  describe("Hebrew Mispar Gadol Full Alphabet Coverage", () => {
    it("accurately values all 22 standard Hebrew letters plus 5 sofit letters", () => {
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["א"]).toBe(1);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["ב"]).toBe(2);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["ג"]).toBe(3);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["ד"]).toBe(4);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["ה"]).toBe(5);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["ו"]).toBe(6);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["ז"]).toBe(7);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["ח"]).toBe(8);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["ט"]).toBe(9);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["י"]).toBe(10);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["כ"]).toBe(20);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["ל"]).toBe(30);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["מ"]).toBe(40);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["נ"]).toBe(50);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["ס"]).toBe(60);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["ע"]).toBe(70);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["פ"]).toBe(80);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["צ"]).toBe(90);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["ק"]).toBe(100);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["ר"]).toBe(200);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["ש"]).toBe(300);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["ת"]).toBe(400);
      // Sofit letters (Final forms):
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["ך"]).toBe(500);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["ם"]).toBe(600);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["ן"]).toBe(700);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["ף"]).toBe(800);
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["ץ"]).toBe(900);
    });
  });

  describe("Immutability & Purity", () => {
    it("does not mutate the input matrix", () => {
      const input = [
        ["Μ", "Ε"],
        ["Τ", "Α"],
      ];
      const copy = [
        ["Μ", "Ε"],
        ["Τ", "Α"],
      ];

      matrixToNumericalGrid(input, "greek");

      expect(input).toEqual(copy);
    });

    it("accepts frozen deep read-only parameter objects", () => {
      const frozenParams: Readonly<MatrixToNumericalGridParams> = Object.freeze({
        matrix: Object.freeze([
          Object.freeze(["Μ", "Ε"]),
          Object.freeze(["Τ", "Α"]),
        ]),
        language: "greek" as const,
      });

      expect(() => matrixToNumericalGrid(frozenParams)).not.toThrow();
    });

    it("returns fresh immutable arrays that cannot mutate previous results", () => {
      const result1 = matrixToNumericalGrid(LINE_2_GREEK_G, "greek");
      const result2 = matrixToNumericalGrid(LINE_2_GREEK_G, "greek");

      expect(result1.grid).toEqual(result2.grid);
      expect(result1.grid).not.toBe(result2.grid);
      expect(result1.rowSums).not.toBe(result2.rowSums);
      expect(result1.colSums).not.toBe(result2.colSums);
    });
  });

  describe("Validation & Error Handling", () => {
    it("throws TypeError for non-array and non-object inputs", () => {
      expect(() => matrixToNumericalGrid("invalid" as unknown as readonly (readonly string[])[])).toThrow(TypeError);
      expect(() => matrixToNumericalGrid(123 as unknown as readonly (readonly string[])[])).toThrow(TypeError);
      expect(() => matrixToNumericalGrid(null as unknown as readonly (readonly string[])[])).toThrow(TypeError);
    });

    it("throws TypeError when row is not an array", () => {
      const ragged = ["not an array"] as unknown as readonly (readonly string[])[];
      expect(() => matrixToNumericalGrid(ragged)).toThrow(TypeError);
    });

    it("throws TypeError when cell is not a string", () => {
      const badCells = [[123]] as unknown as readonly (readonly string[])[];
      expect(() => matrixToNumericalGrid(badCells)).toThrow(TypeError);
    });

    it("throws TypeError for invalid language option", () => {
      expect(() =>
        matrixToNumericalGrid(LINE_2_GREEK_G, "latin" as unknown as "greek")
      ).toThrow(TypeError);
    });

    it("throws Error for non-square or ragged matrices", () => {
      const nonSquare = [
        ["Α", "Β", "Γ"],
        ["Δ", "Ε", "Ζ"],
      ];
      expect(() => matrixToNumericalGrid(nonSquare)).toThrow();
    });
  });
});
