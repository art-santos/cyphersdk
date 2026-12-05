/**
 * @file to-modulo-9-chambers.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/to-modulo-9-chambers
 * @description
 * Pure functional, deterministic implementation of the Modulo-9 Chamber Equivalence Quad
 * (Aiq Beker / Cipher of the Nine Chambers), operating at Step 38 of the 50-step deciphering
 * lifecycle (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * The Aiq Beker (אי״ק בכ״ר) cipher partitions the alphabet into 9 equivalence chambers according
 * to modular digital root equivalence modulo 9. In the classical Kabbalistic system:
 * - Chamber 1: Alef (1), Yod (10), Qof (100) — A-I-Q (אי״ק)
 * - Chamber 2: Bet (2), Kaf (20), Resh (200) — B-K-R (בכ״ר)
 * - Chamber 3: Gimel (3), Lamed (30), Shin (300) — G-L-Sh (גל״ש)
 * - Chamber 4: Dalet (4), Mem (40), Tav (400) — D-M-T (דמ״ת)
 * - Chamber 5: He (5), Nun (50), Final Kaf (500) — H-N-K (הנ״ך)
 * - Chamber 6: Vav (6), Samekh (60), Final Mem (600) — V-S-M (וס״ם)
 * - Chamber 7: Zayin (7), Ayin (70), Final Nun (700) — Z-O-N (זע״ן)
 * - Chamber 8: Het (8), Pe (80), Final Pe (800) — Ch-P-P (חפ״ף)
 * - Chamber 9: Tet (9), Tsadi (90), Final Tsadi (900) — T-Tz-Tz (טצ״ץ)
 *
 * Primary Chamber Formula:
 * For any character or ordinal valuation $v \in \mathbb{N}^+$:
 * $$\text{Chamber}(v) = ((v - 1) \pmod 9) + 1 \in [1..9]$$
 *
 * Tier Hierarchy:
 * - Tier 1: Units ($1 \dots 9$)
 * - Tier 2: Tens ($10 \dots 90$)
 * - Tier 3: Hundreds ($100 \dots 900$)
 *
 * Modulo Ring Safe Arithmetic:
 * Residues in $\mathbb{Z}/m\mathbb{Z}$ are normalized via Euclidean non-negative reduction:
 * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
 *
 * Bijective Roundtrip Algebraic Identity:
 * For all plaintext vectors $\mathbf{p} \in (\mathbb{Z}/m\mathbb{Z})^N$:
 * $$\text{decrypt}(\text{encrypt}(\mathbf{p})) \equiv \mathbf{p}$$
 */

import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
  ConstraintUnsatisfiableError,
} from "../../../domain/errors/index.ts";
import type {
  ChamberResult,
  ToModulo9ChambersConfig,
  EncryptResult,
  DecryptResult,
  ToModulo9ChambersInterface,
} from "./to-modulo-9-chambers.types.ts";

/**
 * Canonical Hebrew gematria valuation table for the 22 classical letters (0..21)
 * and the 5 final forms (sofiot, 22..26).
 */
const DEFAULT_HEBREW_VALUES: Readonly<Record<number, number>> = Object.freeze({
  0: 1,    // Aleph
  1: 2,    // Bet
  2: 3,    // Gimel
  3: 4,    // Dalet
  4: 5,    // He
  5: 6,    // Vav
  6: 7,    // Zayin
  7: 8,    // Het
  8: 9,    // Tet
  9: 10,   // Yod
  10: 20,  // Kaf
  11: 30,  // Lamed
  12: 40,  // Mem
  13: 50,  // Nun
  14: 60,  // Samekh
  15: 70,  // Ayin
  16: 80,  // Pe
  17: 90,  // Tsadi
  18: 100, // Qof
  19: 200, // Resh
  20: 300, // Shin
  21: 400, // Tav
  22: 500, // Final Kaf
  23: 600, // Final Mem
  24: 700, // Final Nun
  25: 800, // Final Pe
  26: 900, // Final Tsadi
});

