import { describe, expect, it } from "bun:test";
import { ProgressiveIndexShift } from "./progressive-index-shift.ts";
import { InvalidModulusError, UnmappedNumberError } from "../../../domain/errors/index.ts";

describe("TB-44: Progressive Index Shift Quad (Trithemius)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with default configuration (alphabetSize=22, initialShift=0, step=1)", () => {
      const cipher = new ProgressiveIndexShift();
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.initialShift).toBe(0);
      expect(cipher.step).toBe(1);
      expect(cipher.config).toEqual({
        alphabetSize: 22,
        initialShift: 0,
        step: 1,
      });
    });

    it("should instantiate via static factory ProgressiveIndexShift.create()", () => {
      const cipher = ProgressiveIndexShift.create({
        alphabetSize: 22,
        initialShift: 3,
        step: 2,
      });
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.initialShift).toBe(3);
      expect(cipher.step).toBe(2);
    });

    it("should accept valid custom configuration", () => {
      const cipher = new ProgressiveIndexShift({
        alphabetSize: 26,
        initialShift: 5,
        step: 3,
      });
      expect(cipher.alphabetSize).toBe(26);
      expect(cipher.initialShift).toBe(5);
      expect(cipher.step).toBe(3);
    });

    it("should throw InvalidModulusError when alphabetSize < 2", () => {
      expect(() => new ProgressiveIndexShift({ alphabetSize: 1 })).toThrow(InvalidModulusError);
      expect(() => new ProgressiveIndexShift({ alphabetSize: 0 })).toThrow(InvalidModulusError);
      expect(() => new ProgressiveIndexShift({ alphabetSize: -5 })).toThrow(InvalidModulusError);
    });

    it("should throw InvalidModulusError when alphabetSize is not an integer or is non-finite", () => {
      expect(() => new ProgressiveIndexShift({ alphabetSize: 22.5 })).toThrow(InvalidModulusError);
      expect(() => new ProgressiveIndexShift({ alphabetSize: NaN })).toThrow(InvalidModulusError);
      expect(() => new ProgressiveIndexShift({ alphabetSize: Infinity })).toThrow(InvalidModulusError);
    });

    it("should throw UnmappedNumberError when encrypt receives negative elements", () => {
      const cipher = new ProgressiveIndexShift();
      expect(() => cipher.encrypt([-1])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, 2, -3, 4])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when encrypt receives elements >= alphabetSize", () => {
      const cipher = new ProgressiveIndexShift({ alphabetSize: 22 });
      expect(() => cipher.encrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([0, 5, 23])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when encrypt receives non-integer elements", () => {
      const cipher = new ProgressiveIndexShift();
      expect(() => cipher.encrypt([1.5])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([NaN])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when decrypt receives out-of-range elements", () => {
      const cipher = new ProgressiveIndexShift();
      expect(() => cipher.decrypt([-2])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([22])).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for representative Hebrew vectors", () => {
      const cipher = new ProgressiveIndexShift();
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip algebraic identity across all alphabet residues [0..21]", () => {
      const cipher = new ProgressiveIndexShift();
      const fullAlphabet = Array.from({ length: 22 }, (_, i) => i);
      const ciphertext = cipher.encrypt(fullAlphabet);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(fullAlphabet);
    });

    it("should satisfy roundtrip identity with non-default initialShift and step", () => {
      const cipher = new ProgressiveIndexShift({
        alphabetSize: 22,
        initialShift: 7,
        step: 5,
      });
      const plaintext = [3, 19, 0, 21, 14, 8, 2];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity with arbitrary alphabet size", () => {
      const cipher = new ProgressiveIndexShift({
        alphabetSize: 26,
        initialShift: 4,
        step: 3,
      });
      const plaintext = [0, 25, 12, 7, 18, 9];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should strictly guarantee all transformed elements belong to [0..21]", () => {
      const cipher = new ProgressiveIndexShift({ alphabetSize: 22 });
      const plaintext = [21, 20, 19, 18, 17, 16, 15, 14];
      const ciphertext = cipher.encrypt(plaintext);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should normalize negative shifts in decryption via ((n % 22) + 22) % 22", () => {
      const cipher = new ProgressiveIndexShift({ alphabetSize: 22, initialShift: 0, step: 1 });
      // Ciphertext element 0 at index 1: (0 - 1) % 22 = -1 => normalized 21
      const decrypted = cipher.decrypt([0, 0]);
      expect(decrypted[0]).toBe(0); // (0 - 0) % 22 = 0
      expect(decrypted[1]).toBe(21); // (0 - 1) % 22 = 21
    });

    it("should normalize negative initialShift cleanly", () => {
      const cipher = new ProgressiveIndexShift({ alphabetSize: 22, initialShift: -3, step: 1 });
      // s(0) = -3 => mod 22 is 19. p_0 = 0 => c_0 = 19
      const ciphertext = cipher.encrypt([0]);
      expect(ciphertext[0]).toBe(19);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted[0]).toBe(0);
    });

    it("should handle large indices exceeding modulus while preserving ring boundaries", () => {
      const cipher = new ProgressiveIndexShift({ alphabetSize: 22, step: 1 });
      const longInput = Array.from({ length: 100 }, () => 10);
      const ciphertext = cipher.encrypt(longInput);

      expect(ciphertext.length).toBe(100);
      for (let i = 0; i < ciphertext.length; i++) {
        const expected = ((10 + i) % 22 + 22) % 22;
        expect(ciphertext[i]).toBe(expected);
        expect(ciphertext[i]!).toBeGreaterThanOrEqual(0);
        expect(ciphertext[i]!).toBeLessThan(22);
      }
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should not mutate the input array passed to encrypt", () => {
      const cipher = new ProgressiveIndexShift();
      const input = [1, 2, 3, 4];
      const copy = [...input];

      cipher.encrypt(input);
      expect(input).toEqual(copy);
    });

    it("should not mutate the input array passed to decrypt", () => {
      const cipher = new ProgressiveIndexShift();
      const input = [1, 3, 5, 7];
      const copy = [...input];

      cipher.decrypt(input);
      expect(input).toEqual(copy);
    });

    it("should return frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new ProgressiveIndexShift();
      const enc = cipher.encrypt([1, 2, 3]);
      const dec = cipher.decrypt(enc);
      const trans = cipher.transform([1, 2, 3]);

      expect(Object.isFrozen(enc)).toBe(true);
      expect(Object.isFrozen(dec)).toBe(true);
      expect(Object.isFrozen(trans)).toBe(true);
    });

    it("should prevent mutation of returned ciphertext in strict mode", () => {
      const cipher = new ProgressiveIndexShift();
      const enc = cipher.encrypt([1, 2, 3]);

      expect(() => {
        // Force mutation on frozen array
        (enc as unknown as number[])[0] = 99;
      }).toThrow();
    });

    it("should freeze internal configuration state against external tampering", () => {
      const config = { alphabetSize: 22, initialShift: 0, step: 1 };
      const cipher = new ProgressiveIndexShift(config);

      config.alphabetSize = 26;
      expect(cipher.alphabetSize).toBe(22);
      expect(Object.isFrozen(cipher.config)).toBe(true);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return empty frozen array when encrypting empty vector", () => {
      const cipher = new ProgressiveIndexShift();
      const result = cipher.encrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return empty frozen array when decrypting empty vector", () => {
      const cipher = new ProgressiveIndexShift();
      const result = cipher.decrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return empty frozen array when transforming empty vector", () => {
      const cipher = new ProgressiveIndexShift();
      const result = cipher.transform([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should encipher and decipher single-character vector correctly", () => {
      const cipher = new ProgressiveIndexShift({ initialShift: 4, step: 3 });
      const enc = cipher.encrypt([5]);
      expect(enc).toEqual([(5 + 4) % 22]);

      const dec = cipher.decrypt(enc);
      expect(dec).toEqual([5]);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should satisfy Trithemius Tabula Recta c_i = (p_i + i) mod 22", () => {
      const cipher = new ProgressiveIndexShift();
      const zeros = [0, 0, 0, 0, 0];
      const enc = cipher.encrypt(zeros);
      expect(enc).toEqual([0, 1, 2, 3, 4]);

      const dec = cipher.decrypt(enc);
      expect(dec).toEqual(zeros);
    });

    it("should satisfy constant input progression [10, 10, 10] -> [10, 11, 12]", () => {
      const cipher = new ProgressiveIndexShift();
      const input = [10, 10, 10];
      expect(cipher.encrypt(input)).toEqual([10, 11, 12]);
      expect(cipher.decrypt([10, 11, 12])).toEqual(input);
    });

    it("should verify modular wrap around with [20, 21, 0, 1]", () => {
      const cipher = new ProgressiveIndexShift();
      // c_0 = (20 + 0) % 22 = 20
      // c_1 = (21 + 1) % 22 = 0
      // c_2 = (0 + 2) % 22 = 2
      // c_3 = (1 + 3) % 22 = 4
      const input = [20, 21, 0, 1];
      const enc = cipher.encrypt(input);
      expect(enc).toEqual([20, 0, 2, 4]);
      expect(cipher.decrypt(enc)).toEqual(input);
    });

    it("should satisfy custom affine progression s(i) = initialShift + i * step", () => {
      const cipher = new ProgressiveIndexShift({ initialShift: 3, step: 2 });
      // s(0) = 3, s(1) = 5, s(2) = 7
      // p = [1, 2, 3] => c = [(1+3)%22, (2+5)%22, (3+7)%22] = [4, 7, 10]
      const enc = cipher.encrypt([1, 2, 3]);
      expect(enc).toEqual([4, 7, 10]);
      expect(cipher.decrypt(enc)).toEqual([1, 2, 3]);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow fluent method chaining on transform output", () => {
      const cipher = new ProgressiveIndexShift();
      const result = cipher
        .transform([1, 13, 20])
        .map(v => ((v % 22) + 22) % 22);

      expect(result).toEqual([1, 14, 0]);
    });

    it("should support native for...of iteration over ciphertext", () => {
      const cipher = new ProgressiveIndexShift();
      const ciphertext = cipher.encrypt([2, 4, 6]);
      const collected: number[] = [];

      for (const val of ciphertext) {
        collected.push(val);
      }
      expect(collected).toEqual([2, 5, 8]);
    });

    it("should support array spread syntax on ciphertext", () => {
      const cipher = new ProgressiveIndexShift();
      const ciphertext = cipher.encrypt([5, 6, 7]);
      expect([...ciphertext]).toEqual([5, 7, 9]);
    });

    it("should support at() index lookups with positive and negative indices on ciphertext", () => {
      const cipher = new ProgressiveIndexShift();
      const ciphertext = cipher.encrypt([10, 12, 14]);

      expect(ciphertext.at(0)).toBe(10);
      expect(ciphertext.at(1)).toBe(13);
      expect(ciphertext.at(-1)).toBe(16);
      expect(ciphertext.at(-2)).toBe(13);
    });

    it("should allow iterating over cipher instance itself to inspect progressive shifts", () => {
      const cipher = new ProgressiveIndexShift({ alphabetSize: 5, initialShift: 1, step: 2 });
      const shifts = [...cipher];
      // s(0)=1, s(1)=3, s(2)=5%5=0, s(3)=7%5=2, s(4)=9%5=4
      expect(shifts).toEqual([1, 3, 0, 2, 4]);
    });

    it("should allow cipher.at() lookups for shift values", () => {
      const cipher = new ProgressiveIndexShift({ alphabetSize: 22, initialShift: 2, step: 3 });
      expect(cipher.at(0)).toBe(2);
      expect(cipher.at(1)).toBe(5);
      expect(cipher.at(-1)).toBe(((2 + 21 * 3) % 22 + 22) % 22);
      expect(cipher.at(100)).toBeUndefined();
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should format toString() cleanly with configuration values", () => {
      const cipher = new ProgressiveIndexShift({ alphabetSize: 22, initialShift: 1, step: 2 });
      const str = cipher.toString();

      expect(str).toContain("ProgressiveIndexShift");
      expect(str).toContain("alphabetSize=22");
      expect(str).toContain("initialShift=1");
      expect(str).toContain("step=2");
    });

    it("should serialize toJSON() into valid plain configuration record", () => {
      const cipher = new ProgressiveIndexShift({ alphabetSize: 22, initialShift: 4, step: 1 });
      const json = cipher.toJSON();

      expect(json).toEqual({
        alphabetSize: 22,
        initialShift: 4,
        step: 1,
      });
    });

    it("should generate a multi-line ASCII diagnostic debug table via toDebugTable()", () => {
      const cipher = new ProgressiveIndexShift();
      const table = cipher.toDebugTable();

      expect(typeof table).toBe("string");
      expect(table).toContain("ProgressiveIndexShift");
      expect(table).toContain("Index");
      expect(table).toContain("Shift");
      const lines = table.split("\n");
      expect(lines.length).toBeGreaterThan(5);
    });
  });
});
