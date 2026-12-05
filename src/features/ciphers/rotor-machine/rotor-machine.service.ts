/**
 * @file rotor-machine.service.ts
 * @description The Constructive Proof: Core deterministic cryptographic algorithms
 * for Mechanical Rotor, Pin-Wheel & Stepping Machines (Paradigm 5).
 *
 * Implements:
 * 1. Spindle Disks Permutation (Jefferson Wheel / M-94):
 *    $$c_j = \pi_k((\pi_k^{-1}(p_j) + \delta) \pmod m)$$
 * 2. Cam Lug Pin-Wheel Stream (Hagelin M-209 / C-38):
 *    $$c_t \equiv (s_t - p_t + m) \pmod m$$
 * 3. Multi-Wheel Rotor Rotation & Reflector (Enigma I / M3 / M4):
 *    $$E_t = S \circ P_1(t) \circ \dots \circ P_K(t) \circ U \circ P_K^{-1}(t) \circ \dots \circ P_1^{-1}(t) \circ S$$
 *
 * All operations enforce Euclidean safe modulo reduction:
 * $$\text{mod}_m(n) = ((n \pmod m) + m) \pmod m$$
 */

import type {
  SpindleDisksPermutationConfig,
  SpindleEncryptResult,
  SpindleDecryptResult,
  SpindleDisksCipher,
  CamLugPinWheelsConfig,
  CamLugStreamResult,
  CamLugPinWheelCipher,
  MultiWheelRotationConfig,
  MultiWheelResult,
  MultiWheelRotationCipher,
} from "./rotor-machine.models.ts";
import { safeMod22 } from "../../../shared/ring-z22z.ts";
import { deepFreeze } from "../../../shared/deep-freeze.ts";

/**
 * Calculates Euclidean non-negative modulo for arbitrary base $m$.
 * @param n Arbitrary integer dividend.
 * @param m Modulus base $\ge 1$.
 * @returns Non-negative residue in $[0, m - 1]$.
 * @complexity $O(1)$
 */
export function safeModM(n: number, m: number): number {
  return m === 22 ? safeMod22(n) : ((n % m) + m) % m;
}

// ============================================================================
// 1. Spindle Disks Permutation (Jefferson Wheel / M-94)
// ============================================================================

class SpindleDisksCipherImpl implements SpindleDisksCipher {
  readonly config: SpindleDisksPermutationConfig;
  private readonly m: number;
  private readonly inverseDisks: readonly (readonly number[])[];

  constructor(config: SpindleDisksPermutationConfig) {
    this.config = config;
    this.m = config.alphabetSize ?? 22;

    const invDisks: number[][] = [];
    for (const disk of this.config.disks) {
      const inv: number[] = new Array(this.m).fill(0);
      for (let pos = 0; pos < disk.length; pos++) inv[disk[pos]!] = pos;
      invDisks.push(inv);
    }
    this.inverseDisks = invDisks;
  }

  encrypt(plaintext: readonly number[]): SpindleEncryptResult {
    const { disks, diskOrder, offset } = this.config;
    const M = diskOrder.length;
    const out: number[] = new Array(plaintext.length);

    for (let j = 0; j < plaintext.length; j++) {
      const pj = safeModM(plaintext[j]!, this.m);
      const diskIdx = diskOrder[j % M]!;
      const currentPos = this.inverseDisks[diskIdx]![pj]!;
      out[j] = disks[diskIdx]![safeModM(currentPos + offset, this.m)]!;
    }
    return deepFreeze({ ciphertext: out, diskOrder, offset });
  }

  decrypt(ciphertext: readonly number[]): SpindleDecryptResult {
    const { disks, diskOrder, offset } = this.config;
    const M = diskOrder.length;
    const out: number[] = new Array(ciphertext.length);

    for (let j = 0; j < ciphertext.length; j++) {
      const cj = safeModM(ciphertext[j]!, this.m);
      const diskIdx = diskOrder[j % M]!;
      const currentPos = this.inverseDisks[diskIdx]![cj]!;
      out[j] = disks[diskIdx]![safeModM(currentPos - offset, this.m)]!;
    }
    return deepFreeze({ plaintext: out, diskOrder, offset });
  }

