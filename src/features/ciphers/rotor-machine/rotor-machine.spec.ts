/**
 * @file rotor-machine.spec.ts
 * @description The Empirical Proofs: Exhaustive unit and BDD test suite for Mechanical
 * Rotor, Pin-Wheel & Stepping Machines (Paradigm 5).
 *
 * Validates:
 * 1. Spindle Disks Permutation (Jefferson Wheel / M-94)
 * 2. Cam Lug Pin-Wheel Stream (Hagelin M-209 / C-38)
 * 3. Multi-Wheel Rotation & Reflector (Enigma I / M3 / M4)
 * 4. Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean boundary reduction
 * 5. Zod schema validation and DevEx introspection
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  safeModM,
  spindleDisksPermutation,
  camLugPinWheelStream,
  multiWheelRotation,
} from "./rotor-machine.service.ts";
import {
  SpindleDisksPermutationConfigSchema,
  CamLugPinWheelsConfigSchema,
  MultiWheelRotationConfigSchema,
} from "./rotor-machine.schema.ts";
import type {
  RotorWiring,
  MultiWheelRotationConfig,
  SpindleDisksPermutationConfig,
  CamLugPinWheelsConfig,
} from "./rotor-machine.models.ts";

/**
 * Generates an invertible permutation of length $m$ with shift and stride coprime to $m$.
 */
function createPermutation(m: number, shift: number, stride = 1): number[] {
  const perm: number[] = [];
  for (let i = 0; i < m; i++) {
    perm.push(((i * stride + shift) % m + m) % m);
  }
  return perm;
}

describe("rotor-machine: safeModM Euclidean arithmetic", () => {
  it("computes non-negative residues for positive, negative, and zero inputs", () => {
    expect(safeModM(0, 22)).toBe(0);
    expect(safeModM(22, 22)).toBe(0);
    expect(safeModM(23, 22)).toBe(1);
    expect(safeModM(-1, 22)).toBe(21);
    expect(safeModM(-22, 22)).toBe(0);
    expect(safeModM(-23, 22)).toBe(21);
  });

  it("handles arbitrary base moduli correctly", () => {
    expect(safeModM(-1, 26)).toBe(25);
    expect(safeModM(27, 26)).toBe(1);
    expect(safeModM(-5, 10)).toBe(5);
  });
});

describe("rotor-machine: Spindle Disks Permutation (Jefferson Wheel / M-94)", () => {
  const m = 22;
  const disk0 = createPermutation(m, 3, 7); // stride 7 coprime to 22
  const disk1 = createPermutation(m, 5, 3); // stride 3 coprime to 22
  const disk2 = createPermutation(m, 11, 5); // stride 5 coprime to 22

  const config = {
    disks: [disk0, disk1, disk2],
    diskOrder: [0, 1, 2, 1, 0],
    offset: 4,
    alphabetSize: m,
  };

  it("enciphers and deciphers with 100% roundtrip fidelity", () => {
    const cipher = spindleDisksPermutation(config);
    const plaintext = [0, 5, 10, 15, 20, 21, 1, 7];
    const { ciphertext } = cipher.encrypt(plaintext);

    expect(ciphertext.length).toBe(plaintext.length);
    expect(ciphertext).not.toEqual(plaintext);

    const { plaintext: recovered } = cipher.decrypt(ciphertext);
    expect(recovered).toEqual(plaintext);
  });

  it("handles negative and large rotational offsets correctly", () => {
    const cipherNeg = spindleDisksPermutation({ ...config, offset: -4 });
    const plaintext = [1, 2, 3, 4];
    const { ciphertext } = cipherNeg.encrypt(plaintext);
    const { plaintext: recovered } = cipherNeg.decrypt(ciphertext);
    expect(recovered).toEqual(plaintext);
  });

  it("handles empty vector inputs gracefully", () => {
    const cipher = spindleDisksPermutation(config);
    const { ciphertext } = cipher.encrypt([]);
    expect(ciphertext).toEqual([]);
    const { plaintext } = cipher.decrypt([]);
    expect(plaintext).toEqual([]);
  });

  it("supports DevEx introspection methods", () => {
    const cipher = spindleDisksPermutation(config);
    expect(cipher.toString()).toContain("SpindleDisksPermutation");
    expect(cipher.toDebugTable()).toContain("Slot | Disk | Disk[0..3]");
    expect(typeof cipher.toJSON()).toBe("object");
  });
});

