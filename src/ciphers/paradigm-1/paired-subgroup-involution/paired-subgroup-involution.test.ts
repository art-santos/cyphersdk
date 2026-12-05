import { describe, it, expect } from "bun:test";
import {
  PairedSubgroupInvolutionCipher,
  AchbiCipher,
  pairedSubgroupInvolution,
  achbi,
  CANONICAL_ACHBI_PAIRS,
  CANONICAL_ACHBI_FIXED_POINTS,
  STANDARD_HEBREW_ALPHABET_22,
  STANDARD_LATIN_ALPHABET_26,
  SOFIT_TO_BASE_MAP,
  BASE_TO_SOFIT_MAP,
  safeMod22,
  type SubgroupPair,
} from "./index.ts";
import { CipherWord } from "../../../core/cipher-word/index.ts";
import {
  InvalidModulusError,
  VectorDimensionMismatchError,
  UnmappedNumberError,
} from "../../../domain/errors/index.ts";

describe("TB-33: PairedSubgroupInvolutionCipher (Achbi / Ring Z/22Z)", () => {
  describe("Scenario 1: Canonical Achbi Pairing Proof", () => {
    it("should transform canonical Hebrew Achbi pairs in Subgroup 1 and Subgroup 2", () => {
      const cipher = new PairedSubgroupInvolutionCipher();

      // Subgroup 1: 0 <-> 7, 1 <-> 8, 2 <-> 9, 3 <-> 10, 4 <-> 6
      expect(cipher.transform("א")).toBe("ח");
      expect(cipher.transform("ח")).toBe("א");
      expect(cipher.transform("ב")).toBe("ט");
      expect(cipher.transform("ט")).toBe("ב");
      expect(cipher.transform("ג")).toBe("י");
      expect(cipher.transform("י")).toBe("ג");
      expect(cipher.transform("ד")).toBe("כ");
      expect(cipher.transform("כ")).toBe("ד");
      expect(cipher.transform("ה")).toBe("ז");
      expect(cipher.transform("ז")).toBe("ה");

      // Subgroup 2: 11 <-> 18, 12 <-> 19, 13 <-> 20, 14 <-> 21, 15 <-> 17
      expect(cipher.transform("ל")).toBe("ק");
      expect(cipher.transform("ק")).toBe("ל");
      expect(cipher.transform("מ")).toBe("ר");
      expect(cipher.transform("ר")).toBe("מ");
      expect(cipher.transform("נ")).toBe("ש");
      expect(cipher.transform("ש")).toBe("נ");
      expect(cipher.transform("ס")).toBe("ת");
      expect(cipher.transform("ת")).toBe("ס");
      expect(cipher.transform("ע")).toBe("צ");
      expect(cipher.transform("צ")).toBe("ע");

      // Canonical Achbi name word transformation: אחבי -> חאטג
      expect(cipher.transform("אחבי")).toBe("חאטג");
      expect(cipher.transform("חאטג")).toBe("אחבי");

      // Full Achbat name: אחבט -> חאטב
      expect(cipher.transform("אחבט")).toBe("חאטב");
      expect(cipher.transform("חאטב")).toBe("אחבט");
    });

    it("should normalize Hebrew final letters (sofiot: ך, ם, ן, ף, ץ) to base letters", () => {
      const cipher = new PairedSubgroupInvolutionCipher();

      // ך -> כ (10) -> ד (3)
      expect(cipher.transform("ך")).toBe("ד");
      // ם -> מ (12) -> ר (19)
      expect(cipher.transform("ם")).toBe("ר");
      // ן -> נ (13) -> ש (20)
      expect(cipher.transform("ן")).toBe("ש");
      // ף -> פ (16) -> fixed point 16 (פ)
      expect(cipher.transform("ף")).toBe("פ");
      // ץ -> צ (17) -> ע (15)
      expect(cipher.transform("ץ")).toBe("ע");
    });

    it("should support formatSofit and stripWhitespace options", () => {
      const cipher = new PairedSubgroupInvolutionCipher();

      // "אח בי" with stripWhitespace -> "חאטג"
      expect(cipher.transform("אח בי", { stripWhitespace: true })).toBe("חאטג");

      // Word ending with base letter that has sofit variant should convert if formatSofit is true
      // 'ד' maps to 'כ', which at word-end becomes 'ך'
      expect(cipher.transform("ד", { formatSofit: true })).toBe("ך");
      expect(cipher.transform("ד")).toBe("כ");

      // 'ר' maps to 'מ', which at word-end becomes 'ם'
      expect(cipher.transform("ר", { formatSofit: true })).toBe("ם");
      expect(cipher.transform("ר")).toBe("מ");

      // 'ש' maps to 'נ', which at word-end becomes 'ן'
      expect(cipher.transform("ש", { formatSofit: true })).toBe("ן");

      // 'פ' maps to 'פ', which at word-end becomes 'ף'
      expect(cipher.transform("פ", { formatSofit: true })).toBe("ף");

      // 'ע' maps to 'צ', which at word-end becomes 'ץ'
      expect(cipher.transform("ע", { formatSofit: true })).toBe("ץ");
    });

    it("should preserve non-alphabet characters such as whitespace, punctuation, and digits", () => {
      const cipher = new PairedSubgroupInvolutionCipher();
      expect(cipher.transform("אח, בי 123!")).toBe("חא, טג 123!");
    });

    it("should work identically via AchbiCipher alias and standalone functions", () => {
      const aliasCipher = new AchbiCipher();
      expect(aliasCipher.transform("אחבי")).toBe("חאטג");
      expect(pairedSubgroupInvolution("אחבי")).toBe("חאטג");
      expect(achbi("אחבי")).toBe("חאטג");
      expect(pairedSubgroupInvolution([0, 7, 1, 9])).toEqual([7, 0, 8, 2]);
      expect(achbi([0, 7, 1, 9])).toEqual([7, 0, 8, 2]);
    });
  });

  describe("Scenario 2: Fixed Points Invariant", () => {
    it("should preserve fixed points ו (5) and פ (16) under Achbi involution", () => {
      const cipher = new PairedSubgroupInvolutionCipher();

      // ו (index 5) maps to itself
      expect(cipher.transform("ו")).toBe("ו");
      expect(cipher.getPermutedIndex(5)).toBe(5);

      // פ (index 16) maps to itself
      expect(cipher.transform("פ")).toBe("פ");
      expect(cipher.getPermutedIndex(16)).toBe(16);

      // Vector transform
      expect(cipher.transformVector([5, 16])).toEqual([5, 16]);

      // Words containing fixed points
      expect(cipher.transform("אופ")).toBe("חופ");
      expect(cipher.transform("חופ")).toBe("אופ");
    });

    it("should expose immutable fixedPoints array containing [5, 16]", () => {
      const cipher = new PairedSubgroupInvolutionCipher();
      expect(cipher.fixedPoints).toEqual([5, 16]);
      expect(Object.isFrozen(cipher.fixedPoints)).toBe(true);
      expect(CANONICAL_ACHBI_FIXED_POINTS).toEqual([5, 16]);
    });
  });

  describe("Scenario 3: Mathematical Involution Invariant", () => {
    it("should guarantee isInvolution is true", () => {
      const cipher = new PairedSubgroupInvolutionCipher();
      expect(cipher.isInvolution).toBe(true);
    });

    it("should strictly guarantee f(f(x)) === x across arbitrary Hebrew words", () => {
      const cipher = new PairedSubgroupInvolutionCipher();
      const testWords = [
        "אחבי",
        "חאטג",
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
        const transformed = cipher.transform(word);
        const doubleTransformed = cipher.transform(transformed);
        expect(doubleTransformed).toBe(word);
      }
    });

    it("should strictly guarantee f(f(v)) === v for numerical vectors", () => {
      const cipher = new PairedSubgroupInvolutionCipher();
      const testVector = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
      const transformed = cipher.transformVector(testVector);
      const recovered = cipher.transformVector(transformed);
      expect(recovered).toEqual(testVector);
    });

    it("should guarantee encrypt and decrypt are self-inverse operations", () => {
      const cipher = new PairedSubgroupInvolutionCipher();
      const plaintext = "שלומ עולמ";
      const ciphertext = cipher.encrypt(plaintext);
      const recovered = cipher.decrypt(ciphertext);
      expect(recovered).toBe(plaintext);

      // Also with formatSofit option for strings with terminal letters
      const textWithSofit = "שלום עולם";
      const encSofit = cipher.encrypt(textWithSofit);
      const decSofit = cipher.decrypt(encSofit, { formatSofit: true });
      expect(decSofit).toBe(textWithSofit);

      const vector = [20, 11, 5, 12];
      const encVector = cipher.encrypt(vector);
      const decVector = cipher.decrypt(encVector);
      expect(decVector).toEqual(vector);
    });
  });

  describe("Scenario 4: String and Numerical Vector Overloads", () => {
    it("should reflect identical behavior between string and vector transformations", () => {
      const cipher = new PairedSubgroupInvolutionCipher();

      // "אח" -> [0, 7] -> [7, 0] -> "חא"
      const strTransformed = cipher.transform("אח");
      const vecTransformed = cipher.transformVector([0, 7]);

      expect(strTransformed).toBe("חא");
      expect(vecTransformed).toEqual([7, 0]);

      // Verify each character index matches the vector mapping
      for (let i = 0; i < 22; i++) {
        const char = STANDARD_HEBREW_ALPHABET_22[i]!;
        const mappedChar = cipher.transform(char);
        const mappedIdx = STANDARD_HEBREW_ALPHABET_22.indexOf(mappedChar);
        expect(cipher.getPermutedIndex(i)).toBe(mappedIdx);
        expect(cipher.transformVector([i])).toEqual([mappedIdx]);
      }
    });

    it("should transform CipherWord domain entities", () => {
      const cipher = new PairedSubgroupInvolutionCipher();
      const word = new CipherWord([0, 7, 1, 8]);
      const transformed = cipher.transformWord(word);

      expect(transformed).toBeInstanceOf(CipherWord);
      expect(transformed.values).toEqual([7, 0, 8, 1]);

      const recovered = cipher.transformWord(transformed);
      expect(recovered.values).toEqual(word.values);
    });

    it("should return frozen arrays from transformVector", () => {
      const cipher = new PairedSubgroupInvolutionCipher();
      const vec = cipher.transformVector([0, 1, 2]);
      expect(Object.isFrozen(vec)).toBe(true);
    });

    it("should return empty array when transforming empty vector", () => {
      const cipher = new PairedSubgroupInvolutionCipher();
      expect(cipher.transformVector([])).toEqual([]);
      expect(cipher.transform("")).toBe("");
    });
  });

  describe("Scenario 5: Custom Subgroup Partitioning", () => {
    it("should instantiate with custom subgroup pairs via constructor options", () => {
      // Custom pairs on modulus 10: [0, 1], [2, 3], [4, 5] (6, 7, 8, 9 fixed)
      const customPairs: readonly [number, number][] = [
        [0, 1],
        [2, 3],
        [4, 5],
      ];
      const cipher = new PairedSubgroupInvolutionCipher({
        modulus: 10,
        customPairs,
      });

      expect(cipher.modulus).toBe(10);
      expect(cipher.pairs.length).toBe(3);
      expect(cipher.fixedPoints).toEqual([6, 7, 8, 9]);

      expect(cipher.getPermutedIndex(0)).toBe(1);
      expect(cipher.getPermutedIndex(1)).toBe(0);
      expect(cipher.getPermutedIndex(2)).toBe(3);
      expect(cipher.getPermutedIndex(3)).toBe(2);
      expect(cipher.getPermutedIndex(6)).toBe(6);
      expect(cipher.getPermutedIndex(9)).toBe(9);

      // Involution check
      for (let i = 0; i < 10; i++) {
        expect(cipher.getPermutedIndex(cipher.getPermutedIndex(i))).toBe(i);
      }
    });

    it("should instantiate via static factory fromSubgroupPairs()", () => {
      const customPairs: readonly [number, number][] = [
        [0, 7],
        [1, 8],
        [2, 9],
        [3, 10],
        [4, 6],
      ];
      const cipher = PairedSubgroupInvolutionCipher.fromSubgroupPairs(customPairs);

      expect(cipher).toBeInstanceOf(PairedSubgroupInvolutionCipher);
      expect(cipher.modulus).toBe(22);
      expect(cipher.getPermutedIndex(0)).toBe(7);
      expect(cipher.getPermutedIndex(7)).toBe(0);
      expect(cipher.getPermutedIndex(5)).toBe(5); // fixed point
    });

    it("should support Latin alphabet with modulus 26", () => {
      // Custom Latin Achbi bisecting A-M (0-12) and N-Z (13-25)
      const latinPairs: readonly [number, number][] = [
        [0, 7],   // A <-> H
        [1, 8],   // B <-> I
        [13, 20], // N <-> U
      ];
      const cipher = new PairedSubgroupInvolutionCipher({
        modulus: 26,
        customPairs: latinPairs,
        alphabet: STANDARD_LATIN_ALPHABET_26,
      });

      expect(cipher.transform("A")).toBe("H");
      expect(cipher.transform("H")).toBe("A");
      expect(cipher.transform("B")).toBe("I");
      expect(cipher.transform("a")).toBe("h"); // case preservation
      expect(cipher.transform("Z")).toBe("Z"); // fixed point
    });

    it("should throw InvalidModulusError for modulus < 2, non-integer, or non-finite", () => {
      expect(() => new PairedSubgroupInvolutionCipher(1)).toThrow(InvalidModulusError);
      expect(() => new PairedSubgroupInvolutionCipher(-5)).toThrow(InvalidModulusError);
      expect(() => new PairedSubgroupInvolutionCipher(2.5)).toThrow(InvalidModulusError);
      expect(() => new PairedSubgroupInvolutionCipher(Infinity)).toThrow(InvalidModulusError);
      expect(() => new PairedSubgroupInvolutionCipher(NaN)).toThrow(InvalidModulusError);
    });

    it("should throw UnmappedNumberError if custom pair contains index out of bounds", () => {
      expect(() => {
        new PairedSubgroupInvolutionCipher({
          modulus: 22,
          customPairs: [[0, 25]],
        });
      }).toThrow(UnmappedNumberError);

      expect(() => {
        new PairedSubgroupInvolutionCipher({
          modulus: 22,
          customPairs: [[-1, 5]],
        });
      }).toThrow(UnmappedNumberError);
    });

    it("should throw VectorDimensionMismatchError if custom pairs have invalid shape, self-loops, or duplicate conflicts", () => {
      expect(() => {
        new PairedSubgroupInvolutionCipher({
          modulus: 22,
          customPairs: [([0] as unknown) as readonly [number, number]],
        });
      }).toThrow(VectorDimensionMismatchError);

      // Self-loop pair: [3, 3]
      expect(() => {
        new PairedSubgroupInvolutionCipher({
          modulus: 22,
          customPairs: [[3, 3]],
        });
      }).toThrow(VectorDimensionMismatchError);

      // Duplicate mapping conflict: 0 -> 7 and 0 -> 8
      expect(() => {
        new PairedSubgroupInvolutionCipher({
          modulus: 22,
          customPairs: [
            [0, 7],
            [0, 8],
          ],
        });
      }).toThrow(VectorDimensionMismatchError);

      // Duplicate mapping conflict: 0 -> 7 and 7 -> 2
      expect(() => {
        new PairedSubgroupInvolutionCipher({
          modulus: 22,
          customPairs: [
            [0, 7],
            [7, 2],
          ],
        });
      }).toThrow(VectorDimensionMismatchError);
    });
  });

  describe("Scenario 6: Safe Ring Modulo Invariant", () => {
    it("should normalize negative and overflowing indices via Euclidean modulo Ring Z/22Z", () => {
      const cipher = new PairedSubgroupInvolutionCipher();

      // safeMod22(-1) = 21 (ת). In Achbi, ת (21) maps to ס (14)
      expect(safeMod22(-1)).toBe(21);
      expect(cipher.getPermutedIndex(-1)).toBe(14);

      // safeMod22(-22) = 0 (א). א (0) maps to ח (7)
      expect(safeMod22(-22)).toBe(0);
      expect(cipher.getPermutedIndex(-22)).toBe(7);

      // safeMod22(22) = 0 (א).
      expect(safeMod22(22)).toBe(0);
      expect(cipher.getPermutedIndex(22)).toBe(7);

      // safeMod22(23) = 1 (ב). ב (1) maps to ט (8)
      expect(safeMod22(23)).toBe(1);
      expect(cipher.getPermutedIndex(23)).toBe(8);
    });

    it("should normalize negative values in numerical vectors safely", () => {
      const cipher = new PairedSubgroupInvolutionCipher();
      // [-22, -1] -> [0, 21] -> [7, 14]
      expect(cipher.transformVector([-22, -1])).toEqual([7, 14]);
    });
  });

  describe("Scenario 7: Native Iterable Ergonomics", () => {
    it("should iterate over all SubgroupPair objects via for...of", () => {
      const cipher = new PairedSubgroupInvolutionCipher();
      const pairs: SubgroupPair[] = [];

      for (const pair of cipher) {
        pairs.push(pair);
      }

      expect(pairs.length).toBe(10);
      expect(pairs[0]!).toEqual({
        indexA: 0,
        indexB: 7,
        charA: "א",
        charB: "ח",
        subgroup: 1,
      });
      expect(pairs[4]!).toEqual({
        indexA: 4,
        indexB: 6,
        charA: "ה",
        charB: "ז",
        subgroup: 1,
      });
      expect(pairs[5]!).toEqual({
        indexA: 11,
        indexB: 18,
        charA: "ל",
        charB: "ק",
        subgroup: 2,
      });
      expect(pairs[9]!).toEqual({
        indexA: 15,
        indexB: 17,
        charA: "ע",
        charB: "צ",
        subgroup: 2,
      });
    });

    it("should unpack pairs via spread operator [...cipher]", () => {
      const cipher = new PairedSubgroupInvolutionCipher();
      const spread = [...cipher];

      expect(spread.length).toBe(10);
      expect(spread).toEqual([...cipher.pairs]);
      for (const pair of spread) {
        expect(pair.subgroup === 1 || pair.subgroup === 2).toBe(true);
        expect(typeof pair.charA).toBe("string");
        expect(typeof pair.charB).toBe("string");
      }
    });
  });

  describe("Scenario 8: Diagnostic Inspection", () => {
    it("should format summary string via toString()", () => {
      const cipher = new PairedSubgroupInvolutionCipher();
      const summary = cipher.toString();

      expect(summary).toBe(
        "PairedSubgroupInvolutionCipher(pairs=10, fixedPoints=[5, 16], name='Achbi')"
      );

      const customCipher = new PairedSubgroupInvolutionCipher({
        modulus: 10,
        customPairs: [[0, 1]],
      });
      expect(customCipher.toString()).toBe(
        "PairedSubgroupInvolutionCipher(pairs=1, fixedPoints=[2, 3, 4, 5, 6, 7, 8, 9], name='PairedSubgroupInvolution')"
      );
    });

    it("should serialize state via toJSON()", () => {
      const cipher = new PairedSubgroupInvolutionCipher();
      const json = cipher.toJSON();

      expect(json["modulus"]).toBe(22);
      expect(json["isInvolution"]).toBe(true);
      expect(json["pairsCount"]).toBe(10);
      expect(json["fixedPoints"]).toEqual([5, 16]);
      expect(Array.isArray(json["pairs"])).toBe(true);
      expect(Object.isFrozen(json)).toBe(true);
    });
  });
});
