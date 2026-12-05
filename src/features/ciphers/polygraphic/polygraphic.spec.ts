/**
 * @file polygraphic.spec.ts
 * @description Empirical verification test suite for Polygraphic Ciphers (Paradigm 3).
 */

import { describe, expect, it } from "bun:test";
import {
  decryptDigramRectangleSubstitution,
  decryptDualGridDigramSubstitution,
  decryptModularMatrixMultiplicationBlockCipher,
  digramRectangleSubstitution,
  dualGridDigramSubstitution,
  modularMatrixMultiplicationBlockCipher,
} from "./polygraphic.service.ts";
import {
  hillCipherOptionsSchema,
  matrix2DSchema,
  playfairOptionsSchema,
  twoSquareOptionsSchema,
} from "./polygraphic.schema.ts";

describe("Polygraphic Substitution Ciphers (Paradigm 3)", () => {
  describe("Digram Rectangle Substitution (Playfair 5x5)", () => {
    it("should encrypt classical example INSTRUMENT under MONARCHY", () => {
      const plaintext = "INSTRUMENT";
      const keyword = "MONARCHY";
      const ciphertext = digramRectangleSubstitution(plaintext, keyword);
      expect(ciphertext).toBe("GATLMZCLRQ");
    });

    it("should round-trip decrypt Playfair ciphertext back to plaintext", () => {
      const plaintext = "INSTRUMENT";
      const keyword = "MONARCHY";
      const ciphertext = digramRectangleSubstitution(plaintext, keyword);
      const decrypted = decryptDigramRectangleSubstitution(ciphertext, keyword);
      expect(decrypted).toBe(plaintext);
    });

    it("should insert padding character for repeated digram letters", () => {
      // "BALLOON" -> "BA", "LX", "LO", "ON"
      const enc = digramRectangleSubstitution("BALLOON", "MONARCHY");
      expect(enc.length).toBe(8);
    });
  });

  describe("Dual Grid Digram Substitution (Two-Square)", () => {
    const key1 = "EXAMPLE";
    const key2 = "KEYWORD";

    it("should encrypt and decrypt plaintext symmetrically", () => {
      const plaintext = "HELLOWORLD";
      const ciphertext = dualGridDigramSubstitution(plaintext, key1, key2);
      const decrypted = decryptDualGridDigramSubstitution(ciphertext, key1, key2);
      expect(decrypted).toBe(plaintext);
    });

    it("should operate as an involution in horizontal configuration", () => {
      const plaintext = "PRINCIPIA";
      const encOnce = dualGridDigramSubstitution(plaintext, key1, key2);
      const encTwice = dualGridDigramSubstitution(encOnce, key1, key2);
      // odd length is padded with X: "PRINCIPIAX"
      expect(encTwice).toBe("PRINCIPIAX");
    });
  });

  describe("Modular Matrix Multiplication Block Cipher (Hill)", () => {
    const keyMatrix = [
      [2, 3],
      [1, 2],
    ] as const; // det = 2*2 - 3*1 = 1 (coprime with 22)

    it("should encrypt numerical residue vector matching p3-04 invariant", () => {
      // p = [1, 2]
      // c0 = (1*2 + 2*1) % 22 = 4
      // c1 = (1*3 + 2*2) % 22 = 7
      const vector = [1, 2] as const;
      const encrypted = modularMatrixMultiplicationBlockCipher(vector, keyMatrix, { modulus: 22 });
      expect(encrypted).toEqual([4, 7]);
    });

    it("should decrypt numerical vector with exact round-trip inverse", () => {
      const vector = [1, 2, 5, 8] as const;
      const encrypted = modularMatrixMultiplicationBlockCipher(vector, keyMatrix, { modulus: 22 });
      const decrypted = decryptModularMatrixMultiplicationBlockCipher(encrypted, keyMatrix, { modulus: 22 });
      expect(decrypted).toEqual(vector);
    });

    it("should encrypt and decrypt Hebrew text blocks", () => {
      const plaintext = "בראשיתב"; // 7 letters + 1 pad = 8 letters (even multiple of 2)
      const encrypted = modularMatrixMultiplicationBlockCipher(plaintext, keyMatrix, { modulus: 22 });
      const decrypted = decryptModularMatrixMultiplicationBlockCipher(encrypted, keyMatrix, { modulus: 22 });
      expect(decrypted.slice(0, plaintext.length)).toBe(plaintext);
    });

    it("should throw RangeError when determinant is not coprime with modulus", () => {
      const singularKey = [
        [2, 2],
        [2, 2],
      ] as const; // det = 0
      expect(() =>
        decryptModularMatrixMultiplicationBlockCipher([1, 2], singularKey, { modulus: 22 })
      ).toThrow(RangeError);
    });
  });

  describe("Schema Validation Props", () => {
    it("should validate Playfair options schema", () => {
      const valid = { omittedChar: "J", replacementChar: "I", padChar: "X", rows: 5, cols: 5 };
      expect(playfairOptionsSchema.parse(valid)).toEqual(valid);
    });

    it("should validate Two-Square options schema", () => {
      const valid = { orientation: "horizontal" as const };
      expect(twoSquareOptionsSchema.parse(valid)).toEqual(valid);
    });

    it("should validate Hill matrix schema", () => {
      const validMatrix = [[1, 2], [3, 4]];
      expect(matrix2DSchema.parse(validMatrix)).toEqual(validMatrix);
    });

    it("should validate Hill options schema", () => {
      const valid = { modulus: 22, padVal: 0 };
      expect(hillCipherOptionsSchema.parse(valid)).toEqual(valid);
    });
  });
});
