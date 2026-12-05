import { describe, it, expect } from "bun:test";
import { applyAffineHillCipher } from "./apply-affine-hill-cipher.ts";
import type {
  ApplyAffineHillCipherParams,
  ApplyAffineHillCipherResult,
} from "./apply-affine-hill-cipher.types.ts";
import { modularMatrixInverse } from "../../matrix-engine/modular-matrix-inverse/index.ts";

describe("applyAffineHillCipher component", () => {
  /**
   * Invertible 4x4 Hill key K over F_23:
   * Det(K_23) = 22 = -1 mod 23 (unimodular key)
   */
  const K_23: readonly (readonly number[])[] = [
    [11, 14, 9, 15],
    [15, 22, 7, 3],
    [21, 11, 21, 21],
    [16, 4, 8, 15],
  ];

  /**
   * Plaintext 4x4 matrix P:
   */
  const P_4x4: readonly (readonly number[])[] = [
    [11, 4, 18, 0],
    [18, 0, 12, 0],
    [2, 8, 0, 12],
    [0, 11, 6, 12],
  ];

  /**
   * 1D displacement vector bias:
   */
  const BIAS_VEC: readonly number[] = [3, 7, 1, 9];

  /**
   * 2D displacement matrix bias:
   */
  const BIAS_MAT: readonly (readonly number[])[] = [
    [1, 2, 3, 4],
    [5, 6, 7, 8],
    [9, 10, 11, 12],
    [13, 14, 15, 16],
  ];

  describe("Matrix Encryption via C = (K · P + B) mod m", () => {
    it("encrypts 4x4 matrix without bias over F_23", () => {
      const encrypted = applyAffineHillCipher({
        matrix: P_4x4,
        key: K_23,
        modulus: 23,
        direction: "encrypt",
      });

      expect(encrypted.modulus).toBe(23);
      expect(encrypted.result.length).toBe(4);
      // Values are all in [0, 22]
      for (const row of encrypted.result) {
        for (const val of row) {
          expect(val).toBeGreaterThanOrEqual(0);
          expect(val).toBeLessThan(23);
        }
      }
    });

    it("encrypts 4x4 matrix with 1D vector bias over F_23", () => {
      const encrypted = applyAffineHillCipher({
        matrix: P_4x4,
        key: K_23,
        bias: BIAS_VEC,
        modulus: 23,
        direction: "encrypt",
      });

      expect(encrypted.modulus).toBe(23);
      expect(encrypted.result.length).toBe(4);

      // Verify that each element equals (KP + b_r) mod 23
      const withoutBias = applyAffineHillCipher({
        matrix: P_4x4,
        key: K_23,
        modulus: 23,
      });

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const expectedVal = (withoutBias.result[r]![c]! + BIAS_VEC[r]!) % 23;
          expect(encrypted.result[r]![c]!).toBe(expectedVal);
        }
      }
    });

    it("encrypts 4x4 matrix with 2D matrix bias over F_23", () => {
      const encrypted = applyAffineHillCipher({
        matrix: P_4x4,
        key: K_23,
        bias: BIAS_MAT,
        modulus: 23,
        direction: "encrypt",
      });

      const withoutBias = applyAffineHillCipher({
        matrix: P_4x4,
        key: K_23,
        modulus: 23,
      });

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const expectedVal = (withoutBias.result[r]![c]! + BIAS_MAT[r]![c]!) % 23;
          expect(encrypted.result[r]![c]!).toBe(expectedVal);
        }
      }
    });
  });

  describe("Vector Encryption", () => {
    it("encrypts 4x1 column vector via c = (K · p + b) mod m", () => {
      const colVec: readonly (readonly number[])[] = [[1], [2], [3], [4]];
      const encrypted = applyAffineHillCipher({
        matrix: colVec,
        key: K_23,
        bias: BIAS_VEC,
        modulus: 23,
        direction: "encrypt",
      });

      expect(encrypted.result.length).toBe(4);
      expect(encrypted.result[0]!.length).toBe(1);

      // Calculate manual dot product:
      // Row 0: 11*1 + 14*2 + 9*3 + 15*4 + 3 = 11 + 28 + 27 + 60 + 3 = 129 = 5*23 + 14 = 14 mod 23
      expect(encrypted.result[0]![0]).toBe(14);
    });

    it("encrypts 1x4 row vector via transposition polymorphism", () => {
      const rowVec: readonly (readonly number[])[] = [[1, 2, 3, 4]];
      const encrypted = applyAffineHillCipher({
        matrix: rowVec,
        key: K_23,
        bias: BIAS_VEC,
        modulus: 23,
        direction: "encrypt",
      });

      expect(encrypted.result.length).toBe(1);
      expect(encrypted.result[0]!.length).toBe(4);
      expect(encrypted.result[0]![0]).toBe(14);
    });
  });

  describe("Roundtrip Decryption with K^{-1}", () => {
    // Invert K_23 modulo 23
    const k23Inv = modularMatrixInverse({ matrix: K_23, modulus: 23 }).inverse;

    it("verifies roundtrip decryption without bias (C = K · P, P = K^{-1} · C)", () => {
      const encrypted = applyAffineHillCipher({
        matrix: P_4x4,
        key: K_23,
        modulus: 23,
        direction: "encrypt",
      });

      const decrypted = applyAffineHillCipher({
        matrix: encrypted.result,
        key: k23Inv,
        modulus: 23,
        direction: "decrypt",
      });

      expect(decrypted.result).toEqual(P_4x4);
    });

    it("verifies roundtrip decryption with 1D vector bias (C = K·P + b, P = K^{-1}·(C - b))", () => {
      const encrypted = applyAffineHillCipher({
        matrix: P_4x4,
        key: K_23,
        bias: BIAS_VEC,
        modulus: 23,
        direction: "encrypt",
      });

      const decrypted = applyAffineHillCipher({
        matrix: encrypted.result,
        key: k23Inv,
        bias: BIAS_VEC,
        modulus: 23,
        direction: "decrypt",
      });

      expect(decrypted.result).toEqual(P_4x4);
    });

    it("verifies roundtrip decryption with 2D matrix bias", () => {
      const encrypted = applyAffineHillCipher({
        matrix: P_4x4,
        key: K_23,
        bias: BIAS_MAT,
        modulus: 23,
        direction: "encrypt",
      });

      const decrypted = applyAffineHillCipher({
        matrix: encrypted.result,
        key: k23Inv,
        bias: BIAS_MAT,
        modulus: 23,
        direction: "decrypt",
      });

      expect(decrypted.result).toEqual(P_4x4);
    });

    it("verifies roundtrip decryption on column vector (4x1)", () => {
      const colVec: readonly (readonly number[])[] = [[5], [10], [15], [20]];

      const encrypted = applyAffineHillCipher({
        matrix: colVec,
        key: K_23,
        bias: BIAS_VEC,
        modulus: 23,
        direction: "encrypt",
      });

      const decrypted = applyAffineHillCipher({
        matrix: encrypted.result,
        key: k23Inv,
        bias: BIAS_VEC,
        modulus: 23,
        direction: "decrypt",
      });

      expect(decrypted.result).toEqual(colVec);
    });

    it("verifies roundtrip decryption on row vector (1x4)", () => {
      const rowVec: readonly (readonly number[])[] = [[5, 10, 15, 20]];

      const encrypted = applyAffineHillCipher({
        matrix: rowVec,
        key: K_23,
        bias: BIAS_VEC,
        modulus: 23,
        direction: "encrypt",
      });

      const decrypted = applyAffineHillCipher({
        matrix: encrypted.result,
        key: k23Inv,
        bias: BIAS_VEC,
        modulus: 23,
        direction: "decrypt",
      });

      expect(decrypted.result).toEqual(rowVec);
    });

    it("verifies roundtrip decryption with scalar broadcast bias [[23]]", () => {
      const scalarBias = [[23]];

      const encrypted = applyAffineHillCipher({
        matrix: P_4x4,
        key: K_23,
        bias: scalarBias,
        modulus: 23,
        direction: "encrypt",
      });

      const decrypted = applyAffineHillCipher({
        matrix: encrypted.result,
        key: k23Inv,
        bias: scalarBias,
        modulus: 23,
        direction: "decrypt",
      });

      expect(decrypted.result).toEqual(P_4x4);
    });
  });

  describe("Dual signatures & polymorphism", () => {
    it("produces identical encryption result between positional and object signatures", () => {
      const fromObject = applyAffineHillCipher({
        matrix: P_4x4,
        key: K_23,
        bias: BIAS_VEC,
        modulus: 23,
        direction: "encrypt",
      });

      const fromPositional = applyAffineHillCipher(
        P_4x4,
        K_23,
        BIAS_VEC,
        23,
        "encrypt"
      );

      expect(fromPositional).toEqual(fromObject);
      expect(fromPositional.modulus).toBe(23);
    });

    it("produces identical decryption result between positional and object signatures", () => {
      const k23Inv = modularMatrixInverse({ matrix: K_23, modulus: 23 }).inverse;
      const encrypted = applyAffineHillCipher(P_4x4, K_23, BIAS_VEC, 23, "encrypt");

      const fromObject = applyAffineHillCipher({
        matrix: encrypted.result,
        key: k23Inv,
        bias: BIAS_VEC,
        modulus: 23,
        direction: "decrypt",
      });

      const fromPositional = applyAffineHillCipher(
        encrypted.result,
        k23Inv,
        BIAS_VEC,
        23,
        "decrypt"
      );

      expect(fromPositional).toEqual(fromObject);
      expect(fromPositional.result).toEqual(P_4x4);
    });

    it("defaults direction to 'encrypt' when omitted", () => {
      const explicit = applyAffineHillCipher({
        matrix: P_4x4,
        key: K_23,
        modulus: 23,
        direction: "encrypt",
      });

      const defaulted = applyAffineHillCipher({
        matrix: P_4x4,
        key: K_23,
        modulus: 23,
      });

      expect(defaulted).toEqual(explicit);
    });
  });

  describe("Real arithmetic over R (modulus undefined)", () => {
    it("encrypts and decrypts over R with exact roundtrip", () => {
      // 2x2 key with det = 2*5 - 1*3 = 7
      const K_real = [
        [2, 1],
        [3, 5],
      ];
      // K^{-1} = 1/7 * [[5, -1], [-3, 2]]
      const K_real_inv = [
        [5 / 7, -1 / 7],
        [-3 / 7, 2 / 7],
      ];
      const P_real = [
        [10, 20],
        [30, 40],
      ];
      const B_real = [5, 15];

      const encrypted = applyAffineHillCipher({
        matrix: P_real,
        key: K_real,
        bias: B_real,
        direction: "encrypt",
      });

      expect(encrypted.modulus).toBeUndefined();

      const decrypted = applyAffineHillCipher({
        matrix: encrypted.result,
        key: K_real_inv,
        bias: B_real,
        direction: "decrypt",
      });

      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          expect(decrypted.result[r]![c]!).toBeCloseTo(P_real[r]![c]!, 5);
        }
      }
    });
  });

  describe("Immutability & Purity", () => {
    it("does not mutate input matrix, key, or bias", () => {
      const P_copy = P_4x4.map(row => [...row]);
      const K_copy = K_23.map(row => [...row]);
      const B_copy = [...BIAS_VEC];

      applyAffineHillCipher({
        matrix: P_4x4,
        key: K_23,
        bias: BIAS_VEC,
        modulus: 23,
      });

      expect(P_4x4).toEqual(P_copy);
      expect(K_23).toEqual(K_copy);
      expect(BIAS_VEC).toEqual(B_copy);
    });
  });

  describe("Error handling & input validation", () => {
    it("returns empty result for empty input matrix", () => {
      const res = applyAffineHillCipher({
        matrix: [],
        key: K_23,
        modulus: 23,
      });
      expect(res.result).toEqual([]);
    });

    it("throws when key is empty", () => {
      expect(() =>
        applyAffineHillCipher({
          matrix: P_4x4,
          key: [],
          modulus: 23,
        })
      ).toThrow(/empty/i);
    });

    it("throws when key is non-square", () => {
      const nonSquareKey = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      expect(() =>
        applyAffineHillCipher({
          matrix: P_4x4,
          key: nonSquareKey,
          modulus: 23,
        })
      ).toThrow(/square/i);
    });

    it("throws when input matrix dimension mismatches key", () => {
      const mismatch = [
        [1, 2],
        [3, 4],
      ];
      expect(() =>
        applyAffineHillCipher({
          matrix: mismatch,
          key: K_23,
          modulus: 23,
        })
      ).toThrow(/dimension mismatch/i);
    });

    it("throws on ragged input matrix", () => {
      const ragged = [
        [1, 2, 3, 4],
        [5, 6],
        [7, 8, 9, 10],
        [11, 12, 13, 14],
      ];
      expect(() =>
        applyAffineHillCipher({
          matrix: ragged,
          key: K_23,
          modulus: 23,
        })
      ).toThrow(/ragged|irregular/i);
    });

    it("throws on invalid modulus", () => {
      expect(() =>
        applyAffineHillCipher({
          matrix: P_4x4,
          key: K_23,
          modulus: 1,
        })
      ).toThrow(/invalid modulus/i);

      expect(() =>
        applyAffineHillCipher({
          matrix: P_4x4,
          key: K_23,
          modulus: 3.14,
        })
      ).toThrow(/invalid modulus/i);
    });

    it("throws on invalid direction", () => {
      expect(() =>
        applyAffineHillCipher({
          matrix: P_4x4,
          key: K_23,
          direction: "rotate" as unknown as "encrypt",
        })
      ).toThrow(/invalid direction/i);
    });
  });
});