  toString(): string {
    return `SpindleDisksPermutation(disks=${this.config.disks.length}, spindleLength=${this.config.diskOrder.length}, offset=${this.config.offset}, m=${this.m})`;
  }

  toJSON(): unknown {
    return { type: "SpindleDisksPermutation", config: this.config };
  }

  toDebugTable(): string {
    return [
      `SpindleDisksPermutation (m=${this.m}, offset=${this.config.offset})`,
      "Slot | Disk | Disk[0..3]",
      "-----+------+-----------",
      ...this.config.diskOrder.map((d, i) => `${i.toString().padStart(4)} | ${d.toString().padStart(4)} | [${this.config.disks[d]?.slice(0, 4).join(", ")}...]`),
    ].join("\n");
  }
}

export function spindleDisksPermutation(config: SpindleDisksPermutationConfig): SpindleDisksCipher {
  return new SpindleDisksCipherImpl(config);
}

// ============================================================================
// 2. Cam Lug Pin-Wheel Stream (Hagelin M-209 / C-38)
// ============================================================================

class CamLugPinWheelCipherImpl implements CamLugPinWheelCipher {
  readonly config: CamLugPinWheelsConfig;
  private readonly m: number;

  constructor(config: CamLugPinWheelsConfig) {
    this.config = config;
    this.m = config.alphabetSize ?? 22;
  }

  generateKeystream(length: number): readonly number[] {
    const { wheels, bars } = this.config;
    const W = wheels.length;
    const keystream: number[] = new Array(length);

    for (let t = 0; t < length; t++) {
      let actuatedCount = 0;
      for (const bar of bars) {
        let barActuated = false;
        for (const wIdx of bar.lugs) {
          if (wIdx >= 0 && wIdx < W) {
            const wheel = wheels[wIdx]!;
            const pinPos = safeModM((wheel.initialPosition ?? 0) + t, wheel.size);
            if (wheel.activePins[pinPos] === true) {
              barActuated = true;
              break;
            }
          }
        }
        if (barActuated) actuatedCount++;
      }
      keystream[t] = actuatedCount;
    }
    return deepFreeze(keystream);
  }

  encrypt(plaintext: readonly number[]): CamLugStreamResult {
    const keystream = this.generateKeystream(plaintext.length);
    const out: number[] = new Array(plaintext.length);
    for (let t = 0; t < plaintext.length; t++) {
      out[t] = safeModM(keystream[t]! - safeModM(plaintext[t]!, this.m), this.m);
    }
    return deepFreeze({ output: out, keystream });
  }

  decrypt(ciphertext: readonly number[]): CamLugStreamResult {
    return this.encrypt(ciphertext);
  }

  toString(): string {
    return `CamLugPinWheelStream(wheels=${this.config.wheels.length}, bars=${this.config.bars.length}, m=${this.m})`;
  }

  toJSON(): unknown {
    return { type: "CamLugPinWheelStream", config: this.config };
  }

  toDebugTable(): string {
    return [
      `CamLugPinWheelStream (m=${this.m}, wheels=${this.config.wheels.length}, bars=${this.config.bars.length})`,
      "Wheel | Size | InitPos | ActivePins",
      "------+------+---------+-----------",
      ...this.config.wheels.map((w, i) => `${i.toString().padStart(5)} | ${w.size.toString().padStart(4)} | ${(w.initialPosition ?? 0).toString().padStart(7)} | [${w.activePins.map(p => p ? "1" : "0").join("")}]`),
    ].join("\n");
  }
}

export function camLugPinWheelStream(config: CamLugPinWheelsConfig): CamLugPinWheelCipher {
  return new CamLugPinWheelCipherImpl(config);
}

// ============================================================================
// 3. Multi-Wheel Rotation & Reflector (Enigma I / M3 / M4)
// ============================================================================

