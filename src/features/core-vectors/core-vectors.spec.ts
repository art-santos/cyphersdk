import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  CoordinateSchema,
  GridDataSchema,
  CipherWordInputSchema,
  WordGroupInputSchema,
  PhraseInputSchema,
} from "./core-vectors.schema.ts";
import {
  safeMod22,
  normalizeRingOrdinal,
  createCipherWord,
  createWordGroup,
  createPhrase,
  createGrid,
  renderDualGraphemeMatrix,
} from "./core-vectors.service.ts";

describe("core-vectors: Ring Z/22Z safe modular reduction", () => {
  it("computes canonical residues for positive integers", () => {
    expect(safeMod22(0)).toBe(0);
    expect(safeMod22(1)).toBe(1);
    expect(safeMod22(21)).toBe(21);
    expect(safeMod22(22)).toBe(0);
    expect(safeMod22(23)).toBe(1);
    expect(safeMod22(44)).toBe(0);
    expect(safeMod22(45)).toBe(1);
  });

  it("computes safe Euclidean modulo for negative integers", () => {
    expect(safeMod22(-1)).toBe(21);
    expect(safeMod22(-21)).toBe(1);
    expect(safeMod22(-22)).toBe(0);
    expect(safeMod22(-23)).toBe(21);
    expect(safeMod22(-44)).toBe(0);
  });

  it("normalizes ring ordinals preserving [0, 21] bounds", () => {
    expect(normalizeRingOrdinal(0)).toBe(0);
    expect(normalizeRingOrdinal(21)).toBe(21);
    expect(normalizeRingOrdinal(22)).toBe(0);
    expect(normalizeRingOrdinal(-1)).toBe(21);
    expect(normalizeRingOrdinal(100)).toBe(12);
  });
});

describe("core-vectors: CipherWord domain vector", () => {
  it("instantiates an immutable CipherWord with correct properties", () => {
    const word = createCipherWord([1, 13, 20]);
    expect(word.length).toBe(3);
    expect(word.isEmpty).toBe(false);
    expect(word.values).toEqual([1, 13, 20]);
    expect(word.toArray()).toEqual([1, 13, 20]);
    expect(word.at(0)).toBe(1);
    expect(word.at(1)).toBe(13);
    expect(word.at(2)).toBe(20);
    expect(word.at(-1)).toBe(20);
    expect(word.at(-2)).toBe(13);
    expect(word.at(5)).toBeUndefined();
  });

  it("handles empty cipher word", () => {
    const empty = createCipherWord([]);
    expect(empty.length).toBe(0);
    expect(empty.isEmpty).toBe(true);
    expect(empty.at(0)).toBeUndefined();
    expect(empty.toArray()).toEqual([]);
  });

  it("shifts cipher word within Ring Z/22Z safely", () => {
    const word = createCipherWord([0, 20, 21]);
    const shifted = word.shift(2);
    expect(shifted.values).toEqual([2, 0, 1]);

    const shiftedNeg = word.shift(-1);
    expect(shiftedNeg.values).toEqual([21, 19, 20]);
  });

  it("reverses, slices, and maps cipher word immutably", () => {
    const word = createCipherWord([1, 2, 3, 4]);
    const reversed = word.reverse();
    expect(reversed.values).toEqual([4, 3, 2, 1]);
    expect(word.values).toEqual([1, 2, 3, 4]);

    const sliced = word.slice(1, 3);
    expect(sliced.values).toEqual([2, 3]);

    const mapped = word.map(v => (v * 2) % 22);
    expect(mapped.values).toEqual([2, 4, 6, 8]);
  });

  it("checks equality and formats diagnostic strings", () => {
    const w1 = createCipherWord([5, 10, 15]);
    const w2 = createCipherWord([5, 10, 15]);
    const w3 = createCipherWord([5, 10, 16]);

    expect(w1.equals(w2)).toBe(true);
    expect(w1.equals(w3)).toBe(false);
    expect(w1.toString()).toBe("CipherWord([5, 10, 15])");
    expect(w1.toJSON()).toEqual([5, 10, 15]);
  });

  it("supports iterable protocol", () => {
    const word = createCipherWord([3, 7, 11]);
    const gathered = [...word];
    expect(gathered).toEqual([3, 7, 11]);
  });
});

