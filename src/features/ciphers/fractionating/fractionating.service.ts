/**
 * @file fractionating.service.ts
 * @description The Constructive Proof: Core deterministic algorithms for Fractionating
 * & Coordinate Ciphers (Paradigm 6).
 *
 * Implements:
 * 1. Tabular Coordinate Projection (Polybius Square):
 *    $$p_i \mapsto (r_i, c_i) \quad \text{such that } \mathcal{G}[r_i, c_i] \equiv p_i \pmod m$$
 * 2. 2D Fractionated Coordinate Split (Bifid Cipher):
 *    Polybius square projection synthesized with block-level coordinate stream transposition.
 * 3. 3D Fractionated Coordinate Split (Trifid Cipher):
 *    3-dimensional tensor coordinate decomposition $(l_i, r_i, c_i)$ over period blocks.
 * 4. Morse Homophonic Fractionation (Pollux Cipher):
 *    Ternary Morse mapping homophonically expanded to decimal digit partitions.
 *
 * All operations enforce Euclidean safe modulo reduction:
 * $$\text{mod}_m(n) = ((n \pmod m) + m) \pmod m$$
 */

import type {
  TabularCoordinateProjectionConfig,
  TabularProjectionResult,
  TabularCoordinateCipher,
  CoordinatePair,
  BifidConfig,
  BifidResult,
  BifidCipher,
  TrifidConfig,
  TrifidResult,
  TrifidCipher,
  MorseHomophonicConfig,
  MorseHomophonicResult,
  MorseHomophonicCipher,
  MorseSymbol,
} from "./fractionating.models.ts";
import { safeMod22 } from "../../../shared/ring-z22z.ts";
import { deepFreeze } from "../../../shared/deep-freeze.ts";

function safeMod(n: number, m: number): number {
  return m === 22 ? safeMod22(n) : ((n % m) + m) % m;
}

// ============================================================================
// 1. Tabular Coordinate Projection (Polybius Square)
// ============================================================================

class TabularCoordinateCipherImpl implements TabularCoordinateCipher {
  readonly config: TabularCoordinateProjectionConfig;
  private readonly m: number;
  private readonly shift: number;
  private readonly valueToCoord: Map<number, CoordinatePair> = new Map();

  constructor(config: TabularCoordinateProjectionConfig) {
    this.config = config;
    this.m = config.alphabetSize ?? 22;
    this.shift = config.keyShift ?? 0;

    for (let r = 0; r < config.grid.length; r++) {
      const row = config.grid[r]!;
      for (let c = 0; c < row.length; c++) {
        const val = safeMod(row[c]!, this.m);
        if (!this.valueToCoord.has(val)) this.valueToCoord.set(val, [r, c]);
      }
    }
  }

  toCoordinates(input: readonly number[]): readonly CoordinatePair[] {
    return input.map((val) => {
      const shifted = safeMod(val + this.shift, this.m);
      return this.valueToCoord.get(shifted) ?? [0, 0];
    });
  }

  encrypt(plaintext: readonly number[]): TabularProjectionResult {
    const coords = this.toCoordinates(plaintext);
    const output: number[] = [];
    for (const [r, c] of coords) output.push(r, c);
    return deepFreeze({ output, coordinates: coords });
  }

  decrypt(linearCoordinates: readonly number[]): TabularProjectionResult {
    const output: number[] = [];
    const coords: CoordinatePair[] = [];
    for (let i = 0; i < linearCoordinates.length; i += 2) {
      const r = linearCoordinates[i] ?? 0;
      const c = linearCoordinates[i + 1] ?? 0;
      coords.push([r, c]);
      output.push(safeMod((this.config.grid[r]?.[c] ?? 0) - this.shift, this.m));
    }
    return deepFreeze({ output, coordinates: coords });
  }

  toString(): string {
    return `TabularCoordinateProjection(rows=${this.config.grid.length}, cols=${this.config.grid[0]?.length ?? 0}, m=${this.m})`;
  }

  toJSON(): unknown {
    return { type: "TabularCoordinateProjection", config: this.config };
  }

  toDebugTable(): string {
    return [
      `TabularCoordinateProjection (m=${this.m}, shift=${this.shift})`,
      ...this.config.grid.map((row, r) => `Row ${r}: [${row.join(", ")}]`),
    ].join("\n");
  }
}

export function tabularCoordinateProjection(
  config: TabularCoordinateProjectionConfig
): TabularCoordinateCipher {
  return new TabularCoordinateCipherImpl(config);
}

