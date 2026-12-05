/**
 * @file to-modulo-9-chambers.types.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/to-modulo-9-chambers
 * @description
 * Strict TypeScript type contracts, configurations, and interfaces for the
 * Modulo-9 Chamber Equivalence Quad (Aiq Beker / Cipher of the Nine Chambers),
 * operating at Step 38 of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * - Aiq Beker (Kabbalistic Cipher of the Nine Chambers):
 *   Partitions the alphabet into 9 equivalence chambers according to modular digital root
 *   equivalence modulo 9.
 * - Primary Transformation Formula:
 *   $$\text{Chamber}(v) = ((v - 1) \pmod 9) + 1 \in [1..9]$$
 * - Tier Grouping:
 *   Tier 1: Units ($1 \dots 9$)
 *   Tier 2: Tens ($10 \dots 90$)
 *   Tier 3: Hundreds ($100 \dots 900$)
 * - Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Safe Arithmetic:
 *   $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
 * - Roundtrip Algebraic Identity:
 *   $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 */

/**
 * Result representing the chamber assignment and tier hierarchy for a character or numerical value.
 */
export interface ChamberResult {
  /**
   * Chamber index in the range $[1..9]$.
   */
  readonly chamberIndex: number;

  /**
   * Tier level within the chamber:
   * 1 = Units ($1 \dots 9$),
   * 2 = Tens ($10 \dots 90$),
   * 3 = Hundreds ($100 \dots 900$).
   */
  readonly tier: number;
}

/**
 * Configuration options governing the Modulo-9 Chamber Equivalence cipher (Aiq Beker).
 */
export interface ToModulo9ChambersConfig {
  /**
   * Optional custom numerical values table mapping letter indices to positive gematria/ordinal values.
   * If omitted, canonical Hebrew gematria valuations are used.
   */
  readonly valuesTable?: Readonly<Record<number, number>>;

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ ($m \ge 2$).
   * Defaults to 22 for classical Hebrew consonantal alphabet.
   *
   * @default 22
   */
  readonly alphabetSize?: number;

  /**
   * Within-chamber cyclic shift offset for substitution transformations.
   * Defaults to 1 (advancing each letter to the next tier in its chamber).
   *
   * @default 1
   */
  readonly shift?: number;
}

/**
 * Encapsulates the immutable result of an encryption operation.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector transformed via within-chamber cyclic substitution.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Encapsulates the immutable result of a decryption operation.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector recovered via within-chamber cyclic substitution inversion.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public interface defining the complete functional contract of ToModulo9Chambers.
 */
export interface ToModulo9ChambersInterface extends Iterable<number> {
  /**
   * Immutable snapshot of the resolved configuration record.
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
   * Immutable numerical values table mapping letter indices to gematria/ordinal values.
   */
  readonly valuesTable: Readonly<Record<number, number>>;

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
   */
  encrypt(plaintext: readonly number[]): readonly number[];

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
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to transform.
   * @returns Fresh deeply frozen transformed numerical array.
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
   * Retrieves the chamber assignment and tier level for a letter index.
   *
   * @param letter Letter index in $[0, m - 1]$.
   * @returns ChamberResult containing chamberIndex ($1 \dots 9$) and tier ($1 \dots 3$).
   * @throws {UnmappedNumberError} If letter index is invalid or unmapped.
   */
  getChamber(letter: number): ChamberResult;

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
  toChamber(letterOrValue: number): ChamberResult;

  /**
   * Retrieves all letter indices belonging to the specified chamber index ($1 \dots 9$).
   *
   * @param chamberIndex Chamber index in $[1..9]$.
   * @returns Deeply frozen array of letter indices in that chamber.
   * @throws {UnmappedNumberError} If chamberIndex is out of $[1..9]$ range.
   */
  getChamberLetters(chamberIndex: number): readonly number[];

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
   * Retrieves the substitution for the alphabet character at the specified index, supporting negative indices.
   *
   * @param index Zero-based or negative index offset.
   * @returns Transformed residue or undefined if out of range.
   */
  at(index: number): number | undefined;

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
   * Generates a diagnostic ASCII matrix representation of the Nine Chambers partitioning.
   *
   * @param vector Optional vector to display alongside chamber assignments.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string;

  /**
   * Native iterator yielding each alphabet character's substitution sequentially for $j \in [0, m - 1]$.
   */
  [Symbol.iterator](): Iterator<number>;
}
