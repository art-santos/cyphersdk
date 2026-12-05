import { describe, it, expect } from "bun:test";
import { newPhrase } from "./index.ts";

describe("newPhrase Factory Quad", () => {
  it("Scenario 1: Standard Hebrew Tokenization", () => {
    // בראשית = ב(2) ר(20) א(1) ש(21) י(10) ת(22)
    // ברא = ב(2) ר(20) א(1)
    const phrase = newPhrase("בראשית ברא");

    expect(phrase.wordCount).toBe(2);
    expect(phrase.matrix[0]).toEqual([2, 20, 1, 21, 10, 22]);
    expect(phrase.matrix[1]).toEqual([2, 20, 1]);
  });

  it("Scenario 2: Niqqud Stripping", () => {
    // בְּרֵאשִׁית with cantillation / vowels
    const pointed = "בְּרֵאשִׁית";
    const phrase = newPhrase(pointed, { stripNiqqud: true });

    expect(phrase.text).toBe("בראשית");
    expect(phrase.matrix[0]).toEqual([2, 20, 1, 21, 10, 22]);
  });

  it("Scenario 3: Sofit Normalization", () => {
    // מלך שלם (with ך and ם)
    const phraseWithSofit = newPhrase("מלך שלם", { normalizeSofit: true });

    expect(phraseWithSofit.text).toBe("מלכ שלמ");
    // מ(13) ל(12) כ(11) | ש(21) ל(12) מ(13)
    expect(phraseWithSofit.matrix[0]).toEqual([13, 12, 11]);
    expect(phraseWithSofit.matrix[1]).toEqual([21, 12, 13]);
  });

  it("Scenario 4: Multi-Alphabet Modes (Latin & Greek)", () => {
    const latinPhrase = newPhrase("HELLO", { mode: "latin" });
    // H(8) E(5) L(12) L(12) O(15)
    expect(latinPhrase.matrix[0]).toEqual([8, 5, 12, 12, 15]);

    const greekPhrase = newPhrase("ΑΒΓ", { mode: "greek" });
    // Α(1) Β(2) Γ(3)
    expect(greekPhrase.matrix[0]).toEqual([1, 2, 3]);
  });

  it("Scenario 5: Whitespace Handling & Empty Inputs", () => {
    const padded = newPhrase("   שלום    עולם   ");
    expect(padded.wordCount).toBe(2);

    const empty = newPhrase("");
    expect(empty.isEmpty).toBe(true);
    expect(empty.wordCount).toBe(0);

    const spacesOnly = newPhrase("    ");
    expect(spacesOnly.isEmpty).toBe(true);
  });

  it("Scenario 6: Safe Modulo Ring Z/22Z Verification", () => {
    const phrase = newPhrase("ת"); // Tav = 22
    const cellValue = phrase.matrix[0]?.[0] ?? 0;
    expect(cellValue).toBe(22);

    // Modulo 22 invariant: ((22 % 22) + 22) % 22 = 0 in Z/22Z
    const moduloResidue = ((cellValue % 22) + 22) % 22;
    expect(moduloResidue).toBe(0);
  });

  it("Scenario 7: Immutability of Result", () => {
    const phrase = newPhrase("שלום");
    expect(Object.isFrozen(phrase.matrix)).toBe(true);
    expect(Object.isFrozen(phrase.matrix[0]!)).toBe(true);
  });
});
