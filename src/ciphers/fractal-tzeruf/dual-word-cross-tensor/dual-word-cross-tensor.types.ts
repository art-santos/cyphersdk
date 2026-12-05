/**
 * @file dual-word-cross-tensor.types.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/dual-word-cross-tensor
 * @description
 * Type contracts and interfaces for the Dual-Word Cross-Tensor Generator Quad,
 * operating at Step 38d of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * Constructs a 2D cross-tensor matrix canvas $M \in (\mathbb{Z}/22\mathbb{Z})^{R \times C}$
 * from two independent linguistic streams or consonant vectors $W_1 = (a_0, \dots, a_{R-1})$
 * and $W_2 = (b_0, \dots, b_{C-1})$ under modular Ring $\mathbb{Z}/22\mathbb{Z}$ operations:
 * - Addition: $M_{i,j} = ((a_i + b_j) \pmod{22} + 22) \pmod{22}$
 * - Subtraction: $M_{i,j} = ((a_i - b_j) \pmod{22} + 22) \pmod{22}$
 * - Multiplication: $M_{i,j} = ((a_i \cdot b_j) \pmod{22} + 22) \pmod{22}$
 *
 * Ring Preservation:
 * Modular residues in $\mathbb{Z}/22\mathbb{Z}$ are strictly non-negative integers in $[0..21]$.
 *
 * Complexity:
 * - Time Complexity: $O(R \times C)$ where $R = |W_1|$ and $C = |W_2|$.
 * - Space Complexity: $O(R \times C)$ deeply frozen 2D matrix allocation.
 */

/**
 * Supported modular binary operators for cross-tensor matrix generation in Ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export type MatrixOperator = "add" | "subtract" | "multiply";

/**
 * Configuration options governing dual-word cross-tensor matrix generation.
 */
export interface DualWordMatrixOptions {
  /**
   * Modular binary operator applied across character pairs $(a_i \star b_j) \pmod{22}$.
   * Defaults to `"add"`.
   */
  readonly operator?: MatrixOperator;

  /**
   * Optional custom 22-character consonant alphabet mapping glyphs to ordinals $0..21$.
   * Defaults to standard Hebrew consonantal alphabet.
   */
  readonly alphabet?: readonly string[];
}

/**
 * Deeply immutable result package representing a 2D cross-tensor matrix canvas.
 *
 * @example
 * ```typescript
 * import { generateDualWordMatrix, type DualWordMatrixResult } from "@geometry/matrix-sdk";
 *
 * const matrix3x3: DualWordMatrixResult = generateDualWordMatrix("אמת", "חסד", {
 *   operator: "add",
 * });
 * console.log(matrix3x3.dimensions); // { rows: 3, cols: 3 }
 * console.log(matrix3x3.matrix);     // [[7, 14, 3], [19, 4, 15], [6, 13, 2]]
 * console.log(matrix3x3.grandSum);   // 83
 * console.log(matrix3x3.toString()); // "DualWordMatrix(3x3, operator=add, grandSum=83)"
 * ```
 */
export interface DualWordMatrixResult {
  /**
   * Normalized 0-indexed consonant ordinals for the row vector $W_1$ in $\mathbb{Z}/22\mathbb{Z}$.
   */
  readonly word1: readonly number[];

  /**
   * Normalized 0-indexed consonant ordinals for the column vector $W_2$ in $\mathbb{Z}/22\mathbb{Z}$.
   */
  readonly word2: readonly number[];

  /**
   * 2D matrix grid dimensions (rows $\times$ columns).
   */
  readonly dimensions: {
    readonly rows: number;
    readonly cols: number;
  };

  /**
   * Deeply frozen 2D tensor matrix with dimensions $R \times C$.
   * Each element $M_{i,j} \in [0..21]$ satisfies $M_{i,j} = (a_i \star b_j) \pmod{22}$.
   */
  readonly matrix: readonly (readonly number[])[];

  /**
   * Modular operator used during matrix generation.
   */
  readonly operator: MatrixOperator;

  /**
   * Grand total arithmetic sum of all matrix elements: $\sum_{i=0}^{R-1} \sum_{j=0}^{C-1} M_{i,j}$.
   */
  readonly grandSum: number;

  /**
   * Formats the cross-tensor matrix into a canonical DevEx inspection string.
   *
   * @example
   * ```typescript
   * matrix.toString(); // "DualWordMatrix(3x3, operator=add, grandSum=83)"
   * ```
   */
  toString(): string;

  /**
   * Serializes the cross-tensor matrix into a plain JSON-compatible object.
   *
   * @example
   * ```typescript
   * matrix.toJSON();
   * // { word1: [0, 12, 21], word2: [7, 14, 3], dimensions: { rows: 3, cols: 3 }, matrix: [...], operator: "add", grandSum: 83 }
   * ```
   */
  toJSON(): Record<string, unknown>;
}

/**
 * Pure function contract for generating a 2D cross-tensor matrix from two input words.
 *
 * Mathematical Outer Product:
 * For vectors $W_1 = (a_0, \dots, a_{R-1})$ and $W_2 = (b_0, \dots, b_{C-1})$, generates:
 * $$M_{i,j} = ((a_i \star b_j) \pmod{22} + 22) \pmod{22}$$
 *
 * @param word1 First input word as string or 0-indexed consonant vector (rows).
 * @param word2 Second input word as string or 0-indexed consonant vector (columns).
 * @param options Optional configuration specifying the modular operator and alphabet.
 * @returns Deeply frozen DualWordMatrixResult.
 * @throws {MatrixDimensionError} If either word1 or word2 is empty.
 * @throws {UnmappedNumberError} If input characters or numbers cannot be mapped.
 */
export type GenerateDualWordMatrixFn = (
  word1: readonly number[] | string,
  word2: readonly number[] | string,
  options?: DualWordMatrixOptions
) => DualWordMatrixResult;

/**
 * Functional component alias type for `GenerateDualWordMatrixFn`.
 */
export type DualWordCrossTensorFn = GenerateDualWordMatrixFn;