/**
 * Computes the tier (1 = units, 2 = tens, 3 = hundreds) for a given positive integer value.
 *
 * @param val Positive integer value.
 * @returns Tier index 1, 2, or 3.
 */
function computeTier(val: number): number {
  if (val <= 9) return 1;
  if (val <= 90 && (val % 10 === 0 || val <= 18)) return 2;
  return 3;
}

/**
 * Pure deterministic implementation of the Modulo-9 Chamber Equivalence Quad (Aiq Beker).
 *
 * Satisfies the complete contract of `ToModulo9ChambersInterface` and `Iterable<number>`.
 *
 * Roundtrip Algebraic Identity:
 * $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 *
 * @example
 * ```typescript
 * import { ToModulo9Chambers } from "./to-modulo-9-chambers.ts";
 *
 * const cipher = new ToModulo9Chambers();
 * const ciphertext = cipher.encrypt([1, 13, 20]);
 * const decrypted = cipher.decrypt(ciphertext);
 * console.log(decrypted); // [1, 13, 20]
 * ```
 */
export class ToModulo9Chambers
  implements ToModulo9ChambersInterface, Iterable<number>
{
  /**
   * Resolved deeply frozen configuration record.
   */
  readonly config: ToModulo9ChambersConfig;

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ ($m \ge 2$).
   */
  readonly alphabetSize: number;

  /**
   * Active within-chamber cyclic shift offset.
   */
  readonly shift: number;

  /**
   * Total number of characters in the modular alphabet quotient ring ($m$).
   * Alias for `alphabetSize`.
   */
  readonly length: number;

  /**
   * Deeply frozen numerical values table mapping letter indices to positive values.
   */
  readonly valuesTable: Readonly<Record<number, number>>;

  /**
   * Precomputed chamber assignments indexed by letter position $[0..m-1]$.
   */
  private readonly letterChamber: readonly number[];

  /**
   * Precomputed tier levels indexed by letter position $[0..m-1]$.
   */
  private readonly letterTier: readonly number[];

  /**
   * Constituent letter indices grouped by chamber index ($1 \dots 9$).
   */
  private readonly chamberLetterMap: ReadonlyMap<number, readonly number[]>;

  /**
   * Direct substitution map for encryption: `letter -> substitutedLetter`.
   */
  private readonly encryptMap: readonly number[];

  /**
   * Inverse substitution map for decryption: `substitutedLetter -> originalLetter`.
   */
  private readonly decryptMap: readonly number[];

  /**
   * Static factory method constructing an instance of `ToModulo9Chambers`.
   *
   * @param config Optional configuration record or numeric alphabetSize.
   * @returns Newly instantiated and initialized `ToModulo9Chambers`.
   *
   * @example
   * ```typescript
   * const cipher = ToModulo9Chambers.create();
   * const custom = ToModulo9Chambers.create({ alphabetSize: 22, shift: 1 });
   * ```
   */
  static create(
    config?: ToModulo9ChambersConfig | number
  ): ToModulo9Chambers {
    return new ToModulo9Chambers(config);
  }

  /**
   * Constructs an instance of `ToModulo9Chambers`.
   *
   * @param config Optional configuration record or numeric alphabetSize.
   * @throws {VectorDimensionMismatchError} If config is invalid type.
   * @throws {InvalidModulusError} If alphabetSize is non-integer, non-finite, or $< 2$.
   * @throws {ConstraintUnsatisfiableError} If valuesTable is empty.
   * @throws {UnmappedNumberError} If valuesTable contains invalid numbers.
   */
  constructor(config?: ToModulo9ChambersConfig | number) {
    let resolvedConfig: ToModulo9ChambersConfig;

    if (config === undefined) {
      resolvedConfig = { alphabetSize: 22, shift: 1 };
    } else if (typeof config === "number") {
      resolvedConfig = { alphabetSize: config, shift: 1 };
    } else if (
      typeof config === "object" &&
      config !== null &&
      !Array.isArray(config)
    ) {
      resolvedConfig = config;
    } else {
      throw new VectorDimensionMismatchError({
        message: "Invalid configuration: expected object or number",
        expectedLength: 0,
        actualLength: -1,
      });
    }

    const alphabetSize = resolvedConfig.alphabetSize ?? 22;
    if (
      typeof alphabetSize !== "number" ||
      !Number.isInteger(alphabetSize) ||
      !Number.isFinite(alphabetSize)
    ) {
      throw new InvalidModulusError({
        message: `alphabetSize must be an integer, received ${alphabetSize}`,
        modulus: Number.isNaN(alphabetSize) ? 0 : alphabetSize,
      });
    }

    if (alphabetSize < 2) {
      throw new InvalidModulusError({
        message: `alphabetSize must be >= 2, received ${alphabetSize}`,
        modulus: alphabetSize,
      });
    }

    const shift = resolvedConfig.shift ?? 1;
    if (
      typeof shift !== "number" ||
      !Number.isInteger(shift) ||
      !Number.isFinite(shift)
    ) {
      throw new InvalidModulusError({
        message: `shift must be an integer, received ${shift}`,
        modulus: 0,
      });
    }

    // Process and validate valuesTable
    const builtValues: Record<number, number> = {};

    if (resolvedConfig.valuesTable !== undefined) {
      if (
        typeof resolvedConfig.valuesTable !== "object" ||
        resolvedConfig.valuesTable === null ||
        Array.isArray(resolvedConfig.valuesTable)
      ) {
        throw new VectorDimensionMismatchError({
          message: "valuesTable must be a record",
          expectedLength: 0,
          actualLength: -1,
        });
      }

      const keys = Object.keys(resolvedConfig.valuesTable);
      if (keys.length === 0) {
        throw new ConstraintUnsatisfiableError({
          message: "valuesTable cannot be empty",
          constraintName: "NonEmptyValuesTable",
        });
      }

      for (const kStr of keys) {
        const k = Number(kStr);
        const val = resolvedConfig.valuesTable[k];

        if (!Number.isInteger(k) || k < 0) {
          throw new UnmappedNumberError({
            message: `Invalid key ${kStr} in valuesTable`,
            value: k,
          });
        }

        if (
          typeof val !== "number" ||
          !Number.isInteger(val) ||
          !Number.isFinite(val) ||
          val <= 0
        ) {
          throw new UnmappedNumberError({
            message: `Invalid value ${val} in valuesTable`,
            value: typeof val === "number" && !Number.isNaN(val) ? val : 0,
          });
        }

        builtValues[k] = val;
      }
    } else {
      // Default Hebrew valuation
      for (let i = 0; i < alphabetSize; i++) {
        const defaultVal = DEFAULT_HEBREW_VALUES[i];
        builtValues[i] = defaultVal !== undefined ? defaultVal : i + 1;
      }
    }

    this.alphabetSize = alphabetSize;
    this.shift = shift;
    this.length = alphabetSize;
    this.valuesTable = Object.freeze({ ...builtValues });

    this.config = Object.freeze({
      alphabetSize: this.alphabetSize,
      shift: this.shift,
      ...(resolvedConfig.valuesTable !== undefined
        ? { valuesTable: this.valuesTable }
        : {}),
    });

    // Partition alphabet letters into 9 chambers
    const letterChamberArr: number[] = new Array<number>(alphabetSize);
    const letterTierArr: number[] = new Array<number>(alphabetSize);
    const chambers = new Map<number, number[]>();

    for (let c = 1; c <= 9; c++) {
      chambers.set(c, []);
    }

    for (let i = 0; i < alphabetSize; i++) {
      const val = this.valuesTable[i] ?? (i + 1);
      const chamberIndex = ((val - 1) % 9) + 1;
      const tier = computeTier(val);

      letterChamberArr[i] = chamberIndex;
      letterTierArr[i] = tier;

      const chamberList = chambers.get(chamberIndex);
      if (chamberList !== undefined) {
        chamberList.push(i);
      }
    }

    this.letterChamber = Object.freeze(letterChamberArr);
    this.letterTier = Object.freeze(letterTierArr);

    // Sort letters in each chamber by tier, then index
    const frozenChamberMap = new Map<number, readonly number[]>();
    for (let c = 1; c <= 9; c++) {
      const list = chambers.get(c) ?? [];
      list.sort((a, b) => {
        const tierA = letterTierArr[a] ?? 0;
        const tierB = letterTierArr[b] ?? 0;
        return tierA - tierB || a - b;
      });
      frozenChamberMap.set(c, Object.freeze(list));
    }
    this.chamberLetterMap = frozenChamberMap;

    // Precompute direct cyclic substitution maps for encryption & decryption
    const encMap: number[] = new Array<number>(alphabetSize);
    const decMap: number[] = new Array<number>(alphabetSize);

    for (let c = 1; c <= 9; c++) {
      const chamberLetters = this.chamberLetterMap.get(c) ?? [];
      const k = chamberLetters.length;

      if (k === 0) continue;

      for (let rank = 0; rank < k; rank++) {
        const currentLetter = chamberLetters[rank];
        if (currentLetter === undefined) continue;

        // Encrypt: advance by shift modulo chamber size
        const encRank = ((rank + this.shift) % k + k) % k;
        const encLetter = chamberLetters[encRank];
        if (encLetter !== undefined) {
          encMap[currentLetter] = encLetter;
        }

        // Decrypt: reverse shift modulo chamber size
        const decRank = ((rank - this.shift) % k + k) % k;
        const decLetter = chamberLetters[decRank];
        if (decLetter !== undefined) {
          decMap[currentLetter] = decLetter;
        }
      }
    }

    this.encryptMap = Object.freeze(encMap);
    this.decryptMap = Object.freeze(decMap);
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector via Aiq Beker within-chamber cyclic substitution.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is plaintext vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for the deeply frozen result array.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices in $[0, m - 1]$.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or NaN.
   *
   * @example
   * ```typescript
   * const cipher = new ToModulo9Chambers();
   * const ciphertext = cipher.encrypt([1, 13, 20]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    if (!Array.isArray(plaintext)) {
      throw new VectorDimensionMismatchError({
        message: "Expected numerical vector array",
        expectedLength: 0,
        actualLength: -1,
      });
    }

    if (plaintext.length === 0) {
      return Object.freeze([]);
    }

    const result: number[] = new Array<number>(plaintext.length);

    for (let i = 0; i < plaintext.length; i++) {
      const val = plaintext[i];
      if (
        typeof val !== "number" ||
        !Number.isInteger(val) ||
        !Number.isFinite(val)
      ) {
        throw new UnmappedNumberError({
          message: `Invalid non-integer or non-finite element ${val}`,
          value: typeof val === "number" && !Number.isNaN(val) ? val : 0,
        });
      }

      const normalized = this.safeMod(val, this.alphabetSize);
      const substituted = this.encryptMap[normalized];
      result[i] = substituted !== undefined ? substituted : normalized;
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a ciphertext numerical vector back into the original plaintext vector via reverse cyclic substitution.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is ciphertext vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for the recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or NaN.
   *
   * @example
   * ```typescript
   * const cipher = new ToModulo9Chambers();
   * const plaintext = cipher.decrypt([10, 4, 2]);
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    if (!Array.isArray(ciphertext)) {
      throw new VectorDimensionMismatchError({
        message: "Expected numerical vector array",
        expectedLength: 0,
        actualLength: -1,
      });
    }

    if (ciphertext.length === 0) {
      return Object.freeze([]);
    }

    const result: number[] = new Array<number>(ciphertext.length);

    for (let i = 0; i < ciphertext.length; i++) {
      const val = ciphertext[i];
      if (
        typeof val !== "number" ||
        !Number.isInteger(val) ||
        !Number.isFinite(val)
      ) {
        throw new UnmappedNumberError({
          message: `Invalid non-integer or non-finite element ${val}`,
          value: typeof val === "number" && !Number.isNaN(val) ? val : 0,
        });
      }

      const normalized = this.safeMod(val, this.alphabetSize);
      const substituted = this.decryptMap[normalized];
      result[i] = substituted !== undefined ? substituted : normalized;
    }

    return Object.freeze(result);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to transform.
   * @returns Fresh deeply frozen transformed numerical array.
   */
  transform(input: readonly number[]): readonly number[] {
    return this.encrypt(input);
  }

  /**
   * Encrypts plaintext and encapsulates the result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext vector.
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult {
    return Object.freeze({
      ciphertext: this.encrypt(plaintext),
    });
  }

  /**
   * Decrypts ciphertext and encapsulates the result in a `DecryptResult` contract.
   *
   * @param ciphertext Ciphertext numerical vector.
   * @returns DecryptResult containing frozen plaintext vector.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Retrieves the chamber assignment and tier level for a letter index.
   *
   * @param letter Letter index in $[0, m - 1]$.
   * @returns ChamberResult containing chamberIndex ($1 \dots 9$) and tier ($1 \dots 3$).
   * @throws {UnmappedNumberError} If letter index is invalid or unmapped.
   */
  getChamber(letter: number): ChamberResult {
    if (
      typeof letter !== "number" ||
      !Number.isInteger(letter) ||
      !Number.isFinite(letter) ||
      letter < 0 ||
      letter >= this.alphabetSize
    ) {
      throw new UnmappedNumberError({
        message: `Letter index ${letter} out of range [0, ${this.alphabetSize - 1}]`,
        value: typeof letter === "number" && !Number.isNaN(letter) ? letter : 0,
      });
    }

    const chamberIndex = this.letterChamber[letter];
    const tier = this.letterTier[letter];

    if (chamberIndex === undefined || tier === undefined) {
      throw new UnmappedNumberError({
        message: `Unmapped letter index ${letter}`,
        value: letter,
      });
    }

    return Object.freeze({ chamberIndex, tier });
  }

  /**
   * Computes the chamber assignment and tier level for an arbitrary numerical value or letter index.
   *
   * Formula:
   * $$\text{Chamber}(v) = ((v - 1) \pmod 9) + 1 \in [1..9]$$
   *
   * @param letterOrValue Numerical gematria value or letter index.
   * @returns ChamberResult containing chamberIndex ($1 \dots 9$) and tier ($1 \dots 3$).
   * @throws {UnmappedNumberError} If value is non-integer, non-finite, or non-positive.
   */
  toChamber(letterOrValue: number): ChamberResult {
    if (
      typeof letterOrValue !== "number" ||
      !Number.isInteger(letterOrValue) ||
      !Number.isFinite(letterOrValue) ||
      letterOrValue <= 0
    ) {
      throw new UnmappedNumberError({
        message: `Value must be a positive integer, received ${letterOrValue}`,
        value: typeof letterOrValue === "number" && !Number.isNaN(letterOrValue) ? letterOrValue : 0,
      });
    }

    const chamberIndex = ((letterOrValue - 1) % 9) + 1;
    const tier = computeTier(letterOrValue);

    return Object.freeze({ chamberIndex, tier });
  }

  /**
   * Retrieves all letter indices belonging to the specified chamber index ($1 \dots 9$).
   *
   * @param chamberIndex Chamber index in $[1..9]$.
   * @returns Deeply frozen array of letter indices in that chamber.
   * @throws {UnmappedNumberError} If chamberIndex is out of $[1..9]$ range.
   */
  getChamberLetters(chamberIndex: number): readonly number[] {
    if (
      typeof chamberIndex !== "number" ||
      !Number.isInteger(chamberIndex) ||
      !Number.isFinite(chamberIndex) ||
      chamberIndex < 1 ||
      chamberIndex > 9
    ) {
      throw new UnmappedNumberError({
        message: `Chamber index must be in [1..9], received ${chamberIndex}`,
        value: typeof chamberIndex === "number" && !Number.isNaN(chamberIndex) ? chamberIndex : 0,
      });
    }

    return this.chamberLetterMap.get(chamberIndex) ?? Object.freeze([]);
  }

  /**
   * Reduces an integer to its canonical non-negative residue in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * @param n Input integer (may be negative).
   * @param m Optional ring modulus (defaults to instance alphabetSize).
   * @returns Positive residue in $[0, m - 1]$.
   * @throws {InvalidModulusError} If modulus is $< 2$ or non-integer.
   */
  safeMod(n: number, m?: number): number {
    const mod = m ?? this.alphabetSize;
    if (
      typeof mod !== "number" ||
      !Number.isInteger(mod) ||
      !Number.isFinite(mod) ||
      mod < 2
    ) {
      throw new InvalidModulusError({
        message: `Modulus must be an integer >= 2, received ${mod}`,
        modulus: typeof mod === "number" && !Number.isNaN(mod) ? mod : 0,
      });
    }

    return ((n % mod) + mod) % mod;
  }

  /**
   * Retrieves the substitution for the alphabet character at the specified index, supporting negative indices.
   *
   * @param index Zero-based or negative index offset.
   * @returns Transformed residue or undefined if out of range.
   */
  at(index: number): number | undefined {
    let normalizedIndex = index;
    if (normalizedIndex < 0) {
      normalizedIndex = this.alphabetSize + normalizedIndex;
    }

    if (normalizedIndex < 0 || normalizedIndex >= this.alphabetSize) {
      return undefined;
    }

    return this.encryptMap[normalizedIndex];
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Clean diagnostic summary string.
   */
  toString(): string {
    return `ToModulo9Chambers(alphabetSize=${this.alphabetSize}, shift=${this.shift})`;
  }

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing configuration state.
   */
  toJSON(): Record<string, unknown> {
    return Object.freeze({
      name: "ToModulo9Chambers",
      alphabetSize: this.alphabetSize,
      shift: this.shift,
      length: this.alphabetSize,
    });
  }

  /**
   * Generates a diagnostic ASCII matrix representation of the Nine Chambers partitioning.
   *
   * @param vector Optional vector to display alongside chamber assignments.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string {
    const lines: string[] = [
      `ToModulo9Chambers (Aiq Beker) [Alphabet Size: ${this.alphabetSize}, Shift: ${this.shift}]`,
      "=".repeat(72),
      "Chamber | Tier 1 (Units) | Tier 2 (Tens) | Tier 3 (Hundreds) | Letters",
      "-".repeat(72),
    ];

    for (let c = 1; c <= 9; c++) {
      const letters = this.chamberLetterMap.get(c) ?? [];
      const letterStr = `[${letters.join(", ")}]`;
      lines.push(`Chamber ${c} | Letters: ${letterStr}`);
    }

    if (vector !== undefined && vector.length > 0) {
      lines.push("-".repeat(72));
      lines.push(`Input Vector: [${vector.join(", ")}]`);
      try {
        const enc = this.encrypt(vector);
        lines.push(`Encrypted:    [${enc.join(", ")}]`);
      } catch {
        lines.push("Encrypted:    (Error enciphering vector)");
      }
    }

    lines.push("=".repeat(72));
    return lines.join("\n");
  }

  /**
   * Native iterator yielding each alphabet character's substitution sequentially for $j \in [0, m - 1]$.
   */
  [Symbol.iterator](): Iterator<number> {
    let index = 0;
    const size = this.alphabetSize;
    const map = this.encryptMap;

    return {
      next(): IteratorResult<number> {
        if (index < size) {
          const value = map[index++];
          return { value: value !== undefined ? value : 0, done: false };
        }
        return { value: undefined as unknown as number, done: true };
      },
    };
  }
}
