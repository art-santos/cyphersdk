import { describe, it, expect } from "bun:test";
import { permutationExchange } from "./permutation-exchange.ts";
import type {
  PermutationExchangeAxis,
  PermutationExchangeParams,
  PermutationExchangeResult,
} from "./permutation-exchange.types.ts";
import type { Matrix2D } from "../matrix-multiply/matrix-multiply.types.ts";
import { matrixMultiply } from "../matrix-multiply/matrix-multiply.ts";
import { bilinearSum } from "../bilinear-sum/bilinear-sum.ts";
import { traceOperator } from "../trace-operator/trace-operator.ts";
import { antitraceOperator } from "../antitrace-operator/antitrace-operator.ts";
import { CANONICAL_KEYSTONE_NUMERICAL_GRID } from "../../keystone/index.ts";

/**
 * Pure helper to construct an n x n exchange (anti-diagonal permutation) matrix J_n:
 * (J_n)_{i, j} = 1 if i + j = n - 1, else 0.
 */
function createExchangeMatrix(n: number): Matrix2D<number> {
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => (r + c === n - 1 ? 1 : 0))
  );
}

/**
 * Pure helper to construct an n x n identity matrix I_n.
 */
function createIdentityMatrix(n: number): Matrix2D<number> {
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => (r === c ? 1 : 0))
  );
}

