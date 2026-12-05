/**
 * @file expand-fractal-spelling.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/expand-fractal-spelling
 * @description
 * Pure functional, deterministic implementation of the Expand Fractal Spelling Quad
 * (Miluy / Plene Spelling Expansion), operating at Step 38 of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * In classical Kabbalistic cryptanalysis and Sefer Tzeruf, Miluy (plene spelling expansion)
 * replaces each Hebrew consonant by the complete spelled-out phonetic representation of its name.
 * For example:
 * - $\aleph$ (Alef, 0) $\to$ אלף [0, 11, 16]
 * - $\beth$ (Bet, 1) $\to$ בית [1, 9, 21]
 *
 * Recursive Fractal Miluy:
 * Fractal spelling extends this transformation recursively to depth $k \ge 1$:
 * $$\text{Miluy}^1(w) = \text{Concat}_{x \in w}(\text{SpellName}(x))$$
 * $$\text{Miluy}^k(w) = \text{Miluy}^1(\text{Miluy}^{k-1}(w))$$
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Invariants:
 * In the Hebrew canonical space, $m = 22$. Modular reductions strictly normalize
 * residues using Euclidean modular arithmetic:
 * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
 *
 * Bijective Roundtrip Algebraic Identity:
 * Under valid spelling dictionaries where expansions form uniquely decodable codes:
 * $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 */

import {
  InvalidModulusError,
  MatrixDimensionError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
  ConstraintUnsatisfiableError,
} from "../../../domain/errors/index.ts";
import type {
  ExpandFractalSpellingConfig,
  ExpandFractalSpellingInterface,
  EncryptResult,
  DecryptResult,
} from "./expand-fractal-spelling.types.ts";

/**
 * Type guard verifying whether an unknown value is a valid ExpandFractalSpellingConfig object.
 *
 * @param value Unknown value to inspect.
 * @returns True if value is a non-null object that is not an array.
 */
function isConfigObject(value: unknown): value is ExpandFractalSpellingConfig {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const obj = value as Record<string, unknown>;
  return "spellingTable" in obj || "depth" in obj || "alphabetSize" in obj;
}

/**
 * Canonical Kabbalistic Miluy (plene spelling) dictionary for the 22 classical Hebrew consonants.
 * Zero-indexed ($0 \dots 21$) with coordinate sofit consolidation:
 * 0: אלף (Alef) -> [0, 11, 16]
 * 1: בית (Bet) -> [1, 9, 21]
 * 2: גימל (Gimel) -> [2, 9, 12, 11]
 * 3: דלת (Dalet) -> [3, 11, 21]
 * 4: הא (He) -> [4, 0]
 * 5: וו (Vav) -> [5, 5]
 * 6: זין (Zayin) -> [6, 9, 13]
 * 7: חית (Chet) -> [7, 9, 21]
 * 8: טית (Tet) -> [8, 9, 21]
 * 9: יוד (Yod) -> [9, 5, 3]
 * 10: כף (Kaf) -> [10, 16]
 * 11: למד (Lamed) -> [11, 12, 3]
 * 12: מם (Mem) -> [12, 12]
 * 13: נון (Nun) -> [13, 5, 13]
 * 14: סמך (Samekh) -> [14, 12, 10]
 * 15: עין (Ayin) -> [15, 9, 13]
 * 16: פא (Pe) -> [16, 0]
 * 17: צדי (Tsadi) -> [17, 3, 9]
 * 18: קוף (Qof) -> [18, 5, 16]
 * 19: ריש (Resh) -> [19, 9, 20]
 * 20: שין (Shin) -> [20, 9, 13]
 * 21: תו (Tav) -> [21, 5]
 */
export const DEFAULT_HEBREW_SPELLING_TABLE: Readonly<
  Record<number, readonly number[]>
> = Object.freeze({
  0: Object.freeze([0, 11, 16]),
  1: Object.freeze([1, 9, 21]),
  2: Object.freeze([2, 9, 12, 11]),
  3: Object.freeze([3, 11, 21]),
  4: Object.freeze([4, 0]),
  5: Object.freeze([5, 5]),
  6: Object.freeze([6, 9, 13]),
  7: Object.freeze([7, 9, 21]),
  8: Object.freeze([8, 9, 21]),
  9: Object.freeze([9, 5, 3]),
  10: Object.freeze([10, 16]),
  11: Object.freeze([11, 12, 3]),
  12: Object.freeze([12, 12]),
  13: Object.freeze([13, 5, 13]),
  14: Object.freeze([14, 12, 10]),
  15: Object.freeze([15, 9, 13]),
  16: Object.freeze([16, 0]),
  17: Object.freeze([17, 3, 9]),
  18: Object.freeze([18, 5, 16]),
  19: Object.freeze([19, 9, 20]),
  20: Object.freeze([20, 9, 13]),
  21: Object.freeze([21, 5]),
});

