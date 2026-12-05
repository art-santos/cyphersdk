/**
 * @file multi-dimensional-index-reference.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/multi-dimensional-index-reference
 * @description
 * Pure functional, deterministic implementation of the Multi-Dimensional Index Reference Quad
 * (Book / Beale Cipher), operating at Step 38 of the 50-step deciphering lifecycle.
 *
 * Mathematical Foundation:
 * - Book / Beale Cipher: Numerical vectors represent pointers to words within an immutable reference corpus.
 * - Decryption Transformation: For each ciphertext integer index $w_i$, retrieves the initial character of the
 *   corresponding word in the reference corpus, mapped into the quotient ring:
 *   $$p_i = \text{Corpus}[w_i][0] \pmod m$$
 * - Encryption Transformation: For each plaintext character $p_i$, locates the index $w_i$ of a word in the
 *   corpus whose initial character matches $p_i \pmod m$:
 *   $$w_i \in \{ j \mid \text{Corpus}[j][0] \equiv p_i \pmod m \}$$
 * - Modulo Ring $\mathbb{Z}/m\mathbb{Z}$: Ring arithmetic strictly enforces non-negative residue normalization:
 *   $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
 */

import {
  MatrixDimensionError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";
import type {
  MultiDimensionalIndexConfig,
  EncryptResult,
  DecryptResult,
  MultiDimensionalIndexReferenceInterface,
} from "./multi-dimensional-index-reference.types.ts";

/**
 * Type guard validating if an unknown input matches the MultiDimensionalIndexConfig record.
 *
 * @param value Candidate value to inspect.
 * @returns True if value conforms to MultiDimensionalIndexConfig.
 */
function isConfigObject(value: unknown): value is MultiDimensionalIndexConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "corpusWords" in value
  );
}

/**
 * Validates and deeply freezes the corpus words array.
 *
 * Mathematical Invariants:
 * - Corpus must be a non-empty array of words.
 * - Each word must be a non-empty array of finite integers.
 * - Non-array, empty, or non-integer elements violate Beale cipher corpus geometry.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(W \cdot L)$ where $W$ is word count and $L$ is average word length.
 * - Space Complexity: $O(W \cdot L)$ for frozen defensive clone.
 *
 * @param corpusWords Candidate corpus words array.
 * @returns Deeply frozen immutable array of frozen word arrays.
 * @throws {MatrixDimensionError} If corpusWords is not an array or contains empty words.
 * @throws {UnmappedNumberError} If any character scalar within a word is non-finite or non-integer.
 */
function validateCorpusWords(
  corpusWords: unknown
): readonly (readonly number[])[] {
  if (!Array.isArray(corpusWords)) {
    throw new MatrixDimensionError({
      message: `Corpus words must be an array, received ${String(corpusWords)}`,
      expectedRows: 1,
      actualRows: 0,
    });
  }

  if (corpusWords.length === 0) {
    throw new MatrixDimensionError({
      message: "Corpus words cannot be empty",
      expectedRows: 1,
      actualRows: 0,
    });
  }

  const frozenWords: (readonly number[])[] = [];

  for (let i = 0; i < corpusWords.length; i++) {
    const word = corpusWords[i];
    if (!Array.isArray(word)) {
      throw new MatrixDimensionError({
        message: `Corpus word at index ${i} must be an array, received ${String(word)}`,
        expectedCols: 1,
        actualCols: 0,
      });
    }

    if (word.length === 0) {
      throw new MatrixDimensionError({
        message: `Corpus word at index ${i} is empty`,
        expectedCols: 1,
        actualCols: 0,
      });
    }

    const frozenWordChars: number[] = [];
    for (let j = 0; j < word.length; j++) {
      const charVal = word[j];
      if (
        typeof charVal !== "number" ||
        !Number.isFinite(charVal) ||
        !Number.isInteger(charVal)
      ) {
        throw new UnmappedNumberError({
          message: `Corpus word at index ${i} contains invalid element at position ${j}: ${String(charVal)}`,
          value: typeof charVal === "number" && Number.isFinite(charVal) ? charVal : 0,
          alphabetName: "CorpusWordCharacter",
        });
      }
      frozenWordChars.push(charVal);
    }
    frozenWords.push(Object.freeze(frozenWordChars));
  }

  return Object.freeze(frozenWords);
}

