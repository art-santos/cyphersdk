import { describe, it, expect } from "bun:test";
import { traceOperator } from "./trace-operator.ts";
import type { TraceParams, TraceResult } from "./trace-operator.types.ts";
import type { Matrix2D } from "../matrix-multiply/matrix-multiply.types.ts";
import { CANONICAL_KEYSTONE_NUMERICAL_GRID } from "../../keystone/index.ts";

describe("traceOperator component (Main Diagonal Trace Invariant Tr(M))", () => {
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
   */
  const A: Matrix2D<number> = [
    [50, 400, 7, 800],
    [7, 1, 40, 800],
    [600, 80, 1, 40],
    [800, 50, 200, 40],
  ];

  describe("Canonical Matrix Invariants", () => {
    it("computes exact Greek Plaintext Main Diagonal Trace Tr(G) = 1690 (letters Μ-Ω-Ω-Ν)", () => {
      const result: TraceResult = traceOperator({ matrix: G });

      // Main diagonal: (0,0) M:40 + (1,1) Ω:800 + (2,2) Ω:800 + (3,3) N:50 = 1690
      expect(result.trace).toBe(1690);
      expect(result.diagonal).toEqual([40, 800, 800, 50]);
    });

    it("computes exact Hebrew Keystone Main Diagonal Trace Tr(H) = 1720 (letters ף-מ-פ-ף)", () => {
      const result: TraceResult = traceOperator({ matrix: H });

      // Main diagonal: (0,0) ף:800 + (1,1) מ:40 + (2,2) פ:80 + (3,3) ף:800 = 1720
      expect(result.trace).toBe(1720);
      expect(result.diagonal).toEqual([800, 40, 80, 800]);
    });

    it("computes exact trace on CANONICAL_KEYSTONE_NUMERICAL_GRID constant", () => {
      const result: TraceResult = traceOperator({ matrix: CANONICAL_KEYSTONE_NUMERICAL_GRID });

      expect(result.trace).toBe(1720);
      expect(result.diagonal).toEqual([800, 40, 80, 800]);
    });

    it("computes exact Greek Atbash Main Diagonal Trace Tr(A) = 92 (letters Ν-Α-Α-Μ)", () => {
      const result: TraceResult = traceOperator({ matrix: A });

      // Main diagonal: (0,0) N:50 + (1,1) A:1 + (2,2) A:1 + (3,3) M:40 = 92
      expect(result.trace).toBe(92);
      expect(result.diagonal).toEqual([50, 1, 1, 40]);
    });
  });

  describe("Arbitrary Square Matrices & Dimensions", () => {
    it("computes trace of 1x1 scalar matrix", () => {
      const m1: Matrix2D<number> = [[42]];
      const result = traceOperator({ matrix: m1 });

      expect(result.trace).toBe(42);
      expect(result.diagonal).toEqual([42]);
    });

    it("computes trace of 2x2 matrix", () => {
      const m2: Matrix2D<number> = [
        [3, 7],
        [5, 11],
      ];
      const result = traceOperator({ matrix: m2 });

      expect(result.trace).toBe(14); // 3 + 11
      expect(result.diagonal).toEqual([3, 11]);
    });

    it("computes trace of 3x3 Identity matrix I_3", () => {
      const I3: Matrix2D<number> = [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ];
      const result = traceOperator({ matrix: I3 });

      expect(result.trace).toBe(3);
      expect(result.diagonal).toEqual([1, 1, 1]);
    });

    it("computes trace of 4x4 Identity matrix I_4", () => {
      const I4: Matrix2D<number> = [
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
      ];
      const result = traceOperator({ matrix: I4 });

      expect(result.trace).toBe(4);
      expect(result.diagonal).toEqual([1, 1, 1, 1]);
    });

    it("computes trace of 4x4 Zero matrix", () => {
      const zero4: Matrix2D<number> = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ];
      const result = traceOperator({ matrix: zero4 });

      expect(result.trace).toBe(0);
      expect(result.diagonal).toEqual([0, 0, 0, 0]);
    });

    it("computes trace with negative and floating point values", () => {
      const m: Matrix2D<number> = [
        [-15.5, 4.2],
        [10.1, 5.5],
      ];
      const result = traceOperator({ matrix: m });

      expect(result.trace).toBeCloseTo(-10.0);
      expect(result.diagonal).toEqual([-15.5, 5.5]);
    });
  });

  describe("Linear Algebraic Invariants", () => {
    it("satisfies linearity: Tr(alpha * M) = alpha * Tr(M)", () => {
      const alpha = 3;
      const scaledG: Matrix2D<number> = G.map(row => row.map(v => v * alpha));

      const trG = traceOperator({ matrix: G }).trace;
      const trScaledG = traceOperator({ matrix: scaledG }).trace;

      expect(trScaledG).toBe(alpha * trG);
    });

    it("satisfies additivity: Tr(A + B) = Tr(A) + Tr(B)", () => {
      const sumMatrix: Matrix2D<number> = G.map((row, r) =>
        row.map((val, c) => val + H[r]![c]!)
      );

      const trG = traceOperator({ matrix: G }).trace;
      const trH = traceOperator({ matrix: H }).trace;
      const trSum = traceOperator({ matrix: sumMatrix }).trace;

      expect(trSum).toBe(trG + trH);
      expect(trSum).toBe(1690 + 1720); // 3410
    });

    it("satisfies transpose invariance: Tr(M^T) = Tr(M)", () => {
      const GT: Matrix2D<number> = G.map((_, r) => G.map(row => row[r]!));

      const trG = traceOperator({ matrix: G }).trace;
      const trGT = traceOperator({ matrix: GT }).trace;

      expect(trGT).toBe(trG);
    });
  });

  describe("Boundary & Error Handling", () => {
    it("handles empty matrix safely returning trace 0 and empty diagonal", () => {
      const result = traceOperator({ matrix: [] });

      expect(result.trace).toBe(0);
      expect(result.diagonal).toEqual([]);
    });

    it("throws error when matrix is not square (2x3)", () => {
      const nonSquare: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
      ];

      expect(() => traceOperator({ matrix: nonSquare })).toThrow();
    });

    it("throws error when matrix is not square (3x2)", () => {
      const nonSquare: Matrix2D<number> = [
        [1, 2],
        [3, 4],
        [5, 6],
      ];

      expect(() => traceOperator({ matrix: nonSquare })).toThrow();
    });

    it("throws error when matrix is ragged", () => {
      const ragged: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5],
        [6, 7, 8],
      ];

      expect(() => traceOperator({ matrix: ragged })).toThrow();
    });
  });

  describe("Immutability Protection", () => {
    it("does not mutate the input matrix", () => {
      const copy = G.map(row => [...row]);
      traceOperator({ matrix: G });

      expect(G).toEqual(copy);
    });

    it("operates successfully on Object.freeze deep-frozen input matrix", () => {
      const frozenMatrix: Matrix2D<number> = Object.freeze([
        Object.freeze([10, 20]),
        Object.freeze([30, 40]),
      ]);

      const result = traceOperator({ matrix: frozenMatrix });

      expect(result.trace).toBe(50);
      expect(result.diagonal).toEqual([10, 40]);
    });
  });
});