// ============================================================================
// 2. 2D Fractionated Coordinate Split (Bifid Cipher)
// ============================================================================

class BifidCipherImpl implements BifidCipher {
  readonly config: BifidConfig;
  private readonly m: number;
  private readonly valueToCoord: Map<number, CoordinatePair> = new Map();

  constructor(config: BifidConfig) {
    this.config = config;
    this.m = config.alphabetSize ?? 22;

    for (let r = 0; r < config.grid.length; r++) {
      const row = config.grid[r]!;
      for (let c = 0; c < row.length; c++) {
        const val = safeMod(row[c]!, this.m);
        if (!this.valueToCoord.has(val)) this.valueToCoord.set(val, [r, c]);
      }
    }
  }

  encrypt(plaintext: readonly number[]): BifidResult {
    const { grid, period } = this.config;
    const output: number[] = [];

    for (let i = 0; i < plaintext.length; i += period) {
      const block = plaintext.slice(i, i + period);
      const rows: number[] = [];
      const cols: number[] = [];

      for (const symbol of block) {
        const [r, c] = this.valueToCoord.get(safeMod(symbol, this.m)) ?? [0, 0];
        rows.push(r);
        cols.push(c);
      }

      const stream = [...rows, ...cols];
      for (let j = 0; j < stream.length; j += 2) {
        output.push(grid[stream[j]!]?.[stream[j + 1]!] ?? 0);
      }
    }
    return deepFreeze({ output, period });
  }

  decrypt(ciphertext: readonly number[]): BifidResult {
    const { grid, period } = this.config;
    const output: number[] = [];

    for (let i = 0; i < ciphertext.length; i += period) {
      const block = ciphertext.slice(i, i + period);
      const stream: number[] = [];

      for (const symbol of block) {
        const [r, c] = this.valueToCoord.get(safeMod(symbol, this.m)) ?? [0, 0];
        stream.push(r, c);
      }

      const L = block.length;
      const rows = stream.slice(0, L);
      const cols = stream.slice(L, 2 * L);

      for (let j = 0; j < L; j++) output.push(grid[rows[j]!]?.[cols[j]!] ?? 0);
    }
    return deepFreeze({ output, period });
  }

  toString(): string {
    return `BifidCipher(period=${this.config.period}, m=${this.m})`;
  }

  toJSON(): unknown {
    return { type: "BifidCipher", config: this.config };
  }

  toDebugTable(): string {
    return `BifidCipher (period=${this.config.period}, m=${this.m})`;
  }
}

export function fractionatedCoordinateSplit2D(config: BifidConfig): BifidCipher {
  return new BifidCipherImpl(config);
}

// ============================================================================
// 3. 3D Fractionated Coordinate Split (Trifid Cipher)
// ============================================================================

class TrifidCipherImpl implements TrifidCipher {
  readonly config: TrifidConfig;
  private readonly m: number;
  private readonly valueToCoord: Map<number, readonly [number, number, number]> = new Map();

  constructor(config: TrifidConfig) {
    this.config = config;
    this.m = config.alphabetSize ?? 27;

    for (let l = 0; l < config.cube.length; l++) {
      const layer = config.cube[l]!;
      for (let r = 0; r < layer.length; r++) {
        const row = layer[r]!;
        for (let c = 0; c < row.length; c++) {
          const val = safeMod(row[c]!, this.m);
          if (!this.valueToCoord.has(val)) this.valueToCoord.set(val, [l, r, c]);
        }
      }
    }
  }

  encrypt(plaintext: readonly number[]): TrifidResult {
    const { cube, period } = this.config;
    const output: number[] = [];

    for (let i = 0; i < plaintext.length; i += period) {
      const block = plaintext.slice(i, i + period);
      const layers: number[] = [];
      const rows: number[] = [];
      const cols: number[] = [];

      for (const symbol of block) {
        const [l, r, c] = this.valueToCoord.get(safeMod(symbol, this.m)) ?? [0, 0, 0];
        layers.push(l);
        rows.push(r);
        cols.push(c);
      }

      const stream = [...layers, ...rows, ...cols];
      for (let j = 0; j < stream.length; j += 3) {
        output.push(cube[stream[j]!]?.[stream[j + 1]!]?.[stream[j + 2]!] ?? 0);
      }
    }
    return deepFreeze({ output, period });
  }

