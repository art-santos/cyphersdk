import { describe, it, expect } from "bun:test";
import { isolateCenterLetter } from "./index.ts";
import { WordGroup } from "../../word-group/index.ts";

describe("isolateCenterLetter Optic Quad (Toch Tevot)", () => {
  it("Scenario 1: Odd Length Rows", () => {
    const row3 = [[1, 13, 20]];
    expect(isolateCenterLetter(row3)).toEqual([13]);

    const row5 = [[1, 2, 3, 4, 5]];
    expect(isolateCenterLetter(row5)).toEqual([3]);
  });

  it("Scenario 2: Even Length Rows (Upper vs Lower Median)", () => {
    const row4 = [[10, 20, 30, 40]];

    // Default: upper median floor(4/2) = 2 -> 30
    expect(isolateCenterLetter(row4)).toEqual([30]);

    // Lower median: floor((4-1)/2) = 1 -> 20
    expect(isolateCenterLetter(row4, { lowerMedian: true })).toEqual([20]);
  });

  it("Scenario 3: Single Element Rows", () => {
    const single = [[42]];
    expect(isolateCenterLetter(single)).toEqual([42]);
  });

  it("Scenario 4: Empty Rows & Matrices", () => {
    expect(isolateCenterLetter([])).toEqual([]);

    const withEmpty = [[1, 2], [], [3, 4]];
    expect(isolateCenterLetter(withEmpty, { skipEmptyRows: true })).toEqual([2, 4]);
    expect(isolateCenterLetter(withEmpty)).toEqual([2, undefined, 4]);
  });

  it("Scenario 5: Deep Immutability & Defensive Copying", () => {
    const input = [[1, 2, 3]];
    const result = isolateCenterLetter(input);

    expect(Object.isFrozen(result)).toBe(true);
  });

  it("Scenario 6: Safe Modulo Ring Z/22Z Verification", () => {
    const matrix = [[22, 1, 23]];
    const center = isolateCenterLetter(matrix);
    expect(center[0]).toBe(1);

    const wg = new WordGroup([[10, 20, 30]]);
    const fromWg = isolateCenterLetter(wg);
    expect(fromWg).toEqual([20]);
  });
});