describe("core-vectors: WordGroup collection", () => {
  it("creates WordGroup from 2D array or CipherWord array", () => {
    const group1 = createWordGroup([[1, 2], [3, 4, 5]]);
    expect(group1.wordCount).toBe(2);
    expect(group1.totalLetterCount).toBe(5);
    expect(group1.isEmpty).toBe(false);
    expect(group1.dimensions.rows).toBe(2);
    expect(group1.dimensions.cols).toEqual([2, 3]);
    expect(group1.dimensions.isRectangular).toBe(false);
    expect(group1.dimensions.maxCol).toBe(3);
    expect(group1.dimensions.minCol).toBe(2);

    const w1 = createCipherWord([10, 20]);
    const w2 = createCipherWord([30, 40]);
    const group2 = createWordGroup([w1, w2]);
    expect(group2.wordCount).toBe(2);
    expect(group2.dimensions.isRectangular).toBe(true);
  });

  it("indexes and iterates words within WordGroup", () => {
    const group = createWordGroup([[1, 2], [3, 4], [5, 6]]);
    expect(group.at(0)?.values).toEqual([1, 2]);
    expect(group.at(-1)?.values).toEqual([5, 6]);
    expect(group.hasIndex(1)).toBe(true);
    expect(group.hasIndex(5)).toBe(false);

    const words = [...group];
    expect(words.length).toBe(3);
    expect(words[1]?.values).toEqual([3, 4]);
  });

  it("transforms words with mapWords", () => {
    const group = createWordGroup([[1, 2], [3, 4]]);
    const shifted = group.mapWords(w => w.shift(1));
    expect(shifted.words).toEqual([[2, 3], [4, 5]]);
  });
});

describe("core-vectors: Phrase domain entity", () => {
  it("creates Phrase from string or matrix input", () => {
    const p1 = createPhrase("שלום עולם");
    expect(p1.wordCount).toBe(2);
    expect(p1.isEmpty).toBe(false);
    expect(p1.text).toBe("שלום עולם");

    const p2 = createPhrase({
      text: "custom",
      matrix: [[1, 2], [3, 4]],
    });
    expect(p2.matrix).toEqual([[1, 2], [3, 4]]);
    expect(p2.wordCount).toBe(2);
    expect(p2.letterCount).toBe(4);
  });

  it("translates phrase to target alphabets and formats", () => {
    const p = createPhrase({
      text: "AB",
      matrix: [[1, 2]],
    });
    const hebrew = p.convertToHebrew();
    expect(typeof hebrew).toBe("string");
    expect(p.translateTo("hebrew")).toBe(hebrew);

    const wg = p.toWordGroup();
    expect(wg.wordCount).toBe(1);
    expect(p.toMatrix()).toEqual([[1, 2]]);
  });

  it("maps matrix elements safely adhering to Ring Z/22Z", () => {
    const p = createPhrase({
      text: "test",
      matrix: [[20, 21], [22, 23]],
    });
    const mapped = p.mapMatrix((v) => v + 2);
    expect(mapped.matrix).toEqual([[0, 1], [2, 3]]);
  });
});

describe("core-vectors: Grid spatial entity", () => {
  it("creates Grid from 2D data or dimensions and generator", () => {
    const g1 = createGrid([[1, 2], [3, 4]]);
    expect(g1.rows).toBe(2);
    expect(g1.cols).toBe(2);
    expect(g1.isSquare).toBe(true);
    expect(g1.at([0, 1])).toBe(2);
    expect(g1.at([1, 0])).toBe(3);
    expect(g1.row(0)).toEqual([1, 2]);
    expect(g1.col(1)).toEqual([2, 4]);

    const g2 = createGrid(3, 3, (r, c) => r * 3 + c);
    expect(g2.rows).toBe(3);
    expect(g2.cols).toBe(3);
    expect(g2.at([2, 2])).toBe(8);
  });

  it("iterates rows cleanly", () => {
    const g = createGrid([[5, 6], [7, 8]]);
    const rows = [...g];
    expect(rows).toEqual([[5, 6], [7, 8]]);
  });
});

describe("core-vectors: Dual-Grapheme Matrix visualizer", () => {
  it("renders a clean box-drawn dual grapheme grid without arrow clutter", () => {
    const rendered = renderDualGraphemeMatrix([
      [1, 2],
      [3, 4],
    ]);
    expect(rendered).toContain("┌");
    expect(rendered).toContain("└");
    expect(rendered).toContain("│");
    expect(rendered).toContain("[0, 0]");
  });
});

describe("core-vectors: Effect Schema validation", () => {
  it("validates coordinate schemas", () => {
    expect(Schema.is(CoordinateSchema)([0, 0])).toBe(true);
    expect(Schema.is(CoordinateSchema)([3, 3])).toBe(true);
    expect(Schema.is(CoordinateSchema)([-1, 0])).toBe(false);
    expect(Schema.is(CoordinateSchema)([1])).toBe(false);
  });

  it("validates grid data schemas", () => {
    expect(Schema.is(GridDataSchema)([[1, 2], [3, 4]])).toBe(true);
    expect(Schema.is(GridDataSchema)("invalid")).toBe(false);
  });

  it("validates cipher word and word group schemas", () => {
    expect(Schema.is(CipherWordInputSchema)([1, 2, 3])).toBe(true);
    expect(Schema.is(CipherWordInputSchema)(["a"])).toBe(false);

    expect(Schema.is(WordGroupInputSchema)([[1, 2], [3, 4]])).toBe(true);
    expect(Schema.is(PhraseInputSchema)("text")).toBe(true);
  });
});
