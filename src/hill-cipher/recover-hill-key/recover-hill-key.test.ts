import { describe, it, expect } from "bun:test";
import { recoverHillKey } from "./recover-hill-key.ts";
import type { RecoverHillKeyParams, RecoverHillKeyResult } from "./recover-hill-key.types.ts";
import { modularMatrixMultiply } from "../../matrix-engine/modular-matrix-multiply/index.ts";

describe("recoverHillKey component (Known-Plaintext Attack Cryptanalysis)", () => {
  /**
   * Greek Plaintext Matrix P (24-letter ordinal space, 0-indexed):
   * Row 0: [ 11,  4, 18,  0 ]  (Μ, Ε, Τ, Α)
   * Row 1: [ 18, 23, 12,  0 ]  (Τ, Ω, Ν, Α)
   * Row 2: [  2,  8, 23, 12 ]  (Γ, Ι, Ω, Ν)
   * Row 3: [  0, 11,  6, 12 ]  (Α, Μ, Η, Ν)
   */
  const P_ORD: readonly (readonly number[])[] = [
    [11, 4, 18, 0],
    [18, 23, 12, 0],
    [2, 8, 23, 12],
    [0, 11, 6, 12],
  ];

  /**
   * Hebrew Keystone Matrix H (Reflected Atbash of P in 24-letter ordinal space):
   * Row 0: [ 23,  5, 19, 12 ]
   * Row 1: [ 23, 11,  0,  5 ]
   * Row 2: [ 11,  0, 15, 21 ]
   * Row 3: [ 11, 17, 12, 23 ]
   */
  const H_ORD: readonly (readonly number[])[] = [
    [23, 5, 19, 12],
    [23, 11, 0, 5],
    [11, 0, 15, 21],
    [11, 17, 12, 23],
  ];

  /**
   * P and H reduced modulo 23:
   */
  const P_F23: readonly (readonly number[])[] = [
    [11, 4, 18, 0],
    [18, 0, 12, 0],
    [2, 8, 0, 12],
    [0, 11, 6, 12],
  ];

  const H_F23: readonly (readonly number[])[] = [
    [0, 5, 19, 12],
    [0, 11, 0, 5],
    [11, 0, 15, 21],
    [11, 17, 12, 0],
  ];

  /**
   * Expected secret key matrix K_23 over F_23 (HILL_CIPHER_ANALYSIS.md Section 3.1):
   */
  const EXPECTED_K_23: readonly (readonly number[])[] = [
    [11, 14, 9, 15],
    [15, 22, 7, 3],
    [21, 11, 21, 21],
    [16, 4, 8, 15],
  ];

  /**
   * Expected secret key matrix K_37 over F_37 (HILL_CIPHER_ANALYSIS.md Section 3.2):
   */
  const EXPECTED_K_37: readonly (readonly number[])[] = [
    [21, 26, 32, 6],
    [17, 15, 5, 17],
    [0, 19, 1, 10],
    [20, 28, 32, 10],
  ];

  /**
   * Greek Plaintext Matrix G in integer isopsephy space (Revelation 22:21 Line 2):
   * det(G) = 1,059,534,780
   */
  const G_ISOPSEPHY: readonly (readonly number[])[] = [
    [40, 5, 300, 1],
    [300, 800, 50, 1],
    [3, 10, 800, 50],
    [1, 40, 8, 50],
  ];

  /**
   * Hebrew Keystone Matrix H in Mispar Gadol values:
   * det(H) = -36,710,755,200
   */
  const H_ISOPSEPHY: readonly (readonly number[])[] = [
    [800, 7, 400, 50],
    [800, 40, 1, 7],
    [40, 1, 80, 600],
    [40, 200, 50, 800],
  ];

  /**
   * Expected real transition matrix K_R = H · P^{-1} (HILL_CIPHER_ANALYSIS.md Section 3.3):
   */
  const EXPECTED_K_REAL: readonly (readonly number[])[] = [
    [24.096305, -0.490622, -8.596696, 9.124583],
    [23.562807, -0.414667, -8.894602, 8.571639],
    [6.214499, -0.719382, -2.327653, 14.217751],
    [5.68867, -0.663418, -2.210386, 18.109881],
  ];

  describe("Known-Plaintext Attack over F_23 (HILL_CIPHER_ANALYSIS.md Section 3.1)", () => {
    it("solves K_23 = H · P^{-1} mod 23 and matches exact specification matrix", () => {
      const result = recoverHillKey({
        plaintext: P_F23,
        ciphertext: H_F23,
        modulus: 23,
      });

      expect(result.modulus).toBe(23);
      expect(result.isExact).toBe(true);
      expect(result.key).toEqual(EXPECTED_K_23);
    });

    it("works with unreduced ordinal P_ORD and H_ORD over F_23", () => {
      const result = recoverHillKey({
        plaintext: P_ORD,
        ciphertext: H_ORD,
        modulus: 23,
      });

      expect(result.isExact).toBe(true);
      expect(result.key).toEqual(EXPECTED_K_23);
    });

    it("verifies fundamental encryption identity K_23 · P mod 23 === H across all 16 cells", () => {
      const result = recoverHillKey({
        plaintext: P_F23,
        ciphertext: H_F23,
        modulus: 23,
      });

      const reconstructed = modularMatrixMultiply({
        a: result.key,
        b: P_F23,
        modulus: 23,
      });

      expect(reconstructed).toEqual(H_F23);
    });
  });

  describe("Known-Plaintext Attack over F_37 (HILL_CIPHER_ANALYSIS.md Section 3.2)", () => {
    it("solves K_37 = H · P^{-1} mod 37 and matches exact specification matrix", () => {
      const result = recoverHillKey({
        plaintext: P_ORD,
        ciphertext: H_ORD,
        modulus: 37,
      });

      expect(result.modulus).toBe(37);
      expect(result.isExact).toBe(true);
      expect(result.key).toEqual(EXPECTED_K_37);
    });

    it("verifies fundamental encryption identity K_37 · P mod 37 === H across all 16 cells", () => {
      const result = recoverHillKey({
        plaintext: P_ORD,
        ciphertext: H_ORD,
        modulus: 37,
      });

      const reconstructed = modularMatrixMultiply({
        a: result.key,
        b: P_ORD,
        modulus: 37,
      });

      const expectedH = H_ORD.map(row => row.map(val => val % 37));
      expect(reconstructed).toEqual(expectedH);
    });
  });

  describe("Solving over the Field of Real Numbers R (HILL_CIPHER_ANALYSIS.md Section 3.3)", () => {
    // Pure helper to compute 4x4 determinant of a real matrix
    function computeDet4(matrix: readonly (readonly number[])[]): number {
      function det2(a: number, b: number, c: number, d: number): number {
        return a * d - b * c;
      }
      function det3(m: number[][]): number {
        return (
          m[0]![0]! * det2(m[1]![1]!, m[1]![2]!, m[2]![1]!, m[2]![2]!) -
          m[0]![1]! * det2(m[1]![0]!, m[1]![2]!, m[2]![0]!, m[2]![2]!) +
          m[0]![2]! * det2(m[1]![0]!, m[1]![1]!, m[2]![0]!, m[2]![1]!)
        );
      }
      let det = 0;
      for (let j = 0; j < 4; j++) {
        const sub: number[][] = [];
        for (let r = 1; r < 4; r++) {
          const subRow: number[] = [];
          for (let c = 0; c < 4; c++) {
            if (c !== j) subRow.push(matrix[r]![c]!);
          }
          sub.push(subRow);
        }
        const term = matrix[0]![j]! * det3(sub);
        det += j % 2 === 0 ? term : -term;
      }
      return det;
    }

    it("solves over R: det(K_R) = det(H)/det(P) approx -34.647994", () => {
      const result = recoverHillKey({
        plaintext: G_ISOPSEPHY,
        ciphertext: H_ISOPSEPHY,
      });

      expect(result.modulus).toBeUndefined();
      expect(result.isExact).toBe(true);

      // Verify each cell of K_R against Section 3.3 values to 5 decimal places
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          expect(result.key[r]![c]!).toBeCloseTo(EXPECTED_K_REAL[r]![c]!, 5);
        }
      }

      // Verify determinant quotient: det(H)/det(P) = -36710755200 / 1059534780 approx -34.647994
      const detK = computeDet4(result.key);
      expect(detK).toBeCloseTo(-34.647994, 5);
    });
  });

  describe("Dual signatures & polymorphism", () => {
    it("produces identical result between positional and object signatures over F_23", () => {
      const fromObject = recoverHillKey({
        plaintext: P_F23,
        ciphertext: H_F23,
        modulus: 23,
      });

      const fromPositional = recoverHillKey(P_F23, H_F23, 23);

      expect(fromPositional).toEqual(fromObject);
      expect(fromPositional.key).toEqual(EXPECTED_K_23);
      expect(fromPositional.isExact).toBe(true);
      expect(fromPositional.modulus).toBe(23);
    });

    it("produces identical result between positional and object signatures over R", () => {
      const fromObject = recoverHillKey({
        plaintext: G_ISOPSEPHY,
        ciphertext: H_ISOPSEPHY,
      });

      const fromPositional = recoverHillKey(G_ISOPSEPHY, H_ISOPSEPHY);

      expect(fromPositional).toEqual(fromObject);
      expect(fromPositional.isExact).toBe(true);
    });
  });

  describe("Immutability & Purity", () => {
    it("does not mutate input plaintext or ciphertext matrices", () => {
      const P_copy = P_F23.map(row => [...row]);
      const H_copy = H_F23.map(row => [...row]);

      recoverHillKey({
        plaintext: P_F23,
        ciphertext: H_F23,
        modulus: 23,
      });

      expect(P_F23).toEqual(P_copy);
      expect(H_F23).toEqual(H_copy);
    });
  });

  describe("Error handling & input validation", () => {
    it("throws when plaintext matrix is empty", () => {
      expect(() =>
        recoverHillKey({
          plaintext: [],
          ciphertext: H_F23,
          modulus: 23,
        })
      ).toThrow(/empty/i);
    });

    it("throws when plaintext matrix is non-square", () => {
      const nonSquare = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      expect(() =>
        recoverHillKey({
          plaintext: nonSquare,
          ciphertext: nonSquare,
          modulus: 23,
        })
      ).toThrow(/square/i);
    });

    it("throws when ciphertext columns do not match plaintext rows", () => {
      const smallPlaintext = [
        [1, 2],
        [3, 4],
      ];
      expect(() =>
        recoverHillKey({
          plaintext: smallPlaintext,
          ciphertext: H_F23,
          modulus: 23,
        })
      ).toThrow(/match|dimension/i);
    });

    it("throws when matrix is ragged", () => {
      const ragged = [
        [1, 2],
        [3],
      ];
      expect(() =>
        recoverHillKey({
          plaintext: ragged,
          ciphertext: ragged,
          modulus: 23,
        })
      ).toThrow(/ragged|irregular/i);
    });

    it("throws when modulus is invalid (<= 1 or non-integer)", () => {
      expect(() =>
        recoverHillKey({
          plaintext: P_F23,
          ciphertext: H_F23,
          modulus: 1,
        })
      ).toThrow(/invalid modulus/i);

      expect(() =>
        recoverHillKey({
          plaintext: P_F23,
          ciphertext: H_F23,
          modulus: 2.5,
        })
      ).toThrow(/invalid modulus/i);
    });

    it("throws when plaintext is singular modulo m", () => {
      const singularMod = [
        [2, 4],
        [1, 2],
      ];
      expect(() =>
        recoverHillKey({
          plaintext: singularMod,
          ciphertext: singularMod,
          modulus: 7,
        })
      ).toThrow(/singular|invertible/i);
    });

    it("throws when plaintext is singular over R", () => {
      const singularReal = [
        [1, 2],
        [2, 4],
      ];
      expect(() =>
        recoverHillKey({
          plaintext: singularReal,
          ciphertext: singularReal,
        })
      ).toThrow(/singular|invertible/i);
    });
  });
});
