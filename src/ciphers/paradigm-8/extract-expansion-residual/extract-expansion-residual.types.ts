/**
 * @file extract-expansion-residual.types.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/extract-expansion-residual
 * @description
 * Strict TypeScript type contracts, configurations, and interfaces for the
 * Extract Expansion Residual Quad (Ne'elam / Hidden Letters of Expansion), operating at Step 38
 * of the 50-step deciphering lifecycle (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Invariants:
 * - Miluy Full Spelling Expansion:
 *   For each character $x \in \mathbb{Z}/m\mathbb{Z}$, let $\text{Miluy}(x) = (s_0, s_1, \dots, s_{k-1})$
 *   be its full spelled-out phonetic representation where $s_0 = x$ represents the revealed character (galui).
 * - Ne'elam (Concealed Letters of Expansion) Transformation:
 *   The residual hidden letters are isolated by discarding the initial root letter:
 *   $$\text{Ne'elam}(x) = \text{Miluy}(x)[1..] = (s_1, s_2, \dots, s_{k-1})$$
 * - Word Expansion Residual:
 *   For a word vector $w = (w_0, w_1, \dots, w_{n-1}) \in (\mathbb{Z}/m\mathbb{Z})^n$:
 *   $$\text{TotalResidual}(w) = \operatorname{Concat}_{x \in w}(\text{Ne'elam}(x)) = \operatorname{Concat}_{x \in w}(\text{Miluy}(x)[1..])$$
 * - Arithmetic Gematria Residual:
 *   The numerical gematria difference between the full expansion and the root character:
 *   $$\Delta_{\text{gematria}}(x) = \sum_{j=1}^{k-1} s_j = \sum_{j=0}^{k-1} s_j - s_0$$
 * - Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Safe Arithmetic:
 *   $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
 * - Roundtrip Reversibility (Algebraic Identity):
 *   Under uniquely decodable residual dictionaries:
 *   $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 */

/**
 * Configuration options governing the Extract Expansion Residual cipher (Ne'elam).
 */
export interface ExtractExpansionResidualConfig {
  /**
   * Phonetic spelling expansion dictionary mapping each letter index $x \in [0, m-1]$
   * to its spelled-out phonetic letter sequence $\text{Miluy}(x) \in [0, m-1]^+$.
   * Each expansion must contain at least 2 characters ($s_0$ as root, $s_1 \dots s_{k-1}$ as residual).
   */
  readonly spellingTable?: Readonly<Record<number, readonly number[]>>;

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ ($m \ge 2$).
   * Defaults to 22 for the classical Hebrew consonantal alphabet.
   *
   * @default 22
   */
  readonly alphabetSize?: number;
}

/**
 * Encapsulates the immutable result of an encryption operation.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector produced by concatenating the concealed
   * Ne'elam residual letters of each input character.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Encapsulates the immutable result of a decryption operation.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector recovered by decomposing the Ne'elam
   * residual ciphertext back into its root character indices.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public interface defining the complete functional contract of ExtractExpansionResidual.
 */
export interface ExtractExpansionResidualInterface extends Iterable<[number, readonly number[]]> {
  /**
   * Immutable snapshot of the resolved configuration record.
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
   * Order of the modular alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector by isolating and
   * concatenating the Ne'elam residual hidden letters of each character.
   *
   * Formula:
   * $$\text{Ne'elam}(x) = \text{Miluy}(x)[1..], \quad \text{TotalResidual}(w) = \operatorname{Concat}_{x \in w}(\text{Miluy}(x)[1..])$$
   *
   * @param plaintext Immutable numerical array of plaintext letter indices in $[0, m - 1]$.
   * @returns Deeply frozen immutable numerical array of concatenated residual ciphertext letter indices.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or has no entry in the spelling table.
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into the original plaintext vector by segmenting
   * the residual letters against the residual dictionary.
   *
   * Inversion:
   * Recovers original root characters by matching ciphertext slices against configured Ne'elam residuals.
   *
   * @param ciphertext Immutable numerical array of ciphertext residual letter indices.
   * @returns Deeply frozen immutable numerical array of recovered plaintext letter indices.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array.
   * @throws {ConstraintUnsatisfiableError} If ciphertext cannot be decomposed into valid residual words.
   * @throws {UnmappedNumberError} If any element is non-integer or non-finite.
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to transform.
   * @returns Fresh frozen transformed numerical array.
   */
  transform(input: readonly number[]): readonly number[];

  /**
   * Encrypts plaintext and encapsulates the result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext vector.
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult;

  /**
   * Decrypts ciphertext and encapsulates the result in a `DecryptResult` contract.
   *
   * @param ciphertext Ciphertext numerical vector.
   * @returns DecryptResult containing frozen plaintext vector.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult;

  /**
   * Retrieves the isolated Ne'elam residual letter sequence for a given character index.
   *
   * Formula:
   * $$\text{Ne'elam}(x) = \text{Miluy}(x)[1..]$$
   *
   * @param letter Zero-based letter index in $[0, m - 1]$.
   * @returns Deeply frozen array of letter indices representing the hidden residual letters.
   * @throws {UnmappedNumberError} If letter has no entry in the spelling table.
   */
  getResidual(letter: number): readonly number[];

  /**
   * Retrieves the full spelled-out name sequence for a given letter index.
   *
   * @param letter Zero-based letter index in $[0, m - 1]$.
   * @returns Deeply frozen array of letter indices representing the full spelled name.
   * @throws {UnmappedNumberError} If letter has no entry in the spelling table.
   */
  getSpelling(letter: number): readonly number[];

  /**
   * Computes the arithmetic gematria difference sum of the Ne'elam residual letters for a given character.
   *
   * Formula:
   * $$\Delta_{\text{gematria}}(x) = \sum_{r \in \text{Ne'elam}(x)} r$$
   *
   * @param letter Zero-based letter index in $[0, m - 1]$.
   * @returns Numerical sum of the residual letters.
   * @throws {UnmappedNumberError} If letter has no entry in the spelling table.
   */
  getGematriaResidual(letter: number): number;

  /**
   * Computes the total arithmetic gematria difference sum across all characters in a vector.
   *
   * @param vector Plaintext or word vector.
   * @returns Total arithmetic sum of all residual letters across the entire vector.
   */
  totalGematriaResidual(vector: readonly number[]): number;

  /**
   * Reduces an integer to its canonical non-negative residue in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * @param n Input integer (may be negative).
   * @param m Optional ring modulus (defaults to instance alphabetSize).
   * @returns Positive residue in $[0, m - 1]$.
   */
  safeMod(n: number, m?: number): number;

  /**
   * Retrieves the residual entry at a specific zero-based or negative index offset in sorted key order.
   *
   * @param index Positional index offset.
   * @returns The residual sequence or undefined if out of range.
   */
  at(index: number): readonly number[] | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Clean diagnostic summary string.
   */
  toString(): string;

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing configuration state.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII matrix representation of the Ne'elam expansion residuals.
   *
   * @param vector Optional sample vector to display mapped against residual representations.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string;

  /**
   * Native iterator yielding `[letter, residualSequence]` pairs in ascending key order.
   */
  [Symbol.iterator](): Iterator<[number, readonly number[]]>;
}
