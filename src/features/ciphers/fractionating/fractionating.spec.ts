/**
 * @file fractionating.spec.ts
 * @description The Empirical Proofs: Exhaustive test suite for Fractionating
 * & Coordinate Ciphers (Paradigm 6).
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  tabularCoordinateProjection,
  fractionatedCoordinateSplit2D,
  trifid,
  morseHomophonicFractionation,
} from "./fractionating.service.ts";
import {
  TabularCoordinateProjectionConfigSchema,
  BifidConfigSchema,
  TrifidConfigSchema,
  MorseHomophonicConfigSchema,
} from "./fractionating.schema.ts";

describe("fractionating: Tabular Coordinate Projection (Polybius Square)", () => {
  // 5x5 grid containing numbers 0..24
  const grid = [
    [0, 1, 2, 3, 4],
    [5, 6, 7, 8, 9],
    [10, 11, 12, 13, 14],
    [15, 16, 17, 18, 19],
    [20, 21, 22, 23, 24],
  ];

  const config = { grid, alphabetSize: 22 };

  it("projects scalars to 2D Cartesian coordinates and linearized stream", () => {
    const cipher = tabularCoordinateProjection(config);
    const plaintext = [0, 6, 12, 18];
    const { output, coordinates } = cipher.encrypt(plaintext);

    expect(output).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
    expect(coordinates).toEqual([
      [0, 0],
      [1, 1],
      [2, 2],
      [3, 3],
    ]);

    const { output: recovered } = cipher.decrypt(output);
    expect(recovered).toEqual(plaintext);
  });

  it("handles key shift offset correctly", () => {
    const shiftedConfig = { grid, alphabetSize: 22, keyShift: 3 };
    const cipher = tabularCoordinateProjection(shiftedConfig);
    const plaintext = [0, 5, 10];
    const { output } = cipher.encrypt(plaintext);
    const { output: recovered } = cipher.decrypt(output);
    expect(recovered).toEqual(plaintext);
  });

  it("supports DevEx methods", () => {
    const cipher = tabularCoordinateProjection(config);
    expect(cipher.toString()).toContain("TabularCoordinateProjection");
    expect(cipher.toDebugTable()).toContain("Row 0:");
    expect(typeof cipher.toJSON()).toBe("object");
  });
});

describe("fractionating: 2D Fractionated Coordinate Split (Bifid Cipher)", () => {
  const grid = [
    [0, 1, 2, 3, 4],
    [5, 6, 7, 8, 9],
    [10, 11, 12, 13, 14],
    [15, 16, 17, 18, 19],
    [20, 21, 22, 23, 24],
  ];

  const config = { grid, period: 4, alphabetSize: 22 };

  it("satisfies roundtrip algebraic identity: decrypt(encrypt(P)) = P", () => {
    const cipher = fractionatedCoordinateSplit2D(config);
    const plaintext = [0, 3, 7, 11, 15, 19, 21, 4];
    const { output: ciphertext } = cipher.encrypt(plaintext);

    expect(ciphertext.length).toBe(plaintext.length);
    expect(ciphertext).not.toEqual(plaintext);

    const { output: recovered } = cipher.decrypt(ciphertext);
    expect(recovered).toEqual(plaintext);
  });

  it("handles odd lengths and irregular block boundaries", () => {
    const cipher = fractionatedCoordinateSplit2D(config);
    const plaintext = [1, 2, 3, 4, 5];
    const { output: ciphertext } = cipher.encrypt(plaintext);
    const { output: recovered } = cipher.decrypt(ciphertext);
    expect(recovered).toEqual(plaintext);
  });

  it("supports DevEx inspection", () => {
    const cipher = fractionatedCoordinateSplit2D(config);
    expect(cipher.toString()).toContain("BifidCipher");
    expect(typeof cipher.toJSON()).toBe("object");
  });
});

describe("fractionating: 3D Fractionated Coordinate Split (Trifid Cipher)", () => {
  // 3x3x3 tensor cube containing 0..26
  const cube = [
    [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
    ],
    [
      [9, 10, 11],
      [12, 13, 14],
      [15, 16, 17],
    ],
    [
      [18, 19, 20],
      [21, 22, 23],
      [24, 25, 26],
    ],
  ];

  const config = { cube, period: 3, alphabetSize: 27 };

  it("satisfies roundtrip algebraic identity in 3D: decrypt(encrypt(P)) = P", () => {
    const cipher = trifid(config);
    const plaintext = [0, 5, 12, 18, 25, 2];
    const { output: ciphertext } = cipher.encrypt(plaintext);

    expect(ciphertext.length).toBe(plaintext.length);

    const { output: recovered } = cipher.decrypt(ciphertext);
    expect(recovered).toEqual(plaintext);
  });

  it("supports DevEx inspection", () => {
    const cipher = trifid(config);
    expect(cipher.toString()).toContain("TrifidCipher");
    expect(typeof cipher.toJSON()).toBe("object");
  });
});

describe("fractionating: Morse Homophonic Fractionation (Pollux Cipher)", () => {
  const config = {
    dotDigits: [1, 2, 3],
    dashDigits: [4, 5, 6],
    sepDigits: [7, 8, 9],
    alphabetSize: 22,
  };

  it("enciphers and deciphers with 100% roundtrip fidelity", () => {
    const cipher = morseHomophonicFractionation(config);
    const plaintext = [0, 4, 12, 21];
    const { output: ciphertext, morseStream } = cipher.encrypt(plaintext);

    expect(ciphertext.length).toBeGreaterThan(plaintext.length);
    expect(morseStream.length).toBeGreaterThan(0);

    const { output: recovered } = cipher.decrypt(ciphertext);
    expect(recovered).toEqual(plaintext);
  });

  it("supports DevEx inspection", () => {
    const cipher = morseHomophonicFractionation(config);
    expect(cipher.toString()).toContain("MorseHomophonicFractionation");
    expect(typeof cipher.toJSON()).toBe("object");
  });
});

describe("fractionating: Effect schemas validation", () => {
  it("validates schemas for all four cipher configurations", () => {
    expect(
      Schema.is(TabularCoordinateProjectionConfigSchema)({
        grid: [[0, 1], [2, 3]],
      })
    ).toBe(true);

    expect(
      Schema.is(BifidConfigSchema)({
        grid: [[0, 1], [2, 3]],
        period: 5,
      })
    ).toBe(true);

    expect(
      Schema.is(TrifidConfigSchema)({
        cube: [[[0]]],
        period: 5,
      })
    ).toBe(true);

    expect(
      Schema.is(MorseHomophonicConfigSchema)({
        dotDigits: [1],
        dashDigits: [2],
        sepDigits: [3],
      })
    ).toBe(true);
  });
});
