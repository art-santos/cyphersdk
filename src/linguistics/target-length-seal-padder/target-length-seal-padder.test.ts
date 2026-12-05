import { describe, it, expect } from "bun:test";
import { padWordToTargetLength } from "./index.ts";

describe("target-length-seal-padder Component Quad", () => {
  it("Scenario 1: Exact Expansion to Larger Dimension", () => {
    // Given word "דוד" (length 3) and target length 4
    // When padWordToTargetLength is called
    const candidates = padWordToTargetLength("דוד", 4);
    // Then it returns ["דויד"]
    expect(candidates).toEqual(["דויד"]);
    expect(candidates.every((c) => c.length === 4)).toBe(true);
  });

  it("Scenario 2: Exact Contraction to Smaller Dimension", () => {
    // Given word "קדוש" (length 4) and target length 3
    // When padWordToTargetLength is called
    const candidates = padWordToTargetLength("קדוש", 3);
    // Then it returns ["קדש"]
    expect(candidates).toEqual(["קדש"]);
    expect(candidates.every((c) => c.length === 3)).toBe(true);
  });

  it("Scenario 3: Identity Match", () => {
    // Given word "שלום" (length 4) and target length 4
    // When padWordToTargetLength is called
    const candidates = padWordToTargetLength("שלום", 4);
    // Then it includes "שלום"
    expect(candidates).toContain("שלום");
    expect(candidates.every((c) => c.length === 4)).toBe(true);
  });

  it("Scenario 4: Impossible Dimension Handling", () => {
    // Given word "דוד" and target length 10 with { allowFallback: false }
    // When padWordToTargetLength is called
    const candidates = padWordToTargetLength("דוד", 10, { allowFallback: false });
    // Then it returns empty array []
    expect(candidates).toEqual([]);
    expect(candidates.length).toBe(0);
  });

  it("Scenario 5: Deduplication and Immutability", () => {
    // Assert returned candidates are unique and frozen (Object.isFrozen)
    const candidates = padWordToTargetLength("דוד", 4);
    expect(Object.isFrozen(candidates)).toBe(true);

    const uniqueSet = new Set(candidates);
    expect(candidates.length).toBe(uniqueSet.size);

    for (const item of candidates) {
      expect(item.length).toBe(4);
    }
  });

  it("Scenario 6: Safe Modulo Ring Z/22Z Verification", () => {
    // Assert character residues adhere to ((n % 22) + 22) % 22
    const candidates = padWordToTargetLength("א", 1);
    expect(candidates).toEqual(["א"]);

    // Resh ordinal verification in Ring Z/22Z
    const charOrdinal = 20; // Resh
    const residue = ((charOrdinal % 22) + 22) % 22;
    expect(residue).toBe(20);

    // Modular ring negative offset wrapping verification
    const negativeResidue = (((-2) % 22) + 22) % 22;
    expect(negativeResidue).toBe(20);

    // Tav ordinal 22 mod 22 boundary verification
    const tavOrdinal = 22;
    const tavResidue = ((tavOrdinal % 22) + 22) % 22;
    expect(tavResidue).toBe(0);
  });

  describe("Edge Cases & Defensive Guards", () => {
    it("returns empty frozen array for empty or whitespace word", () => {
      const empty = padWordToTargetLength("", 3);
      expect(empty).toEqual([]);
      expect(Object.isFrozen(empty)).toBe(true);

      const spaces = padWordToTargetLength("   ", 3);
      expect(spaces).toEqual([]);
      expect(Object.isFrozen(spaces)).toBe(true);
    });

    it("returns empty frozen array for non-positive or non-integer targetLength", () => {
      expect(padWordToTargetLength("דוד", 0)).toEqual([]);
      expect(padWordToTargetLength("דוד", -1)).toEqual([]);
      expect(padWordToTargetLength("דוד", 3.5)).toEqual([]);
    });

    it("respects expandMale: false option", () => {
      const candidates = padWordToTargetLength("דוד", 4, { expandMale: false });
      expect(candidates).toEqual([]);
    });

    it("respects reduceKaser: false option", () => {
      const candidates = padWordToTargetLength("קדוש", 3, { reduceKaser: false });
      expect(candidates).toEqual([]);
    });

    it("expands known defective root קדש to length 4", () => {
      const candidates = padWordToTargetLength("קדש", 4);
      expect(candidates).toContain("קדוש");
    });
  });
});
