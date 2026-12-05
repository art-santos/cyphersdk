import { describe, it, expect } from "bun:test";
import {
  ReciprocalAffineReflectionCipher,
  AtbashCipher,
  reciprocalAffineReflection,
  atbash,
  STANDARD_HEBREW_ALPHABET_22,
  SOFIT_TO_BASE_MAP,
  safeMod22,
  type AtbashPair,
} from "./index.ts";
import { CipherWord } from "../../../core/cipher-word/index.ts";

describe("TB-31: ReciprocalAffineReflectionCipher (Atbash Involution / Ring Z/22Z)", () => {
  describe("Scenario 1: Canonical Biblical Atbash Proofs", () => {
    it("should decode canonical biblical ciphertexts Sheshach (Jer 25:26) and Lev Kamai (Jer 51:1)", () => {
      const cipher = new ReciprocalAffineReflectionCipher();

      // Jeremiah 25:26: ששך (Sheshach) -> בבל (Babel)
      // ש (20) -> ב (1), ש (20) -> ב (1), ך (normalized to כ = 10) -> ל (11)
      const sheshach = "ששך";
      const babel = cipher.transform(sheshach);
      expect(babel).toBe("בבל");

      // Involution check: transforming Babel returns Sheshach (with sofit formatting) or Sheshach base
      expect(cipher.transform(babel)).toBe("ששכ");
      expect(cipher.transform(babel, { formatSofit: true })).toBe("ששך");

      // Jeremiah 51:1: לב קמי (Lev Kamai) -> כשדים (Kasdim)
      // ל (11) -> כ (10), ב (1) -> ש (20), ק (18) -> ד (3), מ (12) -> י (9), י (9) -> מ (12)
      const levKamai = "לב קמי";
      // With whitespace preserved
      expect(cipher.transform(levKamai)).toBe("כש דימ");
      expect(cipher.transform(levKamai, { formatSofit: true })).toBe("כש דים");

      // With whitespace stripped and terminal sofit formatting
      expect(cipher.transform(levKamai, { stripWhitespace: true, formatSofit: true })).toBe("כשדים");
      expect(cipher.transform("לבקמי", { formatSofit: true })).toBe("כשדים");

      // Inverse: transforming Kasdim yields Lev Kamai
      expect(cipher.transform("כשדים")).toBe("לבקמי");
    });

    it("should work via the AtbashCipher alias identically", () => {
      const aliasCipher = new AtbashCipher();
      expect(aliasCipher.transform("ששך")).toBe("בבל");
      expect(aliasCipher.transform("לבקמי", { formatSofit: true })).toBe("כשדים");
    });
  });

  describe("Scenario 2: Mathematical Involution Invariant", () => {
    it("should strictly preserve f(f(x)) === x for arbitrary Hebrew texts", () => {
      const cipher = new ReciprocalAffineReflectionCipher();
      const testWords = [
        "בראשית",
        "אלהימ",
        "שמימ",
        "ארצ",
        "שלומ",
        "אמת",
        "יהוה",
        "קדוש",
        "מקדש",
        "אבגדהוזחטיכלמנסעפצקרשת",
      ];

      for (const word of testWords) {
        const encrypted = cipher.transform(word);
        const decrypted = cipher.transform(encrypted);
        expect(decrypted).toBe(word);
      }
    });

    it("should guarantee transformVector(transformVector(v)) === v for all numerical vectors", () => {
      const cipher = new ReciprocalAffineReflectionCipher();
      const vectors = [
        [0, 1, 2, 3, 4, 5],
        [21, 20, 19, 18, 17, 16],
        [10, 11],
        [0, 21],
        [1, 20],
        [7, 14, 2, 19, 0, 21, 10, 11],
      ];

      for (const vec of vectors) {
        const reflected = cipher.transformVector(vec);
        const restored = cipher.transformVector(reflected);
        expect(restored).toEqual(vec);
      }
    });
  });

  describe("Scenario 3: Disjoint Pair Exhaustion", () => {
    it("should partition the 22 consonants into exactly 11 disjoint reciprocal pairs", () => {
      const cipher = new ReciprocalAffineReflectionCipher();
      const pairs = cipher.pairs;

      expect(pairs.length).toBe(11);
      expect(Object.isFrozen(pairs)).toBe(true);

      const seenIndices = new Set<number>();
      const seenChars = new Set<string>();

      const expectedCanonicalPairs: readonly [string, string][] = [
        ["א", "ת"],
        ["ב", "ש"],
        ["ג", "ר"],
        ["ד", "ק"],
        ["ה", "צ"],
        ["ו", "פ"],
        ["ז", "ע"],
        ["ח", "ס"],
        ["ט", "נ"],
        ["י", "מ"],
        ["כ", "ל"],
      ];

      for (let i = 0; i < 11; i++) {
        const pair = pairs[i]!;
        const expected = expectedCanonicalPairs[i]!;

        expect(pair.charA).toBe(expected[0]);
        expect(pair.charB).toBe(expected[1]);
        expect(pair.indexA).toBe(i);
        expect(pair.indexB).toBe(21 - i);
        expect(pair.indexA + pair.indexB).toBe(21);
        expect(Object.isFrozen(pair)).toBe(true);

        seenIndices.add(pair.indexA);
        seenIndices.add(pair.indexB);
        seenChars.add(pair.charA);
        seenChars.add(pair.charB);
      }

      // All 22 consonants are present and strictly disjoint
      expect(seenIndices.size).toBe(22);
      expect(seenChars.size).toBe(22);
      expect(cipher.isInvolution).toBe(true);
    });
  });

  describe("Scenario 4: String and Numerical Vector Overloads", () => {
    it("should produce isomorphic outputs between string and numerical representations", () => {
      const cipher = new ReciprocalAffineReflectionCipher();

      // "אבג" -> [0, 1, 2] -> reflected to [21, 20, 19] -> "תשר"
      const stringResult = cipher.transform("אבג");
      const vectorResult = cipher.transformVector([0, 1, 2]);

      expect(stringResult).toBe("תשר");
      expect(vectorResult).toEqual([21, 20, 19]);

      // Transforming string back
      expect(cipher.transform(stringResult)).toBe("אבג");
      expect(cipher.transformVector(vectorResult)).toEqual([0, 1, 2]);
    });

    it("should integrate seamlessly with CipherWord domain entity via transformWord", () => {
      const cipher = new ReciprocalAffineReflectionCipher();
      // "ששכ" -> [20, 20, 10]
      const word = new CipherWord([20, 20, 10]);

      const reflectedWord = cipher.transformWord(word);
      expect(reflectedWord instanceof CipherWord).toBe(true);
      // [20, 20, 10] reflects to [1, 1, 11] -> "בבל"
      expect(reflectedWord.toArray()).toEqual([1, 1, 11]);

      // Word involution
      const recoveredWord = cipher.transformWord(reflectedWord);
      expect(recoveredWord.toArray()).toEqual([20, 20, 10]);
    });

    it("should support standalone reciprocalAffineReflection and atbash functional helpers", () => {
      expect(reciprocalAffineReflection("ששך")).toBe("בבל");
      expect(reciprocalAffineReflection([20, 20, 10])).toEqual([1, 1, 11]);
      expect(atbash("ששך")).toBe("בבל");
      expect(atbash([0, 1, 21])).toEqual([21, 20, 0]);
    });
  });

  describe("Scenario 5: Safe Ring Modulo Invariant", () => {
    it("should map negative and out-of-range residues safely via safeMod22", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
      expect(safeMod22(45)).toBe(1);

      const cipher = new ReciprocalAffineReflectionCipher();
      // f(x) = 21 - x mod 22
      // For x = 0: 21
      // For x = 21: 0
      // For x = -1: (21 - (-1)) mod 22 = 22 mod 22 = 0
      // For x = 22: (21 - 22) mod 22 = -1 mod 22 = 21
      // For x = -22: (21 - (-22)) mod 22 = 43 mod 22 = 21
      expect(cipher.getReflectedIndex(0)).toBe(21);
      expect(cipher.getReflectedIndex(21)).toBe(0);
      expect(cipher.getReflectedIndex(-1)).toBe(0);
      expect(cipher.getReflectedIndex(22)).toBe(21);
      expect(cipher.getReflectedIndex(-22)).toBe(21);

      const negativeVector = [-1, 22, -22];
      const reflected = cipher.transformVector(negativeVector);
      expect(reflected).toEqual([0, 21, 21]);

      for (const val of reflected) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should preserve non-alphabet characters and whitespace during text transformation", () => {
      const cipher = new ReciprocalAffineReflectionCipher();
      const input = "שלום עולם! 123";
      const transformed = cipher.transform(input);

      // Spaces, digits, and exclamation mark must be preserved
      expect(transformed.includes(" ")).toBe(true);
      expect(transformed.includes("123")).toBe(true);
      expect(transformed.endsWith("!") || transformed.includes("!")).toBe(true);

      // Involution preserves non-alphabet characters
      const back = cipher.transform(transformed);
      expect(back).toBe("שלומ עולמ! 123");
    });
  });

  describe("Scenario 6: Native Iterable Ergonomics", () => {
    it("should allow iteration over all 11 pairs via for...of and spread syntax", () => {
      const cipher = new ReciprocalAffineReflectionCipher();

      // Spread iterable
      const spreadPairs = [...cipher];
      expect(spreadPairs.length).toBe(11);

      // for...of iteration
      const collected: AtbashPair[] = [];
      for (const pair of cipher) {
        collected.push(pair);
        expect(pair.indexA + pair.indexB).toBe(21);
      }
      expect(collected.length).toBe(11);
      expect(collected[0]!.charA).toBe("א");
      expect(collected[0]!.charB).toBe("ת");
      expect(collected[10]!.charA).toBe("כ");
      expect(collected[10]!.charB).toBe("ל");
    });
  });

  describe("Scenario 7: Empty String & Vector Safety", () => {
    it("should handle empty string and vector inputs safely without throwing", () => {
      const cipher = new ReciprocalAffineReflectionCipher();

      expect(cipher.transform("")).toBe("");
      expect(cipher.transformVector([])).toEqual([]);
      expect(Object.isFrozen(cipher.transformVector([]))).toBe(true);
    });

    it("should enforce deep immutability on returned arrays and objects", () => {
      const cipher = new ReciprocalAffineReflectionCipher();
      const vec = cipher.transformVector([1, 2, 3]);
      expect(Object.isFrozen(vec)).toBe(true);
      expect(Object.isFrozen(cipher.pairs)).toBe(true);
      expect(Object.isFrozen(cipher.pairs[0])).toBe(true);
      expect(Object.isFrozen(cipher.toJSON())).toBe(true);
    });
  });

  describe("Scenario 8: Diagnostic Inspection & Custom Modulus Support", () => {
    it("should format clean toString() summary string", () => {
      const cipher = new ReciprocalAffineReflectionCipher();
      expect(cipher.toString()).toBe(
        "ReciprocalAffineReflectionCipher(modulus=22, pairs=11, involution=true)"
      );
    });

    it("should serialize to JSON with diagnostic properties", () => {
      const cipher = new ReciprocalAffineReflectionCipher();
      const json = cipher.toJSON();

      expect(json["modulus"]).toBe(22);
      expect(json["pairsCount"]).toBe(11);
      expect(json["isInvolution"]).toBe(true);
      expect(Array.isArray(json["pairs"])).toBe(true);
      expect(Object.isFrozen(json)).toBe(true);
    });

    it("should support custom even modulus such as Latin alphabet (m = 26)", () => {
      const latinAlphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
      const latinCipher = new ReciprocalAffineReflectionCipher({
        modulus: 26,
        alphabet: latinAlphabet,
      });

      expect(latinCipher.modulus).toBe(26);
      expect(latinCipher.pairs.length).toBe(13);
      expect(latinCipher.isInvolution).toBe(true);

      // A (0) <-> Z (25), B (1) <-> Y (24)
      expect(latinCipher.transform("AZBY")).toBe("ZAYB");
      expect(latinCipher.transform(latinCipher.transform("AZBY"))).toBe("AZBY");
      expect(latinCipher.transformVector([0, 25])).toEqual([25, 0]);
    });

    it("should defensively reject invalid modulus configurations", () => {
      // Modulus < 2
      expect(() => new ReciprocalAffineReflectionCipher(1)).toThrow();
      expect(() => new ReciprocalAffineReflectionCipher(0)).toThrow();
      expect(() => new ReciprocalAffineReflectionCipher(-10)).toThrow();
      expect(() => new ReciprocalAffineReflectionCipher(3.14)).toThrow();
      expect(() => new ReciprocalAffineReflectionCipher(NaN)).toThrow();
    });
  });
});
