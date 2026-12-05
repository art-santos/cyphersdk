import { describe, it, expect } from "bun:test";
import { generateSpellingVariants } from "./index.ts";

describe("spelling-variant-expansion Component Quad", () => {
  it("Scenario 1: Defective to Plene Expansion (Male)", () => {
    const variants = generateSpellingVariants("דוד", { expandMale: true });
    expect(variants).toContain("דוד");
    expect(variants).toContain("דויד");
  });

  it("Scenario 2: Plene to Defective Reduction (Kaser)", () => {
    const variants = generateSpellingVariants("קדוש", { reduceKaser: true });
    expect(variants).toContain("קדוש");
    expect(variants).toContain("קדש");
  });

  it("Scenario 3: Preservation of Original Word", () => {
    const word = "שלום";
    const variants = generateSpellingVariants(word);
    expect(variants[0]).toBe(word);
  });

  it("Scenario 4: Deduplication", () => {
    const variants = generateSpellingVariants("דוד");
    const unique = new Set(variants);
    expect(variants.length).toBe(unique.size);
  });

  it("Scenario 5: Max Variants Limit", () => {
    const variants = generateSpellingVariants("קדוש", { maxVariants: 2 });
    expect(variants.length).toBeLessThanOrEqual(2);
  });

  it("Scenario 6: Safe Modulo Ring Z/22Z Verification", () => {
    const variants = generateSpellingVariants("א");
    expect(variants.length).toBe(1);
    expect(variants[0]).toBe("א");
  });
});
