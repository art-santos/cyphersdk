import { describe, it, expect } from "bun:test";
import {
  ComplementaryTensEquivalenceCipher,
  AtbahCipher,
  complementaryTensEquivalence,
  atbah,
  CANONICAL_ATBAH_PAIRS,
  CANONICAL_ATBAH_FIXED_POINTS,
  STANDARD_HEBREW_ALPHABET_22,
  HEBREW_GEMATRIA_VALUES,
  safeMod22,
  type DecimalComplementPair,
} from "./index.ts";
import { CipherWord } from "../../../core/cipher-word/index.ts";

describe("TB-34: ComplementaryTensEquivalenceCipher (Atbah / Ring Z/22Z)", () => {
  describe("Scenario 1: Canonical Atbah Proofs", () => {
    it("should transform canonical plaintext 'אטבח' into 'טאחב' (א <-> ט, ב <-> ח)", () => {
      const cipher = new ComplementaryTensEquivalenceCipher();

      // Atbah name itself: א <-> ט, ב <-> ח
      expect(cipher.transform("אטבח")).toBe("טאחב");
      expect(cipher.transform("טאחב")).toBe("אטבח");

      // Verify all units pairs
      expect(cipher.transform("א")).toBe("ט");
      expect(cipher.transform("ט")).toBe("א");
      expect(cipher.transform("ב")).toBe("ח");
      expect(cipher.transform("ח")).toBe("ב");
      expect(cipher.transform("ג")).toBe("ז");
      expect(cipher.transform("ז")).toBe("ג");
      expect(cipher.transform("ד")).toBe("ו");
      expect(cipher.transform("ו")).toBe("ד");

      // Verify all tens pairs
      expect(cipher.transform("י")).toBe("צ");
      expect(cipher.transform("צ")).toBe("י");
      expect(cipher.transform("כ")).toBe("פ");
      expect(cipher.transform("פ")).toBe("כ");
      expect(cipher.transform("ל")).toBe("ע");
      expect(cipher.transform("ע")).toBe("ל");
      expect(cipher.transform("מ")).toBe("ס");
      expect(cipher.transform("ס")).toBe("מ");

      // Verify all hundreds pairs
      expect(cipher.transform("ק")).toBe("ת");
      expect(cipher.transform("ת")).toBe("ק");
      expect(cipher.transform("ר")).toBe("ש");
      expect(cipher.transform("ש")).toBe("ר");
    });

    it("should normalize Hebrew final letters (sofiot: ך, ם, ן, ף, ץ) to base letters before transformation", () => {
      const cipher = new ComplementaryTensEquivalenceCipher();

      // ך -> כ (20) -> פ (80)
      expect(cipher.transform("ך")).toBe("פ");
      // ם -> מ (40) -> ס (60)
      expect(cipher.transform("ם")).toBe("ס");
      // ן -> נ (50) -> fixed point נ (50)
      expect(cipher.transform("ן")).toBe("נ");
      // ף -> פ (80) -> כ (20)
      expect(cipher.transform("ף")).toBe("כ");
      // ץ -> צ (90) -> י (10)
      expect(cipher.transform("ץ")).toBe("י");
    });

    it("should support formatSofit and stripWhitespace transformation options", () => {
      const cipher = new ComplementaryTensEquivalenceCipher();

      // Whitespace stripping
      expect(
        cipher.transform("א ט ב ח", { stripWhitespace: true })
      ).toBe("טאחב");

      // formatSofit converts terminal base letters to final forms
      // 'פ' maps to 'כ', which at word-end becomes 'ך'
      expect(cipher.transform("פ", { formatSofit: true })).toBe("ך");
      expect(cipher.transform("פ")).toBe("כ");

      // 'ס' maps to 'מ', which at word-end becomes 'ם'
      expect(cipher.transform("ס", { formatSofit: true })).toBe("ם");
      expect(cipher.transform("ס")).toBe("מ");

      // 'נ' maps to 'נ' (fixed point), which at word-end becomes 'ן'
      expect(cipher.transform("נ", { formatSofit: true })).toBe("ן");

      // 'כ' maps to 'פ', which at word-end becomes 'ף'
      expect(cipher.transform("כ", { formatSofit: true })).toBe("ף");

      // 'י' maps to 'צ', which at word-end becomes 'ץ'
      expect(cipher.transform("י", { formatSofit: true })).toBe("ץ");

      // Preserve non-Hebrew characters and punctuation
      expect(cipher.transform("א1! ט")).toBe("ט1! א");
    });
  });

  describe("Scenario 2: Fixed Points Invariant", () => {
    it("should preserve fixed point characters ה (5) and נ (50) unconditionally", () => {
      const cipher = new ComplementaryTensEquivalenceCipher();

      expect(cipher.transform("ה")).toBe("ה");
      expect(cipher.transform("נ")).toBe("נ");

      expect(cipher.getPermutedIndex(4)).toBe(4);
      expect(cipher.getPermutedIndex(13)).toBe(13);

      expect(cipher.fixedPoints).toEqual([4, 13]);
      expect(cipher.fixedPoints).toBe(CANONICAL_ATBAH_FIXED_POINTS);
    });

    it("should handle mapFixedPointsToNull option in complement queries", () => {
      const defaultCipher = new ComplementaryTensEquivalenceCipher();
      expect(defaultCipher.mapFixedPointsToNull).toBe(false);
      expect(defaultCipher.getComplementOrNull(4)).toBe(4);
      expect(defaultCipher.getComplementOrNull(13)).toBe(13);
      expect(defaultCipher.getComplementOrNull(0)).toBe(8);

      const nullCipher = new ComplementaryTensEquivalenceCipher({
        mapFixedPointsToNull: true,
      });
      expect(nullCipher.mapFixedPointsToNull).toBe(true);
      expect(nullCipher.getComplementOrNull(4)).toBeNull();
      expect(nullCipher.getComplementOrNull(13)).toBeNull();
      expect(nullCipher.getComplementOrNull(0)).toBe(8);
      // Involution remains guaranteed on transform even with option set
      expect(nullCipher.transform("ה")).toBe("ה");
    });
  });

  describe("Scenario 3: Mathematical Involution Invariant", () => {
    it("should satisfy f(f(x)) === x for every Hebrew alphabet letter", () => {
      const cipher = new ComplementaryTensEquivalenceCipher();

      for (const letter of STANDARD_HEBREW_ALPHABET_22) {
        const transformedOnce = cipher.transform(letter);
        const transformedTwice = cipher.transform(transformedOnce);
        expect(transformedTwice).toBe(letter);
      }
    });

    it("should satisfy f(f(v)) === v for arbitrary numerical residue vectors", () => {
      const cipher = new ComplementaryTensEquivalenceCipher();
      const testVector = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];

      const encVector = cipher.transformVector(testVector);
      const decVector = cipher.transformVector(encVector);

      expect(decVector).toEqual(testVector);
      expect(cipher.isInvolution).toBe(true);
    });

    it("should satisfy f(f(word)) === word for CipherWord instances", () => {
      const cipher = new ComplementaryTensEquivalenceCipher();
      const originalWord = new CipherWord([0, 8, 1, 7, 4, 13]);

      const encWord = cipher.transformWord(originalWord);
      const decWord = cipher.transformWord(encWord);

      expect(decWord.values).toEqual(originalWord.values);
    });
  });

  describe("Scenario 4: Sum Complement Tiers", () => {
    it("should group pairs into units (sum=10), tens (sum=100), and hundreds (sum=500)", () => {
      const cipher = new ComplementaryTensEquivalenceCipher();
      expect(cipher.pairs.length).toBe(10);

      const unitsPairs = cipher.pairs.filter((p: DecimalComplementPair) => p.tier === "units");
      const tensPairs = cipher.pairs.filter((p: DecimalComplementPair) => p.tier === "tens");
      const hundredsPairs = cipher.pairs.filter((p: DecimalComplementPair) => p.tier === "hundreds");

      expect(unitsPairs.length).toBe(4);
      expect(tensPairs.length).toBe(4);
      expect(hundredsPairs.length).toBe(2);

      // Verify units: sum must be 10
      for (const pair of unitsPairs) {
        expect(pair.sum).toBe(10);
        expect(pair.gematriaA + pair.gematriaB).toBe(10);
        expect(HEBREW_GEMATRIA_VALUES[pair.indexA]).toBe(pair.gematriaA);
        expect(HEBREW_GEMATRIA_VALUES[pair.indexB]).toBe(pair.gematriaB);
      }

      // Verify tens: sum must be 100
      for (const pair of tensPairs) {
        expect(pair.sum).toBe(100);
        expect(pair.gematriaA + pair.gematriaB).toBe(100);
        expect(HEBREW_GEMATRIA_VALUES[pair.indexA]).toBe(pair.gematriaA);
        expect(HEBREW_GEMATRIA_VALUES[pair.indexB]).toBe(pair.gematriaB);
      }

      // Verify hundreds: sum must be 500
      for (const pair of hundredsPairs) {
        expect(pair.sum).toBe(500);
        expect(pair.gematriaA + pair.gematriaB).toBe(500);
        expect(HEBREW_GEMATRIA_VALUES[pair.indexA]).toBe(pair.gematriaA);
        expect(HEBREW_GEMATRIA_VALUES[pair.indexB]).toBe(pair.gematriaB);
      }
    });

    it("should match CANONICAL_ATBAH_PAIRS constant exactly", () => {
      const cipher = new ComplementaryTensEquivalenceCipher();
      expect(cipher.pairs).toEqual(CANONICAL_ATBAH_PAIRS);
    });
  });

  describe("Scenario 5: String and Numerical Vector Overloads", () => {
    it("should transform identically via transform and transformVector", () => {
      const cipher = new ComplementaryTensEquivalenceCipher();

      const text = "אטבח";
      const vector = [0, 8, 1, 7];

      const transformedText = cipher.transform(text);
      const transformedVector = cipher.transformVector(vector);

      expect(transformedText).toBe("טאחב");
      expect(transformedVector).toEqual([8, 0, 7, 1]);

      for (let i = 0; i < transformedText.length; i++) {
        const char = transformedText[i];
        const idx = STANDARD_HEBREW_ALPHABET_22.indexOf(char!);
        expect(idx).toBe(transformedVector[i]!);
      }
    });

    it("should provide encrypt and decrypt as involution synonyms", () => {
      const cipher = new ComplementaryTensEquivalenceCipher();

      expect(cipher.encrypt("אטבח")).toBe("טאחב");
      expect(cipher.decrypt("טאחב")).toBe("אטבח");

      expect(cipher.encrypt([0, 8])).toEqual([8, 0]);
      expect(cipher.decrypt([8, 0])).toEqual([0, 8]);
    });

    it("should support standalone helper functions complementaryTensEquivalence and atbah", () => {
      expect(complementaryTensEquivalence("אטבח")).toBe("טאחב");
      expect(atbah("טאחב")).toBe("אטבח");

      expect(complementaryTensEquivalence([0, 8])).toEqual([8, 0]);
      expect(atbah([8, 0])).toEqual([0, 8]);

      // AtbahCipher class alias
      const aliasedCipher = new AtbahCipher();
      expect(aliasedCipher.transform("אטבח")).toBe("טאחב");
    });
  });

  describe("Scenario 6: Safe Ring Modulo Invariant", () => {
    it("should normalize negative and out-of-bounds indices via Euclidean modulo in Z/22Z", () => {
      const cipher = new ComplementaryTensEquivalenceCipher();

      // safeMod22(-1) = 21 (ת, 400). In hundreds tier, ת <-> ק (18, 100).
      expect(safeMod22(-1)).toBe(21);
      expect(cipher.getPermutedIndex(-1)).toBe(18);
      expect(cipher.getComplementIndex(-1)).toBe(18);

      // safeMod22(22) = 0 (א, 1). In units tier, א <-> ט (8, 9).
      expect(safeMod22(22)).toBe(0);
      expect(cipher.getPermutedIndex(22)).toBe(8);

      // Vector with out-of-bounds residues
      const rawVector = [-1, 22, -22, 45];
      // -1 -> 21 -> 18 (ת -> ק)
      // 22 -> 0 -> 8 (א -> ט)
      // -22 -> 0 -> 8 (א -> ט)
      // 45 -> 1 -> 7 (ב -> ח)
      const transformed = cipher.transformVector(rawVector);
      expect(transformed).toEqual([18, 8, 8, 7]);
    });
  });

  describe("Scenario 7: Native Iterable Ergonomics", () => {
    it("should implement the iterable protocol yielding all 10 DecimalComplementPair objects", () => {
      const cipher = new ComplementaryTensEquivalenceCipher();

      const collected: DecimalComplementPair[] = [];
      for (const pair of cipher) {
        collected.push(pair);
      }

      expect(collected.length).toBe(10);
      expect(collected[0]?.charA).toBe("א");
      expect(collected[0]?.charB).toBe("ט");
      expect(collected[0]?.tier).toBe("units");

      // Array spread operator
      const spread = [...cipher];
      expect(spread.length).toBe(10);
      expect(spread).toEqual(collected);
    });
  });

  describe("Scenario 8: Diagnostic Inspection", () => {
    it("should format a summary string matching the canonical specification", () => {
      const cipher = new ComplementaryTensEquivalenceCipher();

      expect(cipher.toString()).toBe(
        "ComplementaryTensEquivalenceCipher(pairs=10, fixed=[4, 13], name='Atbah')"
      );
    });

    it("should produce a frozen, structured JSON serialization record via toJSON()", () => {
      const cipher = new ComplementaryTensEquivalenceCipher();
      const json = cipher.toJSON();

      expect(json.name).toBe("Atbah");
      expect(json.modulus).toBe(22);
      expect(json.isInvolution).toBe(true);
      expect(json.pairsCount).toBe(10);
      expect(json.fixedPoints).toEqual([4, 13]);
      expect(json.mapFixedPointsToNull).toBe(false);
      expect(Array.isArray(json.pairs)).toBe(true);
      expect(Object.isFrozen(json)).toBe(true);
    });
  });
});
