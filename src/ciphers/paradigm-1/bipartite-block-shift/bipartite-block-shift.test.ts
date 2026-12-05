import { describe, it, expect } from "bun:test";
import {
  BipartiteBlockShiftCipher,
  AlbamCipher,
  bipartiteBlockShift,
  albam,
  STANDARD_HEBREW_ALPHABET_22,
  STANDARD_LATIN_ALPHABET_26,
  SOFIT_TO_BASE_MAP,
  BASE_TO_SOFIT_MAP,
  safeMod22,
  type AlbamPair,
} from "./index.ts";
import { CipherWord } from "../../../core/cipher-word/index.ts";
import { InvalidModulusError } from "../../../domain/errors/index.ts";

describe("TB-32: BipartiteBlockShiftCipher (Albam / ROT11 / Ring Z/22Z)", () => {
  describe("Scenario 1: Canonical Albam Pairs Proof", () => {
    it("should transform canonical Hebrew bipartite shift pairs (א <-> ל, ב <-> מ, etc.)", () => {
      const cipher = new BipartiteBlockShiftCipher();

      // Individual canonical pairs
      expect(cipher.transform("א")).toBe("ל");
      expect(cipher.transform("ל")).toBe("א");
      expect(cipher.transform("ב")).toBe("מ");
      expect(cipher.transform("מ")).toBe("ב");
      expect(cipher.transform("ג")).toBe("נ");
      expect(cipher.transform("נ")).toBe("ג");
      expect(cipher.transform("ד")).toBe("ס");
      expect(cipher.transform("ס")).toBe("ד");
      expect(cipher.transform("ה")).toBe("ע");
      expect(cipher.transform("ע")).toBe("ה");
      expect(cipher.transform("ו")).toBe("פ");
      expect(cipher.transform("פ")).toBe("ו");
      expect(cipher.transform("ז")).toBe("צ");
      expect(cipher.transform("צ")).toBe("ז");
      expect(cipher.transform("ח")).toBe("ק");
      expect(cipher.transform("ק")).toBe("ח");
      expect(cipher.transform("ט")).toBe("ר");
      expect(cipher.transform("ר")).toBe("ט");
      expect(cipher.transform("י")).toBe("ש");
      expect(cipher.transform("ש")).toBe("י");
      expect(cipher.transform("כ")).toBe("ת");
      expect(cipher.transform("ת")).toBe("כ");

      // Canonical pair words: אל -> לא, במ -> מב
      expect(cipher.transform("אל")).toBe("לא");
      expect(cipher.transform("במ")).toBe("מב");

      // Full Albam name: אלבם (Alef-Lamed-Bet-Mem) -> לאמב (Lamed-Alef-Mem-Bet)
      expect(cipher.transform("אלבם")).toBe("לאמב");
      expect(cipher.transform("לאמב")).toBe("אלבמ");
      expect(cipher.transform("לאמב", { formatSofit: true })).toBe("אלבם");
      expect(cipher.transform("אלבמ")).toBe("לאמב");
    });

    it("should normalize Hebrew final letters (sofiot: ך, ם, ן, ף, ץ) to base letters", () => {
      const cipher = new BipartiteBlockShiftCipher();

      // ך -> כ (10) -> ת (21)
      expect(cipher.transform("ך")).toBe("ת");
      // ם -> מ (12) -> ב (1)
      expect(cipher.transform("ם")).toBe("ב");
      // ן -> נ (13) -> ג (2)
      expect(cipher.transform("ן")).toBe("ג");
      // ף -> פ (16) -> ו (5)
      expect(cipher.transform("ף")).toBe("ו");
      // ץ -> צ (17) -> ז (6)
      expect(cipher.transform("ץ")).toBe("ז");
    });

    it("should support formatSofit and stripWhitespace options", () => {
      const cipher = new BipartiteBlockShiftCipher();

      // "אל בם" with stripWhitespace -> "לאמב"
      expect(cipher.transform("אל בם", { stripWhitespace: true })).toBe("לאמב");

      // Word ending with 'כ' should become 'ך' with formatSofit
      // 'ת' maps to 'כ', which at word-end becomes 'ך'
      expect(cipher.transform("ת", { formatSofit: true })).toBe("ך");
      expect(cipher.transform("ת")).toBe("כ");

      // 'ב' maps to 'מ', which at word-end becomes 'ם'
      expect(cipher.transform("ב", { formatSofit: true })).toBe("ם");
      expect(cipher.transform("ב")).toBe("מ");

      // 'ג' maps to 'נ', which at word-end becomes 'ן'
      expect(cipher.transform("ג", { formatSofit: true })).toBe("ן");

      // 'ו' maps to 'פ', which at word-end becomes 'ף'
      expect(cipher.transform("ו", { formatSofit: true })).toBe("ף");

      // 'ז' maps to 'צ', which at word-end becomes 'ץ'
      expect(cipher.transform("ז", { formatSofit: true })).toBe("ץ");
    });

    it("should work identically via AlbamCipher alias and standalone functions", () => {
      const aliasCipher = new AlbamCipher();
      expect(aliasCipher.transform("אלבם")).toBe("לאמב");
      expect(bipartiteBlockShift("אלבם")).toBe("לאמב");
      expect(albam("אלבם")).toBe("לאמב");
    });
  });

  describe("Scenario 2: Mathematical Involution Invariant", () => {
    it("should strictly guarantee f(f(x)) === x across arbitrary Hebrew words", () => {
      const cipher = new BipartiteBlockShiftCipher();
      const testWords = [
        "אלבמ",
        "לאמב",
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

    it("should strictly guarantee transformVector(transformVector(v)) === v for all numerical vectors", () => {
      const cipher = new BipartiteBlockShiftCipher();
      const vectors: readonly (readonly number[])[] = [
        [0, 11],
        [1, 12],
        [0, 1, 2, 3, 4, 5],
        [11, 12, 13, 14, 15, 16],
        [21, 20, 19, 18, 17],
        [7, 18, 8, 19, 9, 20, 10, 21],
      ];

      for (const vec of vectors) {
        const transformed = cipher.transformVector(vec);
        const restored = cipher.transformVector(transformed);
        expect(restored).toEqual(vec);
      }
    });

    it("should have isInvolution flag true and encrypt/decrypt as perfect inverses", () => {
      const cipher = new BipartiteBlockShiftCipher();
      expect(cipher.isInvolution).toBe(true);

      const text = "בראשית";
      const encText = cipher.encrypt(text);
      const decText = cipher.decrypt(encText);
      expect(decText).toBe(text);

      const vec = [0, 1, 2, 11, 12, 13];
      const encVec = cipher.encrypt(vec);
      const decVec = cipher.decrypt(encVec);
      expect(decVec).toEqual(vec);
    });
  });

  describe("Scenario 3: Disjoint Pair Exhaustion", () => {
    it("should partition the 22-letter alphabet into exactly 11 disjoint pairs", () => {
      const cipher = new BipartiteBlockShiftCipher();
      const pairs = cipher.pairs;

      expect(pairs.length).toBe(11);
      expect(Object.isFrozen(pairs)).toBe(true);

      const seenA = new Set<number>();
      const seenB = new Set<number>();
      const seenChars = new Set<string>();

      for (const pair of pairs) {
        expect(Object.isFrozen(pair)).toBe(true);
        expect(pair.offset).toBe(11);
        expect(pair.indexB - pair.indexA).toBe(11);
        expect(pair.indexA).toBeGreaterThanOrEqual(0);
        expect(pair.indexA).toBeLessThan(11);
        expect(pair.indexB).toBeGreaterThanOrEqual(11);
        expect(pair.indexB).toBeLessThan(22);

        expect(cipher.alphabet[pair.indexA]).toBe(pair.charA);
        expect(cipher.alphabet[pair.indexB]).toBe(pair.charB);

        seenA.add(pair.indexA);
        seenB.add(pair.indexB);
        seenChars.add(pair.charA);
        seenChars.add(pair.charB);
      }

      expect(seenA.size).toBe(11);
      expect(seenB.size).toBe(11);
      expect(seenChars.size).toBe(22);
    });
  });

  describe("Scenario 4: Odd Modulus & Invalid Parameter Rejection", () => {
    it("should throw InvalidModulusError when initialized with an odd modulus", () => {
      expect(() => new BipartiteBlockShiftCipher(21)).toThrow(InvalidModulusError);
      expect(() => new BipartiteBlockShiftCipher(23)).toThrow(InvalidModulusError);
      expect(() => new BipartiteBlockShiftCipher(25)).toThrow(InvalidModulusError);
      expect(() => new BipartiteBlockShiftCipher(1)).toThrow(InvalidModulusError);
      expect(() => new BipartiteBlockShiftCipher({ modulus: 21 })).toThrow(
        InvalidModulusError
      );
    });

    it("should throw InvalidModulusError when initialized with non-integer or modulus < 2", () => {
      expect(() => new BipartiteBlockShiftCipher(0)).toThrow(InvalidModulusError);
      expect(() => new BipartiteBlockShiftCipher(-2)).toThrow(InvalidModulusError);
      expect(() => new BipartiteBlockShiftCipher(22.4)).toThrow(InvalidModulusError);
      expect(() => new BipartiteBlockShiftCipher(NaN)).toThrow(InvalidModulusError);
      expect(() => new BipartiteBlockShiftCipher(Infinity)).toThrow(InvalidModulusError);
    });

    it("should attach typed metadata to InvalidModulusError", () => {
      try {
        new BipartiteBlockShiftCipher(21);
        expect.unreachable();
      } catch (err) {
        expect(err).toBeInstanceOf(InvalidModulusError);
        const modErr = err as InvalidModulusError;
        expect(modErr._tag).toBe("InvalidModulusError");
        expect(modErr.modulus).toBe(21);
      }
    });
  });

  describe("Scenario 5: String, Numerical Vector, and CipherWord Overloads", () => {
    it("should produce isomorphic outputs between string and numerical vector transformations", () => {
      const cipher = new BipartiteBlockShiftCipher();

      const text = "אבגדה";
      const vec = [0, 1, 2, 3, 4];

      const shiftedText = cipher.transform(text);
      const shiftedVec = cipher.transformVector(vec);

      expect(shiftedText).toBe("למנסע");
      expect(shiftedVec).toEqual([11, 12, 13, 14, 15]);

      // Map shifted characters back to indices
      const reconstructedIndices = shiftedText
        .split("")
        .map((c) => cipher.alphabet.indexOf(c));
      expect(reconstructedIndices).toEqual([...shiftedVec]);
    });

    it("should transform CipherWord domain entities faithfully", () => {
      const cipher = new BipartiteBlockShiftCipher();
      const word = new CipherWord([0, 11]);

      const encWord = cipher.transformWord(word);
      expect(encWord).toBeInstanceOf(CipherWord);
      expect(encWord.values).toEqual([11, 0]);

      // Involution check on word
      const decWord = cipher.transformWord(encWord);
      expect(decWord.values).toEqual(word.values);
    });

    it("should handle empty strings and empty vectors cleanly", () => {
      const cipher = new BipartiteBlockShiftCipher();
      expect(cipher.transform("")).toBe("");
      expect(cipher.transformVector([])).toEqual([]);
      expect(Object.isFrozen(cipher.transformVector([]))).toBe(true);
    });

    it("should preserve non-alphabet characters (punctuation, numbers, spaces)", () => {
      const cipher = new BipartiteBlockShiftCipher();
      expect(cipher.transform("א 123! ב")).toBe("ל 123! מ");
    });
  });

  describe("Scenario 6: Safe Ring Modulo Invariant", () => {
    it("should map arbitrary positive and negative indices strictly within Ring Z/mZ", () => {
      const cipher = new BipartiteBlockShiftCipher();

      // Half shift: index 0 -> 11, index 11 -> 0
      expect(cipher.getShiftedIndex(0)).toBe(11);
      expect(cipher.getShiftedIndex(11)).toBe(0);

      // Negative indices
      expect(cipher.getShiftedIndex(-1)).toBe(10); // (-1 + 11) mod 22 = 10
      expect(cipher.getShiftedIndex(-11)).toBe(0); // (-11 + 11) mod 22 = 0
      expect(cipher.getShiftedIndex(-22)).toBe(11); // (-22 + 11) mod 22 = -11 mod 22 = 11

      // Overflow indices
      expect(cipher.getShiftedIndex(22)).toBe(11);
      expect(cipher.getShiftedIndex(33)).toBe(0);

      // Range closure for all integers in [-100, 100]
      for (let i = -100; i <= 100; i++) {
        const shifted = cipher.getShiftedIndex(i);
        expect(shifted).toBeGreaterThanOrEqual(0);
        expect(shifted).toBeLessThan(22);
      }
    });

    it("should verify safeMod22 helper invariants", () => {
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(45)).toBe(1);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(0)).toBe(0);
    });
  });

  describe("Scenario 7: Native Iterable Ergonomics", () => {
    it("should yield all 11 AlbamPair elements during for...of iteration", () => {
      const cipher = new BipartiteBlockShiftCipher();
      const pairsYielded: AlbamPair[] = [];

      for (const pair of cipher) {
        pairsYielded.push(pair);
      }

      expect(pairsYielded.length).toBe(11);
      expect(pairsYielded[0]?.charA).toBe("א");
      expect(pairsYielded[0]?.charB).toBe("ל");
      expect(pairsYielded[10]?.charA).toBe("כ");
      expect(pairsYielded[10]?.charB).toBe("ת");
    });

    it("should support array spread and destructuring syntax", () => {
      const cipher = new BipartiteBlockShiftCipher();
      const spreadPairs = [...cipher];

      expect(spreadPairs.length).toBe(11);

      const [firstPair, secondPair] = cipher;
      expect(firstPair?.charA).toBe("א");
      expect(firstPair?.charB).toBe("ל");
      expect(firstPair?.offset).toBe(11);

      expect(secondPair?.charA).toBe("ב");
      expect(secondPair?.charB).toBe("מ");
      expect(secondPair?.offset).toBe(11);
    });
  });

  describe("Scenario 8: Diagnostic Inspection & Multi-Modulus Support", () => {
    it("should format clean toString() summary for Hebrew Albam", () => {
      const cipher = new BipartiteBlockShiftCipher();
      expect(cipher.toString()).toBe(
        "BipartiteBlockShiftCipher(modulus=22, half=11, name='Albam')"
      );
    });

    it("should serialize to plain frozen JSON record", () => {
      const cipher = new BipartiteBlockShiftCipher();
      const json = cipher.toJSON();

      expect(Object.isFrozen(json)).toBe(true);
      expect(json.modulus).toBe(22);
      expect(json.halfBlock).toBe(11);
      expect(json.isInvolution).toBe(true);
      expect(json.pairsCount).toBe(11);
      expect(Array.isArray(json.pairs)).toBe(true);
    });

    it("should support Latin ROT13 (modulus = 26, half = 13)", () => {
      const rot13 = new BipartiteBlockShiftCipher(26);

      expect(rot13.modulus).toBe(26);
      expect(rot13.halfBlock).toBe(13);
      expect(rot13.isInvolution).toBe(true);
      expect(rot13.pairs.length).toBe(13);
      expect(rot13.toString()).toBe(
        "BipartiteBlockShiftCipher(modulus=26, half=13, name='ROT13')"
      );

      // Latin ROT13 transformations
      expect(rot13.transform("HELLO")).toBe("URYYB");
      expect(rot13.transform("URYYB")).toBe("HELLO");

      // Lowercase preservation
      expect(rot13.transform("Hello World!")).toBe("Uryyb Jbeyq!");
      expect(rot13.transform("Uryyb Jbeyq!")).toBe("Hello World!");

      // Vector transformation
      // H=7 -> U=20, E=4 -> R=17
      expect(rot13.transformVector([7, 4])).toEqual([20, 17]);
      expect(rot13.transformVector([20, 17])).toEqual([7, 4]);
    });
  });
});
