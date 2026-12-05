import { describe, it, expect } from "bun:test";
import { transformIsolatedWord } from "./index.ts";

describe("transformIsolatedWord Functional Lens", () => {
  it("Scenario 1: Single Row Transformation", () => {
    const matrix = [
      [1, 2],
      [3, 4],
      [5, 6],
    ];

    const updated = transformIsolatedWord(matrix, 1, row => row.map(x => x * 10));

    expect(updated[0]).toEqual([1, 2]);
    expect(updated[1]).toEqual([30, 40]);
    expect(updated[2]).toEqual([5, 6]);

    // Untouched rows share references
    expect(updated[0]).toBe(matrix[0]);
    expect(updated[2]).toBe(matrix[2]);
  });

  it("Scenario 2: Negative Index Resolution", () => {
    const matrix = [
      [1, 2],
      [3, 4],
    ];

    const updated = transformIsolatedWord(matrix, -1, row => row.map(x => x + 1));
    expect(updated[1]).toEqual([4, 5]);
    expect(updated[0]).toBe(matrix[0]);
  });

  it("Scenario 3: Out-of-Bounds Index Handling", () => {
    const matrix = [
      [1, 2],
      [3, 4],
    ];

    const updated = transformIsolatedWord(matrix, 99, row => row.map(x => x * 2));
    expect(updated).toEqual(matrix);

    const updatedNeg = transformIsolatedWord(matrix, -99, row => row.map(x => x * 2));
    expect(updatedNeg).toEqual(matrix);
  });

  it("Scenario 4: Deep Immutability & Structural Sharing", () => {
    const originalRow0 = [1, 2];
    const originalRow1 = [3, 4];
    const matrix = [originalRow0, originalRow1];

    const updated = transformIsolatedWord(matrix, 0, row => [row[0]! * 5, row[1]! * 5]);

    expect(Object.isFrozen(updated)).toBe(true);
    expect(Object.isFrozen(updated[0])).toBe(true);
    expect(matrix[0]).toEqual([1, 2]);
  });

  it("Scenario 5: String and Numeric Generics", () => {
    const stringMatrix = [
      ["א", "ב"],
      ["ג", "ד"],
    ];

    const updated = transformIsolatedWord(stringMatrix, 0, row => [...row].reverse());
    expect(updated[0]).toEqual(["ב", "א"]);
    expect(updated[1]).toEqual(["ג", "ד"]);
  });

  it("Scenario 6: Safe Modulo Ring Z/22Z Verification", () => {
    const matrix = [[20, 21]];
    const safeMod22 = (n: number) => ((n % 22) + 22) % 22;

    const updated = transformIsolatedWord(matrix, 0, row => row.map(val => safeMod22(val + 3)));
    // 20 + 3 = 23 -> 1
    // 21 + 3 = 24 -> 2
    expect(updated[0]).toEqual([1, 2]);
  });
});