describe("permutationExchange component (Exchange Matrix J_n Operator)", () => {
  /**
   * Canonical Greek Plaintext Matrix G (Revelation 22:21 Line 2):
   * Row 0: [ 40,   5, 300,  1 ]  (Μ, Ε, Τ, Α)
   * Row 1: [ 300, 800,  50,  1 ]  (Τ, Ω, Ν, Α)
   * Row 2: [   3,  10, 800, 50 ]  (Γ, Ι, Ω, Ν)
   * Row 3: [   1,  40,   8, 50 ]  (Α, Μ, Η, Ν)
   */
  const G: Matrix2D<number> = [
    [40, 5, 300, 1],
    [300, 800, 50, 1],
    [3, 10, 800, 50],
    [1, 40, 8, 50],
  ];

  /**
   * Canonical Hebrew Keystone Matrix H (Reflected Atbash Matrix, Mispar Gadol values):
   * Row 0: [ 800,   7, 400,  50 ]  (ף, ז, ת, נ)
   * Row 1: [ 800,  40,   1,   7 ]  (ף, מ, א, ז)
   * Row 2: [  40,   1,  80, 600 ]  (מ, א, פ, ם)
   * Row 3: [  40, 200,  50, 800 ]  (מ, ר, נ, ף)
   */
  const H: Matrix2D<number> = [
    [800, 7, 400, 50],
    [800, 40, 1, 7],
    [40, 1, 80, 600],
    [40, 200, 50, 800],
  ];

  /**
   * Greek Alpha-Omega Atbash Matrix A (prior to horizontal reflection):
   * Row 0: [  50, 400,   7, 800 ]  (Ν, Υ, Ζ, Ω)
   * Row 1: [   7,   1,  40, 800 ]  (Ζ, Α, Μ, Ω)
   * Row 2: [ 600,  80,   1,  40 ]  (Χ, Π, Α, Μ)
   * Row 3: [ 800,  50, 200,  40 ]  (Ω, Ν, Σ, Μ)
   *
   * Invariant Law: H · J_4 = A. Horizontal reflection maps H directly to A.
   */
  const A: Matrix2D<number> = [
    [50, 400, 7, 800],
    [7, 1, 40, 800],
    [600, 80, 1, 40],
    [800, 50, 200, 40],
  ];

  describe("Canonical 4x4 Keystone Matrix & Greek Grid Reflections", () => {
    it("performs horizontal reflection on Hebrew Matrix H producing Greek Atbash A via M · J_4", () => {
      const result: PermutationExchangeResult = permutationExchange({
        matrix: H,
        axis: "horizontal",
      });

      expect(result).toEqual(A);
      expect(result).toEqual([
        [50, 400, 7, 800],
        [7, 1, 40, 800],
        [600, 80, 1, 40],
        [800, 50, 200, 40],
      ]);
    });

    it("performs vertical flip on Hebrew Matrix H via J_4 · M", () => {
      const result: PermutationExchangeResult = permutationExchange({
        matrix: H,
        axis: "vertical",
      });

      // Rows are inverted: Row 3 -> Row 0, Row 2 -> Row 1, etc.
      expect(result).toEqual([
        [40, 200, 50, 800],
        [40, 1, 80, 600],
        [800, 40, 1, 7],
        [800, 7, 400, 50],
      ]);
    });

    it("performs both (180° rotation) on Hebrew Matrix H via J_4 · M · J_4", () => {
      const result: PermutationExchangeResult = permutationExchange({
        matrix: H,
        axis: "both",
      });

      // Centrosymmetric reversal: (r, c) -> (3 - r, 3 - c)
      expect(result).toEqual([
        [800, 50, 200, 40],
        [600, 80, 1, 40],
        [7, 1, 40, 800],
        [50, 400, 7, 800],
      ]);
    });

    it("operates identically on CANONICAL_KEYSTONE_NUMERICAL_GRID constant", () => {
      const horiz = permutationExchange({
        matrix: CANONICAL_KEYSTONE_NUMERICAL_GRID,
        axis: "horizontal",
      });
      const vert = permutationExchange({
        matrix: CANONICAL_KEYSTONE_NUMERICAL_GRID,
        axis: "vertical",
      });
      const both = permutationExchange({
        matrix: CANONICAL_KEYSTONE_NUMERICAL_GRID,
        axis: "both",
      });

      expect(horiz).toEqual(A);
      expect(vert).toEqual([
        [40, 200, 50, 800],
        [40, 1, 80, 600],
        [800, 40, 1, 7],
        [800, 7, 400, 50],
      ]);
      expect(both).toEqual([
        [800, 50, 200, 40],
        [600, 80, 1, 40],
        [7, 1, 40, 800],
        [50, 400, 7, 800],
      ]);
    });

    it("performs horizontal reflection on Greek Plaintext G via G · J_4", () => {
      const result = permutationExchange({ matrix: G, axis: "horizontal" });

      expect(result).toEqual([
        [1, 300, 5, 40],
        [1, 50, 800, 300],
        [50, 800, 10, 3],
        [50, 8, 40, 1],
      ]);
    });

    it("performs vertical flip on Greek Plaintext G via J_4 · G", () => {
      const result = permutationExchange({ matrix: G, axis: "vertical" });

      expect(result).toEqual([
        [1, 40, 8, 50],
        [3, 10, 800, 50],
        [300, 800, 50, 1],
        [40, 5, 300, 1],
      ]);
    });

    it("performs both (180° rotation) on Greek Plaintext G via J_4 · G · J_4", () => {
      const result = permutationExchange({ matrix: G, axis: "both" });

      expect(result).toEqual([
        [50, 8, 40, 1],
        [50, 800, 10, 3],
        [1, 50, 800, 300],
        [1, 300, 5, 40],
      ]);
    });
  });

  describe("Strict Matrix Multiplication Paradigm Equivalence", () => {
    const J4 = createExchangeMatrix(4);

    it("asserts horizontal reflection strictly equals matrixMultiply(M, J_4)", () => {
      const expected = matrixMultiply({ a: H, b: J4 });
      const actual = permutationExchange({ matrix: H, axis: "horizontal" });

      expect(actual).toEqual(expected);
    });

    it("asserts vertical flip strictly equals matrixMultiply(J_4, M)", () => {
      const expected = matrixMultiply({ a: J4, b: H });
      const actual = permutationExchange({ matrix: H, axis: "vertical" });

      expect(actual).toEqual(expected);
    });

    it("asserts both strictly equals matrixMultiply(matrixMultiply(J_4, M), J_4)", () => {
      const expected = matrixMultiply({
        a: matrixMultiply({ a: J4, b: H }),
        b: J4,
      });
      const actual = permutationExchange({ matrix: H, axis: "both" });

      expect(actual).toEqual(expected);
    });

    it("verifies matrix multiplication equivalence for 3x3 square matrix", () => {
      const M3: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ];
      const J3 = createExchangeMatrix(3);

      const horizExpected = matrixMultiply({ a: M3, b: J3 });
      const vertExpected = matrixMultiply({ a: J3, b: M3 });
      const bothExpected = matrixMultiply({
        a: matrixMultiply({ a: J3, b: M3 }),
        b: J3,
      });

      expect(permutationExchange({ matrix: M3, axis: "horizontal" })).toEqual(horizExpected);
      expect(permutationExchange({ matrix: M3, axis: "vertical" })).toEqual(vertExpected);
      expect(permutationExchange({ matrix: M3, axis: "both" })).toEqual(bothExpected);
    });

    it("verifies matrix multiplication equivalence for rectangular 2x3 matrix with J_2 and J_3", () => {
      const M2x3: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      const J2 = createExchangeMatrix(2);
      const J3 = createExchangeMatrix(3);

      // Horizontal: M_{2x3} · J_3
      const horizExpected = matrixMultiply({ a: M2x3, b: J3 });
      expect(permutationExchange({ matrix: M2x3, axis: "horizontal" })).toEqual(horizExpected);
      expect(horizExpected).toEqual([
        [3, 2, 1],
        [6, 5, 4],
      ]);

      // Vertical: J_2 · M_{2x3}
      const vertExpected = matrixMultiply({ a: J2, b: M2x3 });
      expect(permutationExchange({ matrix: M2x3, axis: "vertical" })).toEqual(vertExpected);
      expect(vertExpected).toEqual([
        [4, 5, 6],
        [1, 2, 3],
      ]);

      // Both: J_2 · M_{2x3} · J_3
      const bothExpected = matrixMultiply({
        a: matrixMultiply({ a: J2, b: M2x3 }),
        b: J3,
      });
      expect(permutationExchange({ matrix: M2x3, axis: "both" })).toEqual(bothExpected);
      expect(bothExpected).toEqual([
        [6, 5, 4],
        [3, 2, 1],
      ]);
    });

    it("verifies matrix multiplication equivalence for rectangular 3x2 matrix with J_3 and J_2", () => {
      const M3x2: Matrix2D<number> = [
        [10, 20],
        [30, 40],
        [50, 60],
      ];
      const J3 = createExchangeMatrix(3);
      const J2 = createExchangeMatrix(2);

      const horizExpected = matrixMultiply({ a: M3x2, b: J2 });
      const vertExpected = matrixMultiply({ a: J3, b: M3x2 });
      const bothExpected = matrixMultiply({
        a: matrixMultiply({ a: J3, b: M3x2 }),
        b: J2,
      });

      expect(permutationExchange({ matrix: M3x2, axis: "horizontal" })).toEqual(horizExpected);
      expect(permutationExchange({ matrix: M3x2, axis: "vertical" })).toEqual(vertExpected);
      expect(permutationExchange({ matrix: M3x2, axis: "both" })).toEqual(bothExpected);
    });
  });

  describe("Involutory Properties & Group Symmetry (J_n^2 = I_n, Klein Four-Group)", () => {
    it("asserts horizontal reflection is self-inverse (involutory: J_n^2 = I_n)", () => {
      const once = permutationExchange({ matrix: H, axis: "horizontal" });
      const twice = permutationExchange({ matrix: once, axis: "horizontal" });

      expect(twice).toEqual(H);
    });

    it("asserts vertical flip is self-inverse (involutory: J_m^2 = I_m)", () => {
      const once = permutationExchange({ matrix: H, axis: "vertical" });
      const twice = permutationExchange({ matrix: once, axis: "vertical" });

      expect(twice).toEqual(H);
    });

    it("asserts both (180° rotation) is self-inverse (involutory)", () => {
      const once = permutationExchange({ matrix: H, axis: "both" });
      const twice = permutationExchange({ matrix: once, axis: "both" });

      expect(twice).toEqual(H);
    });

    it("asserts commutativity of orthogonal reflections: horizontal o vertical = vertical o horizontal = both", () => {
      const horizThenVert = permutationExchange({
        matrix: permutationExchange({ matrix: H, axis: "horizontal" }),
        axis: "vertical",
      });
      const vertThenHoriz = permutationExchange({
        matrix: permutationExchange({ matrix: H, axis: "vertical" }),
        axis: "horizontal",
      });
      const bothDirect = permutationExchange({ matrix: H, axis: "both" });

      expect(horizThenVert).toEqual(bothDirect);
      expect(vertThenHoriz).toEqual(bothDirect);
      expect(horizThenVert).toEqual(vertThenHoriz);
    });

    it("verifies J_4 · J_4 = I_4 via matrix multiplication", () => {
      const J4 = createExchangeMatrix(4);
      const I4 = createIdentityMatrix(4);
      const J4Squared = matrixMultiply({ a: J4, b: J4 });

      expect(J4Squared).toEqual(I4);
    });
  });

  describe("Invariant Conservation Under All Permutations", () => {
    it("conserves Grand Total Bilinear Sum 1^T M 1 = 3916 across all permutations of Hebrew matrix H", () => {
      const baseSum = bilinearSum({ matrix: H }).total;
      expect(baseSum).toBe(3916);

      const horizResult = permutationExchange({ matrix: H, axis: "horizontal" });
      const vertResult = permutationExchange({ matrix: H, axis: "vertical" });
      const bothResult = permutationExchange({ matrix: H, axis: "both" });

      expect(bilinearSum({ matrix: horizResult }).total).toBe(3916);
      expect(bilinearSum({ matrix: vertResult }).total).toBe(3916);
      expect(bilinearSum({ matrix: bothResult }).total).toBe(3916);
    });

    it("conserves Grand Total Bilinear Sum on Greek Plaintext G (sum = 2459) across all permutations", () => {
      const baseSum = bilinearSum({ matrix: G }).total;
      expect(baseSum).toBe(2459);

      const horizResult = permutationExchange({ matrix: G, axis: "horizontal" });
      const vertResult = permutationExchange({ matrix: G, axis: "vertical" });
      const bothResult = permutationExchange({ matrix: G, axis: "both" });

      expect(bilinearSum({ matrix: horizResult }).total).toBe(2459);
      expect(bilinearSum({ matrix: vertResult }).total).toBe(2459);
      expect(bilinearSum({ matrix: bothResult }).total).toBe(2459);
    });

    it("conserves Corner Sum 1690 across all permutations for 4x4 Keystone Matrix", () => {
      const cornerSum = (m: Matrix2D<number>): number => {
        const lastRow = m.length - 1;
        const lastCol = m[0]!.length - 1;
        return m[0]![0]! + m[0]![lastCol]! + m[lastRow]![0]! + m[lastRow]![lastCol]!;
      };

      // Invariant Corner Sum: 800 + 50 + 40 + 800 = 1690
      expect(cornerSum(H)).toBe(1690);

      const horiz = permutationExchange({ matrix: H, axis: "horizontal" });
      const vert = permutationExchange({ matrix: H, axis: "vertical" });
      const both = permutationExchange({ matrix: H, axis: "both" });

      expect(cornerSum(horiz)).toBe(1690);
      expect(cornerSum(vert)).toBe(1690);
      expect(cornerSum(both)).toBe(1690);
    });

    it("verifies row and column sum permutation laws under horizontal reflection", () => {
      const baseSums = bilinearSum({ matrix: H });
      const horiz = permutationExchange({ matrix: H, axis: "horizontal" });
      const horizSums = bilinearSum({ matrix: horiz });

      // Horizontal reflection preserves row sums exactly
      expect(horizSums.rowSums).toEqual(baseSums.rowSums);
      expect(horizSums.rowSums).toEqual([1257, 848, 721, 1090]);

      // Horizontal reflection reverses column sums
      expect(horizSums.colSums).toEqual([...baseSums.colSums].reverse());
      expect(horizSums.colSums).toEqual([1457, 531, 248, 1680]);
    });

    it("verifies row and column sum permutation laws under vertical flip", () => {
      const baseSums = bilinearSum({ matrix: H });
      const vert = permutationExchange({ matrix: H, axis: "vertical" });
      const vertSums = bilinearSum({ matrix: vert });

      // Vertical flip reverses row sums
      expect(vertSums.rowSums).toEqual([...baseSums.rowSums].reverse());
      expect(vertSums.rowSums).toEqual([1090, 721, 848, 1257]);

      // Vertical flip preserves column sums exactly
      expect(vertSums.colSums).toEqual(baseSums.colSums);
      expect(vertSums.colSums).toEqual([1680, 248, 531, 1457]);
    });

    it("verifies row and column sum permutation laws under both (180° rotation)", () => {
      const baseSums = bilinearSum({ matrix: H });
      const both = permutationExchange({ matrix: H, axis: "both" });
      const bothSums = bilinearSum({ matrix: both });

      // Both reverses row sums and reverses column sums
      expect(bothSums.rowSums).toEqual([...baseSums.rowSums].reverse());
      expect(bothSums.colSums).toEqual([...baseSums.colSums].reverse());
    });

    it("demonstrates Trace and Anti-Trace duality: AntiTr(M) = Tr(M · J_4) = 92", () => {
      const originalTrace = traceOperator({ matrix: H }).trace; // 1720
      const originalAntiTrace = antitraceOperator({ matrix: H }).antitrace; // 92

      const horiz = permutationExchange({ matrix: H, axis: "horizontal" });
      const vert = permutationExchange({ matrix: H, axis: "vertical" });
      const both = permutationExchange({ matrix: H, axis: "both" });

      // Horizontal reflection exchanges main diagonal and anti-diagonal
      expect(traceOperator({ matrix: horiz }).trace).toBe(originalAntiTrace); // 92
      expect(antitraceOperator({ matrix: horiz }).antitrace).toBe(originalTrace); // 1720

      // Vertical flip also exchanges main diagonal and anti-diagonal
      expect(traceOperator({ matrix: vert }).trace).toBe(originalAntiTrace); // 92
      expect(antitraceOperator({ matrix: vert }).antitrace).toBe(originalTrace); // 1720

      // 180° rotation preserves main diagonal trace and anti-diagonal trace
      expect(traceOperator({ matrix: both }).trace).toBe(originalTrace); // 1720
      expect(antitraceOperator({ matrix: both }).antitrace).toBe(originalAntiTrace); // 92
    });
  });

  describe("Special Matrices & Fixed Points", () => {
    it("transforms Identity Matrix I_4 to Exchange Matrix J_4 under horizontal and vertical reflection", () => {
      const I4 = createIdentityMatrix(4);
      const J4 = createExchangeMatrix(4);

      expect(permutationExchange({ matrix: I4, axis: "horizontal" })).toEqual(J4);
      expect(permutationExchange({ matrix: I4, axis: "vertical" })).toEqual(J4);
      expect(permutationExchange({ matrix: I4, axis: "both" })).toEqual(I4);
    });

    it("transforms Exchange Matrix J_4 to Identity Matrix I_4 under horizontal and vertical reflection", () => {
      const I4 = createIdentityMatrix(4);
      const J4 = createExchangeMatrix(4);

      expect(permutationExchange({ matrix: J4, axis: "horizontal" })).toEqual(I4);
      expect(permutationExchange({ matrix: J4, axis: "vertical" })).toEqual(I4);
      expect(permutationExchange({ matrix: J4, axis: "both" })).toEqual(J4);
    });

    it("preserves centrosymmetric matrices under both (180° rotation)", () => {
      const centro3x3: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 4],
        [3, 2, 1],
      ];
      const result = permutationExchange({ matrix: centro3x3, axis: "both" });

      expect(result).toEqual(centro3x3);
    });

    it("preserves horizontally symmetric matrices (row palindromes) under horizontal reflection", () => {
      const horizSym: Matrix2D<number> = [
        [1, 2, 2, 1],
        [3, 4, 4, 3],
        [5, 6, 6, 5],
      ];
      const result = permutationExchange({ matrix: horizSym, axis: "horizontal" });

      expect(result).toEqual(horizSym);
    });

    it("preserves vertically symmetric matrices (column palindromes) under vertical flip", () => {
      const vertSym: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
        [4, 5, 6],
        [1, 2, 3],
      ];
      const result = permutationExchange({ matrix: vertSym, axis: "vertical" });

      expect(result).toEqual(vertSym);
    });

    it("preserves constant uniform matrix under all reflections", () => {
      const uniform: Matrix2D<number> = [
        [7, 7, 7],
        [7, 7, 7],
        [7, 7, 7],
      ];

      expect(permutationExchange({ matrix: uniform, axis: "horizontal" })).toEqual(uniform);
      expect(permutationExchange({ matrix: uniform, axis: "vertical" })).toEqual(uniform);
      expect(permutationExchange({ matrix: uniform, axis: "both" })).toEqual(uniform);
    });
  });

  describe("Arbitrary Dimensions & Non-Square Rectangular Matrices", () => {
    it("handles 1x1 scalar matrix invariantly across all axes", () => {
      const m1: Matrix2D<number> = [[42]];

      expect(permutationExchange({ matrix: m1, axis: "horizontal" })).toEqual([[42]]);
      expect(permutationExchange({ matrix: m1, axis: "vertical" })).toEqual([[42]]);
      expect(permutationExchange({ matrix: m1, axis: "both" })).toEqual([[42]]);
    });

    it("handles 1x1 negative scalar matrix", () => {
      const m1: Matrix2D<number> = [[-999]];

      expect(permutationExchange({ matrix: m1, axis: "horizontal" })).toEqual([[-999]]);
      expect(permutationExchange({ matrix: m1, axis: "vertical" })).toEqual([[-999]]);
      expect(permutationExchange({ matrix: m1, axis: "both" })).toEqual([[-999]]);
    });

    it("handles rectangular 2x3 matrix properly across all axes", () => {
      const m2x3: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
      ];

      const horiz = permutationExchange({ matrix: m2x3, axis: "horizontal" });
      expect(horiz).toEqual([
        [3, 2, 1],
        [6, 5, 4],
      ]);
      expect(horiz.length).toBe(2);
      expect(horiz[0]!.length).toBe(3);

      const vert = permutationExchange({ matrix: m2x3, axis: "vertical" });
      expect(vert).toEqual([
        [4, 5, 6],
        [1, 2, 3],
      ]);
      expect(vert.length).toBe(2);
      expect(vert[0]!.length).toBe(3);

      const both = permutationExchange({ matrix: m2x3, axis: "both" });
      expect(both).toEqual([
        [6, 5, 4],
        [3, 2, 1],
      ]);
      expect(both.length).toBe(2);
      expect(both[0]!.length).toBe(3);
    });

    it("handles rectangular 3x2 matrix properly across all axes", () => {
      const m3x2: Matrix2D<number> = [
        [10, 20],
        [30, 40],
        [50, 60],
      ];

      const horiz = permutationExchange({ matrix: m3x2, axis: "horizontal" });
      expect(horiz).toEqual([
        [20, 10],
        [40, 30],
        [60, 50],
      ]);
      expect(horiz.length).toBe(3);
      expect(horiz[0]!.length).toBe(2);

      const vert = permutationExchange({ matrix: m3x2, axis: "vertical" });
      expect(vert).toEqual([
        [50, 60],
        [30, 40],
        [10, 20],
      ]);
      expect(vert.length).toBe(3);
      expect(vert[0]!.length).toBe(2);

      const both = permutationExchange({ matrix: m3x2, axis: "both" });
      expect(both).toEqual([
        [60, 50],
        [40, 30],
        [20, 10],
      ]);
      expect(both.length).toBe(3);
      expect(both[0]!.length).toBe(2);
    });

    it("handles 1x4 row vector matrix", () => {
      const rowVec: Matrix2D<number> = [[10, 20, 30, 40]];

      expect(permutationExchange({ matrix: rowVec, axis: "horizontal" })).toEqual([
        [40, 30, 20, 10],
      ]);
      expect(permutationExchange({ matrix: rowVec, axis: "vertical" })).toEqual([
        [10, 20, 30, 40],
      ]);
      expect(permutationExchange({ matrix: rowVec, axis: "both" })).toEqual([
        [40, 30, 20, 10],
      ]);
    });

    it("handles 4x1 column vector matrix", () => {
      const colVec: Matrix2D<number> = [[10], [20], [30], [40]];

      expect(permutationExchange({ matrix: colVec, axis: "horizontal" })).toEqual([
        [10],
        [20],
        [30],
        [40],
      ]);
      expect(permutationExchange({ matrix: colVec, axis: "vertical" })).toEqual([
        [40],
        [30],
        [20],
        [10],
      ]);
      expect(permutationExchange({ matrix: colVec, axis: "both" })).toEqual([
        [40],
        [30],
        [20],
        [10],
      ]);
    });
  });

  describe("Boundary Cases & Empty Matrices", () => {
    it("handles empty matrix [] safely across all axes", () => {
      expect(permutationExchange({ matrix: [], axis: "horizontal" })).toEqual([]);
      expect(permutationExchange({ matrix: [], axis: "vertical" })).toEqual([]);
      expect(permutationExchange({ matrix: [], axis: "both" })).toEqual([]);
    });

    it("handles 1x0 empty matrix [[]] safely across all axes", () => {
      expect(permutationExchange({ matrix: [[]], axis: "horizontal" })).toEqual([[]]);
      expect(permutationExchange({ matrix: [[]], axis: "vertical" })).toEqual([[]]);
      expect(permutationExchange({ matrix: [[]], axis: "both" })).toEqual([[]]);
    });

    it("handles 2x0 matrix [[], []] safely across all axes", () => {
      expect(permutationExchange({ matrix: [[], []], axis: "horizontal" })).toEqual([[], []]);
      expect(permutationExchange({ matrix: [[], []], axis: "vertical" })).toEqual([[], []]);
      expect(permutationExchange({ matrix: [[], []], axis: "both" })).toEqual([[], []]);
    });
  });

  describe("Numeric Data Types (Signed, Floating Point, Zero)", () => {
    it("handles negative integers accurately", () => {
      const negMatrix: Matrix2D<number> = [
        [-1, -2],
        [-3, -4],
      ];

      expect(permutationExchange({ matrix: negMatrix, axis: "horizontal" })).toEqual([
        [-2, -1],
        [-4, -3],
      ]);
      expect(permutationExchange({ matrix: negMatrix, axis: "vertical" })).toEqual([
        [-3, -4],
        [-1, -2],
      ]);
      expect(permutationExchange({ matrix: negMatrix, axis: "both" })).toEqual([
        [-4, -3],
        [-2, -1],
      ]);
    });

    it("handles floating point values accurately", () => {
      const floatMatrix: Matrix2D<number> = [
        [1.5, -2.75],
        [3.125, 4.875],
      ];

      expect(permutationExchange({ matrix: floatMatrix, axis: "horizontal" })).toEqual([
        [-2.75, 1.5],
        [4.875, 3.125],
      ]);
      expect(permutationExchange({ matrix: floatMatrix, axis: "vertical" })).toEqual([
        [3.125, 4.875],
        [1.5, -2.75],
      ]);
      expect(permutationExchange({ matrix: floatMatrix, axis: "both" })).toEqual([
        [4.875, 3.125],
        [-2.75, 1.5],
      ]);
    });

    it("handles zero matrices", () => {
      const zeroMatrix: Matrix2D<number> = [
        [0, 0, 0],
        [0, 0, 0],
      ];

      expect(permutationExchange({ matrix: zeroMatrix, axis: "horizontal" })).toEqual([
        [0, 0, 0],
        [0, 0, 0],
      ]);
      expect(permutationExchange({ matrix: zeroMatrix, axis: "vertical" })).toEqual([
        [0, 0, 0],
        [0, 0, 0],
      ]);
      expect(permutationExchange({ matrix: zeroMatrix, axis: "both" })).toEqual([
        [0, 0, 0],
        [0, 0, 0],
      ]);
    });
  });

  describe("Immutability & Reference Protection", () => {
    it("asserts input matrix is never mutated during horizontal reflection", () => {
      const snapshot: Matrix2D<number> = [
        [800, 7, 400, 50],
        [800, 40, 1, 7],
        [40, 1, 80, 600],
        [40, 200, 50, 800],
      ];
      const input: Matrix2D<number> = snapshot.map(row => [...row]);

      permutationExchange({ matrix: input, axis: "horizontal" });

      expect(input).toEqual(snapshot);
    });

    it("asserts input matrix is never mutated during vertical flip", () => {
      const snapshot: Matrix2D<number> = [
        [800, 7, 400, 50],
        [800, 40, 1, 7],
        [40, 1, 80, 600],
        [40, 200, 50, 800],
      ];
      const input: Matrix2D<number> = snapshot.map(row => [...row]);

      permutationExchange({ matrix: input, axis: "vertical" });

      expect(input).toEqual(snapshot);
    });

    it("asserts input matrix is never mutated during both reflection", () => {
      const snapshot: Matrix2D<number> = [
        [800, 7, 400, 50],
        [800, 40, 1, 7],
        [40, 1, 80, 600],
        [40, 200, 50, 800],
      ];
      const input: Matrix2D<number> = snapshot.map(row => [...row]);

      permutationExchange({ matrix: input, axis: "both" });

      expect(input).toEqual(snapshot);
    });

    it("operates without error on deeply frozen input matrices", () => {
      const frozenMatrix: Matrix2D<number> = Object.freeze([
        Object.freeze([1, 2, 3]),
        Object.freeze([4, 5, 6]),
      ]);

      expect(() =>
        permutationExchange({ matrix: frozenMatrix, axis: "horizontal" })
      ).not.toThrow();
      expect(() =>
        permutationExchange({ matrix: frozenMatrix, axis: "vertical" })
      ).not.toThrow();
      expect(() =>
        permutationExchange({ matrix: frozenMatrix, axis: "both" })
      ).not.toThrow();
    });

    it("returns fresh array references distinct from input matrix and its rows", () => {
      const input: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];

      const result = permutationExchange({ matrix: input, axis: "horizontal" });

      expect(result).not.toBe(input);
      expect(result[0]).not.toBe(input[0]);
      expect(result[1]).not.toBe(input[1]);
    });

    it("modifying output matrix does not affect original input matrix", () => {
      const input: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];

      const result = permutationExchange({ matrix: input, axis: "horizontal" });
      (result as number[][])[0]![0] = 999999;

      expect(input[0]![0]).toBe(1);
    });
  });

  describe("Validation & Robust Error Handling", () => {
    it("throws an error when matrix is ragged (rows have uneven column counts)", () => {
      const ragged: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5],
      ];

      expect(() =>
        permutationExchange({ matrix: ragged, axis: "horizontal" })
      ).toThrow(/ragged|column count|dimension mismatch/i);
      expect(() =>
        permutationExchange({ matrix: ragged, axis: "vertical" })
      ).toThrow(/ragged|column count|dimension mismatch/i);
      expect(() =>
        permutationExchange({ matrix: ragged, axis: "both" })
      ).toThrow(/ragged|column count|dimension mismatch/i);
    });

    it("throws an error when ragged row occurs at later index", () => {
      const ragged: Matrix2D<number> = [
        [1, 2],
        [3, 4],
        [5, 6, 7],
      ];

      expect(() =>
        permutationExchange({ matrix: ragged, axis: "horizontal" })
      ).toThrow(/ragged|column count|dimension mismatch/i);
    });

    it("throws an error when an invalid axis is passed", () => {
      const validMatrix: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];

      expect(() =>
        permutationExchange({
          matrix: validMatrix,
          axis: "diagonal" as unknown as PermutationExchangeAxis,
        })
      ).toThrow(/invalid axis/i);

      expect(() =>
        permutationExchange({
          matrix: validMatrix,
          axis: "" as unknown as PermutationExchangeAxis,
        })
      ).toThrow(/invalid axis/i);
    });
  });
});
