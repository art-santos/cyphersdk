import { describe, it, expect } from "bun:test";
import {
  PairwisePartitionInvolutionCipher,
  pairwisePartitionInvolution,
  kamaSutra,
  OverlappingPairError,
  UnmappedSymbolError,
  safeMod22,
  type PairwiseOptions,
  type PairwiseTransformOptions,
} from "./index.ts";
import { CipherWord } from "../../../core/cipher-word/index.ts";
import { InvalidModulusError } from "../../../domain/errors/index.ts";

describe("TB-35: PairwisePartitionInvolutionCipher (Kama Sutra / Ring Z/22Z)", () => {
  // Scenario 1: Canonical Arbitrary Pairing Proof
  describe("Scenario 1: Canonical Arbitrary Pairing Proof", () => {
    it("should transform arbitrary string pairs reciprocally", () => {
      const pairs: readonly (readonly [string, string])[] = [
        ["א", "ש"],
        ["ב", "ת"],
      ];
      const cipher = new PairwisePartitionInvolutionCipher(pairs);

      expect(cipher.transform("אב")).toBe("שת");
      expect(cipher.transform("שת")).toBe("אב");
      expect(cipher.transform("א")).toBe("ש");
      expect(cipher.transform("ש")).toBe("א");
      expect(cipher.transform("ב")).toBe("ת");
      expect(cipher.transform("ת")).toBe("ב");
    });

    it("should transform multi-pair Latin partitions reciprocally", () => {
      const latinPairs: readonly (readonly [string, string])[] = [
        ["A", "Z"],
        ["B", "Y"],
        ["C", "X"],
      ];
      const cipher = new PairwisePartitionInvolutionCipher(latinPairs);

      expect(cipher.transform("ABC")).toBe("ZYX");
      expect(cipher.transform("ZYX")).toBe("ABC");
      expect(cipher.transform("AZBYCX")).toBe("ZAYBXC");
    });

    it("should support stripWhitespace option during transformation", () => {
      const pairs: readonly (readonly [string, string])[] = [
        ["א", "ש"],
        ["ב", "ת"],
      ];
      const cipher = new PairwisePartitionInvolutionCipher(pairs);

      expect(cipher.transform("א  ב", { stripWhitespace: true })).toBe("שת");
    });

    it("should normalize Hebrew final letters (sofiot) if configured", () => {
      const pairs: readonly (readonly [string, string])[] = [
        ["כ", "ל"],
        ["מ", "נ"],
      ];
      const cipher = new PairwisePartitionInvolutionCipher(pairs);

      // Sofit ך maps to base כ, which maps to ל
      expect(cipher.transform("ך", { normalizeSofit: true })).toBe("ל");
      // Sofit ם maps to base מ, which maps to נ
      expect(cipher.transform("ם", { normalizeSofit: true })).toBe("נ");
    });
  });

  // Scenario 2: Mathematical Involution Invariant (f(f(x)) === x)
  describe("Scenario 2: Mathematical Involution Invariant", () => {
    it("should guarantee isInvolution flag is always true", () => {
      const cipher = new PairwisePartitionInvolutionCipher([["א", "ש"]]);
      expect(cipher.isInvolution).toBe(true);
    });

    it("should satisfy transform(transform(x)) === x for strings", () => {
      const pairs: readonly (readonly [string, string])[] = [
        ["א", "ש"],
        ["ב", "ת"],
        ["ג", "ר"],
        ["ד", "ק"],
      ];
      const cipher = new PairwisePartitionInvolutionCipher(pairs);

      const plaintexts = ["אבגד", "שתרק", "אשרתקבד", "דקרתשבא"];
      for (const text of plaintexts) {
        const encrypted = cipher.transform(text);
        const decrypted = cipher.transform(encrypted);
        expect(decrypted).toBe(text);
      }
    });

    it("should satisfy transformVector(transformVector(v)) === v for numerical vectors", () => {
      const numPairs: readonly (readonly [number, number])[] = [
        [0, 20],
        [1, 21],
        [2, 19],
        [3, 18],
      ];
      const cipher = PairwisePartitionInvolutionCipher.fromNumericalPairs(numPairs, 22);

      const vectors = [
        [0, 1, 2, 3],
        [20, 21, 19, 18],
        [0, 20, 1, 21],
      ];
      for (const vec of vectors) {
        const encrypted = cipher.transformVector(vec);
        const decrypted = cipher.transformVector(encrypted);
        expect(decrypted).toEqual(vec);
      }
    });

    it("should satisfy transformWord(transformWord(w)).equals(w) for CipherWord entities", () => {
      const numPairs: readonly (readonly [number, number])[] = [
        [0, 20],
        [1, 21],
      ];
      const cipher = PairwisePartitionInvolutionCipher.fromNumericalPairs(numPairs, 22);
      const word = new CipherWord([0, 1, 20, 21]);

      const encWord = cipher.transformWord(word);
      expect(encWord.values).toEqual([20, 21, 0, 1]);

      const decWord = cipher.transformWord(encWord);
      expect(decWord.equals(word)).toBe(true);
    });

    it("should satisfy encrypt/decrypt involution symmetry", () => {
      const cipher = new PairwisePartitionInvolutionCipher([["א", "ש"], ["ב", "ת"]]);

      expect(cipher.encrypt("אב")).toBe("שת");
      expect(cipher.decrypt("שת")).toBe("אב");
      expect(cipher.decrypt(cipher.encrypt("אב"))).toBe("אב");
      expect(cipher.encrypt(cipher.decrypt("שת"))).toBe("שת");
    });
  });

  // Scenario 3: Overlapping Pair Error Rejection
  describe("Scenario 3: Overlapping Pair Error Rejection", () => {
    it("should throw OverlappingPairError when a symbol appears across multiple string pairs", () => {
      const overlappingPairs: readonly (readonly [string, string])[] = [
        ["א", "ב"],
        ["ב", "ג"],
      ];

      expect(() => new PairwisePartitionInvolutionCipher(overlappingPairs)).toThrow(
        OverlappingPairError
      );
    });

    it("should throw OverlappingPairError when a symbol appears twice in the same pair (self-loop)", () => {
      const selfLoopPairs: readonly (readonly [string, string])[] = [["א", "א"]];

      expect(() => new PairwisePartitionInvolutionCipher(selfLoopPairs)).toThrow(
        OverlappingPairError
      );
    });

    it("should throw OverlappingPairError for reverse duplicate pairs", () => {
      const reversePairs: readonly (readonly [string, string])[] = [
        ["א", "ש"],
        ["ש", "א"],
      ];

      expect(() => new PairwisePartitionInvolutionCipher(reversePairs)).toThrow(
        OverlappingPairError
      );
    });

    it("should throw OverlappingPairError for numerical overlapping pairs", () => {
      const numPairs: readonly (readonly [number, number])[] = [
        [0, 1],
        [1, 2],
      ];

      expect(() => PairwisePartitionInvolutionCipher.fromNumericalPairs(numPairs)).toThrow(
        OverlappingPairError
      );
    });

    it("should not throw OverlappingPairError when strictDisjointCheck is explicitly false", () => {
      const overlappingPairs: readonly (readonly [string, string])[] = [
        ["א", "ב"],
        ["ב", "ג"],
      ];

      expect(
        () => new PairwisePartitionInvolutionCipher(overlappingPairs, { strictDisjointCheck: false })
      ).not.toThrow();
    });

    it("should attach diagnostic metadata to OverlappingPairError", () => {
      try {
        new PairwisePartitionInvolutionCipher([
          ["א", "ב"],
          ["ב", "ג"],
        ]);
        expect(true).toBe(false);
      } catch (err) {
        expect(err).toBeInstanceOf(OverlappingPairError);
        const overlapErr = err as OverlappingPairError;
        expect(overlapErr._tag).toBe("OverlappingPairError");
        expect(overlapErr.symbol).toBe("ב");
      }
    });
  });

  // Scenario 4: Unmapped Symbol Fallback
  describe("Scenario 4: Unmapped Symbol Fallback", () => {
    it("should fallback to identity by default for unmapped string characters", () => {
      const cipher = new PairwisePartitionInvolutionCipher([["א", "ש"]]);

      // 'ג' is unmapped, remains 'ג'
      expect(cipher.transform("אגש")).toBe("שגא");
    });

    it("should fallback to identity by default for unmapped numerical indices", () => {
      const cipher = PairwisePartitionInvolutionCipher.fromNumericalPairs([[0, 20]], 22);

      // 5 is unmapped, remains 5
      expect(cipher.transformVector([0, 5, 20])).toEqual([20, 5, 0]);
    });

    it("should throw UnmappedSymbolError when unmappedFallback is configured to 'throw' on unmapped string", () => {
      const cipher = new PairwisePartitionInvolutionCipher([["א", "ש"]], {
        unmappedFallback: "throw",
      });

      // Mapped characters succeed
      expect(cipher.transform("אש")).toBe("שא");

      // Unmapped character throws
      expect(() => cipher.transform("אגש")).toThrow(UnmappedSymbolError);
    });

    it("should throw UnmappedSymbolError when unmappedFallback is configured to 'throw' on unmapped number", () => {
      const cipher = PairwisePartitionInvolutionCipher.fromNumericalPairs([[0, 20]], 22, {
        unmappedFallback: "throw",
      });

      // Mapped numbers succeed
      expect(cipher.transformVector([0, 20])).toEqual([20, 0]);

      // Unmapped number throws
      expect(() => cipher.transformVector([0, 5, 20])).toThrow(UnmappedSymbolError);
    });

    it("should attach diagnostic metadata to UnmappedSymbolError", () => {
      const cipher = new PairwisePartitionInvolutionCipher([["א", "ש"]], {
        unmappedFallback: "throw",
      });

      try {
        cipher.transform("ז");
        expect(true).toBe(false);
      } catch (err) {
        expect(err).toBeInstanceOf(UnmappedSymbolError);
        const unmappedErr = err as UnmappedSymbolError;
        expect(unmappedErr._tag).toBe("UnmappedSymbolError");
        expect(unmappedErr.symbol).toBe("ז");
      }
    });
  });

  // Scenario 5: String and Numerical Vector Overloads & Isomorphic Mappings
  describe("Scenario 5: String and Numerical Vector Overloads", () => {
    it("should provide isomorphic mappings between string pairs and numerical vectors", () => {
      const pairs: readonly (readonly [string, string])[] = [
        ["א", "ש"],
        ["ב", "ת"],
      ];
      const cipher = new PairwisePartitionInvolutionCipher(pairs);

      expect(cipher.transform("אב")).toBe("שת");
      // In Hebrew: א=0, ב=1, ש=20, ת=21
      expect(cipher.transformVector([0, 1])).toEqual([20, 21]);
      expect(cipher.transformVector([20, 21])).toEqual([0, 1]);
    });

    it("should provide isomorphic mappings from numerical pairs to string transformations", () => {
      const numPairs: readonly (readonly [number, number])[] = [
        [0, 20],
        [1, 21],
      ];
      const cipher = PairwisePartitionInvolutionCipher.fromNumericalPairs(numPairs, 22);

      expect(cipher.transformVector([0, 1])).toEqual([20, 21]);
      expect(cipher.transform("אב")).toBe("שת");
      expect(cipher.transform("שת")).toBe("אב");
    });

    it("should work with pairwisePartitionInvolution standalone helper function", () => {
      const stringPairs: readonly (readonly [string, string])[] = [
        ["א", "ש"],
        ["ב", "ת"],
      ];
      expect(pairwisePartitionInvolution("אב", stringPairs)).toBe("שת");
      expect(pairwisePartitionInvolution("שת", stringPairs)).toBe("אב");

      const numPairs: readonly (readonly [number, number])[] = [
        [0, 20],
        [1, 21],
      ];
      expect(pairwisePartitionInvolution([0, 1], numPairs)).toEqual([20, 21]);
      expect(pairwisePartitionInvolution([20, 21], numPairs)).toEqual([0, 1]);

      const word = new CipherWord([0, 1]);
      const encWord = pairwisePartitionInvolution(word, numPairs);
      expect(encWord.values).toEqual([20, 21]);
    });

    it("should provide kamaSutra historical alias for pairwisePartitionInvolution", () => {
      expect(kamaSutra).toBe(pairwisePartitionInvolution);
      const stringPairs: readonly (readonly [string, string])[] = [
        ["א", "ש"],
        ["ב", "ת"],
      ];
      expect(kamaSutra("אב", stringPairs)).toBe("שת");
    });
  });

  // Scenario 6: Safe Ring Modulo Invariant (Ring Z/22Z)
  describe("Scenario 6: Safe Ring Modulo Invariant", () => {
    it("should normalize negative and congruent residues via Euclidean reduction", () => {
      const numPairs: readonly (readonly [number, number])[] = [
        [0, 20],
        [1, 21],
      ];
      const cipher = PairwisePartitionInvolutionCipher.fromNumericalPairs(numPairs, 22);

      // -22 mod 22 = 0 -> maps to 20
      // -2 mod 22 = 20 -> maps to 0
      // 22 mod 22 = 0 -> maps to 20
      // 43 mod 22 = 21 -> maps to 1
      expect(cipher.transformVector([-22, -2, 22, 43])).toEqual([20, 0, 20, 1]);
    });

    it("should support safeMod22 export adhering to modular bounds", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(44)).toBe(0);
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
    });

    it("should throw InvalidModulusError if modulus is < 2, non-integer, or non-finite", () => {
      expect(() => new PairwisePartitionInvolutionCipher([["א", "ש"]], { modulus: 1 })).toThrow(
        InvalidModulusError
      );
      expect(() => new PairwisePartitionInvolutionCipher([["א", "ש"]], { modulus: -5 })).toThrow(
        InvalidModulusError
      );
      expect(() => new PairwisePartitionInvolutionCipher([["א", "ש"]], { modulus: 2.5 })).toThrow(
        InvalidModulusError
      );
      expect(() => new PairwisePartitionInvolutionCipher([["א", "ש"]], { modulus: Infinity })).toThrow(
        InvalidModulusError
      );
      expect(() => new PairwisePartitionInvolutionCipher([["א", "ש"]], { modulus: NaN })).toThrow(
        InvalidModulusError
      );
    });
  });

  // Scenario 7: Native Iterable Ergonomics
  describe("Scenario 7: Native Iterable Ergonomics", () => {
    it("should iterate over all configured partition pairs via for..of", () => {
      const pairs: readonly (readonly [string, string])[] = [
        ["א", "ש"],
        ["ב", "ת"],
        ["ג", "ר"],
      ];
      const cipher = new PairwisePartitionInvolutionCipher(pairs);

      const collected: (readonly [string, string])[] = [];
      for (const pair of cipher) {
        collected.push(pair);
      }

      expect(collected).toEqual([
        ["א", "ש"],
        ["ב", "ת"],
        ["ג", "ר"],
      ]);
    });

    it("should unpack into array via spread operator [...cipher]", () => {
      const pairs: readonly (readonly [string, string])[] = [
        ["A", "Z"],
        ["B", "Y"],
      ];
      const cipher = new PairwisePartitionInvolutionCipher(pairs);

      expect([...cipher]).toEqual([
        ["A", "Z"],
        ["B", "Y"],
      ]);
    });

    it("should expose immutable pairs array and accurate pairCount", () => {
      const pairs: readonly (readonly [string, string])[] = [
        ["א", "ש"],
        ["ב", "ת"],
      ];
      const cipher = new PairwisePartitionInvolutionCipher(pairs);

      expect(cipher.pairCount).toBe(2);
      expect(cipher.pairs).toEqual([
        ["א", "ש"],
        ["ב", "ת"],
      ]);
      expect(Object.isFrozen(cipher.pairs)).toBe(true);
    });
  });

  // Scenario 8: Diagnostic Inspection & Serialization
  describe("Scenario 8: Diagnostic Inspection & Serialization", () => {
    it("should format a readable string representation via toString()", () => {
      const pairs: readonly (readonly [string, string])[] = [
        ["א", "ש"],
        ["ב", "ת"],
      ];
      const cipher = new PairwisePartitionInvolutionCipher(pairs);

      const str = cipher.toString();
      expect(str).toContain("PairwisePartitionInvolutionCipher");
      expect(str).toContain("pairs=2");
      expect(str).toContain("unmapped='identity'");
    });

    it("should serialize to JSON object via toJSON()", () => {
      const pairs: readonly (readonly [string, string])[] = [
        ["א", "ש"],
        ["ב", "ת"],
      ];
      const cipher = new PairwisePartitionInvolutionCipher(pairs);

      const json = cipher.toJSON();
      expect(json.pairCount).toBe(2);
      expect(json.isInvolution).toBe(true);
      expect(json.unmappedFallback).toBe("identity");
      expect(json.modulus).toBe(22);
      expect(Array.isArray(json.pairs)).toBe(true);
      expect(Object.isFrozen(json)).toBe(true);
    });
  });
});