class MultiWheelRotationCipherImpl implements MultiWheelRotationCipher {
  readonly config: MultiWheelRotationConfig;
  private readonly m: number;
  private readonly inverseRotors: readonly (readonly number[])[];
  private readonly plugboardMap: readonly number[];

  constructor(config: MultiWheelRotationConfig) {
    this.config = config;
    this.m = config.alphabetSize ?? 22;

    const invRotors: number[][] = [];
    for (const rotor of this.config.rotors) {
      const inv = new Array(this.m).fill(0);
      for (let pos = 0; pos < rotor.forward.length; pos++) inv[rotor.forward[pos]!] = pos;
      invRotors.push(inv);
    }
    this.inverseRotors = invRotors;

    const plug = Array.from({ length: this.m }, (_, i) => i);
    if (config.plugboard) {
      for (const pair of config.plugboard) {
        const a = pair[0];
        const b = pair[1];
        if (a !== undefined && b !== undefined) {
          plug[a] = b;
          plug[b] = a;
        }
      }
    }
    this.plugboardMap = plug;
  }

  process(input: readonly number[]): MultiWheelResult {
    const { rotors, initialPositions, reflector, ringSettings } = this.config;
    const K = rotors.length;
    const positions = [...initialPositions];
    const rings = ringSettings ?? new Array(K).fill(0);
    const output: number[] = new Array(input.length);

    for (let t = 0; t < input.length; t++) {
      let stepMiddle = false;
      let stepLeft = false;

      if (K >= 2) {
        const middleNotch = rotors[1]!.turnoverNotches.includes(positions[1]!);
        const rightNotch = rotors[0]!.turnoverNotches.includes(positions[0]!);
        if (middleNotch) {
          stepMiddle = true;
          stepLeft = true;
        } else if (rightNotch) {
          stepMiddle = true;
        }
      }

      positions[0] = safeModM(positions[0]! + 1, this.m);
      if (stepMiddle && K >= 2) positions[1] = safeModM(positions[1]! + 1, this.m);
      if (stepLeft && K >= 3) positions[2] = safeModM(positions[2]! + 1, this.m);

      let signal = this.plugboardMap[safeModM(input[t]!, this.m)]!;

      for (let j = 0; j < K; j++) {
        const delta = safeModM(positions[j]! - rings[j]!, this.m);
        const mappedContact = rotors[j]!.forward[safeModM(signal + delta, this.m)]!;
        signal = safeModM(mappedContact - delta, this.m);
      }

      signal = reflector[signal]!;

      for (let j = K - 1; j >= 0; j--) {
        const delta = safeModM(positions[j]! - rings[j]!, this.m);
        const mappedContact = this.inverseRotors[j]![safeModM(signal + delta, this.m)]!;
        signal = safeModM(mappedContact - delta, this.m);
      }

      output[t] = this.plugboardMap[signal]!;
    }

    return deepFreeze({ output, finalPositions: positions });
  }

  encrypt(plaintext: readonly number[]): MultiWheelResult {
    return this.process(plaintext);
  }

  decrypt(ciphertext: readonly number[]): MultiWheelResult {
    return this.process(ciphertext);
  }

  toString(): string {
    return `MultiWheelRotation(rotors=${this.config.rotors.length}, m=${this.m})`;
  }

  toJSON(): unknown {
    return { type: "MultiWheelRotation", config: this.config };
  }

  toDebugTable(): string {
    return [
      `MultiWheelRotation (m=${this.m}, rotors=${this.config.rotors.length})`,
      "Rotor | Pos | Ring | TurnoverNotches",
      "------+-----+------+----------------",
      ...this.config.rotors.map((r, i) => `${i.toString().padStart(5)} | ${(this.config.initialPositions[i] ?? 0).toString().padStart(3)} | ${(this.config.ringSettings?.[i] ?? 0).toString().padStart(4)} | [${r.turnoverNotches.join(", ")}]`),
    ].join("\n");
  }
}

export function multiWheelRotation(config: MultiWheelRotationConfig): MultiWheelRotationCipher {
  return new MultiWheelRotationCipherImpl(config);
}