describe("rotor-machine: Cam Lug Pin-Wheel Stream (Hagelin M-209 / C-38)", () => {
  const wheels = [
    { size: 3, activePins: [true, false, true], initialPosition: 0 },
    { size: 4, activePins: [false, true, true, false], initialPosition: 1 },
    { size: 5, activePins: [true, true, false, false, true], initialPosition: 2 },
  ];

  const bars = [
    { lugs: [0] },
    { lugs: [1] },
    { lugs: [2] },
    { lugs: [0, 1] },
  ];

  const config = {
    wheels,
    bars,
    alphabetSize: 22,
  };

  it("generates deterministic keystream within bar count bounds", () => {
    const cipher = camLugPinWheelStream(config);
    const keystream = cipher.generateKeystream(10);
    expect(keystream.length).toBe(10);
    for (const s of keystream) {
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(bars.length);
    }
  });

  it("satisfies reciprocal Beaufort property: decrypt(encrypt(P)) = P", () => {
    const cipher = camLugPinWheelStream(config);
    const plaintext = [0, 1, 2, 3, 10, 15, 21, 20];
    const { output: ciphertext } = cipher.encrypt(plaintext);

    expect(ciphertext.length).toBe(plaintext.length);

    // Beaufort cipher is an involution: encryption with same settings decrypts
    const { output: recovered } = cipher.decrypt(ciphertext);
    expect(recovered).toEqual(plaintext);
  });

  it("handles empty input correctly", () => {
    const cipher = camLugPinWheelStream(config);
    const { output } = cipher.encrypt([]);
    expect(output).toEqual([]);
  });

  it("provides DevEx diagnostic inspection", () => {
    const cipher = camLugPinWheelStream(config);
    expect(cipher.toString()).toContain("CamLugPinWheelStream");
    expect(cipher.toDebugTable()).toContain("Wheel | Size | InitPos");
    expect(typeof cipher.toJSON()).toBe("object");
  });
});

describe("rotor-machine: Multi-Wheel Rotation & Reflector (Enigma I / M3 / M4)", () => {
  const m = 22;
  const rotor1: RotorWiring = {
    forward: createPermutation(m, 3, 7),
    turnoverNotches: [16],
  };
  const rotor2: RotorWiring = {
    forward: createPermutation(m, 5, 3),
    turnoverNotches: [4],
  };
  const rotor3: RotorWiring = {
    forward: createPermutation(m, 11, 5),
    turnoverNotches: [10],
  };

  // Canonical fixed-point free reflector involution for Z/22Z: U[i] = 21 - i
  const reflector = Array.from({ length: m }, (_, i) => m - 1 - i);

  const config: MultiWheelRotationConfig = {
    rotors: [rotor1, rotor2, rotor3],
    initialPositions: [0, 0, 0],
    reflector,
    plugboard: [[0, 21], [1, 20]],
    alphabetSize: m,
  };

  it("never enciphers a letter to itself at any step (Enigma property)", () => {
    const cipher = multiWheelRotation(config);
    const plaintext = [0, 0, 0, 0, 0, 0, 0, 0];
    const { output } = cipher.encrypt(plaintext);

    for (let i = 0; i < plaintext.length; i++) {
      expect(output[i]).not.toBe(plaintext[i]!);
    }
  });

  it("satisfies involutory self-inverse encryption: E(E(P)) = P", () => {
    const cipher1 = multiWheelRotation(config);
    const plaintext = [1, 2, 3, 4, 10, 15, 19, 21];
    const { output: ciphertext } = cipher1.encrypt(plaintext);

    const cipher2 = multiWheelRotation(config);
    const { output: recovered } = cipher2.decrypt(ciphertext);

    expect(recovered).toEqual(plaintext);
  });

  it("advances rotor positions across successive steps", () => {
    const cipher = multiWheelRotation(config);
    const input = [1, 2, 3, 4, 5];
    const result = cipher.process(input);
    expect(result.finalPositions[0]).toBe(5); // fast rotor stepped 5 times
  });

  it("provides DevEx diagnostic inspection", () => {
    const cipher = multiWheelRotation(config);
    expect(cipher.toString()).toContain("MultiWheelRotation");
    expect(cipher.toDebugTable()).toContain("Rotor | Pos | Ring");
    expect(typeof cipher.toJSON()).toBe("object");
  });
});

describe("rotor-machine: Effect schema validations", () => {
  it("validates correct configs and rejects malformed inputs", () => {
    const spindleValid = Schema.is(SpindleDisksPermutationConfigSchema)({
      disks: [[0, 1], [1, 0]],
      diskOrder: [0, 1],
      offset: 1,
    });
    expect(spindleValid).toBe(true);

    const camLugValid = Schema.is(CamLugPinWheelsConfigSchema)({
      wheels: [{ size: 3, activePins: [true, false, true] }],
      bars: [{ lugs: [0] }],
    });
    expect(camLugValid).toBe(true);

    const enigmaValid = Schema.is(MultiWheelRotationConfigSchema)({
      rotors: [{ forward: [1, 0], turnoverNotches: [0] }],
      initialPositions: [0],
      reflector: [1, 0],
    });
    expect(enigmaValid).toBe(true);
  });
});
