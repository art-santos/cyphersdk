/**
 * @file binary-five-bit-encoding.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/binary-five-bit-encoding
 * @description
 * Pure functional, deterministic implementation of the Binary Five Bit Encoding Quad
 * (Bacon's Cipher), operating at Step 38 of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * The Binary Five Bit Encoding represents each symbol in the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$
 * (default $m = 22$ for classical Hebrew, bounded by $2 \le m \le 32$) as a distinct 5-bit binary word:
 * $$p_i \in [0, m - 1] \leftrightarrow (b_4, b_3, b_2, b_1, b_0) \in \{0, 1\}^5$$
 * where the numerical scalar value is determined by the positional binary sum:
 * $$p_i = \sum_{j=0}^{4} b_j \cdot 2^j = b_4 \cdot 16 + b_3 \cdot 8 + b_2 \cdot 4 + b_1 \cdot 2 + b_0 \cdot 1$$
 *
 * Steganographic Carrier Substitution:
 * In historical Baconian steganography, the two binary symbols (0 and 1) are physically encoded into
 * carrier texts using binary typographical or orthographic distinctions (such as normal vs. italic font,
 * uppercase vs. lowercase, or odd vs. even word lengths). In this mathematical abstraction, bit 0 is mapped
 * to `zeroSymbol` (default 0) and bit 1 to `oneSymbol` (default 1).
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Invariants:
 * In the Hebrew canonical space, $m = 22$. Negative inputs and values outside $[0, m - 1]$ are
 * normalized using Euclidean modular residue reduction:
 * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
 *
 * Bijective Roundtrip Algebraic Identity:
 * For all valid plaintext vectors $\mathbf{p} \in (\mathbb{Z}/m\mathbb{Z})^N$:
 * $$\text{decrypt}(\text{encrypt}(\mathbf{p})) \equiv \mathbf{p}$$
 */

