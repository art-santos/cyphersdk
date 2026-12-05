/**
 * @file expand-fractal-spelling.types.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/expand-fractal-spelling
 * @description
 * Strict TypeScript type contracts, configurations, and interfaces for the
 * Expand Fractal Spelling Quad (Miluy / Plene Spelling Expansion), operating at Step 38
 * of the 50-step deciphering lifecycle (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * - Recursive Miluy (Plene) Substitution:
 *   Each character $x$ in a character vector $w \in (\mathbb{Z}/m\mathbb{Z})^N$ is substituted
 *   by the numerical coordinate sequence of its spelled-out phonetic name:
 *   $$\text{Miluy}^1(w) = \text{Concat}_{x \in w}(\text{SpellName}(x))$$
 * - Higher Recursion Depths ($k \ge 1$):
 *   $$\text{Miluy}^k(w) = \text{Miluy}^1(\text{Miluy}^{k-1}(w))$$
 * - Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Invariants:
 *   Canonical Hebrew consonantal alphabet has modulus $m = 22$. Safe non-negative Euclidean residue
 *   reduction is strictly enforced across all operations:
 *   $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
 * - Bijective Roundtrip Algebraic Identity:
 *   $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 */

/**
 * Configuration options governing the Expand Fractal Spelling cipher (Miluy).
 */
export interface ExpandFractalSpellingConfig {
  /**
   * Phonetic spelling expansion dictionary mapping letter indices $x \in [0, m-1]$
   * to their spelled-out phonetic letter sequences $\text{SpellName}(x) \in [0, m-1]^+$.
   */
  readonly spellingTable?: Readonly<Record<number, readonly number[]>>;

  /**
   * Recursion expansion depth $k \ge 1$.
   * Represents how many recursive iterations of Miluy expansion are performed.
   *
   * @default 1
   */
  readonly depth?: number;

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
   * Immutable numerical ciphertext vector produced by recursive Miluy expansion.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Encapsulates the immutable result of a decryption operation.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector recovered by reversing recursive Miluy expansion.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public interface defining the complete functional contract of ExpandFractalSpelling.
 */
export interface ExpandFractalSpellingInterface extends Iterable<[number, readonly number[]]> {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: ExpandFractalSpellingConfig;

  /**
   * Deeply frozen spelling table mapping each letter index to its spelled-out expansion.
   */
  readonly spellingTable: Readonly<Record<number, readonly number[]>>;

  /**
   * Resolved recursion expansion depth $k \ge 1$.
   */
  readonly depth: number;

  /**
   * Order of the modular alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector via recursive Miluy expansion.
   *
   * Formula:
   * $$\text{Miluy}^k(w) = \text{Miluy}^1(\text{Miluy}^{k-1}(w))$$
   *
   * @param plaintext Immutable numerical array of plaintext letter indices in $[0, m - 1]$.
   * @returns Deeply frozen immutable numerical array of expanded ciphertext letter indices.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any character has no mapping in the spelling table or is non-integer.
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into the original plaintext vector by reversing Miluy expansion.
   *
   * Inversion:
   * Recovers original root characters by segmenting the ciphertext according to configured spelling expansions.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices.
   * @returns Deeply frozen immutable numerical array of recovered plaintext letter indices.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array.
   * @throws {ConstraintUnsatisfiableError} If ciphertext cannot be decomposed into valid spelled words.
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
   * Retrieves the spelled-out name sequence for a given letter index.
   *
   * @param letter Zero-based letter index in $[0, m - 1]$.
   * @returns Deeply frozen array of letter indices representing the spelled name.
   * @throws {UnmappedNumberError} If letter has no spelling entry.
   */
  getSpelling(letter: number): readonly number[];

  /**
   * Retrieves the spelling entry at a specific zero-based or negative index offset in sorted key order.
   *
   * @param index Positional index offset.
   * @returns The spelling sequence or undefined if out of range.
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
   * Generates a diagnostic ASCII matrix representation of the Miluy spelling expansions.
   *
   * @param vector Optional sample vector to display mapped against expanded representations.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string;

  /**
   * Native iterator yielding `[letter, spellingSequence]` pairs in ascending order.
   */
  [Symbol.iterator](): Iterator<[number, readonly number[]]>;
}
