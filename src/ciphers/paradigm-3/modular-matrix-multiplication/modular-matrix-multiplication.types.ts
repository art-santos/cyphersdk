import {
  MatrixDimensionError,
  SingularMatrixError,
} from "../../../domain/errors/index.ts";

export { MatrixDimensionError, SingularMatrixError };

/**
 * Immutable two-dimensional numerical matrix representing a linear block cipher transformation.
 * Typically square $n \times n$ where $n \ge 1$.
 */
export type Matrix2D = readonly (readonly number[])[];

/**
 * Configuration options governing modular matrix multiplication block ciphers (Hill Cipher).
 */
export interface HillCipherOptions {
  /**
   * Order $m$ of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   * Defaults to 22 (the order of standard Hebrew alphabet).
   *
   * @default 22
   */
  readonly modulus?: number;

  /**
   * Optional affine displacement bias vector $\mathbf{b} \in (\mathbb{Z}/m\mathbb{Z})^n$.
   * When provided, affine encryption evaluates $\mathbf{c} \equiv (\mathbf{p} \cdot K + \mathbf{b}) \pmod m$
   * and decryption evaluates $\mathbf{p} \equiv ((\mathbf{c} - \mathbf{b}) \cdot K^{-1}) \pmod m$.
   */
  readonly bias?: readonly number[];

  /**
   * Residue scalar used to pad trailing elements when the input vector length
   * is not an exact multiple of the block dimension $n$.
   *
   * @default 0
   */
  readonly padValue?: number;

  /**
   * Custom alphabet character array mapping ring residues $0 \dots m-1$.
   * When omitted and modulus is 22, defaults to standard 22-letter Hebrew alphabet.
   */
  readonly alphabet?: readonly string[];
}

/**
 * Public domain contract for the Modular Matrix Multiplication Block Cipher (Hill Cipher).
 *
 * Models Lester S. Hill's linear matrix cipher (1929) over the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
 * Encrypts and decrypts blocks of size $n$ via matrix multiplication:
 * - $\mathbf{c} \equiv (\mathbf{p} \cdot K + \mathbf{b}) \pmod m$
 * - $\mathbf{p} \equiv ((\mathbf{c} - \mathbf{b}) \cdot K^{-1}) \pmod m$
 *
 * Invertibility Invariant:
 * The key matrix $K \in \mathcal{M}_{n \times n}(\mathbb{Z}/m\mathbb{Z})$ is invertible if and only if
 * $\gcd(\det(K), m) = 1$. If non-invertible, cipher initialization throws {@link SingularMatrixError}.
 *
 * Iterable Ergonomics:
 * Iterating over `HillCipherInterface` directly yields each row of the key matrix (`for (const row of cipher)`).
 */
export interface HillCipherInterface extends Iterable<readonly number[]> {
  /** The immutable square $n \times n$ key matrix $K$. */
  readonly keyMatrix: Matrix2D;

  /** Dimension $n$ of the square key matrix ($n \times n$). */
  readonly dimension: number;

  /** Modulus $m$ of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$. */
  readonly modulus: number;

  /**
   * Exact scalar determinant $\det(K) \pmod m$ reduced to the canonical residue class $[0 \dots m-1]$.
   */
  readonly determinant: number;

  /**
   * Deeply frozen modular multiplicative inverse matrix $K^{-1} \pmod m$ satisfying
   * $(K \cdot K^{-1}) \equiv I_n \pmod m$.
   */
  readonly inverseMatrix: Matrix2D;

  /**
   * Optional affine displacement bias vector $\mathbf{b} \in (\mathbb{Z}/m\mathbb{Z})^n$.
   */
  readonly bias?: readonly number[];