/**
 * Validates and extracts the quotient ring modulus parameter.
 *
 * Mathematical Invariants:
 * - Modulus $m$ must be an integer $\ge 2$.
 * - Defaults to 22 (classical Hebrew alphabet cardinality).
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$.
 * - Space Complexity: $O(1)$.
 *
 * @param modulus Candidate modulus parameter.
 * @returns Validated modulus integer >= 2.
 * @throws {InvalidModulusError} If modulus is not an integer >= 2.
 */
function validateModulus(modulus: unknown): number {
  if (modulus === undefined) {
    return 22;
  }
  if (
    typeof modulus !== "number" ||
    !Number.isFinite(modulus) ||
    !Number.isInteger(modulus) ||
    modulus < 2
  ) {
    throw new InvalidModulusError({
      message: `Modulus must be an integer >= 2, received ${String(modulus)}`,
      modulus:
        typeof modulus === "number" && Number.isFinite(modulus)
          ? modulus
          : 0,
    });
  }
  return modulus;
}

/**
 * Validates that an input numerical vector consists of valid finite integers.
 *
 * Mathematical Invariants:
 * - Input must be a valid array.
 * - Every element must be a finite integer.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(N)$ where $N$ is vector length.
 * - Space Complexity: $O(1)$.
 *
 * @param vector Candidate numerical array.
 * @param vectorName Descriptive name for error messages.
 * @returns Validated numerical array.
 * @throws {MatrixDimensionError} If input is not an array.
 * @throws {UnmappedNumberError} If any element is non-finite or non-integer.
 */
function validateVector(vector: unknown, vectorName: string): readonly number[] {
  if (!Array.isArray(vector)) {
    throw new MatrixDimensionError({
      message: `${vectorName} must be an array, received ${String(vector)}`,
      expectedRows: 1,
      actualRows: 0,
    });
  }
  for (let i = 0; i < vector.length; i++) {
    const val = vector[i];
    if (typeof val !== "number" || !Number.isFinite(val) || !Number.isInteger(val)) {
      throw new UnmappedNumberError({
        message: `${vectorName} contains invalid element at index ${i}: ${String(val)}`,
        value: typeof val === "number" && Number.isFinite(val) ? val : 0,
        alphabetName: "Hebrew-Z22",
      });
    }
  }
  return vector;
}

/**
 * Multi-Dimensional Index Reference Quad (Book / Beale Cipher).
 *
 * Encapsulates deterministic multidimensional index referencing where plaintext letters
 * are encoded as integer indices pointing to words in a reference corpus whose initial letters
 * match the plaintext character residue, and decrypted by extracting the first letter of each indexed word.
 *
 * Roundtrip Algebraic Identity:
 * $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 *
 * @example
 * ```typescript
 * import { MultiDimensionalIndexReference } from "./multi-dimensional-index-reference.ts";
 *
 * const cipher = new MultiDimensionalIndexReference({
 *   corpusWords: [[1, 2], [13, 0], [20, 5], [12, 4], [11, 3], [4, 8]],
 * });
 * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);
 * const plaintext = cipher.decrypt(ciphertext);
 * console.log(plaintext); // [1, 13, 20, 12, 11, 4]
 * ```
 */
