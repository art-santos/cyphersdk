import { describe, it, expect } from "bun:test";
import { antitraceOperator } from "./antitrace-operator.ts";
import type { AntiTraceParams, AntiTraceResult } from "./antitrace-operator.types.ts";
import type { Matrix2D } from "../matrix-multiply/matrix-multiply.types.ts";
import { CANONICAL_KEYSTONE_NUMERICAL_GRID } from "../../keystone/index.ts";

describe("antitraceOperator component (Anti-Diagonal Trace Invariant Tr(M · J))", () => {
  /**
   * Canonical Hebrew Keystone Matrix H (Mispar Gadol values):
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
   * Canonical Reflected Greek Plaintext Matrix D = G · J_4:
   * Row 0: [   1, 300,   5,  40 ]
   * Row 1: [   1,  50, 800, 300 ]
   * Row 2: [  50, 800,  10,   3 ]
   * Row 3: [  50,   8,  40,   1 ]
   */
  const D: Matrix2D<number> = [
    [1, 300, 5, 40],
    [1, 50, 800, 300],
    [50, 800, 10, 3],
    [50, 8, 40, 1],
  ];

  /**
   * Greek Alpha-Omega Atbash Matrix A (prior to horizontal reflection):
   * Row 0: [  50, 400,   7, 800 ]
   * Row 1: [   7,   1,  40, 800 ]
   * Row 2: [ 600,  80,   1,  40 ]
   * Row 3: [ 800,  50, 200,  40 ]
   */
  const A: Matrix2D<number> = [
    [50, 400, 7, 800],
    [7, 1, 40, 800],
    [600, 80, 1, 40],
    [800, 50, 200, 40],
  ];

  /**
   * Canonical Greek Plaintext Matrix G:
   * Row 0: [  40,   5, 300,   1 ]
   * Row 1: [ 300, 800,  50,   1 ]
   * Row 2: [   3,  10, 800,  50 ]
   * Row 3: [   1,  40,   8,  50 ]
   */
  const G: Matrix2D<number> = [
    [40, 5, 300, 1],
    [300, 800, 50, 1],
    [3, 10, 800, 50],
    [1, 40, 8, 50],
  ];

  /**
   * 4x4 Exchange Matrix J_4 (Anti-diagonal Identity):
   */
  const J4: Matrix2D<number> = [
    [0, 0, 0, 1],
    [0, 0, 1, 0],
    [0, 1, 0, 0],
    [1, 0, 0, 0],
  ];

  describe("Canonical Matrix Invariants", () => {
    it("computes exact Hebrew Keystone Anti-Diagonal Trace AntiTr(H) = 92 (letters נ-א-א-מ)", () => {
      const result: AntiTraceResult = antitraceOperator({ matrix: H });

      // Anti-diagonal: (0,3) נ:50 + (1,2) א:1 + (2,1) א:1 + (3,0) מ:40 = 92
      expect(result.antitrace).toBe(92);
      expect(result.antidiagonal).toEqual([50, 1, 1, 40]);
    });

    it("computes exact antitrace on CANONICAL_KEYSTONE_NUMERICAL_GRID constant (AntiTr = 92)", () => {
      const result: AntiTraceResult = antitraceOperator({ matrix: CANONICAL_KEYSTONE_NUMERICAL_GRID });

      expect(result.antitrace).toBe(92);
      expect(result.antidiagonal).toEqual([50, 1, 1, 40]);
    });

    it("computes exact Reflected Greek Matrix Anti-Diagonal Trace AntiTr(D) = 1690 (letters Μ-Ω-Ω-Ν)", () => {
      const result: AntiTraceResult = antitraceOperator({ matrix: D });

      // Anti-diagonal: (0,3) 40 + (1,2) 800 + (2,1) 800 + (3,0) 50 = 1690
      expect(result.antitrace).toBe(1690);
      expect(result.antidiagonal).toEqual([40, 800, 800, 50]);
    });

    it("computes exact Greek Atbash Anti-Diagonal Trace AntiTr(A) = 1720 (dual to Tr(H))", () => {
      const result: AntiTraceResult = antitraceOperator({ matrix: A });

      // Anti-diagonal: (0,3) 800 + (1,2) 40 + (2,1) 80 + (3,0) 800 = 1720
      expect(result.antitrace).toBe(1720);
      expect(result.antidiagonal).toEqual([800, 40, 80, 800]);
    });

    it("computes exact Greek Plaintext Anti-Diagonal Trace AntiTr(G) = 62", () => {
      const result: AntiTraceResult = antitraceOperator({ matrix: G });

      // Anti-diagonal: (0,3) 1 + (1,2) 50 + (2,1) 10 + (3,0) 1 = 62
      expect(result.antitrace).toBe(62);
      expect(result.antidiagonal).toEqual([1, 50, 10, 1]);
    });
  });

  describe("Exchange Matrix Equivalence: AntiTr(M) = Tr(M · J_n)", () => {
    it("asserts antitrace equals trace of (M · J_4) permutation exchange", () => {
      // Multiply H · J_4 manually
      const HJ4: Matrix2D<number> = H.map(row => [...row].reverse());
      // Main diagonal of (H · J_4) is [H03, H12, H21, H30] = [50, 1, 1, 40]
      const trHJ4 = HJ4.reduce((sum, row, i) => sum + row[i]!, 0);

      const result = antitraceOperator({ matrix: H });
      expect(result.antitrace).toBe(trHJ4);
      expect(result.antitrace).toBe(92);
    });

    it("computes antitrace of Exchange Matrix J_4 as n = 4", () => {
      const result = antitraceOperator({ matrix: J4 });

      expect(result.antitrace).toBe(4);
      expect(result.antidiagonal).toEqual([1, 1, 1, 1]);
    });

    it("computes antitrace of 4x4 Identity Matrix I_4 as 0", () => {
      const I4: Matrix2D<number> = [
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
      ];
      const result = antitraceOperator({ matrix: I4 });

      expect(result.antitrace).toBe(0);
      expect(result.antidiagonal).toEqual([0, 0, 0, 0]);
    });
  });

  describe("Arbitrary Square Matrices & Dimensions", () => {
    it("computes antitrace of 1x1 scalar matrix", () => {
      const m1: Matrix2D<number> = [[42]];
      const result = antitraceOperator({ matrix: m1 });

      expect(result.antitrace).toBe(42);
      expect(result.antidiagonal).toEqual([42]);
    });

    it("computes antitrace of 2x2 matrix", () => {
      const m2: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const result = antitraceOperator({ matrix: m2 });

      // Anti-diagonal: (0,1) 2 + (1,0) 3 = 5
      expect(result.antitrace).toBe(5);
      expect(result.antidiagonal).toEqual([2, 3]);
    });

    it("computes antitrace of 3x3 Identity matrix (odd dimension center element)", () => {
      const I3: Matrix2D<number> = [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ];
      const result = antitraceOperator({ matrix: I3 });

      // Anti-diagonal: (0,2) 0 + (1,1) 1 + (2,0) 0 = 1
      expect(result.antitrace).toBe(1);
      expect(result.antidiagonal).toEqual([0, 1, 0]);
    });

    it("computes antitrace of 3x3 consecutive integer matrix", () => {
      const m3: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ];
      const result = antitraceOperator({ matrix: m3 });

      // Anti-diagonal: 3 + 5 + 7 = 15
      expect(result.antitrace).toBe(15);
      expect(result.antidiagonal).toEqual([3, 5, 7]);
    });

    it("computes antitrace with negative and floating point values", () => {
      const m: Matrix2D<number> = [
        [1.5, -7.5],
        [12.5, 3.0],
      ];
      const result = antitraceOperator({ matrix: m });

      // Anti-diagonal: -7.5 + 12.5 = 5.0
      expect(result.antitrace).toBeCloseTo(5.0);
      expect(result.antidiagonal).toEqual([-7.5, 12.5]);
    });
  });

  describe("Linear Algebraic Invariants", () => {
    it("satisfies linearity: AntiTr(alpha * M) = alpha * AntiTr(M)", () => {
      const alpha = 5;
      const scaledH: Matrix2D<number> = H.map(row => row.map(v => v * alpha));

      const antiH = antitraceOperator({ matrix: H }).antitrace;
      const antiScaledH = antitraceOperator({ matrix: scaledH }).antitrace;

      expect(antiScaledH).toBe(alpha * antiH);
      expect(antiScaledH).toBe(5 * 92); // 460
    });

    it("satisfies additivity: AntiTr(A + B) = AntiTr(A) + AntiTr(B)", () => {
      const sumMatrix: Matrix2D<number> = H.map((row, r) =>
        row.map((val, c) => val + D[r]![c]!)
      );

      const antiH = antitraceOperator({ matrix: H }).antitrace;
      const antiD = antitraceOperator({ matrix: D }).antitrace;
      const antiSum = antitraceOperator({ matrix: sumMatrix }).antitrace;

      expect(antiSum).toBe(antiH + antiD);
      expect(antiSum).toBe(92 + 1690); // 1782
    });
  });

  describe("Boundary & Error Handling", () => {
    it("handles empty matrix safely returning antitrace 0 and empty antidiagonal", () => {
      const result = antitraceOperator({ matrix: [] });

      expect(result.antitrace).toBe(0);
      expect(result.antidiagonal).toEqual([]);
    });

    it("throws error when matrix is not square (2x3)", () => {
      const nonSquare: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
      ];

      expect(() => antitraceOperator({ matrix: nonSquare })).toThrow();
    });

    it("throws error when matrix is not square (3x2)", () => {
      const nonSquare: Matrix2D<number> = [
        [1, 2],
        [3, 4],
        [5, 6],
      ];

      expect(() => antitraceOperator({ matrix: nonSquare })).toThrow();
    });

    it("throws error when matrix is ragged", () => {
      const ragged: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5],
        [6, 7, 8],
      ];

      expect(() => antitraceOperator({ matrix: ragged })).toThrow();
    });
  });

  describe("Immutability Protection", () => {
    it("does not mutate the input matrix", () => {
      const copy = H.map(row => [...row]);
      antitraceOperator({ matrix: H });

      expect(H).toEqual(copy);
    });

    it("operates successfully on Object.freeze deep-frozen input matrix", () => {
      const frozenMatrix: Matrix2D<number> = Object.freeze([
        Object.freeze([10, 20]),
        Object.freeze([30, 40]),
      ]);

      const result = antitraceOperator({ matrix: frozenMatrix });

      expect(result.antitrace).toBe(50); // 20 + 30
      expect(result.antidiagonal).toEqual([20, 30]);
    });
  });
});
