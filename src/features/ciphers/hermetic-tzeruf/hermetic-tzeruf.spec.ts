/**
 * @file hermetic-tzeruf.spec.ts
 * @description The Empirical Proofs: Exhaustive test suite for Hermetic,
 * Steganographic & Kabbalistic Mathematics (Paradigm 8).
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  toModulo9Chambers,
  expandLetterToTriad,
  permuteTriad,
} from "./hermetic-tzeruf.service.ts";
import {
  AiqBekarConfigSchema,
  MiluyInputSchema,
  TriadPermutationInputSchema,
} from "./hermetic-tzeruf.schema.ts";

describe("hermetic-tzeruf: Modulo-9 Chamber Equivalence (Aiq Beker)", () => {
  it("maps letters accurately into the 9 chambers and 3 tiers", () => {
    // Chamber 1: Alef (1), Yod (10), Qof (100)
    const alef = toModulo9Chambers(0); // Alef (val 1)
    expect(alef.chamberIndex).toBe(1);
    expect(alef.tier).toBe(1);

    const yod = toModulo9Chambers(9); // Yod (val 10)
    expect(yod.chamberIndex).toBe(1);
    expect(yod.tier).toBe(2);

    const qof = toModulo9Chambers(18); // Qof (val 100)
    expect(qof.chamberIndex).toBe(1);
    expect(qof.tier).toBe(3);

    // Chamber 2: Bet (2), Kaf (20), Resh (200)
    const bet = toModulo9Chambers(1); // Bet (val 2)
    expect(bet.chamberIndex).toBe(2);
    expect(bet.tier).toBe(1);

    const kaf = toModulo9Chambers(10); // Kaf (val 20)
    expect(kaf.chamberIndex).toBe(2);
    expect(kaf.tier).toBe(2);

    const resh = toModulo9Chambers(19); // Resh (val 200)
    expect(resh.chamberIndex).toBe(2);
    expect(resh.tier).toBe(3);
  });

  it("handles string Hebrew glyphs", () => {
    const alef = toModulo9Chambers("א");
    expect(alef.chamberIndex).toBe(1);
    expect(alef.tier).toBe(1);

    const tav = toModulo9Chambers("ת"); // Tav = 400 -> ((400-1)%9)+1 = 4, Tier 3
    expect(tav.chamberIndex).toBe(4);
    expect(tav.tier).toBe(3);
  });
});

describe("hermetic-tzeruf: Canonical Miluy Triad Expander", () => {
  it("expands Hebrew letters into canonical triliteral triads", () => {
    const alef = expandLetterToTriad(0);
    expect(alef.sourceGlyph).toBe("א");
    expect(alef.text).toBe("אלף");
    expect(alef.vector).toEqual([0, 11, 16]);
    expect(alef.gematria).toBe(111); // 1 + 30 + 80 = 111

    const bet = expandLetterToTriad("ב");
    expect(bet.sourceGlyph).toBe("ב");
    expect(bet.text).toBe("בית");
    expect(bet.vector).toEqual([1, 9, 21]);
    expect(bet.gematria).toBe(412); // 2 + 10 + 400 = 412
  });

  it("supports DevEx introspection methods", () => {
    const alef = expandLetterToTriad(0);
    expect(alef.toString()).toBe("MiluyTriad(א -> אלף [0, 11, 16])");
    expect(typeof alef.toJSON()).toBe("object");
  });
});

describe("hermetic-tzeruf: Triad Tzeruf Permutation", () => {
  it("computes all 6 permutations for vector input", () => {
    const res = permuteTriad([0, 11, 16]);
    expect(res.count).toBe(6);
    expect(res.permutations.length).toBe(6);
    expect(res.permutations).toEqual([
      [0, 11, 16],
      [0, 16, 11],
      [11, 0, 16],
      [11, 16, 0],
      [16, 0, 11],
      [16, 11, 0],
    ]);
  });

  it("computes all 6 permutations for string glyph input", () => {
    const res = permuteTriad("אמת");
    expect(res.count).toBe(6);
    expect(res.original).toEqual([0, 12, 21]); // Alef(0), Mem(12), Tav(21)
  });
});

describe("hermetic-tzeruf: Effect schema validations", () => {
  it("validates schemas for all hermetic types", () => {
    expect(Schema.is(AiqBekarConfigSchema)({ alphabetSize: 22 })).toBe(true);
    expect(Schema.is(MiluyInputSchema)(0)).toBe(true);
    expect(Schema.is(MiluyInputSchema)("א")).toBe(true);
    expect(Schema.is(TriadPermutationInputSchema)([0, 1, 2])).toBe(true);
    expect(Schema.is(TriadPermutationInputSchema)("אבג")).toBe(true);
  });
});