/**
 * Pure deterministic implementation of the Expand Fractal Spelling Quad (Miluy).
 *
 * Satisfies the complete contract of `ExpandFractalSpellingInterface` and `Iterable<[number, readonly number[]]>`.
 *
 * Roundtrip Algebraic Identity:
 * $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 *
 * @example
 * ```typescript
 * import { ExpandFractalSpelling } from "./expand-fractal-spelling.ts";
 *
 * const cipher = new ExpandFractalSpelling();
 * const ciphertext = cipher.encrypt([1, 13, 20]);
 * const decrypted = cipher.decrypt(ciphertext);
 * console.log(decrypted); // [1, 13, 20]
 * ```
 */
export class ExpandFractalSpelling
  implements ExpandFractalSpellingInterface, Iterable<[number, readonly number[]]>
{
  /**
   * Resolved deeply frozen configuration record.
   */
  readonly config: ExpandFractalSpellingConfig;

  /**
   * Deeply frozen spelling table mapping letter indices to spelled letter sequences.
   */
  readonly spellingTable: Readonly<Record<number, readonly number[]>>;

  /**
   * Recursion expansion depth $k \ge 1$.
   */
  readonly depth: number;

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Pre-sorted dictionary entries ordered for optimal and deterministic prefix inversion.
   */
  private readonly sortedEntries: readonly {
    readonly key: number;
    readonly sequence: readonly number[];
  }[];

  /**
   * Instantiates a new ExpandFractalSpelling cipher from a configuration object.
   *
   * @param config Optional configuration options containing spellingTable, depth, and alphabetSize.
   */
  constructor(config?: ExpandFractalSpellingConfig);

  /**
   * Instantiates a new ExpandFractalSpelling cipher directly from positional parameters.
   *
   * @param spellingTable Optional dictionary mapping each letter to its spelled name.
   * @param depth Optional recursion depth $k \ge 1$ (defaults to 1).
   * @param alphabetSize Optional alphabet ring modulus (defaults to 22).
   */
  constructor(
    spellingTable?: Readonly<Record<number, readonly number[]>>,
    depth?: number,
    alphabetSize?: number
  );

  /**
   * Universal constructor implementation resolving configuration or positional parameters.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(K \cdot L)$ where $K$ is number of dictionary keys and $L$ is average word length.
   * - Space Complexity: $O(K \cdot L)$ auxiliary allocation for defensive frozen clone.
   *
   * @param configOrTable Optional configuration record or spelling dictionary.
   * @param maybeDepth Optional depth if first param is table.
   * @param maybeAlphabetSize Optional alphabet size if first param is table.
   * @throws {MatrixDimensionError} If spellingTable is not an object or contains zero keys.
   * @throws {VectorDimensionMismatchError} If depth is $< 1$ or non-integer, or if any entry is empty.
   * @throws {InvalidModulusError} If alphabetSize is $< 2$ or non-integer.
   * @throws {UnmappedNumberError} If any key or letter within an expansion is out of bounds or non-integer.
   */
  constructor(
    configOrTable?:
      | ExpandFractalSpellingConfig
      | Readonly<Record<number, readonly number[]>>,
    maybeDepth?: number,
    maybeAlphabetSize?: number
  ) {
    let rawTable: Readonly<Record<number, readonly number[]>> | undefined;
    let rawDepth: number | undefined;
    let rawModulus: number | undefined;

    if (configOrTable !== undefined && isConfigObject(configOrTable)) {
      rawTable = configOrTable.spellingTable;
      rawDepth = configOrTable.depth;
      rawModulus = configOrTable.alphabetSize;
    } else {
      rawTable = configOrTable;
      rawDepth = maybeDepth;
      rawModulus = maybeAlphabetSize;
    }

    const alphSize = rawModulus ?? 22;
    const depthVal = rawDepth ?? 1;
    const tableSource = rawTable ?? DEFAULT_HEBREW_SPELLING_TABLE;

    // 1. Modulus validation
    if (
      typeof alphSize !== "number" ||
      !Number.isFinite(alphSize) ||
      !Number.isInteger(alphSize) ||
      alphSize < 2
    ) {
      throw new InvalidModulusError({
        modulus:
          typeof alphSize === "number" && Number.isFinite(alphSize)
            ? alphSize
            : 0,
        message: `Alphabet modulus must be an integer >= 2, received ${String(alphSize)}`,
      });
    }

    // 2. Depth validation
    if (
      typeof depthVal !== "number" ||
      !Number.isFinite(depthVal) ||
      !Number.isInteger(depthVal) ||
      depthVal < 1
    ) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength:
          typeof depthVal === "number" && Number.isFinite(depthVal)
            ? depthVal
            : 0,
        message: `Recursion depth must be an integer >= 1, received ${String(depthVal)}`,
      });
    }

    // 3. Spelling table structure validation
    if (
      typeof tableSource !== "object" ||
      tableSource === null ||
      Array.isArray(tableSource)
    ) {
      throw new MatrixDimensionError({
        expectedRows: 1,
        actualRows: 0,
        message: `Spelling table must be a record object, received ${String(tableSource)}`,
      });
    }

    const keys = Object.keys(tableSource);
    if (keys.length === 0) {
      throw new MatrixDimensionError({
        expectedRows: 1,
        actualRows: 0,
        message: "Spelling table cannot be empty",
      });
    }

    // 4. Validate entries and defensively clone
    const clonedTable: Record<number, readonly number[]> = {};
    const entriesList: { key: number; sequence: readonly number[] }[] = [];

    for (const keyStr of keys) {
      const numKey = Number(keyStr);
      if (!Number.isFinite(numKey) || !Number.isInteger(numKey)) {
        throw new UnmappedNumberError({
          message: `Invalid non-integer spelling table key: ${keyStr}`,
          value: NaN,
          alphabetName: "Hebrew-Z22",
        });
      }

      if (numKey < 0 || numKey >= alphSize) {
        throw new UnmappedNumberError({
          message: `Spelling table key ${numKey} is out of bounds for alphabet size ${alphSize}`,
          value: numKey,
          alphabetName: "Hebrew-Z22",
        });
      }

      const seq = tableSource[numKey];
      if (!Array.isArray(seq)) {
        throw new MatrixDimensionError({
          expectedCols: 1,
          actualCols: 0,
          message: `Spelling sequence for key ${numKey} must be an array`,
        });
      }

      if (seq.length === 0) {
        throw new VectorDimensionMismatchError({
          expectedLength: 1,
          actualLength: 0,
          message: `Spelling sequence for key ${numKey} cannot be empty`,
        });
      }

      for (let j = 0; j < seq.length; j++) {
        const item = seq[j];
        if (
          typeof item !== "number" ||
          !Number.isFinite(item) ||
          !Number.isInteger(item) ||
          item < 0 ||
          item >= alphSize
        ) {
          throw new UnmappedNumberError({
            message: `Element at index ${j} in spelling for key ${numKey} (${String(item)}) is out of bounds for alphabet size ${alphSize}`,
            value: typeof item === "number" && Number.isFinite(item) ? item : NaN,
            alphabetName: "Hebrew-Z22",
          });
        }
      }

      const frozenSeq = Object.freeze([...seq]);
      clonedTable[numKey] = frozenSeq;
      entriesList.push({ key: numKey, sequence: frozenSeq });
    }

    // Sort entries: prefer keys that match the leading letter of the sequence, then longer sequences
    entriesList.sort((a, b) => {
      const aLeads = a.key === a.sequence[0] ? 1 : 0;
      const bLeads = b.key === b.sequence[0] ? 1 : 0;
      if (aLeads !== bLeads) {
        return bLeads - aLeads;
      }
      return b.sequence.length - a.sequence.length;
    });

    this.alphabetSize = alphSize;
    this.depth = depthVal;
    this.spellingTable = Object.freeze(clonedTable);
    this.sortedEntries = Object.freeze(entriesList);

    this.config = Object.freeze({
      spellingTable: this.spellingTable,
      depth: this.depth,
      alphabetSize: this.alphabetSize,
    });
  }

  /**
   * Static factory method for fluent cipher instantiation via configuration record.
   *
   * @param config Optional cipher configuration record.
   * @returns Fresh ExpandFractalSpelling instance.
   */
  static create(config?: ExpandFractalSpellingConfig): ExpandFractalSpelling;

  /**
   * Static factory method for fluent cipher instantiation via positional parameters.
   *
   * @param spellingTable Optional spelling dictionary mapping.
   * @param depth Optional recursion depth $k \ge 1$.
   * @param alphabetSize Optional alphabet ring modulus.
   * @returns Fresh ExpandFractalSpelling instance.
   */
  static create(
    spellingTable?: Readonly<Record<number, readonly number[]>>,
    depth?: number,
    alphabetSize?: number
  ): ExpandFractalSpelling;

  /**
   * Static factory implementation handling all overloads.
   *
   * @param configOrTable Optional configuration record or spelling dictionary.
   * @param maybeDepth Optional recursion depth.
   * @param maybeAlphabetSize Optional alphabet modulus.
   * @returns Fresh ExpandFractalSpelling instance.
   *
   * @example
   * ```typescript
   * const cipher = ExpandFractalSpelling.create({ depth: 2 });
   * ```
   */
  static create(
    configOrTable?:
      | ExpandFractalSpellingConfig
      | Readonly<Record<number, readonly number[]>>,
    maybeDepth?: number,
    maybeAlphabetSize?: number
  ): ExpandFractalSpelling {
    if (configOrTable !== undefined && isConfigObject(configOrTable)) {
      return new ExpandFractalSpelling(configOrTable);
    }
    return new ExpandFractalSpelling(
      configOrTable,
      maybeDepth,
      maybeAlphabetSize
    );
  }

  /**
   * Computes the positive modular residue in Ring $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Mathematical Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * Complexity:
   * - Time Complexity: $O(1)$
   * - Space Complexity: $O(1)$
   *
   * @param n Integer value to normalize.
   * @param m Ring modulus (defaults to 22).
   * @returns Positive residue in $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * ExpandFractalSpelling.safeMod(-1, 22); // 21
   * ```
   */
  static safeMod(n: number, m = 22): number {
    return ((n % m) + m) % m;
  }

  /**
   * Computes the positive modular residue in the instance quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Mathematical Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * Complexity:
   * - Time Complexity: $O(1)$
   * - Space Complexity: $O(1)$
   *
   * @param value Integer value to reduce.
   * @param m Optional ring modulus (defaults to instance alphabetSize).
   * @returns Normalized positive residue in $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * cipher.safeMod(-1); // 21
   * ```
   */
  safeMod(value: number, m?: number): number {
    const mod = m !== undefined ? m : this.alphabetSize;
    return ((value % mod) + mod) % mod;
  }

  /**
   * Validates that an input array element is a finite integer.
   *
   * @param value Candidate scalar value.
   * @throws {UnmappedNumberError} If value is not a finite integer.
   */
  private validateElement(value: number): void {
    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      !Number.isInteger(value)
    ) {
      throw new UnmappedNumberError({
        message: `Value ${String(value)} is not a finite integer`,
        value: typeof value === "number" && Number.isFinite(value) ? value : NaN,
        alphabetName: "Hebrew-Z22",
      });
    }
  }

  /**
   * Retrieves the spelled-out name sequence for a given letter index.
   *
   * Complexity:
   * - Time Complexity: $O(1)$ lookup.
   * - Space Complexity: $O(1)$ auxiliary.
   *
   * @param letter Zero-based letter index in $[0, m - 1]$.
   * @returns Deeply frozen array of letter indices representing the spelled name.
   * @throws {UnmappedNumberError} If letter has no spelling entry.
   *
   * @example
   * ```typescript
   * const alefSpelling = cipher.getSpelling(0); // [0, 11, 16]
   * ```
   */
  getSpelling(letter: number): readonly number[] {
    this.validateElement(letter);
    const normalized = this.safeMod(letter);
    const spelling = this.spellingTable[normalized];
    if (spelling === undefined) {
      throw new UnmappedNumberError({
        message: `No spelling entry defined for character index ${normalized}`,
        value: normalized,
        alphabetName: "Hebrew-Z22",
      });
    }
    return spelling;
  }

  /**
   * Performs one single pass of Miluy plene spelling expansion:
   * $$\text{Miluy}^1(w) = \text{Concat}_{x \in w}(\text{SpellName}(x))$$
   *
   * @param vector Input character vector in Ring $\mathbb{Z}/m\mathbb{Z}$.
   * @returns Expanded numerical vector.
   */
  private expandOneLevel(vector: readonly number[]): readonly number[] {
    const result: number[] = [];
    for (let i = 0; i < vector.length; i++) {
      const charVal = vector[i]!;
      this.validateElement(charVal);
      const normalized = this.safeMod(charVal);
      const expansion = this.spellingTable[normalized];
      if (expansion === undefined) {
        throw new UnmappedNumberError({
          message: `Character index ${normalized} has no corresponding entry in spelling table`,
          value: normalized,
          alphabetName: "Hebrew-Z22",
        });
      }
      for (let j = 0; j < expansion.length; j++) {
        result.push(this.safeMod(expansion[j]!));
      }
    }
    return result;
  }

  /**
   * Inverts one single level of Miluy spelling expansion via dynamic programming segmentation.
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot K \cdot L)$ where $N$ is vector length, $K$ is key count, $L$ is sequence length.
   * - Space Complexity: $O(N)$ memoization cache.
   *
   * @param vector Expanded character vector to segment and invert.
   * @returns Contracted original character vector.
   * @throws {ConstraintUnsatisfiableError} If vector cannot be partitioned into valid spellings.
   */
  private segmentOneLevel(vector: readonly number[]): readonly number[] {
    const n = vector.length;
    if (n === 0) {
      return [];
    }

    for (let i = 0; i < n; i++) {
      this.validateElement(vector[i]!);
    }

    const memo = new Map<number, number[] | null>();
    const alphSize = this.alphabetSize;
    const entries = this.sortedEntries;

    const search = (idx: number): number[] | null => {
      if (idx === n) {
        return [];
      }
      if (memo.has(idx)) {
        return memo.get(idx)!;
      }

      for (let e = 0; e < entries.length; e++) {
        const entry = entries[e]!;
        const seq = entry.sequence;
        const len = seq.length;

        if (idx + len <= n) {
          let matches = true;
          for (let j = 0; j < len; j++) {
            const cVal = ((vector[idx + j]! % alphSize) + alphSize) % alphSize;
            const sVal = ((seq[j]! % alphSize) + alphSize) % alphSize;
            if (cVal !== sVal) {
              matches = false;
              break;
            }
          }

          if (matches) {
            const sub = search(idx + len);
            if (sub !== null) {
              const res = [entry.key, ...sub];
              memo.set(idx, res);
              return res;
            }
          }
        }
      }

      memo.set(idx, null);
      return null;
    };

    const result = search(0);
    if (result === null) {
      throw new ConstraintUnsatisfiableError({
        message: `Unable to invert fractal spelling: ciphertext sequence cannot be partitioned into valid spelling components`,
        constraintName: "MiluyInversion",
      });
    }

    return result;
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector via recursive Miluy expansion.
   *
   * Transformation Rule:
   * $$\text{Miluy}^k(w) = \text{Miluy}^1(\text{Miluy}^{k-1}(w))$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N \cdot L^k)$ where $N$ is input length, $L$ is expansion factor, $k$ is depth.
   * - Space Complexity: $O(N \cdot L^k)$ for deeply frozen output vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable numerical array of expanded ciphertext letter indices.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any character has no mapping in the spelling table or is non-integer.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt([0, 1]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    // IMPLEMENTER INSTRUCTIONS: Validate array, validate elements, expand k times, freeze result.
    if (!Array.isArray(plaintext)) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: 0,
        message: "Plaintext must be an array",
      });
    }

    if (plaintext.length === 0) {
      return Object.freeze([]);
    }

    let current: readonly number[] = plaintext;
    for (let d = 0; d < this.depth; d++) {
      current = this.expandOneLevel(current);
    }

    return Object.freeze(current);
  }

  /**
   * Decrypts a ciphertext numerical vector back into the original plaintext vector by reversing Miluy expansion.
   *
   * Inversion Rule:
   * Reverses each layer of Miluy expansion iteratively $k$ times:
   * $$\text{Plaintext} = (\text{Miluy}^{-1})^k(C)$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(k \cdot N \cdot K \cdot L)$ where $N$ is vector length and $K$ is key count.
   * - Space Complexity: $O(N)$ auxiliary allocation.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices.
   * @returns Deeply frozen immutable numerical array of recovered plaintext letter indices.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array.
   * @throws {ConstraintUnsatisfiableError} If ciphertext cannot be decomposed into valid spelled words.
   * @throws {UnmappedNumberError} If any element is non-integer or non-finite.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt(ciphertext);
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    // IMPLEMENTER INSTRUCTIONS: Validate array, validate elements, segment k times, freeze result.
    if (!Array.isArray(ciphertext)) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: 0,
        message: "Ciphertext must be an array",
      });
    }

    if (ciphertext.length === 0) {
      return Object.freeze([]);
    }

    let current: readonly number[] = ciphertext;
    for (let d = 0; d < this.depth; d++) {
      current = this.segmentOneLevel(current);
    }

    return Object.freeze(current);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot L^k)$
   * - Space Complexity: $O(N \cdot L^k)$
   *
   * @param input Numerical vector to transform.
   * @returns Fresh frozen transformed numerical array.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform([0, 1]).map(x => x % 22);
   * ```
   */
  transform(input: readonly number[]): readonly number[] {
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
   * const { ciphertext } = cipher.encryptDetailed([0, 1]);
   * ```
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
   *
   * @example
   * ```typescript
   * const { plaintext } = cipher.decryptDetailed([0, 11, 16]);
   * ```
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Retrieves the spelling entry at a specific zero-based or negative index offset in sorted key order.
   *
   * Complexity:
   * - Time Complexity: $O(1)$
   * - Space Complexity: $O(1)$
   *
   * @param index Positional index offset.
   * @returns The spelling sequence or undefined if out of range.
   *
   * @example
   * ```typescript
   * const firstSpelling = cipher.at(0);
   * const lastSpelling = cipher.at(-1);
   * ```
   */
  at(index: number): readonly number[] | undefined {
    if (typeof index !== "number" || !Number.isInteger(index)) {
      return undefined;
    }
    const keys = Object.keys(this.spellingTable)
      .map(Number)
      .sort((a, b) => a - b);
    const resolved = index < 0 ? keys.length + index : index;
    if (resolved < 0 || resolved >= keys.length) {
      return undefined;
    }
    const k = keys[resolved]!;
    return this.spellingTable[k];
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Clean diagnostic summary string.
   */
  toString(): string {
    return `ExpandFractalSpelling(depth=${this.depth}, alphabetSize=${this.alphabetSize}, tableSize=${Object.keys(this.spellingTable).length})`;
  }

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing configuration and spelling dictionary.
   */
  toJSON(): Record<string, unknown> {
    const tableClone: Record<number, number[]> = {};
    for (const [kStr, seq] of Object.entries(this.spellingTable)) {
      tableClone[Number(kStr)] = [...seq];
    }
    return {
      name: "ExpandFractalSpelling",
      depth: this.depth,
      alphabetSize: this.alphabetSize,
      tableSize: Object.keys(this.spellingTable).length,
      spellingTable: tableClone,
    };
  }

  /**
   * Generates a diagnostic ASCII matrix representation of the Miluy spelling expansions.
   *
   * Complexity:
   * - Time Complexity: $O(K + N)$
   * - Space Complexity: $O(K + N)$ string buffer.
   *
   * @param vector Optional sample vector to display mapped against expanded representations.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string {
    const keys = Object.keys(this.spellingTable)
      .map(Number)
      .sort((a, b) => a - b);
    const lines: string[] = [
      `ExpandFractalSpelling (depth=${this.depth}, alphabetSize=${this.alphabetSize}, entries=${keys.length})`,
      "Letter | Spelling Sequence",
      "-------+-----------------------------------",
    ];

    const displayCount = Math.min(keys.length, 22);
    for (let i = 0; i < displayCount; i++) {
      const k = keys[i]!;
      const seq = this.spellingTable[k]!;
      const letterCol = String(k).padStart(6, " ");
      const seqCol = `[${seq.join(", ")}]`;
      lines.push(`${letterCol} | ${seqCol}`);
    }

    if (vector && vector.length > 0) {
      lines.push("");
      lines.push("Vector Expansion Mapping:");
      lines.push("Input Vector: " + JSON.stringify(vector));
      try {
        const expanded = this.encrypt(vector);
        lines.push("Expanded Vector: " + JSON.stringify(expanded));
      } catch (err: unknown) {
        lines.push(`Expansion Error: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    return lines.join("\n");
  }

  /**
   * Native iterator yielding `[letter, spellingSequence]` pairs in ascending order.
   *
   * @returns Iterator yielding letter and spelling tuple pairs.
   */
  *[Symbol.iterator](): Iterator<[number, readonly number[]]> {
    const keys = Object.keys(this.spellingTable)
      .map(Number)
      .sort((a, b) => a - b);
    for (const k of keys) {
      yield [k, this.spellingTable[k]!];
    }
  }
}
