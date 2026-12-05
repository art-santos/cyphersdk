import { describe, it, expect } from "bun:test";
import { WordGroup } from "./index.ts";
import { CipherWord } from "../cipher-word/index.ts";

describe("WordGroup Component Quad", () => {
  it("Scenario 1: Construction Overloads & Factories", () => {
    const g1 = new WordGroup([[1, 13, 20], [12, 11, 4]]);
    expect(g1.wordCount).toBe(2);
    expect(g1.totalLetterCount).toBe(6);
    expect(g1.isEmpty).toBe(false);

    const g2 = WordGroup.fromWords([
      new CipherWord([1, 13, 20]),
      new CipherWord([12, 11, 4]),
    ]);
    expect(g2.wordCount).toBe(2);
    expect(g1.toMatrix()).toEqual(g2.toMatrix());

    const g3 = WordGroup.fromMatrix([
      [1, 2],
      [3, 4],
    ]);
    expect(g3.wordCount).toBe(2);

    const empty = new WordGroup([]);
    expect(empty.wordCount).toBe(0);
    expect(empty.isEmpty).toBe(true);
    expect(empty.dimensions.isRectangular).toBe(true);
  });

  it("Scenario 2: Deep Immutability & Defensive Copying", () => {
    const rawRow = [1, 2, 3];
    const rawMatrix = [rawRow];
    const group = new WordGroup(rawMatrix);

    rawRow[0] = 999;
    expect(group.at(0)?.at(0)).toBe(1);

    expect(Object.isFrozen(group.words)).toBe(true);
    expect(Object.isFrozen(group.words[0])).toBe(true);
  });

  it("Scenario 3: Indexing & Safe Element Access", () => {
    const group = new WordGroup([
      [1, 2],
      [3, 4, 5],
      [6, 7],
    ]);

    expect(group.at(0)?.toArray()).toEqual([1, 2]);
    expect(group.at(-1)?.toArray()).toEqual([6, 7]);
    expect(group.at(-2)?.toArray()).toEqual([3, 4, 5]);
    expect(group.at(99)).toBeUndefined();
    expect(group.hasIndex(1)).toBe(true);
    expect(group.hasIndex(99)).toBe(false);
  });

  it("Scenario 4: Iterable Ergonomics (for...of & Spread)", () => {
    const group = new WordGroup([
      [1, 2],
      [3, 4],
    ]);

    const spread = [...group];
    expect(spread.length).toBe(2);
    expect(spread[0] instanceof CipherWord).toBe(true);

    const lengths: number[] = [];
    for (const word of group) {
      lengths.push(word.length);
    }
    expect(lengths).toEqual([2, 2]);
  });

  it("Scenario 5: Fluent Mapping & Filtering", () => {
    const group = new WordGroup([
      [1, 13, 20],
      [12, 11],
    ]);

    const shifted = group.mapWords(w => w.shift(1, 22));
    expect(shifted.at(0)?.toArray()).toEqual([2, 14, 21]);
    expect(shifted.at(1)?.toArray()).toEqual([13, 12]);
    // Ensure original unmodified
    expect(group.at(0)?.toArray()).toEqual([1, 13, 20]);

    const filtered = group.filterWords(w => w.length === 3);
    expect(filtered.wordCount).toBe(1);
    expect(filtered.at(0)?.toArray()).toEqual([1, 13, 20]);

    const sliced = group.slice(0, 1);
    expect(sliced.wordCount).toBe(1);
  });

  it("Scenario 6: Matrix & Vector Conversions", () => {
    const group = new WordGroup([
      [1, 2],
      [3, 4, 5],
    ]);

    expect(group.toMatrix()).toEqual([[1, 2], [3, 4, 5]]);
    expect(group.flatten()).toEqual([1, 2, 3, 4, 5]);

    const words = group.toWords();
    expect(words.length).toBe(2);
    expect(words[0]!.toArray()).toEqual([1, 2]);
  });

  it("Scenario 7: Dimensional Metrics & Ragged Grids", () => {
    const ragged = new WordGroup([
      [1, 2],
      [3, 4, 5],
    ]);
    expect(ragged.dimensions.isRectangular).toBe(false);
    expect(ragged.dimensions.maxCol).toBe(3);
    expect(ragged.dimensions.minCol).toBe(2);
    expect(ragged.dimensions.rows).toBe(2);

    const uniform = new WordGroup([
      [1, 2],
      [3, 4],
    ]);
    expect(uniform.dimensions.isRectangular).toBe(true);
  });

  it("Scenario 8: Rectangular Padding", () => {
    const ragged = new WordGroup([
      [1, 2],
      [3, 4, 5],
    ]);

    const padded = ragged.padToRectangular(22);
    expect(padded.dimensions.isRectangular).toBe(true);
    expect(padded.toMatrix()).toEqual([
      [1, 2, 22],
      [3, 4, 5],
    ]);
  });

  it("Scenario 9: Inspection & DevEx Diagnostics", () => {
    const group = new WordGroup([[1, 2], [3, 4]]);
    expect(group.toString()).toBe("WordGroup(2 words: [1, 2], [3, 4])");
    expect(group.toJSON()).toEqual([[1, 2], [3, 4]]);
  });
});
