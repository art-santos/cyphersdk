import { describe, it, expect } from "bun:test";
import { matrixVectorMultiply } from "./matrix-vector-multiply.ts";
import type { Matrix2D } from "../matrix-multiply/matrix-multiply.types.ts";

describe("matrixVectorMultiply component", () => {
  it("multiplies M * v (matrix-vector) correctly", () => {
    const M: Matrix2D<number> = [
      [1, 2, 3],
      [4, 5, 6],
    ];
    const v = [1, 0, -1];
    // [1*1 + 2*0 + 3*(-1), 4*1 + 5*0 + 6*(-1)] = [-2, -2]
    const result = matrixVectorMultiply({ matrix: M, vector: v });
    expect(result).toEqual([-2, -2]);
  });

  it("multiplies v^T * M (vector-matrix) correctly", () => {
    const M: Matrix2D<number> = [
      [1, 2, 3],
      [4, 5, 6],
    ];
    const v = [2, 3];
    // [2*1 + 3*4, 2*2 + 3*5, 2*3 + 3*6] = [2+12, 4+15, 6+18] = [14, 19, 24]
    const result = matrixVectorMultiply({ matrix: M, vector: v, mode: "vector-matrix" });
    expect(result).toEqual([14, 19, 24]);
  });

  it("throws on dimension mismatch", () => {
    const M: Matrix2D<number> = [[1, 2], [3, 4]];
    const v = [1, 2, 3];
    expect(() => matrixVectorMultiply({ matrix: M, vector: v })).toThrow();
  });

  it("does not mutate inputs", () => {
    const M: Matrix2D<number> = [[1, 2], [3, 4]];
    const v = [5, 6];
    const mCopy = [[1, 2], [3, 4]];
    const vCopy = [5, 6];
    matrixVectorMultiply({ matrix: M, vector: v });
    expect(M).toEqual(mCopy);
    expect(v).toEqual(vCopy);
  });
});
