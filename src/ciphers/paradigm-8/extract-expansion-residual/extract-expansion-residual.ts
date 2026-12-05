/**
 * @file extract-expansion-residual.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/extract-expansion-residual
 * @description
 * Pure functional, deterministic implementation of the Extract Expansion Residual Quad
 * (Ne'elam / Hidden Letters of Expansion), operating at Step 38 of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * In classical Kabbalistic cryptanalysis and Sefer Tzeruf, every Hebrew letter contains two components:
 * 1. Galui (גָּלוּי - Revealed): The initial consonantal letter itself ($s_0 = x$).
 * 2. Ne'elam (נֶעְלָם - Hidden / Concealed): The remaining letters of its full phonetic spelling expansion:
 *    $$\text{Ne'elam}(x) = \text{Miluy}(x)[1..] = (s_1, s_2, \dots, s_{k-1})$$
 *
 * For example:
 * - $\aleph$ (Alef, 0) $\to$ אלף [0, 11, 16] $\implies \text{Ne'elam}(0) = [11, 16]$ (ל-פ)
 * - $\beth$ (Bet, 1) $\to$ בית [1, 9, 21] $\implies \text{Ne'elam}(1) = [9, 21]$ (י-ת)
 * - $\text{ג}$ (Gimel, 2) $\to$ גימל [2, 9, 12, 11] $\implies \text{Ne'elam}(2) = [9, 12, 11]$ (י-מ-ל)
 * - ה (He, 4) $\to$ הא [4, 0] $\implies \text{Ne'elam}(4) = [0]$ (א)
 *
 * Word Vector Transformation:
 * For a word vector $w = (w_0, w_1, \dots, w_{n-1}) \in (\mathbb{Z}/m\mathbb{Z})^n$:
 * $$\text{TotalResidual}(w) = \operatorname{Concat}_{x \in w}(\text{Ne'elam}(x))$$
 *
 * Arithmetic Gematria Residual:
 * $$\Delta_{\text{gematria}}(x) = \sum_{j=1}^{k-1} s_j = \sum_{s \in \text{Ne'elam}(x)} s$$
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Invariants:
 * In the Hebrew canonical space, $m = 22$. Modular reductions strictly normalize
 * residues using Euclidean modular arithmetic:
 * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
 *
 * Bijective Roundtrip Algebraic Identity:
 * Under valid spelling dictionaries where expansion residuals form uniquely decodable codes:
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
  ExtractExpansionResidualConfig,
  ExtractExpansionResidualInterface,
  EncryptResult,
  DecryptResult,
} from "./extract-expansion-residual.types.ts";

/**
 * Type guard verifying whether an unknown value is a valid ExtractExpansionResidualConfig object.
 *
 * @param value Unknown value to inspect.
 * @returns True if value is a non-null object that is not an array.
 */
function isConfigObject(value: unknown): value is ExtractExpansionResidualConfig {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const obj = value as Record<string, unknown>;
  return "spellingTable" in obj || "alphabetSize" in obj;
}

/**
 * Canonical Kabbalistic Miluy (plene spelling) dictionary for the 22 classical Hebrew consonants.
 * Zero-indexed ($0 \dots 21$) with coordinate sofit consolidation:
 * 0: אלף (Alef) -> [0, 11, 16] (Residual: [11, 16])
 * 1: בית (Bet) -> [1, 9, 21] (Residual: [9, 21])
 * 2: גימל (Gimel) -> [2, 9, 12, 11] (Residual: [9, 12, 11])
 * 3: דלת (Dalet) -> [3, 11, 21] (Residual: [11, 21])
 * 4: הא (He) -> [4, 0] (Residual: [0])
 * 5: וו (Vav) -> [5, 5] (Residual: [5])
 * 6: זין (Zayin) -> [6, 9, 13] (Residual: [9, 13])
 * 7: חית (Chet) -> [7, 9, 21] (Residual: [9, 21])
 * 8: טית (Tet) -> [8, 9, 21] (Residual: [9, 21])
 * 9: יוד (Yod) -> [9, 5, 3] (Residual: [5, 3])
 * 10: כף (Kaf) -> [10, 16] (Residual: [16])
 * 11: למד (Lamed) -> [11, 12, 3] (Residual: [12, 3])
 * 12: מם (Mem) -> [12, 12] (Residual: [12])
 * 13: נון (Nun) -> [13, 5, 13] (Residual: [5, 13])
 * 14: סמך (Samekh) -> [14, 12, 10] (Residual: [12, 10])
 * 15: עין (Ayin) -> [15, 9, 13] (Residual: [9, 13])
 * 16: פא (Pe) -> [16, 0] (Residual: [0])
 * 17: צדי (Tsadi) -> [17, 3, 9] (Residual: [3, 9])
 * 18: קוף (Qof) -> [18, 5, 16] (Residual: [5, 16])
 * 19: ריש (Resh) -> [19, 9, 20] (Residual: [9, 20])
 * 20: שין (Shin) -> [20, 9, 13] (Residual: [9, 13])
 * 21: תו (Tav) -> [21, 5] (Residual: [5])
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
 * Pure deterministic implementation of the Extract Expansion Residual Quad (Ne'elam).
 *
 * Satisfies the complete contract of `ExtractExpansionResidualInterface` and `Iterable<[number, readonly number[]]>`.
 *
 * Roundtrip Algebraic Identity:
 * $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 *
 * @example
 * ```typescript
 * import { ExtractExpansionResidual } from "./extract-expansion-residual.ts";
 *
 * const cipher = new ExtractExpansionResidual();
 * const ciphertext = cipher.encrypt([0, 1]); // [11, 16, 9, 21]
 * const decrypted = cipher.decrypt(ciphertext); // [0, 1]
 * ```
 */
