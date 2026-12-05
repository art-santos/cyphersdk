import { describe, it, expect } from "bun:test";
import { Phrase } from "./index.ts";
import { WordGroup } from "../word-group/index.ts";
import { CipherWord } from "../cipher-word/index.ts";

describe("Phrase Component Quad", () => {
  it("Scenario 1: Construction Overloads & Factories", () => {
    const p1 = new Phrase("AB CD", [[1, 2], [3, 4]]);
    expect(p1.wordCount).toBe(2);
    expect(p1.letterCount).toBe(4);
    expect(p1.isEmpty).toBe(false);

    const wg = new WordGroup([[1, 2], [3, 4]]);
    const p2 = Phrase.fromWordGroup("AB CD", wg);
    expect(p2.toMatrix()).toEqual(p1.toMatrix());

    const p3 = Phrase.fromText("AB", [[1, 2]]);
    expect(p3.wordCount).toBe(1);

    const empty = new Phrase("", []);
    expect(empty.wordCount).toBe(0);
    expect(empty.isEmpty).toBe(true);
  });

  it("Scenario 2: Directional Hebrew Conversion (Semitic RTL Inversion)", () => {
    // Cartesian left-to-right: [1, 2] (Alef, Bet)
    // Semitic RTL reversal: [2, 1] -> Bet (2) then Alef (1) -> "בא"
    const phrase = new Phrase("AB", [[1, 2]]);
    expect(phrase.convertToHebrew()).toBe("בא");
    expect(phrase.translateTo("hebrew")).toBe("בא");
  });

  it("Scenario 3: Direct Greek Isopsephy Translation (Cartesian Order)", () => {
    // 1 (Alpha), 10 (Iota), 100 (Rho) -> "ΑΙΡ"
    const phrase = new Phrase("AIR", [[1, 10, 100]]);
    expect(phrase.translateTo("greek")).toBe("ΑΙΡ");
  });

  it("Scenario 4: Deep Immutability & Defensive Copying", () => {
    const row = [1, 2];
    const mat = [row];
    const phrase = new Phrase("Test", mat);

    row[0] = 999;
    expect(phrase.toMatrix()[0]![0]).toBe(1);

    expect(Object.isFrozen(phrase.matrix)).toBe(true);
    expect(Object.isFrozen(phrase.matrix[0]!)).toBe(true);
  });

  it("Scenario 5: WordGroup & Matrix Conversions", () => {
    const phrase = new Phrase("AB CD", [[1, 2], [3, 4]]);
    const wg = phrase.toWordGroup();

    expect(wg instanceof WordGroup).toBe(true);
    expect(wg.toMatrix()).toEqual([[1, 2], [3, 4]]);
    expect(phrase.toMatrix()).toEqual([[1, 2], [3, 4]]);
  });

  it("Scenario 6: Ring Z/22Z Matrix Mapping", () => {
    const phrase = new Phrase("AB", [[1, 2]]);
    const mapped = phrase.mapMatrix(val => ((val + 1 - 1) % 22 + 22) % 22 + 1);

    expect(mapped.toMatrix()).toEqual([[2, 3]]);
  });

  it("Scenario 7: Iterable Ergonomics (for...of & Spread)", () => {
    const phrase = new Phrase("AB CD", [[1, 2], [3, 4]]);

    const spread = [...phrase];
    expect(spread.length).toBe(2);
    expect(spread[0] instanceof CipherWord).toBe(true);
    expect(spread[0]!.toArray()).toEqual([1, 2]);

    const collected: number[][] = [];
    for (const word of phrase) {
      collected.push([...word]);
    }
    expect(collected).toEqual([[1, 2], [3, 4]]);
  });

  it("Scenario 8: Inspection & DevEx Diagnostics", () => {
    const phrase = new Phrase("AB CD", [[1, 2], [3, 4]]);

    expect(phrase.toString()).toBe('Phrase("AB CD", 2 words)');
    expect(phrase.toJSON()).toEqual({
      text: "AB CD",
      matrix: [[1, 2], [3, 4]],
    });
  });
});
