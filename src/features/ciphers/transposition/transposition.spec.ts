/**
 * @file transposition.spec.ts
 * @description The Empirical Proofs: Exhaustive test suite for Transposition
 * & Geometric Matrix Rearrangements (Paradigm 7).
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  cylinderHelicalTransposition,
  columnarMatrixPermutation,
  turningGrilleMaskRotation,
} from "./transposition.service.ts";
import {
  CylinderHelicalConfigSchema,
  ColumnarMatrixConfigSchema,
  TurningGrilleConfigSchema,
} from "./transposition.schema.ts";

describe("transposition: Cylinder Helical Transposition (Spartan Scytale)", () => {
  it("enciphers and deciphers with 100% roundtrip fidelity (exact multiple)", () => {
    const cipher = cylinderHelicalTransposition({ diameter: 3 });
    const plaintext = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const { output: ciphertext } = cipher.encrypt(plaintext);

    // Matrix (3x3):
    // 1 2 3
    // 4 5 6
    // 7 8 9
    // Read column by column: 1, 4, 7, 2, 5, 8, 3, 6, 9
    expect(ciphertext).toEqual([1, 4, 7, 2, 5, 8, 3, 6, 9]);

    const { output: recovered } = cipher.decrypt(ciphertext);
    expect(recovered).toEqual(plaintext);
  });

  it("handles irregular lengths where N is not a multiple of diameter", () => {
    const cipher = cylinderHelicalTransposition({ diameter: 4 });
    const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; // length 10
    const { output: ciphertext } = cipher.encrypt(plaintext);
    const { output: recovered } = cipher.decrypt(ciphertext);
    expect(recovered).toEqual(plaintext);
  });

  it("handles empty vector gracefully", () => {
    const cipher = cylinderHelicalTransposition({ diameter: 3 });
    const { output } = cipher.encrypt([]);
    expect(output).toEqual([]);
    const { output: rec } = cipher.decrypt([]);
    expect(rec).toEqual([]);
  });

  it("supports DevEx introspection", () => {
    const cipher = cylinderHelicalTransposition({ diameter: 4 });
    expect(cipher.toString()).toContain("CylinderHelicalTransposition");
    expect(typeof cipher.toJSON()).toBe("object");
  });
});

describe("transposition: Columnar Matrix Permutation", () => {
  it("enciphers and deciphers with 100% roundtrip fidelity", () => {
    // Key [3, 1, 4, 2]: rank order is col 1 (val 1), col 3 (val 2), col 0 (val 3), col 2 (val 4)
    const cipher = columnarMatrixPermutation({ key: [3, 1, 4, 2] });
    const plaintext = [1, 2, 3, 4, 5, 6, 7, 8];
    const { output: ciphertext } = cipher.encrypt(plaintext);

    expect(ciphertext.length).toBe(plaintext.length);

    const { output: recovered } = cipher.decrypt(ciphertext);
    expect(recovered).toEqual(plaintext);
  });

  it("handles irregular lengths without padding", () => {
    const cipher = columnarMatrixPermutation({ key: [2, 0, 1] });
    const plaintext = [1, 2, 3, 4, 5, 6, 7]; // length 7
    const { output: ciphertext } = cipher.encrypt(plaintext);
    const { output: recovered } = cipher.decrypt(ciphertext);
    expect(recovered).toEqual(plaintext);
  });

  it("supports DevEx introspection", () => {
    const cipher = columnarMatrixPermutation({ key: [1, 2, 3] });
    expect(cipher.toString()).toContain("ColumnarMatrixPermutation");
    expect(cipher.toDebugTable()).toContain("order=");
    expect(typeof cipher.toJSON()).toBe("object");
  });
});

describe("transposition: Turning Grille Mask Rotation (Cardan Grille)", () => {
  // 4x4 grille (size 4, N=2, N^2=4 apertures)
  // Non-overlapping 4-orbit apertures: [0,0], [0,2], [1,3], [2,1]
  const apertures: (readonly [number, number])[] = [
    [0, 0],
    [0, 2],
    [1, 3],
    [2, 1],
  ];

  it("enciphers and deciphers with 100% roundtrip fidelity", () => {
    const cipher = turningGrilleMaskRotation({ size: 4, apertures });
    const plaintext = [
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
    ];
    const { output: ciphertext } = cipher.encrypt(plaintext);
    expect(ciphertext.length).toBe(16);

    const { output: recovered } = cipher.decrypt(ciphertext);
    expect(recovered).toEqual(plaintext);
  });

  it("supports DevEx introspection", () => {
    const cipher = turningGrilleMaskRotation({ size: 4, apertures });
    expect(cipher.toString()).toContain("TurningGrilleMaskRotation");
    expect(typeof cipher.toJSON()).toBe("object");
  });
});

describe("transposition: Effect schemas validation", () => {
  it("validates schemas and rejects invalid parameters", () => {
    expect(Schema.is(CylinderHelicalConfigSchema)({ diameter: 4 })).toBe(true);
    expect(Schema.is(CylinderHelicalConfigSchema)({ diameter: -1 })).toBe(false);

    expect(Schema.is(ColumnarMatrixConfigSchema)({ key: [1, 2, 3] })).toBe(true);

    expect(
      Schema.is(TurningGrilleConfigSchema)({
        size: 4,
        apertures: [[0, 0]],
      })
    ).toBe(true);

    // Odd size must be rejected
    expect(
      Schema.is(TurningGrilleConfigSchema)({
        size: 3,
        apertures: [[0, 0]],
      })
    ).toBe(false);
  });
});
