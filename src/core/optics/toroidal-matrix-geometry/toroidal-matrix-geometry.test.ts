import { describe, it, expect } from "bun:test";
import {
  wrapToroidalCoordinate,
  rotate90,
  rotate180,
  rotate270,
  reflectHorizontal,
  reflectVertical,
  reflectDiagonal,
  reflectAntiDiagonal,
} from "./index.ts";

describe("toroidal-matrix-geometry Component Quad", () => {
  it("Scenario 1: Toroidal Coordinate Wrapping", () => {
    // (-1, -1) on 4x4 -> (3, 3)
    const wrappedNeg = wrapToroidalCoordinate(-1, -1, 4, 4);
    expect(wrappedNeg).toEqual({ row: 3, col: 3 });

    // (4, 5) on 4x4 -> (0, 1)
    const wrappedPos = wrapToroidalCoordinate(4, 5, 4, 4);
    expect(wrappedPos).toEqual({ row: 0, col: 1 });
  });

  it("Scenario 2: D4 Rotations (90, 180, 270)", () => {
    const matrix = [
      [1, 2],
      [3, 4],
    ];

    // Clockwise 90
    const r90 = rotate90(matrix);
    expect(r90).toEqual([
      [3, 1],
      [4, 2],
    ]);

    // 180
    const r180 = rotate180(matrix);
    expect(r180).toEqual([
      [4, 3],
      [2, 1],
    ]);

    // 270
    const r270 = rotate270(matrix);
    expect(r270).toEqual([
      [2, 4],
      [1, 3],
    ]);

    // 4 rotations return to identity
    expect(rotate90(r270)).toEqual(matrix);
  });

  it("Scenario 3: D4 Reflections (Horizontal & Vertical)", () => {
    const matrix = [
      [1, 2],
      [3, 4],
    ];

    const h = reflectHorizontal(matrix);
    expect(h).toEqual([
      [3, 4],
      [1, 2],
    ]);
    expect(reflectHorizontal(h)).toEqual(matrix); // H^2 = I

    const v = reflectVertical(matrix);
    expect(v).toEqual([
      [2, 1],
      [4, 3],
    ]);
    expect(reflectVertical(v)).toEqual(matrix); // V^2 = I
  });

  it("Scenario 4: D4 Diagonal Reflections", () => {
    const matrix = [
      [1, 2],
      [3, 4],
    ];

    // Main diagonal transpose
    const diag = reflectDiagonal(matrix);
    expect(diag).toEqual([
      [1, 3],
      [2, 4],
    ]);

    // Anti-diagonal transpose
    const antiDiag = reflectAntiDiagonal(matrix);
    expect(antiDiag).toEqual([
      [4, 2],
      [3, 1],
    ]);
  });

  it("Scenario 5: D4 Semidirect Product Invariant (H * R90 = R270 * H)", () => {
    const matrix = [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ];

    const left = reflectHorizontal(rotate90(matrix));
    const right = rotate270(reflectHorizontal(matrix));

    expect(left).toEqual(right);
  });

  it("Scenario 6: Deep Immutability & Defensive Copying", () => {
    const matrix = [
      [1, 2],
      [3, 4],
    ];

    const r90 = rotate90(matrix);
    expect(Object.isFrozen(r90)).toBe(true);
    expect(Object.isFrozen(r90[0]!)).toBe(true);
  });

  it("Scenario 7: Safe Modulo Ring Z/22Z Verification", () => {
    const safeMod22 = (n: number) => ((n % 22) + 22) % 22;
    const matrix = [
      [20, 21],
      [22, 23],
    ];

    const transformed = rotate90(matrix).map(row => row.map(safeMod22));
    expect(transformed).toEqual([
      [0, 20],
      [1, 21],
    ]);
  });
});