  /**
   * Encrypts plaintext string into Hill ciphertext by mapping characters to residues,
   * chunking into blocks of size $n$, multiplying by key matrix $K$, and mapping back to characters.
   *
   * @param input Plaintext string to encipher.
   * @returns Ciphertext string.
   *
   * @example
   * ```typescript
   * const cipher = new HillCipher([[3, 2], [7, 5]], { modulus: 22 });
   * const ciphertext = cipher.encrypt("בראשית");
   * ```
   */
  encrypt(input: string): string;

  /**
   * Decrypts Hill ciphertext string back into plaintext by applying inverse key matrix $K^{-1} \pmod m$.
   *
   * @param input Ciphertext string to decipher.
   * @returns Decrypted plaintext string.
   *
   * @example
   * ```typescript
   * const cipher = new HillCipher([[3, 2], [7, 5]], { modulus: 22 });
   * const plaintext = cipher.decrypt(ciphertext);
   * ```
   */
  decrypt(input: string): string;

  /**
   * Encrypts a single $n$-element numerical vector block $\mathbf{p}$ via $(\mathbf{p} \cdot K + \mathbf{b}) \pmod m$.
   *
   * @param vector Input block vector of length $n$ (or shorter, padded with `padValue`).
   * @returns Deeply frozen transformed ciphertext vector block of length $n$.
   *
   * @example
   * ```typescript
   * const cipher = new HillCipher([[3, 2], [7, 5]], { modulus: 22 });
   * const encBlock = cipher.encryptBlock([1, 19]);
   * ```
   */
  encryptBlock(vector: readonly number[]): readonly number[];

  /**
   * Decrypts a single $n$-element numerical ciphertext vector block $\mathbf{c}$ via $((\mathbf{c} - \mathbf{b}) \cdot K^{-1}) \pmod m$.
   *
   * @param vector Input ciphertext block vector of length $n$.
   * @returns Deeply frozen transformed plaintext vector block of length $n$.
   *
   * @example
   * ```typescript
   * const cipher = new HillCipher([[3, 2], [7, 5]], { modulus: 22 });
   * const decBlock = cipher.decryptBlock([4, 9]);
   * ```
   */
  decryptBlock(vector: readonly number[]): readonly number[];

  /**
   * Encrypts an arbitrary-length numerical vector by partitioning into $n$-element blocks,
   * padding the final block if needed, and multiplying each block by $K \pmod m$.
   *
   * @param input Arbitrary-length array of numerical ring residues.
   * @returns Deeply frozen array of encrypted residues.
   *
   * @example
   * ```typescript
   * const cipher = new HillCipher([[3, 2], [7, 5]], { modulus: 22 });
   * const encVec = cipher.encryptVector([1, 19, 0, 20]);
   * ```
   */
  encryptVector(input: readonly number[]): readonly number[];

  /**
   * Decrypts an arbitrary-length numerical ciphertext vector by partitioning into $n$-element blocks
   * and multiplying each block by $K^{-1} \pmod m$.
   *
   * @param input Array of ciphertext residues.
   * @returns Deeply frozen array of decrypted plaintext residues.
   *
   * @example
   * ```typescript
   * const cipher = new HillCipher([[3, 2], [7, 5]], { modulus: 22 });
   * const decVec = cipher.decryptVector(encVec);
   * ```
   */
  decryptVector(input: readonly number[]): readonly number[];

  /**
   * Renders the key matrix as an aligned multiline ASCII representation.
   *
   * @returns Formatted ASCII matrix string.
   *
   * @example
   * ```typescript
   * console.log(cipher.renderMatrix());
   * ```
   */
  renderMatrix(): string;

  /**
   * Formats a concise diagnostic summary of the cipher configuration.
   *
   * @returns Diagnostic summary string e.g. "HillCipher(dim=2x2, det=1, modulus=22, invertible=true)".
   */
  toString(): string;

  /**
   * Serializes cipher state and matrices to a plain JSON-compatible object.
   *
   * @returns Deeply frozen plain object representation.
   */
  toJSON(): Record<string, unknown>;
}
