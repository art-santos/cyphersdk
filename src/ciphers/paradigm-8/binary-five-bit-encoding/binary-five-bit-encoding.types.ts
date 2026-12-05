/**
 * @file binary-five-bit-encoding.types.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/binary-five-bit-encoding
 * @description
 * Strict TypeScript type contracts and interfaces for the Binary Five Bit Encoding Quad
 * (Bacon's Cipher), operating at Step 38 of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Invariants:
 * - Alphabet Space: Modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$, maximum $m \le 32 = 2^5$).
 * - 5-Bit Transformation: $p_i \in [0, m - 1] \leftrightarrow (b_4, b_3, b_2, b_1, b_0) \in \{0, 1\}^5$,
 *   where $p_i = \sum_{j=0}^{4} b_j \cdot 2^j$ ($b_4$ is MSB, $b_0$ is LSB).
 * - Steganographic Symbol Substitution: $0 \mapsto \text{zeroSymbol}$, $1 \mapsto \text{oneSymbol}$.
 * - Ring $\mathbb{Z}/m\mathbb{Z}$ Safe Residue Reduction: $\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$.
 * - Algebraic Identity: $\text{decrypt}(\text{encrypt}(P)) \equiv P$ for all $P \in (\mathbb{Z}/m\mathbb{Z})^N$.
 */

/**
 * Configuration options governing the Binary Five Bit Encoding cipher (Bacon's Cipher).
 */
export interface BinaryFiveBitConfig {
  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ ($2 \le m \le 32$).
   * Defaults to 22 for classical Hebrew consonantal alphabet.
   *
   * @default 22
   */
  readonly alphabetSize?: number;

  /**
   * Numerical scalar symbol representing binary bit 0.
   *
   * @default 0
   */
  readonly zeroSymbol?: number;

  /**
   * Numerical scalar symbol representing binary bit 1.
   *
   * @default 1
   */
  readonly oneSymbol?: number;
}

/**
 * Encapsulates the immutable result of an encryption operation.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector composed of serialized 5-bit symbols.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Encapsulates the immutable result of a decryption operation.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector recovered from 5-bit symbol blocks.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete functional contract of BinaryFiveBitEncoding.
 */
export interface BinaryFiveBitEncodingInterface
  extends Iterable<readonly number[]> {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: BinaryFiveBitConfig;

  /**
   * Alphabet size / ring modulus $m$ ($2 \le m \le 32$).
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
   * Number of binary bits per character (fixed invariant = 5).
   */
  readonly bitsPerChar: number;

  /**
   * Encrypts a plaintext numerical vector into a linearized 5-bit symbol vector.
   *
   * Mathematical Transformation:
   * Each scalar $p_i \in \mathbb{Z}/m\mathbb{Z}$ is decomposed into its 5-bit binary representation:
   * $$p_i = b_4 \cdot 2^4 + b_3 \cdot 2^3 + b_2 \cdot 2^2 + b_1 \cdot 2^1 + b_0 \cdot 2^0$$
   * Each bit $b_j$ is emitted as $\text{oneSymbol}$ if $b_j = 1$ else $\text{zeroSymbol}$.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is plaintext vector length.
   * - Space Complexity: $O(5N)$ auxiliary allocation for the serialized ciphertext symbol vector.
   *
   * @param plaintext Immutable numerical array of plaintext character indices.
   * @returns Deeply frozen immutable array of ciphertext symbols.
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext vector of 5-bit symbols back into plaintext character scalars.
   *
   * Mathematical Inversion:
   * Groups symbols into consecutive quintuplets $(s_4, s_3, s_2, s_1, s_0)$,
   * maps each symbol back to binary bit $\{0, 1\}$, and reconstructs scalar:
   * $$p_i = \sum_{j=0}^{4} b_j \cdot 2^j$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is ciphertext vector length.
   * - Space Complexity: $O(N / 5)$ auxiliary allocation for recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of ciphertext symbols (length must be multiple of 5).
   * @returns Deeply frozen immutable array of recovered plaintext character scalars.
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to transform.
   * @returns Fresh frozen transformed numerical vector.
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
   * @param ciphertext Serialized ciphertext symbol vector.
   * @returns DecryptResult containing frozen plaintext vector.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult;

  /**
   * Encodes a single character scalar into its 5-bit binary symbol representation.
   *
   * @param char Character scalar to encode.
   * @returns Deeply frozen 5-element array of symbols.
   */
  encodeCharacter(char: number): readonly number[];

  /**
   * Decodes a 5-element binary symbol block back into a single character scalar.
   *
   * @param bits 5-element array of binary symbols.
   * @returns Recovered character scalar in $[0, m - 1]$.
   */
  decodeCharacter(bits: readonly number[]): number;

  /**
   * Reduces an integer to its canonical non-negative residue in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * @param n Input integer (may be negative).
   * @param m Ring modulus (defaults to instance alphabetSize).
   * @returns Positive residue in $[0, m - 1]$.
   */
  safeMod(n: number, m?: number): number;

  /**
   * Retrieves the 5-bit codeword for character index with support for negative index offsets.
   *
   * @param index Character index (negative indices count backwards from alphabetSize).
   * @returns Frozen 5-bit symbol array or undefined if out of range.
   */
  at(index: number): readonly number[] | undefined;

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "BinaryFiveBitEncoding(alphabetSize=22, zeroSymbol=0, oneSymbol=1)".
   */
  toString(): string;

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, zeroSymbol, oneSymbol, and bitsPerChar.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII table representation of the 5-bit encoding table.
   *
   * @param vector Optional vector to display mapped against 5-bit patterns.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string;

  /**
   * Native iterator over alphabet codewords from 0 to alphabetSize - 1.
   */
  [Symbol.iterator](): Iterator<readonly number[]>;
}