  decrypt(ciphertext: readonly number[]): TrifidResult {
    const { cube, period } = this.config;
    const output: number[] = [];

    for (let i = 0; i < ciphertext.length; i += period) {
      const block = ciphertext.slice(i, i + period);
      const stream: number[] = [];

      for (const symbol of block) {
        const [l, r, c] = this.valueToCoord.get(safeMod(symbol, this.m)) ?? [0, 0, 0];
        stream.push(l, r, c);
      }

      const L = block.length;
      const layers = stream.slice(0, L);
      const rows = stream.slice(L, 2 * L);
      const cols = stream.slice(2 * L, 3 * L);

      for (let j = 0; j < L; j++) output.push(cube[layers[j]!]?.[rows[j]!]?.[cols[j]!] ?? 0);
    }
    return deepFreeze({ output, period });
  }

  toString(): string {
    return `TrifidCipher(period=${this.config.period}, m=${this.m})`;
  }

  toJSON(): unknown {
    return { type: "TrifidCipher", config: this.config };
  }

  toDebugTable(): string {
    return `TrifidCipher (period=${this.config.period}, m=${this.m})`;
  }
}

export function trifid(config: TrifidConfig): TrifidCipher {
  return new TrifidCipherImpl(config);
}

// ============================================================================
// 4. Morse Homophonic Fractionation (Pollux Cipher)
// ============================================================================

const CANONICAL_MORSE_TABLE: readonly string[] = Object.freeze([
  ".-", "-...", "-.-.", "-..", ".", "..-.", "--.", "....", "..", ".---",
  "-.-", ".-..", "--", "-.", "---", ".--.", "--.-", ".-.", "...", "-", "..-", "...-",
]);

class MorseHomophonicCipherImpl implements MorseHomophonicCipher {
  readonly config: MorseHomophonicConfig;
  private readonly m: number;
  private readonly digitToSymbol: Map<number, MorseSymbol> = new Map();
  private readonly morseToVal: Map<string, number> = new Map();

  constructor(config: MorseHomophonicConfig) {
    this.config = config;
    this.m = config.alphabetSize ?? 22;

    for (const d of config.dotDigits) this.digitToSymbol.set(d, ".");
    for (const d of config.dashDigits) this.digitToSymbol.set(d, "-");
    for (const d of config.sepDigits) this.digitToSymbol.set(d, "x");

    for (let i = 0; i < Math.min(this.m, CANONICAL_MORSE_TABLE.length); i++) {
      this.morseToVal.set(CANONICAL_MORSE_TABLE[i]!, i);
    }
  }

  encrypt(plaintext: readonly number[]): MorseHomophonicResult {
    const { dotDigits, dashDigits, sepDigits } = this.config;
    let dotIdx = 0;
    let dashIdx = 0;
    let sepIdx = 0;

    const morseTokens = plaintext.map((s) => CANONICAL_MORSE_TABLE[safeMod(s, this.m)] ?? ".");
    const morseStream = morseTokens.join("x");
    const output: number[] = [];

    for (const char of morseStream) {
      if (char === ".") {
        output.push(dotDigits[dotIdx++ % dotDigits.length]!);
      } else if (char === "-") {
        output.push(dashDigits[dashIdx++ % dashDigits.length]!);
      } else {
        output.push(sepDigits[sepIdx++ % sepDigits.length]!);
      }
    }
    return deepFreeze({ output, morseStream });
  }

  decrypt(ciphertext: readonly number[]): MorseHomophonicResult {
    const chars = ciphertext.map((d) => this.digitToSymbol.get(d)).filter((s): s is MorseSymbol => Boolean(s));
    const morseStream = chars.join("");
    const output: number[] = [];

    for (const token of morseStream.split("x")) {
      if (token.length > 0) {
        const val = this.morseToVal.get(token);
        if (val !== undefined) output.push(val);
      }
    }
    return deepFreeze({ output, morseStream });
  }

  toString(): string {
    return `MorseHomophonicFractionation(dotCount=${this.config.dotDigits.length}, dashCount=${this.config.dashDigits.length})`;
  }

  toJSON(): unknown {
    return { type: "MorseHomophonicFractionation", config: this.config };
  }

  toDebugTable(): string {
    return `MorseHomophonicFractionation (dots=${this.config.dotDigits.length}, dashes=${this.config.dashDigits.length})`;
  }
}

export function morseHomophonicFractionation(
  config: MorseHomophonicConfig
): MorseHomophonicCipher {
  return new MorseHomophonicCipherImpl(config);
}
