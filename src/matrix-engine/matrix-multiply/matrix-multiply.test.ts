import { describe, it, expect } from "bun:test";
import { matrixMultiply } from "./matrix-multiply.ts";
import type { Matrix2D } from "./matrix-multiply.types.ts";

describe("matrixMultiply component", () => {
  it("multiplies 4x4 matrices correctly", () => {
    const a: Matrix2D<number> = [
      [1, 2, 3, 4],
      [5, 6, 7, 8],
      [9, 1, 2, 3],
      [4, 5, 6, 7],
    ];
    const identity: Matrix2D<number> = [
      [1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 1],
    ];
    const result = matrixMultiply({ a, b: identity });
    expect(result).toEqual(a);
  });

  it("multiplies rectangular matrices correctly (2x3 * 3x2 = 2x2)", () => {
    const a: Matrix2D<number> = [
      [1, 2, 3],
      [4, 5, 6],
    ];
    const b: Matrix2D<number> = [
      [7, 8],
      [9, 1],
      [2, 3],
    ];
    // [1*7 + 2*9 + 3*2, 1*8 + 2*1 + 3*3] = [7+18+6, 8+2+9] = [31, 19]
    // [4*7 + 5*9 + 6*2, 4*8 + 5*1 + 6*3] = [28+45+12, 32+5+18] = [85, 55]
    const result = matrixMultiply({ a, b });
    expect(result).toEqual([
      [31, 19],
      [85, 55],
    ]);
  });

  it("throws on dimension mismatch", () => {
    const a: Matrix2D<number> = [[1, 2]];
    const b: Matrix2D<number> = [[1, 2]];
    expect(() => matrixMultiply({ a, b })).toThrow("Matrix dimension mismatch");
  });

  it("does not mutate input matrices", () => {
    const a: Matrix2D<number> = [[1, 2], [3, 4]];
    const b: Matrix2D<number> = [[5, 6], [7, 8]];
    const aCopy = [[1, 2], [3, 4]];
    const bCopy = [[5, 6], [7, 8]];
    matrixMultiply({ a, b });
    expect(a).toEqual(aCopy);
    expect(b).toEqual(bCopy);
  });
});