import {
  InvalidModulusError,
  ConstraintUnsatisfiableError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";
import type {
  BinaryFiveBitConfig,
  BinaryFiveBitEncodingInterface,
  EncryptResult,
  DecryptResult,
} from "./binary-five-bit-encoding.types.ts";

/**
 * Type guard verifying whether an unknown value is a valid BinaryFiveBitConfig record.
 *
 * @param value Unknown value to inspect.
 * @returns True if value is a non-null object that is not an array.
 */
function isConfigObject(value: unknown): value is BinaryFiveBitConfig {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Pure deterministic implementation of the Binary Five Bit Encoding Quad (Bacon's Cipher).
 *
 * Satisfies the complete contract of `BinaryFiveBitEncodingInterface` and `Iterable<readonly number[]>`.
 *
 * Algorithmic Characteristics:
 * - Deterministic, pure functional transformation with zero external dependencies.
 * - Modulo ring $\mathbb{Z}/m\mathbb{Z}$ safe arithmetic ($2 \le m \le 32$).
 * - Deeply frozen immutability on all configuration and output vectors.
 * - Rich DevEx support with native iterable ergonomics, negative index lookups, and diagnostic formatters.
 *
 * @example
 * ```typescript
 * import { BinaryFiveBitEncoding } from "./binary-five-bit-encoding.ts";
 *
 * const cipher = new BinaryFiveBitEncoding({ alphabetSize: 22 });
 * const ciphertext = cipher.encrypt([1, 13, 20]);
 * const decrypted = cipher.decrypt(ciphertext);
 * console.log(decrypted); // [1, 13, 20]
 * ```
 */
export class BinaryFiveBitEncoding
  implements BinaryFiveBitEncodingInterface, Iterable<readonly number[]>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: BinaryFiveBitConfig;

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$ ($2 \le m \le 32$).
   */
  readonly alphabetSize: number;

  /**
   * Numerical scalar symbol representing binary bit 0.
   */
  readonly zeroSymbol: number;

  /**
   * Numerical scalar symbol representing binary bit 1.
   */
  readonly oneSymbol: number;

  /**
   * Fixed invariant representing the number of binary bits per character (5).
   */
  readonly bitsPerChar: number = 5;

  /**
   * Instantiates a new BinaryFiveBitEncoding cipher from an optional configuration object.
   *
   * @param config Optional configuration options containing alphabetSize, zeroSymbol, and oneSymbol.
   */
  constructor(config?: BinaryFiveBitConfig);

  /**
   * Instantiates a new BinaryFiveBitEncoding cipher directly from positional parameters.
   *
   * @param alphabetSize Order of the alphabet quotient ring ($2 \le m \le 32$). Defaults to 22.
   * @param zeroSymbol Numerical symbol representing bit 0. Defaults to 0.
   * @param oneSymbol Numerical symbol representing bit 1. Defaults to 1.
   */
  constructor(
    alphabetSize?: number,
    zeroSymbol?: number,
    oneSymbol?: number
  );

  /**
   * Universal constructor implementation resolving configuration or positional parameters.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(1)$ scalar validation and assignment.
   * - Space Complexity: $O(1)$ memory allocation.
   *
   * @param configOrAlphabetSize Configuration record or numerical alphabet size.
   * @param maybeZeroSymbol Optional zero symbol if first parameter is alphabet size.
   * @param maybeOneSymbol Optional one symbol if first parameter is alphabet size.
   * @throws {VectorDimensionMismatchError} If configuration parameter is an array.
   * @throws {InvalidModulusError} If alphabetSize is not an integer in $[2, 32]$ or symbols are non-finite integers.
   * @throws {ConstraintUnsatisfiableError} If zeroSymbol and oneSymbol are identical.
   */
  constructor(
    configOrAlphabetSize?: BinaryFiveBitConfig | number,
    maybeZeroSymbol?: number,
    maybeOneSymbol?: number
  ) {
    if (Array.isArray(configOrAlphabetSize)) {
      throw new VectorDimensionMismatchError({
        message:
          "Configuration must be an options object or alphabet size number, received array",
        expectedLength: 1,
        actualLength: configOrAlphabetSize.length,
      });
    }

    let resolvedAlphabetSize: number;
    let resolvedZeroSymbol: number;
    let resolvedOneSymbol: number;

    if (isConfigObject(configOrAlphabetSize)) {
      resolvedAlphabetSize = configOrAlphabetSize.alphabetSize ?? 22;
      resolvedZeroSymbol = configOrAlphabetSize.zeroSymbol ?? 0;
      resolvedOneSymbol = configOrAlphabetSize.oneSymbol ?? 1;
    } else if (typeof configOrAlphabetSize === "number") {
      resolvedAlphabetSize = configOrAlphabetSize;
      resolvedZeroSymbol = maybeZeroSymbol ?? 0;
      resolvedOneSymbol = maybeOneSymbol ?? 1;
    } else {
      resolvedAlphabetSize = 22;
      resolvedZeroSymbol = 0;
      resolvedOneSymbol = 1;
    }

    if (
      typeof resolvedAlphabetSize !== "number" ||
      !Number.isFinite(resolvedAlphabetSize) ||
      !Number.isInteger(resolvedAlphabetSize) ||
      resolvedAlphabetSize < 2 ||
      resolvedAlphabetSize > 32
    ) {
      throw new InvalidModulusError({
        message: `Alphabet size must be an integer between 2 and 32, received ${String(resolvedAlphabetSize)}`,
        modulus:
          typeof resolvedAlphabetSize === "number" &&
          Number.isFinite(resolvedAlphabetSize)
            ? resolvedAlphabetSize
            : 0,
      });
    }

    if (
      typeof resolvedZeroSymbol !== "number" ||
      !Number.isFinite(resolvedZeroSymbol) ||
      !Number.isInteger(resolvedZeroSymbol) ||
      typeof resolvedOneSymbol !== "number" ||
      !Number.isFinite(resolvedOneSymbol) ||
      !Number.isInteger(resolvedOneSymbol)
    ) {
      throw new InvalidModulusError({
        message: "zeroSymbol and oneSymbol must be finite integers",
        modulus: 0,
      });
    }

    if (resolvedZeroSymbol === resolvedOneSymbol) {
      throw new ConstraintUnsatisfiableError({
        message: `zeroSymbol (${resolvedZeroSymbol}) and oneSymbol (${resolvedOneSymbol}) must be distinct`,
      });
    }

    this.alphabetSize = resolvedAlphabetSize;
    this.zeroSymbol = resolvedZeroSymbol;
    this.oneSymbol = resolvedOneSymbol;
    this.config = Object.freeze({
      alphabetSize: resolvedAlphabetSize,
      zeroSymbol: resolvedZeroSymbol,
      oneSymbol: resolvedOneSymbol,
    });
  }

  /**
   * Static factory method creating a new BinaryFiveBitEncoding instance.
   *
   * @param config Optional configuration options.
   * @returns Newly instantiated BinaryFiveBitEncoding instance.
   *
   * @example
   * ```typescript
   * const cipher = BinaryFiveBitEncoding.create({ alphabetSize: 22 });
   * ```
   */
  public static create(config?: BinaryFiveBitConfig): BinaryFiveBitEncoding {
    return new BinaryFiveBitEncoding(config);
  }

  /**
   * Encrypts a plaintext numerical vector into a linearized 5-bit symbol vector.
   *
   * Mathematical Transformation:
   * Each scalar $p_i$ is normalized to its canonical non-negative residue in $\mathbb{Z}/m\mathbb{Z}$
   * via `safeMod(p_i, m)` and decomposed into 5 binary bits $(b_4, b_3, b_2, b_1, b_0)$:
   * $$b_j = \left\lfloor \frac{p_i}{2^j} \right\rfloor \pmod 2 \quad \text{for } j \in \{4, 3, 2, 1, 0\}$$
   * Each bit $b_j$ is mapped to `oneSymbol` if $b_j = 1$ else `zeroSymbol`.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is plaintext vector length.
   * - Space Complexity: $O(5N)$ for output symbol vector allocation.
   *
   * @param plaintext Immutable numerical array of plaintext character indices.
   * @returns Deeply frozen immutable array of serialized ciphertext symbols.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any character scalar is non-finite or non-integer.
   *
   * @example
   * ```typescript
   * const cipher = new BinaryFiveBitEncoding();
   * const ciphertext = cipher.encrypt([5]); // [0, 0, 1, 0, 1]
   * ```
   */
  public encrypt(plaintext: readonly number[]): readonly number[] {
    if (!Array.isArray(plaintext)) {
      throw new VectorDimensionMismatchError({
        message: "Plaintext must be an array of character numbers",
        expectedLength: 1,
        actualLength: 0,
      });
    }

    if (plaintext.length === 0) {
      return Object.freeze([]);
    }

    const result: number[] = [];
    for (let i = 0; i < plaintext.length; i++) {
      const p = plaintext[i];
      if (typeof p !== "number" || !Number.isFinite(p) || !Number.isInteger(p)) {
        throw new UnmappedNumberError({
          message: `Plaintext element at index ${i} (${String(p)}) is not a valid integer`,
          value: typeof p === "number" && Number.isFinite(p) ? p : NaN,
          alphabetName: "Hebrew-Z22",
        });
      }

      const val = this.safeMod(p, this.alphabetSize);
      result.push(
        (val >> 4) & 1 ? this.oneSymbol : this.zeroSymbol,
        (val >> 3) & 1 ? this.oneSymbol : this.zeroSymbol,
        (val >> 2) & 1 ? this.oneSymbol : this.zeroSymbol,
        (val >> 1) & 1 ? this.oneSymbol : this.zeroSymbol,
        val & 1 ? this.oneSymbol : this.zeroSymbol
      );
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a ciphertext vector of 5-bit symbols back into plaintext character scalars.
   *
   * Mathematical Inversion:
   * Iterates through consecutive blocks of 5 symbols $(s_4, s_3, s_2, s_1, s_0)$:
   * 1. Validates each symbol is either `zeroSymbol` ($b_j = 0$) or `oneSymbol` ($b_j = 1$).
   * 2. Reconstructs integer scalar:
   *    $$p_i = \sum_{j=0}^{4} b_j \cdot 2^j$$
   * 3. Asserts $p_i < m$ where $m = \text{alphabetSize}$.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is ciphertext vector length.
   * - Space Complexity: $O(N / 5)$ for recovered plaintext array allocation.
   *
   * @param ciphertext Immutable numerical array of ciphertext symbols.
   * @returns Deeply frozen immutable array of recovered plaintext character scalars.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array or length is not a multiple of 5.
   * @throws {UnmappedNumberError} If any symbol is unmapped or decoded scalar exceeds alphabetSize.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt([0, 0, 1, 0, 1]); // [5]
   * ```
   */
  public decrypt(ciphertext: readonly number[]): readonly number[] {
    if (!Array.isArray(ciphertext)) {
      throw new VectorDimensionMismatchError({
        message: "Ciphertext must be an array of symbols",
        expectedLength: 1,
        actualLength: 0,
      });
    }

    if (ciphertext.length === 0) {
      return Object.freeze([]);
    }

    if (ciphertext.length % 5 !== 0) {
      throw new VectorDimensionMismatchError({
        message: `Ciphertext length (${ciphertext.length}) must be a multiple of 5 bits`,
        expectedLength: Math.ceil(ciphertext.length / 5) * 5,
        actualLength: ciphertext.length,
      });
    }

    const plaintext: number[] = [];
    for (let i = 0; i < ciphertext.length; i += 5) {
      let val = 0;
      for (let j = 0; j < 5; j++) {
        const sym = ciphertext[i + j];
        if (sym === this.oneSymbol) {
          val = (val << 1) | 1;
        } else if (sym === this.zeroSymbol) {
          val = val << 1;
        } else {
          throw new UnmappedNumberError({
            message: `Ciphertext symbol at position ${i + j} (${String(sym)}) is neither zeroSymbol (${this.zeroSymbol}) nor oneSymbol (${this.oneSymbol})`,
            value: typeof sym === "number" && Number.isFinite(sym) ? sym : NaN,
            alphabetName: "BinaryFiveBit",
          });
        }
      }

      if (val >= this.alphabetSize) {
        throw new UnmappedNumberError({
          message: `Decoded 5-bit block at character index ${i / 5} resolved to ${val}, which exceeds alphabet size ${this.alphabetSize}`,
          value: val,
          alphabetName: "Hebrew-Z22",
        });
      }

      plaintext.push(val);
    }

    return Object.freeze(plaintext);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to transform.
   * @returns Fresh frozen transformed numerical vector.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform([1, 2]).map(b => (b === 1 ? 99 : 0));
   * ```
   */
  public transform(input: readonly number[]): readonly number[] {
    return this.encrypt(input);
  }

  /**
   * Encrypts plaintext and encapsulates the result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext vector.
   *
   * @example
   * ```typescript
   * const { ciphertext } = cipher.encryptDetailed([1, 2]);
   * ```
   */
  public encryptDetailed(plaintext: readonly number[]): EncryptResult {
    return Object.freeze({
      ciphertext: this.encrypt(plaintext),
    });
  }

  /**
   * Decrypts ciphertext and encapsulates the result in a `DecryptResult` contract.
   *
   * @param ciphertext Serialized ciphertext symbol vector.
   * @returns DecryptResult containing frozen plaintext vector.
   *
   * @example
   * ```typescript
   * const { plaintext } = cipher.decryptDetailed(ciphertext);
   * ```
   */
  public decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Encodes a single character scalar into its 5-bit binary symbol representation.
   *
   * @param char Character scalar to encode.
   * @returns Deeply frozen 5-element array of symbols.
   * @throws {UnmappedNumberError} If character is non-finite or non-integer.
   *
   * @example
   * ```typescript
   * const bits = cipher.encodeCharacter(1); // [0, 0, 0, 0, 1]
   * ```
   */
  public encodeCharacter(char: number): readonly number[] {
    if (
      typeof char !== "number" ||
      !Number.isFinite(char) ||
      !Number.isInteger(char)
    ) {
      throw new UnmappedNumberError({
        message: `Character ${String(char)} is not a valid integer`,
        value: typeof char === "number" && Number.isFinite(char) ? char : NaN,
        alphabetName: "Hebrew-Z22",
      });
    }

    const val = this.safeMod(char, this.alphabetSize);
    const b4 = (val >> 4) & 1 ? this.oneSymbol : this.zeroSymbol;
    const b3 = (val >> 3) & 1 ? this.oneSymbol : this.zeroSymbol;
    const b2 = (val >> 2) & 1 ? this.oneSymbol : this.zeroSymbol;
    const b1 = (val >> 1) & 1 ? this.oneSymbol : this.zeroSymbol;
    const b0 = val & 1 ? this.oneSymbol : this.zeroSymbol;

    return Object.freeze([b4, b3, b2, b1, b0]);
  }

  /**
   * Decodes a 5-element binary symbol block back into a single character scalar.
   *
   * @param bits 5-element array of binary symbols.
   * @returns Recovered character scalar in $[0, m - 1]$.
   * @throws {VectorDimensionMismatchError} If bits array length is not exactly 5.
   * @throws {UnmappedNumberError} If any bit is unmapped or decoded scalar exceeds alphabetSize.
   *
   * @example
   * ```typescript
   * const char = cipher.decodeCharacter([0, 0, 0, 0, 1]); // 1
   * ```
   */
  public decodeCharacter(bits: readonly number[]): number {
    if (!Array.isArray(bits) || bits.length !== 5) {
      throw new VectorDimensionMismatchError({
        message: `Bits vector must contain exactly 5 elements, received ${Array.isArray(bits) ? bits.length : 0}`,
        expectedLength: 5,
        actualLength: Array.isArray(bits) ? bits.length : 0,
      });
    }

    let val = 0;
    for (let i = 0; i < 5; i++) {
      const bit = bits[i];
      if (bit === this.oneSymbol) {
        val = (val << 1) | 1;
      } else if (bit === this.zeroSymbol) {
        val = val << 1;
      } else {
        throw new UnmappedNumberError({
          message: `Bit element at index ${i} (${String(bit)}) is neither zeroSymbol (${this.zeroSymbol}) nor oneSymbol (${this.oneSymbol})`,
          value: typeof bit === "number" && Number.isFinite(bit) ? bit : NaN,
          alphabetName: "BinaryFiveBit",
        });
      }
    }

    if (val >= this.alphabetSize) {
      throw new UnmappedNumberError({
        message: `Decoded 5-bit value ${val} exceeds alphabet size ${this.alphabetSize}`,
        value: val,
        alphabetName: "Hebrew-Z22",
      });
    }

    return val;
  }

  /**
   * Reduces an integer to its canonical non-negative residue in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * @param n Input integer (may be negative).
   * @param m Ring modulus (defaults to instance alphabetSize).
   * @returns Positive residue in $[0, m - 1]$.
   * @throws {InvalidModulusError} If modulus is not a valid integer $\ge 2$.
   *
   * @example
   * ```typescript
   * cipher.safeMod(-1); // 21 (when m=22)
   * ```
   */
  public safeMod(n: number, m?: number): number {
    const mod = m ?? this.alphabetSize;
    if (
      typeof mod !== "number" ||
      !Number.isFinite(mod) ||
      !Number.isInteger(mod) ||
      mod < 2
    ) {
      throw new InvalidModulusError({
        message: `Modulus must be an integer >= 2, received ${String(mod)}`,
        modulus: typeof mod === "number" && Number.isFinite(mod) ? mod : 0,
      });
    }
    return ((n % mod) + mod) % mod;
  }

  /**
   * Retrieves the 5-bit codeword for character index with support for negative index offsets.
   *
   * @param index Character index (negative indices count backwards from alphabetSize).
   * @returns Frozen 5-bit symbol array or undefined if out of range.
   *
   * @example
   * ```typescript
   * const first = cipher.at(0);  // [0, 0, 0, 0, 0]
   * const last = cipher.at(-1);  // [1, 0, 1, 0, 1]
   * ```
   */
  public at(index: number): readonly number[] | undefined {
    let normalizedIndex = index;
    if (normalizedIndex < 0) {
      normalizedIndex = this.alphabetSize + normalizedIndex;
    }
    if (normalizedIndex < 0 || normalizedIndex >= this.alphabetSize) {
      return undefined;
    }
    return this.encodeCharacter(normalizedIndex);
  }

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "BinaryFiveBitEncoding(alphabetSize=22, zeroSymbol=0, oneSymbol=1)".
   */
  public toString(): string {
    return `BinaryFiveBitEncoding(alphabetSize=${this.alphabetSize}, zeroSymbol=${this.zeroSymbol}, oneSymbol=${this.oneSymbol})`;
  }

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, zeroSymbol, oneSymbol, and bitsPerChar.
   */
  public toJSON(): Record<string, unknown> {
    return {
      alphabetSize: this.alphabetSize,
      zeroSymbol: this.zeroSymbol,
      oneSymbol: this.oneSymbol,
      bitsPerChar: 5,
    };
  }

  /**
   * Generates a diagnostic ASCII table representation of the 5-bit encoding table.
   *
   * @param vector Optional vector to display mapped against 5-bit patterns.
   * @returns Formatted multi-line ASCII string.
   */
  public toDebugTable(vector?: readonly number[]): string {
    const lines: string[] = [
      `=== BinaryFiveBitEncoding Table (m=${this.alphabetSize}) ===`,
      "Idx | Bits (b4..b0)",
      "----+--------------",
    ];

    for (let i = 0; i < this.alphabetSize; i++) {
      const bits = this.encodeCharacter(i).join("");
      lines.push(`${String(i).padStart(3, " ")} | ${bits}`);
    }

    if (vector && vector.length > 0) {
      lines.push("");
      lines.push("=== Plaintext Vector Mapping ===");
      lines.push("Pos | Char | Encoded Bits");
      lines.push("----+------+-------------");
      for (let i = 0; i < vector.length; i++) {
        const char = vector[i];
        if (char === undefined) {
          continue;
        }
        const norm = this.safeMod(char, this.alphabetSize);
        const bits = this.encodeCharacter(norm).join("");
        lines.push(
          `${String(i).padStart(3, " ")} | ${String(char).padStart(4, " ")} | ${bits}`
        );
      }
    }

    return lines.join("\n");
  }

  /**
   * Native iterator over alphabet codewords from 0 to alphabetSize - 1.
   *
   * @returns Generator yielding deeply frozen 5-bit symbol arrays.
   *
   * @example
   * ```typescript
   * for (const pattern of cipher) {
   *   console.log(pattern);
   * }
   * ```
   */
  public *[Symbol.iterator](): Iterator<readonly number[]> {
    for (let i = 0; i < this.alphabetSize; i++) {
      yield this.encodeCharacter(i);
    }
  }
}
