import { describe, it, expect } from "bun:test";
import {
  SingleStepShiftCipher,
  singleStepShift,
  STANDARD_HEBREW_ALPHABET_22,
  SOFIT_TO_BASE_MAP,
  safeMod22,
  type ShiftPermutationResult,
} from "./index.ts";
import { CipherWord } from "../../../core/cipher-word/index.ts";

describe("TB-30: SingleStepShiftCipher (Avgad / Caesar / Ring Z/22Z)", () => {
  describe("Scenario 1: Avgad Single Step Shift (k = 1)", () => {
    it("should map א (0) to ב (1) and wrap ת (21) to א (0)", () => {
      const avgad = new SingleStepShiftCipher(1, 22);

      expect(avgad.shift).toBe(1);
      expect(avgad.modulus).toBe(22);
      expect(avgad.isAvgad).toBe(true);

      // Single character shifts
      expect(avgad.encrypt("א")).toBe("ב");
      expect(avgad.encrypt("ת")).toBe("א");

      // Boundary character tests across standard alphabet
      expect(avgad.encrypt("ב")).toBe("ג");
      expect(avgad.encrypt("ש")).toBe("ת");

      // Decryption inverse
      expect(avgad.decrypt("ב")).toBe("א");
      expect(avgad.decrypt("א")).toBe("ת");
    });

    it("should transform full biblical Hebrew words under Avgad", () => {
      const avgad = SingleStepShiftCipher.avgad();
      const plaintext = "בראשית";
      // ב -> ג (1->2), ר -> ש (19->20), א -> ב (0->1), ש -> ת (20->21), י -> כ (9->10), ת -> א (21->0)
      const expectedEncrypted = "גשבתכא";

      const encrypted = avgad.encrypt(plaintext);
      expect(encrypted).toBe(expectedEncrypted);
      expect(avgad.decrypt(encrypted)).toBe(plaintext);
    });

    it("should normalize final letters (sofit) to base letters during Avgad shift", () => {
      const avgad = SingleStepShiftCipher.avgad();
      // ך -> כ (10) -> ל (11)
      expect(avgad.encrypt("ך")).toBe("ל");
      // ם -> מ (12) -> נ (13)
      expect(avgad.encrypt("ם")).toBe("נ");
      // ן -> נ (13) -> ס (14)
      expect(avgad.encrypt("ן")).toBe("ס");
      // ף -> פ (16) -> צ (17)
      expect(avgad.encrypt("ף")).toBe("צ");
      // ץ -> צ (17) -> ק (18)
      expect(avgad.encrypt("ץ")).toBe("ק");
    });
  });

  describe("Scenario 2: Arbitrary Integer Shifts", () => {
    it("should execute classical Caesar shift (k = 3)", () => {
      const caesar = SingleStepShiftCipher.fromShift(3);
      expect(caesar.shift).toBe(3);
      expect(caesar.modulus).toBe(22);
      expect(caesar.isAvgad).toBe(false);

      // א (0) + 3 = ד (3)
      expect(caesar.encrypt("א")).toBe("ד");
      // ש (20) + 3 = 23 mod 22 = 1 = ב
      expect(caesar.encrypt("ש")).toBe("ב");
      // ת (21) + 3 = 24 mod 22 = 2 = ג
      expect(caesar.encrypt("ת")).toBe("ג");

      // Roundtrip
      expect(caesar.decrypt(caesar.encrypt("בראשית"))).toBe("בראשית");
    });

    it("should handle negative shifts cleanly (k = -5)", () => {
      const cipher = new SingleStepShiftCipher(-5, 22);
      // -5 mod 22 = 17
      // א (0) - 5 = -5 mod 22 = 17 = צ
      expect(cipher.encrypt("א")).toBe("צ");
      // צ (17) decrypted with -5 => צ - (-5) = 22 mod 22 = 0 = א
      expect(cipher.decrypt("צ")).toBe("א");

      const input = "שלום";
      const encrypted = cipher.encrypt(input);
      expect(cipher.decrypt(encrypted)).toBe("שלומ"); // normalized final mem
    });

    it("should handle large modular shifts (k = 45 ≡ 1 mod 22)", () => {
      const cipher45 = new SingleStepShiftCipher(45, 22);
      const cipher1 = new SingleStepShiftCipher(1, 22);

      expect(cipher45.isAvgad).toBe(true);
      expect(cipher45.encrypt("בראשית")).toBe(cipher1.encrypt("בראשית"));
      expect(cipher45.decrypt("גשבתכא")).toBe("בראשית");
    });
  });

  describe("Scenario 3: Bijective Invertibility Roundtrip", () => {
    it("should guarantee decrypt(encrypt(x)) === x for arbitrary Hebrew texts", () => {
      const shifts = [1, 2, 3, 5, 7, 11, 13, 17, 21, -1, -10, 44];
      const samples = [
        "בראשית",
        "אלהימ",
        "השמימ",
        "הארצ",
        "שלומ",
        "אבגדהוזחטיכלמנסעפצקרשת",
      ];

      for (const k of shifts) {
        const cipher = new SingleStepShiftCipher(k, 22);
        for (const sample of samples) {
          const enc = cipher.encrypt(sample);
          const dec = cipher.decrypt(enc);
          expect(dec).toBe(sample);
        }
      }
    });

    it("should guarantee decryptVector(encryptVector(v)) === v for numerical vectors", () => {
      const cipher = new SingleStepShiftCipher(7, 22);
      const vector = [0, 1, 5, 10, 15, 20, 21];

      const encVec = cipher.encryptVector(vector);
      expect(encVec).toEqual([7, 8, 12, 17, 0, 5, 6]);

      const decVec = cipher.decryptVector(encVec);
      expect(decVec).toEqual(vector);
    });
  });

  describe("Scenario 4: String and Numerical Vector Overloads", () => {
    it("should produce isomorphic outputs between string and numerical representations", () => {
      const cipher = new SingleStepShiftCipher(3, 22);
      // "אבג" => [0, 1, 2]
      const stringInput = "אבג";
      const vectorInput = [0, 1, 2];

      const stringResult = cipher.encrypt(stringInput); // "דהו"
      const vectorResult = cipher.encryptVector(vectorInput); // [3, 4, 5]

      expect(stringResult).toBe("דהו");
      expect(vectorResult).toEqual([3, 4, 5]);

      // Encrypting vector via encrypt() yields string representation
      expect(cipher.encrypt(vectorInput)).toBe("דהו");

      // Decrypting string and vector
      expect(cipher.decrypt(stringResult)).toBe(stringInput);
      expect(cipher.decryptVector(vectorResult)).toEqual(vectorInput);
    });

    it("should integrate with CipherWord domain entity via transformWord", () => {
      const cipher = SingleStepShiftCipher.fromShift(1);
      const word = new CipherWord([1, 19, 0, 21]); // ב, ר, א, ת

      const encWord = cipher.transformWord(word);
      expect(encWord instanceof CipherWord).toBe(true);
      expect(encWord.toArray()).toEqual([2, 20, 1, 0]); // ג, ש, ב, א
    });

    it("should support standalone singleStepShift functional helper", () => {
      expect(singleStepShift("בראשית", 1)).toBe("גשבתכא");
      expect(singleStepShift([1, 19, 0, 21], 1)).toEqual([2, 20, 1, 0]);
      expect(singleStepShift("בראשית")).toBe("גשבתכא"); // default k = 1
    });
  });

  describe("Scenario 5: Exhaustive 22-Shift Permutations", () => {
    it("should generate all 22 distinct shift results for Ring Z/22Z", () => {
      const cipher = new SingleStepShiftCipher(1, 22);
      const text = "אבג";
      const perms = cipher.allPermutations(text);

      expect(perms.length).toBe(22);
      expect(Object.isFrozen(perms)).toBe(true);

      const seenTexts = new Set<string>();
      for (let k = 0; k < 22; k++) {
        const item = perms[k]!;
        expect(item.shift).toBe(k);
        expect(item.k).toBe(k);
        expect(item.text).toBe(item.result);
        expect(item.vector.length).toBe(3);
        expect(Object.isFrozen(item)).toBe(true);
        expect(Object.isFrozen(item.vector)).toBe(true);
        seenTexts.add(item.text);
      }

      // All 22 outputs must be strictly distinct
      expect(seenTexts.size).toBe(22);
      expect(perms[0]!.text).toBe("אבג");
      expect(perms[1]!.text).toBe("בגד");
      expect(perms[21]!.text).toBe("תאב");
    });

    it("should support static exhaustiveCrack generator / iterator ergonomics", () => {
      const encrypted = "גשבתכא"; // "בראשית" shifted by 1
      const candidates = SingleStepShiftCipher.exhaustiveCrack(encrypted);

      expect(candidates.length).toBe(22);
      // Finding the original plaintext among candidates:
      // When shift k = 21 (or decrypt shift 1), candidate is "בראשית"
      const match = candidates.find((c: ShiftPermutationResult) => c.text === "בראשית");
      expect(match).toBeDefined();
      expect(match!.shift).toBe(21); // (1 + 21) mod 22 = 0
    });
  });

  describe("Scenario 6: Safe Ring Modulo Invariant", () => {
    it("should adhere strictly to ((n % 22) + 22) % 22 for negative and out-of-range residues", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
      expect(safeMod22(45)).toBe(1);

      const cipher = new SingleStepShiftCipher(1, 22);
      const negativeVector = [-1, -22, -23];
      // Encrypt shifts by +1: [-1 + 1 = 0, -22 + 1 = -21 => 1, -23 + 1 = -22 => 0]
      const encrypted = cipher.encryptVector(negativeVector);
      expect(encrypted).toEqual([0, 1, 0]);

      for (const val of encrypted) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should preserve non-Hebrew characters and whitespace during text shift", () => {
      const cipher = SingleStepShiftCipher.avgad();
      const input = "שלום עולם!";
      const encrypted = cipher.encrypt(input);
      // Spaces and exclamation mark must be preserved
      expect(encrypted.includes(" ")).toBe(true);
      expect(encrypted.endsWith("!")).toBe(true);
      expect(cipher.decrypt(encrypted)).toBe("שלומ עולמ!");
    });
  });

  describe("Scenario 7: Empty String & Vector Safety", () => {
    it("should handle empty inputs gracefully without throwing", () => {
      const cipher = new SingleStepShiftCipher(5, 22);

      expect(cipher.encrypt("")).toBe("");
      expect(cipher.decrypt("")).toBe("");
      expect(cipher.encryptVector([])).toEqual([]);
      expect(cipher.decryptVector([])).toEqual([]);

      const perms = cipher.allPermutations("");
      expect(perms.length).toBe(22);
      expect(perms[0]!.text).toBe("");
      expect(perms[0]!.vector).toEqual([]);
    });

    it("should enforce deep immutability on returned arrays and objects", () => {
      const cipher = new SingleStepShiftCipher(3, 22);
      const vec = cipher.encryptVector([1, 2, 3]);
      expect(Object.isFrozen(vec)).toBe(true);

      const perms = cipher.allPermutations("א");
      expect(Object.isFrozen(perms)).toBe(true);
      expect(Object.isFrozen(perms[0])).toBe(true);
      expect(Object.isFrozen(perms[0]!.vector)).toBe(true);
    });
  });

  describe("Scenario 8: Diagnostic Inspection & DevEx Ergonomics", () => {
    it("should format clean toString() representations", () => {
      const avgad = new SingleStepShiftCipher(1, 22);
      expect(avgad.toString()).toBe("SingleStepShiftCipher(k=1, modulus=22, name='Avgad')");

      const caesar = new SingleStepShiftCipher(3, 22);
      expect(caesar.toString()).toBe("SingleStepShiftCipher(k=3, modulus=22, name='Caesar')");

      const generic = new SingleStepShiftCipher(5, 22);
      expect(generic.toString()).toBe("SingleStepShiftCipher(k=5, modulus=22, name='Shift')");
    });

    it("should serialize to JSON with diagnostic properties", () => {
      const avgad = new SingleStepShiftCipher(1, 22);
      const json = avgad.toJSON();

      expect(json.shift).toBe(1);
      expect(json.modulus).toBe(22);
      expect(json.name).toBe("Avgad");
      expect(json.isAvgad).toBe(true);
      expect(Object.isFrozen(json)).toBe(true);
    });

    it("should validate modulus and shift parameters defensively", () => {
      // Invalid modulus < 2
      expect(() => new SingleStepShiftCipher(1, 1)).toThrow();
      expect(() => new SingleStepShiftCipher(1, 0)).toThrow();
      expect(() => new SingleStepShiftCipher(1, -5)).toThrow();
      expect(() => new SingleStepShiftCipher(1, 3.14)).toThrow();

      // Invalid shift
      expect(() => new SingleStepShiftCipher(NaN, 22)).toThrow();
      expect(() => new SingleStepShiftCipher(Infinity, 22)).toThrow();
      expect(() => new SingleStepShiftCipher(1.5, 22)).toThrow();
    });
  });
});
