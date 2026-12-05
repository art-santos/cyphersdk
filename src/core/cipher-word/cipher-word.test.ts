import { describe, it, expect } from "bun:test";
import { CipherWord } from "./index.ts";

describe("CipherWord Component Quad", () => {
  it("Scenario 1: should support construction and static factory methods", () => {
    const w1 = new CipherWord([1, 13, 20]);
    expect(w1.length).toBe(3);
    expect(w1.isEmpty).toBe(false);

    const w2 = CipherWord.from([1, 13, 20]);
    expect(w2.length).toBe(3);
    expect(w1.equals(w2)).toBe(true);

    const empty = new CipherWord([]);
    expect(empty.length).toBe(0);
    expect(empty.isEmpty).toBe(true);
  });

  it("Scenario 2: should enforce deep immutability and defensive copying", () => {
    const mutable = [1, 2, 3];
    const word = new CipherWord(mutable);

    mutable[0] = 999;
    expect(word.at(0)).toBe(1);

    expect(Object.isFrozen(word.values)).toBe(true);
  });

  it("Scenario 3: should support indexing with negative index support", () => {
    const word = new CipherWord([10, 20, 30, 40]);

    expect(word.at(0)).toBe(10);
    expect(word.at(-1)).toBe(40);
    expect(word.at(-2)).toBe(30);
    expect(word.at(4)).toBeUndefined();
    expect(word.at(-5)).toBeUndefined();
  });

  it("Scenario 4: should calculate modular shifts adhering to Ring Z/22Z", () => {
    const word = new CipherWord([1, 13, 20]);

    const shifted = word.shift(3, 22);
    expect(shifted.toArray()).toEqual([4, 16, 1]);

    const negativeShift = word.shift(-5, 22);
    // 1 - 5 = -4 -> 18
    // 13 - 5 = 8 -> 8
    // 20 - 5 = 15 -> 15
    expect(negativeShift.toArray()).toEqual([18, 8, 15]);
  });

  it("Scenario 5: should support functional transformations (reverse, slice, map)", () => {
    const word = new CipherWord([1, 2, 3, 4]);

    const reversed = word.reverse();
    expect(reversed.toArray()).toEqual([4, 3, 2, 1]);

    const sliced = word.slice(1, 3);
    expect(sliced.toArray()).toEqual([2, 3]);

    const doubled = word.map(x => x * 2);
    expect(doubled.toArray()).toEqual([2, 4, 6, 8]);
  });

  it("Scenario 6: should evaluate equality correctly", () => {
    const w1 = new CipherWord([1, 2, 3]);
    const w2 = new CipherWord([1, 2, 3]);
    const w3 = new CipherWord([1, 2, 4]);
    const w4 = new CipherWord([1, 2]);

    expect(w1.equals(w2)).toBe(true);
    expect(w1.equals(w3)).toBe(false);
    expect(w1.equals(w4)).toBe(false);
  });

  it("Scenario 7: should support iterable ergonomics (for...of and spread)", () => {
    const word = new CipherWord([10, 20, 30]);

    const spread = [...word];
    expect(spread).toEqual([10, 20, 30]);

    const collected: number[] = [];
    for (const val of word) {
      collected.push(val);
    }
    expect(collected).toEqual([10, 20, 30]);
  });

  it("Scenario 8: should support diagnostics and string formatting", () => {
    const word = new CipherWord([1, 13, 20]);

    expect(word.toString()).toBe("CipherWord([1, 13, 20])");
    expect(word.toJSON()).toEqual([1, 13, 20]);
  });
});