export class MultiDimensionalIndexReference
  implements MultiDimensionalIndexReferenceInterface
{
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: MultiDimensionalIndexConfig;

  /**
   * Immutable array of corpus words.
   */
  readonly corpusWords: readonly (readonly number[])[];

  /**
   * Alphabet quotient ring modulus $m \ge 2$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Precomputed lookup map mapping canonical residue to the first matching word index.
   */
  private readonly initialToWordIndex: ReadonlyMap<number, number>;

  /**
   * Instantiates a new MultiDimensionalIndexReference instance via configuration record.
   *
   * @param config Configuration options containing corpus words and optional modulus.
   *
   * @example
   * ```typescript
   * const cipher = new MultiDimensionalIndexReference({
   *   corpusWords: [[0, 1], [1, 2]],
   *   modulus: 22,
   * });
   * ```
   */
  constructor(config: MultiDimensionalIndexConfig);

  /**
   * Instantiates a new MultiDimensionalIndexReference instance via positional parameters.
   *
   * @param corpusWords Array of corpus words.
   * @param modulus Alphabet quotient ring modulus (defaults to 22).
   *
   * @example
   * ```typescript
   * const cipher = new MultiDimensionalIndexReference([[0, 1], [1, 2]], 22);
   * ```
   */
  constructor(
    corpusWords: readonly (readonly number[])[],
    modulus?: number
  );

  /**
   * Universal constructor implementation.
   *
   * @param configOrWords Configuration record or corpus words array.
   * @param maybeModulus Optional modulus if positional parameters are passed.
   */
  constructor(
    configOrWords:
      | MultiDimensionalIndexConfig
      | readonly (readonly number[])[],
    maybeModulus?: number
  ) {
    let rawWords: unknown;
    let rawModulus: unknown;

    if (isConfigObject(configOrWords)) {
      rawWords = configOrWords.corpusWords;
      rawModulus = configOrWords.modulus;
    } else if (Array.isArray(configOrWords)) {
      rawWords = configOrWords;
      rawModulus = maybeModulus;
    } else {
      throw new MatrixDimensionError({
        message:
          "Configuration must be an object with 'corpusWords' or a corpusWords array",
        expectedRows: 1,
        actualRows: 0,
      });
    }

    const resolvedWords = validateCorpusWords(rawWords);
    const resolvedModulus = validateModulus(rawModulus);

    this.corpusWords = resolvedWords;
    this.modulus = resolvedModulus;
    this.config = Object.freeze({
      corpusWords: resolvedWords,
      modulus: resolvedModulus,
    });

    // Pre-calculate canonical initial letter index lookup map
    const map = new Map<number, number>();
    for (let i = 0; i < resolvedWords.length; i++) {
      const initialChar = resolvedWords[i]![0]!;
      const residue = ((initialChar % resolvedModulus) + resolvedModulus) % resolvedModulus;
      if (!map.has(residue)) {
        map.set(residue, i);
      }
    }
    this.initialToWordIndex = map;
  }

  /**
   * Static factory method to instantiate a new MultiDimensionalIndexReference cipher from a config record.
   *
   * Complexity:
   * - Time Complexity: $O(W \cdot L)$ where $W$ is word count and $L$ is word length.
   * - Space Complexity: $O(W \cdot L)$ for frozen corpus words and lookup table.
   *
   * @param config Configuration options record.
   * @returns Newly instantiated MultiDimensionalIndexReference instance.
   *
   * @example
   * ```typescript
   * const cipher = MultiDimensionalIndexReference.create({ corpusWords: [[0, 1]] });
   * ```
   */
  static create(config: MultiDimensionalIndexConfig): MultiDimensionalIndexReference;

  /**
   * Static factory method to instantiate a new MultiDimensionalIndexReference cipher from positional arguments.
   *
   * @param corpusWords Array of corpus words.
   * @param modulus Alphabet quotient ring modulus (defaults to 22).
   * @returns Newly instantiated MultiDimensionalIndexReference instance.
   *
   * @example
   * ```typescript
   * const cipher = MultiDimensionalIndexReference.create([[0, 1]], 22);
   * ```
   */
  static create(
    corpusWords: readonly (readonly number[])[],
    modulus?: number
  ): MultiDimensionalIndexReference;

  /**
   * Universal static factory implementation.
   *
   * @param configOrWords Configuration record or corpus words array.
   * @param maybeModulus Optional modulus if positional parameters are passed.
   * @returns Newly instantiated MultiDimensionalIndexReference instance.
   */
  static create(
    configOrWords:
      | MultiDimensionalIndexConfig
      | readonly (readonly number[])[],
    maybeModulus?: number
  ): MultiDimensionalIndexReference {
    if (isConfigObject(configOrWords)) {
      return new MultiDimensionalIndexReference(configOrWords);
    }
    return new MultiDimensionalIndexReference(configOrWords, maybeModulus);
  }

  /**
   * Reduces an integer to its canonical non-negative residue in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Static Mathematical Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * @param n Input integer (may be negative).
   * @param m Ring modulus (defaults to 22).
   * @returns Canonical residue in $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * MultiDimensionalIndexReference.safeMod(-1, 22); // 21
   * ```
   */
  static safeMod(n: number, m = 22): number {
    return ((n % m) + m) % m;
  }

  /**
   * Reduces an integer to its canonical non-negative residue in the instance quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param n Input integer (may be negative).
   * @param m Ring modulus (defaults to instance modulus).
   * @returns Canonical residue in $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * cipher.safeMod(-1); // 21
   * ```
   */
  safeMod(n: number, m?: number): number {
    const mod = m !== undefined ? m : this.modulus;
    return ((n % mod) + mod) % mod;
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector of corpus word indices.
   *
   * Transformation Rule:
   * For each plaintext letter $p_i$:
   * 1. Reduces $p_i$ to canonical residue $r_i = \text{safeMod}(p_i, m)$.
   * 2. Finds word index $w_i$ such that $\text{safeMod}(\text{Corpus}[w_i][0], m) = r_i$.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is plaintext vector length ($O(1)$ map lookup per symbol).
   * - Space Complexity: $O(N)$ for output ciphertext vector allocation.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of corpus word indices.
   * @throws {MatrixDimensionError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any element is non-finite, non-integer, or unmapped in the corpus.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt([1, 13, 20]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    validateVector(plaintext, "Plaintext");

    if (plaintext.length === 0) {
      return Object.freeze([]);
    }

    const result: number[] = new Array(plaintext.length);
    const m = this.modulus;

    for (let i = 0; i < plaintext.length; i++) {
      const p = plaintext[i]!;
      const residue = ((p % m) + m) % m;
      const wordIndex = this.initialToWordIndex.get(residue);

      if (wordIndex === undefined) {
        throw new UnmappedNumberError({
          message: `No word in corpus begins with character ${p} (canonical residue ${residue})`,
          value: p,
          alphabetName: `Hebrew-Z${m}`,
        });
      }

      result[i] = wordIndex;
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a ciphertext vector of corpus word indices back into a plaintext vector.
   *
   * Inversion Rule:
   * For each ciphertext index $w_i$:
   * $$p_i = \text{safeMod}(\text{Corpus}[w_i][0], m)$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is ciphertext length.
   * - Space Complexity: $O(N)$ for output vector allocation.
   *
   * @param ciphertext Immutable numerical array of corpus word indices.
   * @returns Deeply frozen immutable array of recovered plaintext scalars in $[0, m - 1]$.
   * @throws {MatrixDimensionError} If ciphertext is not an array.
   * @throws {UnmappedNumberError} If any index is non-integer or out of corpus bounds $[0, |\text{Corpus}| - 1]$.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt([0, 1, 2]);
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    validateVector(ciphertext, "Ciphertext");

    if (ciphertext.length === 0) {
      return Object.freeze([]);
    }

    const result: number[] = new Array(ciphertext.length);
    const corpusLen = this.corpusWords.length;
    const m = this.modulus;

    for (let i = 0; i < ciphertext.length; i++) {
      const w = ciphertext[i]!;
      if (w < 0 || w >= corpusLen) {
        throw new UnmappedNumberError({
          message: `Ciphertext index ${w} is out of bounds for corpus of length ${corpusLen}`,
          value: w,
          alphabetName: "CorpusWordIndex",
        });
      }

      const word = this.corpusWords[w]!;
      const initial = word[0]!;
      result[i] = ((initial % m) + m) % m;
    }

    return Object.freeze(result);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to transform.
   * @returns Fresh frozen transformed numerical vector.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform(plaintext).map(v => (v % 22 + 22) % 22);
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
   * const { ciphertext } = cipher.encryptDetailed([1, 2, 3]);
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
   * @param ciphertext Word index ciphertext vector.
   * @returns DecryptResult containing frozen plaintext vector.
   *
   * @example
   * ```typescript
   * const { plaintext } = cipher.decryptDetailed([0, 1, 2]);
   * ```
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Retrieves a corpus word by index with support for negative index offsets.
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Word index (negative indices count backwards from corpus length).
   * @returns Frozen word array or undefined if index is out of range.
   *
   * @example
   * ```typescript
   * cipher.at(0);  // First word in corpus
   * cipher.at(-1); // Last word in corpus
   * ```
   */
  at(index: number): readonly number[] | undefined {
    const len = this.corpusWords.length;
    const resolved = index < 0 ? len + index : index;
    if (resolved < 0 || resolved >= len) {
      return undefined;
    }
    return this.corpusWords[resolved];
  }

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "MultiDimensionalIndexReference(corpusWords=22, modulus=22)".
   */
  toString(): string {
    return `MultiDimensionalIndexReference(corpusWords=${this.corpusWords.length}, modulus=${this.modulus})`;
  }

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing deep clone of corpusWords and modulus.
   */
  toJSON(): Record<string, unknown> {
    return {
      corpusWords: this.corpusWords.map((word) => [...word]),
      modulus: this.modulus,
    };
  }

  /**
   * Generates a multi-line ASCII diagnostic table of the corpus and optional vector mapping.
   *
   * @param vector Optional vector to display mapped against corpus word indices.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string {
    const wordCount = this.corpusWords.length;
    const lines: string[] = [
      `MultiDimensionalIndexReference (words=${wordCount}, modulus=${this.modulus})`,
    ];

    if (!vector || vector.length === 0) {
      lines.push(`Total Corpus Words: ${wordCount}`);
      lines.push("No vector provided for diagnostic rendering.");
      return lines.join("\n");
    }

    lines.push(`Vector Length: ${vector.length}`);
    const headerCols = ["Index", "Value", "Mapped Word Initial", "Resolved Modulus"];
    const headerStr = headerCols.map((c, i) => (i === 2 ? c.padEnd(20, " ") : c.padEnd(10, " "))).join(" | ");
    lines.push(headerStr);
    lines.push("-".repeat(headerStr.length));

    for (let i = 0; i < vector.length; i++) {
      const val = vector[i]!;
      const word = val >= 0 && val < wordCount ? this.corpusWords[val] : undefined;
      const initial = word && word.length > 0 ? String(word[0]) : "N/A";
      const modRes =
        word && word.length > 0
          ? String(this.safeMod(word[0]!))
          : "N/A";

      const rowStr = [
        String(i).padEnd(10, " "),
        String(val).padEnd(10, " "),
        initial.padEnd(20, " "),
        modRes.padEnd(10, " "),
      ].join(" | ");
      lines.push(rowStr);
    }

    return lines.join("\n");
  }

  /**
   * Native iterator yielding corpus words $[w_0, w_1, \dots, w_{N-1}]$.
   *
   * @returns Generator yielding frozen word arrays.
   */
  *[Symbol.iterator](): Iterator<readonly number[]> {
    for (const word of this.corpusWords) {
      yield word;
    }
  }
}