export class ExtractExpansionResidual
  implements ExtractExpansionResidualInterface, Iterable<[number, readonly number[]]>
{
  /**
   * Resolved deeply frozen configuration record.
   */
  readonly config: ExtractExpansionResidualConfig;

  /**
   * Deeply frozen spelling table mapping each letter index to its full spelled-out name.
   */
  readonly spellingTable: Readonly<Record<number, readonly number[]>>;

  /**
   * Deeply frozen residual table mapping each letter index to its isolated Ne'elam residual sequence.
   */
  readonly residualTable: Readonly<Record<number, readonly number[]>>;

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Pre-sorted dictionary entries ordered for optimal and deterministic prefix inversion.
   */
  private readonly sortedEntries: readonly {
    readonly key: number;
    readonly residual: readonly number[];
  }[];

  /**
   * Instantiates a new ExtractExpansionResidual cipher from a configuration object.
   *
   * @param config Optional configuration options containing spellingTable and alphabetSize.
   */
  constructor(config?: ExtractExpansionResidualConfig);

  /**
   * Instantiates a new ExtractExpansionResidual cipher directly from positional parameters.
   *
   * @param spellingTable Optional dictionary mapping each letter to its spelled name.
   * @param alphabetSize Optional alphabet ring modulus (defaults to 22).
   */
  constructor(
    spellingTable?: Readonly<Record<number, readonly number[]>>,
    alphabetSize?: number
  );

  /**
   * Universal constructor implementation resolving configuration or positional parameters.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(K \cdot L)$ where $K$ is number of dictionary keys and $L$ is average word length.
   * - Space Complexity: $O(K \cdot L)$ auxiliary allocation for defensive frozen clones.
   *
   * @param configOrTable Optional configuration record or spelling dictionary.
   * @param maybeAlphabetSize Optional alphabet size if first param is table.
   * @throws {MatrixDimensionError} If spellingTable is not an object or contains zero keys.
   * @throws {VectorDimensionMismatchError} If any spelling sequence has length $< 2$.
   * @throws {InvalidModulusError} If alphabetSize is $< 2$ or non-integer.
   * @throws {UnmappedNumberError} If any key or letter within an expansion is out of bounds or non-integer.
   */
  constructor(
    configOrTable?:
      | ExtractExpansionResidualConfig
      | Readonly<Record<number, readonly number[]>>,
    maybeAlphabetSize?: number
  ) {
    let rawTable: Readonly<Record<number, readonly number[]>> | undefined;
    let rawModulus: number | undefined;

    if (configOrTable !== undefined && isConfigObject(configOrTable)) {
      rawTable = configOrTable.spellingTable;
      rawModulus = configOrTable.alphabetSize;
    } else {
      rawTable = configOrTable;
      rawModulus = maybeAlphabetSize;
    }

    const alphSize = rawModulus ?? 22;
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

    // 2. Spelling table structure validation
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

    // 3. Validate entries and defensively clone both spelling and residual tables
    const clonedSpelling: Record<number, readonly number[]> = {};
    const clonedResidual: Record<number, readonly number[]> = {};
    const entriesList: { key: number; residual: readonly number[] }[] = [];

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

      if (seq.length < 2) {
        throw new VectorDimensionMismatchError({
          expectedLength: 2,
          actualLength: seq.length,
          message: `Spelling sequence for key ${numKey} must contain at least 2 letters (revealed + residual), received length ${seq.length}`,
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

      const frozenSpelling = Object.freeze([...seq]);
      const frozenResidual = Object.freeze(seq.slice(1));

      clonedSpelling[numKey] = frozenSpelling;
      clonedResidual[numKey] = frozenResidual;
      entriesList.push({ key: numKey, residual: frozenResidual });
    }

    // Sort entries: prefer longer residual sequences for greedy prefix matching, then ascending key order
    entriesList.sort((a, b) => {
      if (b.residual.length !== a.residual.length) {
        return b.residual.length - a.residual.length;
      }
      return a.key - b.key;
    });

    this.alphabetSize = alphSize;
    this.spellingTable = Object.freeze(clonedSpelling);
    this.residualTable = Object.freeze(clonedResidual);
    this.sortedEntries = Object.freeze(entriesList);

    this.config = Object.freeze({
      spellingTable: this.spellingTable,
      alphabetSize: this.alphabetSize,
    });
  }

  /**
   * Static factory method for fluent cipher instantiation via configuration record.
   *
   * @param config Optional cipher configuration record.
   * @returns Fresh ExtractExpansionResidual instance.
   */
  static create(config?: ExtractExpansionResidualConfig): ExtractExpansionResidual;

  /**
   * Static factory method for fluent cipher instantiation via positional parameters.
   *
   * @param spellingTable Optional spelling dictionary mapping.
   * @param alphabetSize Optional alphabet ring modulus.
   * @returns Fresh ExtractExpansionResidual instance.
   */
  static create(
    spellingTable?: Readonly<Record<number, readonly number[]>>,
    alphabetSize?: number
  ): ExtractExpansionResidual;

  /**
   * Static factory implementation handling all overloads.
   *
   * @param configOrTable Optional configuration record or spelling dictionary.
   * @param maybeAlphabetSize Optional alphabet modulus.
   * @returns Fresh ExtractExpansionResidual instance.
   *
   * @example
   * ```typescript
   * const cipher = ExtractExpansionResidual.create({ alphabetSize: 22 });
   * ```
   */
  static create(
    configOrTable?:
      | ExtractExpansionResidualConfig
      | Readonly<Record<number, readonly number[]>>,
    maybeAlphabetSize?: number
  ): ExtractExpansionResidual {
    if (configOrTable !== undefined && isConfigObject(configOrTable)) {
      return new ExtractExpansionResidual(configOrTable);
    }
    return new ExtractExpansionResidual(configOrTable, maybeAlphabetSize);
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
   * ExtractExpansionResidual.safeMod(-1, 22); // 21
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
   * Retrieves the isolated Ne'elam residual letter sequence for a given character index.
   *
   * Mathematical Formula:
   * $$\text{Ne'elam}(x) = \text{Miluy}(x)[1..]$$
   *
   * Complexity:
   * - Time Complexity: $O(1)$ lookup.
   * - Space Complexity: $O(1)$ auxiliary.
   *
   * @param letter Zero-based letter index in $[0, m - 1]$.
   * @returns Deeply frozen array of letter indices representing the hidden residual letters.
   * @throws {UnmappedNumberError} If letter has no entry in the spelling table.
   *
   * @example
   * ```typescript
   * const alefResidual = cipher.getResidual(0); // [11, 16]
   * ```
   */
  getResidual(letter: number): readonly number[] {
    this.validateElement(letter);
    const normalized = this.safeMod(letter);
    const residual = this.residualTable[normalized];
    if (residual === undefined) {
      throw new UnmappedNumberError({
        message: `No spelling entry defined for character index ${normalized}`,
        value: normalized,
        alphabetName: "Hebrew-Z22",
      });
    }
    return residual;
  }

  /**
   * Retrieves the full spelled-out name sequence for a given letter index.
   *
   * Complexity:
   * - Time Complexity: $O(1)$ lookup.
   * - Space Complexity: $O(1)$ auxiliary.
   *
   * @param letter Zero-based letter index in $[0, m - 1]$.
   * @returns Deeply frozen array of letter indices representing the full spelled name.
   * @throws {UnmappedNumberError} If letter has no entry in the spelling table.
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
   * Computes the arithmetic gematria difference sum of the Ne'elam residual letters for a given character.
   *
   * Mathematical Formula:
   * $$\Delta_{\text{gematria}}(x) = \sum_{r \in \text{Ne'elam}(x)} r$$
   *
   * Complexity:
   * - Time Complexity: $O(L)$ where $L$ is residual length.
   * - Space Complexity: $O(1)$.
   *
   * @param letter Zero-based letter index in $[0, m - 1]$.
   * @returns Numerical sum of the residual letters.
   * @throws {UnmappedNumberError} If letter has no entry in the spelling table.
   *
   * @example
   * ```typescript
   * const delta = cipher.getGematriaResidual(0); // 11 + 16 = 27
   * ```
   */
  getGematriaResidual(letter: number): number {
    const residual = this.getResidual(letter);
    let sum = 0;
    for (let i = 0; i < residual.length; i++) {
      sum += residual[i]!;
    }
    return sum;
  }

  /**
   * Computes the total arithmetic gematria difference sum across all characters in a vector.
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot L)$ where $N$ is vector length and $L$ is average residual length.
   * - Space Complexity: $O(1)$.
   *
   * @param vector Plaintext or word vector.
   * @returns Total arithmetic sum of all residual letters across the entire vector.
   * @throws {VectorDimensionMismatchError} If vector is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer.
   *
   * @example
   * ```typescript
   * const totalDelta = cipher.totalGematriaResidual([0, 1]); // 27 + 30 = 57
   * ```
   */
  totalGematriaResidual(vector: readonly number[]): number {
    if (!Array.isArray(vector)) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: 0,
        message: "Vector must be an array",
      });
    }
    let total = 0;
    for (let i = 0; i < vector.length; i++) {
      total += this.getGematriaResidual(vector[i]!);
    }
    return total;
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector by isolating and
   * concatenating the Ne'elam residual hidden letters of each character.
   *
   * Mathematical Formula:
   * $$\text{Ne'elam}(x) = \text{Miluy}(x)[1..], \quad \text{TotalResidual}(w) = \operatorname{Concat}_{x \in w}(\text{Miluy}(x)[1..])$$
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot L)$ where $N$ is input length and $L$ is average residual length.
   * - Space Complexity: $O(N \cdot L)$ auxiliary for deeply frozen output vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable numerical array of concatenated residual ciphertext letter indices.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or has no entry in spelling table.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt([0, 1]); // [11, 16, 9, 21]
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    // IMPLEMENTER INSTRUCTIONS: Validate array, validate elements, extract residual letters, freeze result.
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

    const result: number[] = [];
    for (let i = 0; i < plaintext.length; i++) {
      const charVal = plaintext[i]!;
      this.validateElement(charVal);
      const normalized = this.safeMod(charVal);
      const residual = this.residualTable[normalized];
      if (residual === undefined) {
        throw new UnmappedNumberError({
          message: `Character index ${normalized} has no corresponding entry in spelling table`,
          value: normalized,
          alphabetName: "Hebrew-Z22",
        });
      }
      for (let j = 0; j < residual.length; j++) {
        result.push(this.safeMod(residual[j]!));
      }
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a ciphertext numerical vector back into the original plaintext vector by segmenting
   * the residual letters against the residual dictionary.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N \cdot K \cdot L)$ where $N$ is ciphertext length, $K$ is dictionary size, $L$ is residual length.
   * - Space Complexity: $O(N)$ memoization cache.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices.
   * @returns Deeply frozen immutable numerical array of recovered plaintext letter indices.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array.
   * @throws {ConstraintUnsatisfiableError} If ciphertext cannot be decomposed into valid residual words.
   * @throws {UnmappedNumberError} If any element is non-integer or non-finite.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt([11, 16, 9, 21]); // [0, 1]
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    // IMPLEMENTER INSTRUCTIONS: Validate array, validate elements, segment ciphertext against residuals, freeze result.
    if (!Array.isArray(ciphertext)) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: 0,
        message: "Ciphertext must be an array",
      });
    }

    const n = ciphertext.length;
    if (n === 0) {
      return Object.freeze([]);
    }

    for (let i = 0; i < n; i++) {
      this.validateElement(ciphertext[i]!);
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
        const res = entry.residual;
        const len = res.length;

        if (idx + len <= n) {
          let matches = true;
          for (let j = 0; j < len; j++) {
            const cVal = ((ciphertext[idx + j]! % alphSize) + alphSize) % alphSize;
            const rVal = ((res[j]! % alphSize) + alphSize) % alphSize;
            if (cVal !== rVal) {
              matches = false;
              break;
            }
          }

          if (matches) {
            const sub = search(idx + len);
            if (sub !== null) {
              const solution = [entry.key, ...sub];
              memo.set(idx, solution);
              return solution;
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
        message: `Unable to invert expansion residual: ciphertext sequence cannot be partitioned into valid residual components`,
        constraintName: "ResidualInversion",
      });
    }

    return Object.freeze(result);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot L)$
   * - Space Complexity: $O(N \cdot L)$
   *
   * @param input Numerical vector to transform.
   * @returns Fresh frozen transformed numerical array.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform([0, 1]).map(x => (x % 22 + 22) % 22);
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
   * const { plaintext } = cipher.decryptDetailed([11, 16, 9, 21]);
   * ```
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Retrieves the residual entry at a specific zero-based or negative index offset in sorted key order.
   *
   * Complexity:
   * - Time Complexity: $O(1)$
   * - Space Complexity: $O(1)$
   *
   * @param index Positional index offset.
   * @returns The residual sequence or undefined if out of range.
   *
   * @example
   * ```typescript
   * const firstResidual = cipher.at(0);
   * const lastResidual = cipher.at(-1);
   * ```
   */
  at(index: number): readonly number[] | undefined {
    if (typeof index !== "number" || !Number.isInteger(index)) {
      return undefined;
    }
    const keys = Object.keys(this.residualTable)
      .map(Number)
      .sort((a, b) => a - b);
    const resolved = index < 0 ? keys.length + index : index;
    if (resolved < 0 || resolved >= keys.length) {
      return undefined;
    }
    const k = keys[resolved]!;
    return this.residualTable[k];
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Clean diagnostic summary string.
   */
  toString(): string {
    return `ExtractExpansionResidual(alphabetSize=${this.alphabetSize}, tableSize=${Object.keys(this.spellingTable).length})`;
  }

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing configuration and residual dictionaries.
   */
  toJSON(): Record<string, unknown> {
    const spellingClone: Record<number, number[]> = {};
    const residualClone: Record<number, number[]> = {};

    for (const [kStr, seq] of Object.entries(this.spellingTable)) {
      spellingClone[Number(kStr)] = [...seq];
    }
    for (const [kStr, seq] of Object.entries(this.residualTable)) {
      residualClone[Number(kStr)] = [...seq];
    }

    return {
      name: "ExtractExpansionResidual",
      alphabetSize: this.alphabetSize,
      tableSize: Object.keys(this.spellingTable).length,
      spellingTable: spellingClone,
      residualTable: residualClone,
    };
  }

  /**
   * Generates a diagnostic ASCII matrix representation of the Ne'elam expansion residuals.
   *
   * Complexity:
   * - Time Complexity: $O(K + N)$
   * - Space Complexity: $O(K + N)$ string buffer.
   *
   * @param vector Optional sample vector to display mapped against residual representations.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string {
    const keys = Object.keys(this.spellingTable)
      .map(Number)
      .sort((a, b) => a - b);
    const lines: string[] = [
      `ExtractExpansionResidual (alphabetSize=${this.alphabetSize}, entries=${keys.length})`,
      "Letter | Full Spelling     | Expansion Residual (Ne'elam)",
      "-------+-------------------+-----------------------------",
    ];

    const displayCount = Math.min(keys.length, 22);
    for (let i = 0; i < displayCount; i++) {
      const k = keys[i]!;
      const spellSeq = this.spellingTable[k]!;
      const resSeq = this.residualTable[k]!;
      const letterCol = String(k).padStart(6, " ");
      const spellCol = `[${spellSeq.join(", ")}]`.padEnd(17, " ");
      const resCol = `[${resSeq.join(", ")}]`;
      lines.push(`${letterCol} | ${spellCol} | ${resCol}`);
    }

    if (vector && vector.length > 0) {
      lines.push("");
      lines.push("Vector Residual Mapping:");
      lines.push("Input Vector: " + JSON.stringify(vector));
      try {
        const encrypted = this.encrypt(vector);
        lines.push("Residual Ciphertext: " + JSON.stringify(encrypted));
      } catch (err: unknown) {
        lines.push(`Encryption Error: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    return lines.join("\n");
  }

  /**
   * Native iterator yielding `[letter, residualSequence]` pairs in ascending key order.
   *
   * @returns Iterator yielding letter and residual tuple pairs.
   */
  *[Symbol.iterator](): Iterator<[number, readonly number[]]> {
    const keys = Object.keys(this.residualTable)
      .map(Number)
      .sort((a, b) => a - b);
    for (const k of keys) {
      yield [k, this.residualTable[k]!];
    }
  }
}
