import { describe, it, expect } from "bun:test";
import { CipherWord } from "../../../core/cipher-word/index.ts";
import { InvalidModulusError } from "../../../domain/errors/index.ts";
import {
  ModularAffineCipher,
  modularAffineMapping,
  decryptModularAffineMapping,
  crackAffine,
  extendedGCD,
  safeMod22,
  STANDARD_HEBREW_ALPHABET_22,
  SOFIT_TO_BASE_MAP,
  BASE_TO_SOFIT_MAP,
  NonCoprimeMultiplierError,
  type AffineKey,
  type AffineCandidateResult,
} from "./index.ts";

describe("TB-36: ModularAffineCipher (General Affine Cipher / Paradigm 1)", () => {
  // Scenario 1: Coprime Encryption and Decryption
  describe("Scenario 1: Coprime Encryption and Decryption", () => {
    it("should compute inverse a^-1 = 15 mod 22 for key (a=3, b=7) and roundtrip without distortion", () => {
      const cipher = new ModularAffineCipher({ a: 3, b: 7 }, 22);

      expect(cipher.key.a).toBe(3);
      expect(cipher.key.b).toBe(7);
      expect(cipher.modulus).toBe(22);
      expect(cipher.aInverse).toBe(15);

      // (3 * 15) mod 22 = 45 mod 22 = 1
      expect(safeMod22(3 * cipher.aInverse)).toBe(1);

      // Plaintext "בראשית"
      // Ordinals: ב=1, ר=19, א=0, ש=20, י=9, ת=21
      // Encrypted:
      // ב (1)  -> (3*1 + 7) mod 22 = 10 -> כ
      // ר (19) -> (3*19 + 7) mod 22 = 64 mod 22 = 20 -> ש
      // א (0)  -> (3*0 + 7) mod 22 = 7 -> ח
      // ש (20) -> (3*20 + 7) mod 22 = 67 mod 22 = 1 -> ב
      // י (9)  -> (3*9 + 7) mod 22 = 34 mod 22 = 12 -> מ
      // ת (21) -> (3*21 + 7) mod 22 = 70 mod 22 = 4 -> ה
      // Ciphertext: "כשחבמה"
      const plaintext = "בראשית";
      const encrypted = cipher.encrypt(plaintext);
      expect(encrypted).toBe("כשחבמה");

      const decrypted = cipher.decrypt(encrypted);
      expect(decrypted).toBe(plaintext);
    });

    it("should transform numerical residue vectors with exact roundtrip", () => {
      const cipher = new ModularAffineCipher({ a: 3, b: 7 }, 22);
      const vector = [1, 19, 0, 21];

      const encVector = cipher.encryptVector(vector);
      expect(encVector).toEqual([10, 20, 7, 4]);

      const decVector = cipher.decryptVector(encVector);
      expect(decVector).toEqual([1, 19, 0, 21]);
    });

    it("should return deeply frozen arrays from encryptVector and decryptVector", () => {
      const cipher = new ModularAffineCipher({ a: 3, b: 7 }, 22);
      const enc = cipher.encryptVector([0, 1, 2]);
      expect(Object.isFrozen(enc)).toBe(true);

      const dec = cipher.decryptVector(enc);
      expect(Object.isFrozen(dec)).toBe(true);
    });
  });

  // Scenario 2: Non-Coprime Error Rejection
  describe("Scenario 2: Non-Coprime Error Rejection", () => {
    it("should throw NonCoprimeMultiplierError when multiplier shares factors with modulus 22", () => {
      // Non-coprimes to 22: 0, 2, 4, 6, 8, 10, 11, 12, 14, 16, 18, 20, 22
      const invalidMultipliers = [0, 2, 4, 6, 8, 10, 11, 12, 14, 16, 18, 20, 22];

      for (const a of invalidMultipliers) {
        expect(() => new ModularAffineCipher({ a, b: 5 }, 22)).toThrow(
          NonCoprimeMultiplierError
        );
      }
    });

    it("should attach typed diagnostic metadata to NonCoprimeMultiplierError", () => {
      try {
        new ModularAffineCipher({ a: 4, b: 1 }, 22);
        expect.unreachable("Should have thrown NonCoprimeMultiplierError");
      } catch (err) {
        expect(err).toBeInstanceOf(NonCoprimeMultiplierError);
        const nonCoprimeErr = err as NonCoprimeMultiplierError;
        expect(nonCoprimeErr._tag).toBe("NonCoprimeMultiplierError");
        expect(nonCoprimeErr.a).toBe(4);
        expect(nonCoprimeErr.modulus).toBe(22);
        expect(nonCoprimeErr.gcd).toBe(2);
        expect(nonCoprimeErr.message).toContain("coprime");
      }
    });

    it("should reject non-coprime multiplier in custom modulus rings (e.g. m=26, a=13)", () => {
      expect(() => new ModularAffineCipher({ a: 13, b: 3 }, 26)).toThrow(
        NonCoprimeMultiplierError
      );
      expect(() => new ModularAffineCipher({ a: 2, b: 3 }, 26)).toThrow(
        NonCoprimeMultiplierError
      );
    });

    it("should throw InvalidModulusError for invalid modulus values (m < 2, NaN, non-integer)", () => {
      expect(() => new ModularAffineCipher({ a: 1, b: 0 }, 1)).toThrow(InvalidModulusError);
      expect(() => new ModularAffineCipher({ a: 1, b: 0 }, 0)).toThrow(InvalidModulusError);
      expect(() => new ModularAffineCipher({ a: 1, b: 0 }, -5)).toThrow(InvalidModulusError);
      expect(() => new ModularAffineCipher({ a: 1, b: 0 }, 22.5)).toThrow(InvalidModulusError);
      expect(() => new ModularAffineCipher({ a: 1, b: 0 }, NaN)).toThrow(InvalidModulusError);
      expect(() => new ModularAffineCipher({ a: 1, b: 0 }, Infinity)).toThrow(InvalidModulusError);
    });

    it("should reject non-finite or non-integer affine keys", () => {
      expect(() => new ModularAffineCipher({ a: NaN, b: 0 }, 22)).toThrow();
      expect(() => new ModularAffineCipher({ a: 3.5, b: 0 }, 22)).toThrow();
      expect(() => new ModularAffineCipher({ a: 3, b: NaN }, 22)).toThrow();
      expect(() => new ModularAffineCipher({ a: 3, b: 1.5 }, 22)).toThrow();
    });
  });

  // Scenario 3: Bijective Inversion Invariant
  describe("Scenario 3: Bijective Inversion Invariant", () => {
    it("should guarantee decrypt(encrypt(x)) === x across diverse Hebrew texts", () => {
      const keys: AffineKey[] = [
        { a: 1, b: 5 },
        { a: 3, b: 7 },
        { a: 5, b: 11 },
        { a: 7, b: 3 },
        { a: 9, b: 17 },
        { a: 13, b: 5 },
        { a: 15, b: 9 },
        { a: 17, b: 2 },
        { a: 19, b: 13 },
        { a: 21, b: 21 },
      ];

      const testWords = ["שלומ", "ירושלימ", "אמת", "בראשית", "המקדש", "סוד"];

      for (const key of keys) {
        const cipher = new ModularAffineCipher(key, 22);
        for (const word of testWords) {
          const enc = cipher.encrypt(word);
          const dec = cipher.decrypt(enc);
          expect(dec).toBe(word);
        }
      }
    });

    it("should maintain bijection with CipherWord domain entities", () => {
      const cipher = new ModularAffineCipher({ a: 7, b: 13 }, 22);
      const originalWord = new CipherWord([1, 19, 0, 21, 9, 12]);

      const transformed = cipher.transformWord(originalWord);
      expect(transformed).toBeInstanceOf(CipherWord);
      expect(transformed.values).not.toEqual(originalWord.values);

      const recovered = cipher.decryptWord(transformed);
      expect(recovered).toBeInstanceOf(CipherWord);
      expect(recovered.equals(originalWord)).toBe(true);
      expect(recovered.values).toEqual(originalWord.values);
    });

    it("should satisfy permutation bijectivity: all 22 residues map to 22 distinct residues", () => {
      const cipher = new ModularAffineCipher({ a: 9, b: 4 }, 22);
      const domain = Array.from({ length: 22 }, (_, i) => i);
      const codomain = cipher.encryptVector(domain);

      const uniqueCodomain = new Set(codomain);
      expect(uniqueCodomain.size).toBe(22);
      for (let i = 0; i < 22; i++) {
        expect(uniqueCodomain.has(i)).toBe(true);
      }
    });
  });

  // Scenario 4: String and Numerical Vector Overloads
  describe("Scenario 4: String and Numerical Vector Overloads", () => {
    it("should provide isomorphic transformations across string and numerical vectors", () => {
      const cipher = new ModularAffineCipher({ a: 5, b: 9 }, 22);

      // "אבג" -> indices [0, 1, 2]
      const text = "אבג";
      const vector = [0, 1, 2];

      const encText = cipher.encrypt(text);
      const encVector = cipher.encrypt(vector);

      // Check isomorphism
      const encTextOrdinals = encText.split("").map((c) => STANDARD_HEBREW_ALPHABET_22.indexOf(c));
      expect(encTextOrdinals).toEqual(Array.from(encVector));

      const decText = cipher.decrypt(encText);
      const decVector = cipher.decrypt(encVector);

      expect(decText).toBe(text);
      expect(decVector).toEqual(vector);
    });

    it("should work identically via modularAffineMapping and decryptModularAffineMapping functional helpers", () => {
      const key: AffineKey = { a: 3, b: 7 };
      const plaintext = "בראשית";

      const encString = modularAffineMapping(plaintext, key);
      expect(encString).toBe("כשחבמה");

      const decString = decryptModularAffineMapping(encString, key);
      expect(decString).toBe(plaintext);

      const vector = [1, 19, 0, 21];
      const encVec = modularAffineMapping(vector, key);
      expect(encVec).toEqual([10, 20, 7, 4]);

      const decVec = decryptModularAffineMapping(encVec, key);
      expect(decVec).toEqual([1, 19, 0, 21]);
    });

    it("should accept (a, b) scalar overloads in functional helpers", () => {
      const enc = modularAffineMapping("בראשית", 3, 7);
      expect(enc).toBe("כשחבמה");

      const dec = decryptModularAffineMapping("כשחבמה", 3, 7);
      expect(dec).toBe("בראשית");
    });
  });

  // Scenario 5: All 10 Invertible Hebrew Multipliers
  describe("Scenario 5: All 10 Invertible Hebrew Multipliers", () => {
    const EXPECTED_INVERSES: Record<number, number> = {
      1: 1,
      3: 15,
      5: 9,
      7: 19,
      9: 5,
      13: 17,
      15: 3,
      17: 13,
      19: 7,
      21: 21,
    };

    it("should correctly compute modular inverse for all 10 coprimes to 22", () => {
      for (const [aStr, expectedInv] of Object.entries(EXPECTED_INVERSES)) {
        const a = Number(aStr);
        const cipher = new ModularAffineCipher({ a, b: 0 }, 22);

        expect(cipher.aInverse).toBe(expectedInv);
        expect(safeMod22(a * cipher.aInverse)).toBe(1);
      }
    });

    it("should verify extendedGCD correctly decomposes Bézout identity for all 10 coprimes", () => {
      const coprimes = [1, 3, 5, 7, 9, 13, 15, 17, 19, 21];

      for (const a of coprimes) {
        const result = extendedGCD(a, 22);
        expect(result.gcd).toBe(1);
        // a * x + 22 * y === 1
        expect(a * result.x + 22 * result.y).toBe(1);
        expect(safeMod22(result.x)).toBe(EXPECTED_INVERSES[a]!);
      }
    });

    it("should successfully roundtrip full Hebrew alphabet for all 10 multipliers", () => {
      const fullAlphabet = STANDARD_HEBREW_ALPHABET_22.join("");

      for (const a of Object.keys(EXPECTED_INVERSES).map(Number)) {
        const cipher = new ModularAffineCipher({ a, b: 11 }, 22);
        const enc = cipher.encrypt(fullAlphabet);
        const dec = cipher.decrypt(enc);
        expect(dec).toBe(fullAlphabet);
        // Ciphertext must contain all 22 letters exactly once
        expect(new Set(enc.split("")).size).toBe(22);
      }
    });
  });

  // Scenario 6: Safe Ring Modulo Invariant
  describe("Scenario 6: Safe Ring Modulo Invariant", () => {
    it("should correctly handle negative numbers and large multiples in safeMod22", () => {
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(45)).toBe(1);
      expect(safeMod22(100)).toBe(12);
    });

    it("should normalize negative shifts b into Ring Z/22Z", () => {
      // b = -5 === 17 mod 22
      const cipher = new ModularAffineCipher({ a: 3, b: -5 }, 22);
      expect(cipher.key.b).toBe(17);

      const plaintext = "אבג";
      const enc = cipher.encrypt(plaintext);
      const dec = cipher.decrypt(enc);
      expect(dec).toBe(plaintext);
    });

    it("should normalize negative coprime multipliers a into Ring Z/22Z", () => {
      // a = -1 === 21 mod 22
      const cipher = new ModularAffineCipher({ a: -1, b: 21 }, 22);
      expect(cipher.key.a).toBe(21);
      expect(cipher.aInverse).toBe(21);

      // Atbash equivalent: c = 21 - w
      expect(cipher.encrypt("א")).toBe("ת");
      expect(cipher.encrypt("ת")).toBe("א");
    });

    it("should constrain all numerical residues within [0, modulus - 1]", () => {
      const cipher = new ModularAffineCipher({ a: 7, b: 15 }, 22);
      const input = [-100, -1, 0, 21, 22, 1000];
      const enc = cipher.encryptVector(input);

      for (const val of enc) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });
  });

  // Scenario 7: Exhaustive Key Space Crack
  describe("Scenario 7: Exhaustive Key Space Crack", () => {
    it("should generate all 220 affine key candidates for ciphertext", () => {
      const cipher = new ModularAffineCipher({ a: 3, b: 7 }, 22);
      const ciphertext = cipher.encrypt("בראשית");

      const candidates = ModularAffineCipher.exhaustiveCrack(ciphertext, 22);
      expect(candidates.length).toBe(220); // 10 coprimes * 22 shifts

      // Verify each candidate is properly shaped and frozen
      for (const candidate of candidates) {
        expect(candidate.key).toBeDefined();
        expect(candidate.text).toBeDefined();
        expect(candidate.vector).toBeDefined();
        expect(Object.isFrozen(candidate)).toBe(true);
        expect(Object.isFrozen(candidate.key)).toBe(true);
        expect(Object.isFrozen(candidate.vector)).toBe(true);
      }

      // Assert that exactly one candidate recovers the original key and plaintext
      const match = candidates.find(
        (c) => c.key.a === 3 && c.key.b === 7 && c.text === "בראשית"
      );
      expect(match).toBeDefined();
      expect(match?.text).toBe("בראשית");
      expect(match?.vector).toEqual([1, 19, 0, 20, 9, 21]);
    });

    it("should work identically via standalone crackAffine function", () => {
      const candidates = crackAffine("כשחבמה", 22);
      expect(candidates.length).toBe(220);

      const original = candidates.find((c) => c.key.a === 3 && c.key.b === 7);
      expect(original?.text).toBe("בראשית");
    });

    it("should crack numerical vectors directly", () => {
      const cipher = new ModularAffineCipher({ a: 5, b: 3 }, 22);
      const encVec = cipher.encryptVector([0, 1, 2]);

      const candidates = ModularAffineCipher.exhaustiveCrack(encVec, 22);
      expect(candidates.length).toBe(220);

      const match = candidates.find((c) => c.key.a === 5 && c.key.b === 3);
      expect(match).toBeDefined();
      expect(match?.vector).toEqual([0, 1, 2]);
      expect(match?.text).toBe("אבג");
    });
  });

  // Scenario 8: Diagnostic Inspection & DevEx Polish
  describe("Scenario 8: Diagnostic Inspection & DevEx Polish", () => {
    it("should format accurate diagnostic toString() and toJSON() representations", () => {
      const cipher = new ModularAffineCipher({ a: 3, b: 7 }, 22);

      expect(cipher.toString()).toBe(
        "ModularAffineCipher(a=3, b=7, aInv=15, modulus=22)"
      );

      const json = cipher.toJSON();
      expect(json).toEqual({
        a: 3,
        b: 7,
        aInverse: 15,
        modulus: 22,
      });
      expect(Object.isFrozen(json)).toBe(true);
    });

    it("should accurately report involution status via isInvolution property", () => {
      // Atbash equivalent: a=21, b=21 in mod 22 is an involution (f(f(x)) = x)
      const atbashLike = new ModularAffineCipher({ a: 21, b: 21 }, 22);
      expect(atbashLike.isInvolution).toBe(true);

      // Identity: a=1, b=0 is trivially an involution
      const identity = new ModularAffineCipher({ a: 1, b: 0 }, 22);
      expect(identity.isInvolution).toBe(true);

      // Non-involution: a=3, b=7
      const general = new ModularAffineCipher({ a: 3, b: 7 }, 22);
      expect(general.isInvolution).toBe(false);
    });

    it("should support formatSofit and stripWhitespace orthographic options", () => {
      const cipher = new ModularAffineCipher({ a: 1, b: 1 }, 22);

      // Strip whitespace
      expect(cipher.encrypt("ב ר א ש י ת", { stripWhitespace: true })).toBe("גשבתכא");

      // Sofit formatting: terminal base letters convert to sofiot
      // In mod 22, 'ת' (21) + 1 = 0 -> 'א'
      // 'י' (9) -> 'כ' (10) which at word-end becomes 'ך'
      expect(cipher.encrypt("י", { formatSofit: true })).toBe("ך");
      expect(cipher.encrypt("י")).toBe("כ");

      // Decryption with formatSofit
      // Decrypt 'ל' (11) with a=1, b=1: (11 - 1) = 10 -> 'כ'. At word-end becomes 'ך'
      const decCipher = new ModularAffineCipher({ a: 1, b: 1 }, 22);
      expect(decCipher.decrypt("ל", { formatSofit: true })).toBe("ך");
      expect(decCipher.decrypt("ל")).toBe("כ");
    });

    it("should preserve unmapped characters (spaces, latin, punctuation) cleanly", () => {
      const cipher = new ModularAffineCipher({ a: 3, b: 7 }, 22);
      const mixed = "בראשית, 123 - Hello!";
      const enc = cipher.encrypt(mixed);

      expect(enc).toContain(", 123 - Hello!");
      const dec = cipher.decrypt(enc);
      expect(dec).toBe(mixed);
    });

    it("should support flexible constructor signatures and overloads", () => {
      // 1. (key, modulus)
      const c1 = new ModularAffineCipher({ a: 3, b: 7 }, 22);
      expect(c1.key.a).toBe(3);

      // 2. (a, b, modulus)
      const c2 = new ModularAffineCipher(3, 7, 22);
      expect(c2.key.a).toBe(3);
      expect(c2.key.b).toBe(7);

      // 3. (key) with default modulus 22
      const c3 = new ModularAffineCipher({ a: 5, b: 2 });
      expect(c3.modulus).toBe(22);

      // 4. (a, b) with default modulus 22
      const c4 = new ModularAffineCipher(5, 2);
      expect(c4.modulus).toBe(22);

      // 5. default (a=1, b=0, modulus=22)
      const c5 = new ModularAffineCipher();
      expect(c5.key.a).toBe(1);
      expect(c5.key.b).toBe(0);
      expect(c5.modulus).toBe(22);
    });

    it("should normalize input Hebrew final letters (sofiot: ך, ם, ן, ף, ץ) to base letters before encryption", () => {
      const cipher = new ModularAffineCipher({ a: 1, b: 0 }, 22); // Identity
      expect(cipher.encrypt("ך")).toBe("כ");
      expect(cipher.encrypt("ם")).toBe("מ");
      expect(cipher.encrypt("ן")).toBe("נ");
      expect(cipher.encrypt("ף")).toBe("פ");
      expect(cipher.encrypt("ץ")).toBe("צ");
    });
  });
});
