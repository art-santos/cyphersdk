import { describe, it, expect } from "bun:test";
import { bilinearSum } from "./bilinear-sum.ts";
import type { Matrix2D } from "../matrix-multiply/matrix-multiply.types.ts";

describe("bilinearSum component (Grand Total Operator)", () => {
  const H: Matrix2D<number> = [
    [800, 7, 400, 50],
    [800, 40, 1, 7],
    [40, 1, 80, 600],
    [40, 200, 50, 800],
  ];

  it("calculates exact invariant grand total 3916 on Hebrew matrix H via 1^T M 1", () => {
    const result = bilinearSum({ matrix: H });
    expect(result.total).toBe(3916);
    expect(result.rowSums).toEqual([1257, 848, 721, 1090]);
    expect(result.colSums).toEqual([1680, 248, 531, 1457]);
  });

  it("calculates bilinear form with custom row and col weights", () => {
    const m: Matrix2D<number> = [
      [1, 2],
      [3, 4],
    ];
    // rowWeights [2, 1], colWeights [1, 3]
    // w_r^T * m = [2*1 + 1*3, 2*2 + 1*4] = [5, 8]
    // [5, 8] . [1, 3] = 5*1 + 8*3 = 5 + 24 = 29
    const result = bilinearSum({ matrix: m, rowWeights: [2, 1], colWeights: [1, 3] });
    expect(result.total).toBe(29);
  });

  it("handles empty matrix safely", () => {
    const result = bilinearSum({ matrix: [] });
    expect(result.total).toBe(0);
    expect(result.rowSums).toEqual([]);
    expect(result.colSums).toEqual([]);
  });

  it("does not mutate inputs", () => {
    const copy = H.map(row => [...row]);
    bilinearSum({ matrix: H });
    expect(H).toEqual(copy);
  });
});
