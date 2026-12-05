/**
 * @file chiral-boustrophedon-weave.types.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/chiral-boustrophedon-weave
 * @description
 * Type contracts and interfaces for the Chiral Boustrophedon Weave Quad,
 * operating at Step 38h of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * In ancient Semitic epigraphy and the formation of the 72 Names of God (Shem HaMephorash),
 * alternating tiers or verses were inscribed "boustrophedon" ("as the ox plows") to neutralize
 * unidirectional spatial bias and produce chiral symmetry loops.
 *
 * Alternating Reflection Formula (Rows):
 * For matrix $M \in \mathbb{R}^{R \times C}$, the boustrophedon transformation $W_{\text{rows}}(M)$ is defined as:
 * $$M'[r, :] = \begin{cases} M[r, :] & \text{if } r \equiv 0 \pmod 2 \\ \text{reverse}(M[r, :]) & \text{if } r \equiv 1 \pmod 2 \end{cases}$$
 *
 * Alternating Reflection Formula (Columns):
 * For axis `"columns"`, odd column vectors are reversed vertically:
 * $$M'[:, c] = \begin{cases} M[:, c] & \text{if } c \equiv 0 \pmod 2 \\ \text{reverse}(M[:, c]) & \text{if } c \equiv 1 \pmod 2 \end{cases}$$
 *
 * Involution Property Proof:
 * Since row reversal is an involutory permutation $\sigma = \sigma^{-1}$ satisfying $\text{reverse}(\text{reverse}(v)) = v$:
 * $$W(W(M)) \equiv M \quad \forall M \in \mathbb{R}^{R \times C}$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(R \times C)$ linear traversal over matrix elements.
 * - Space Complexity: $O(R \times C)$ deeply frozen immutable matrix allocation.
 */

/**
 * Traversal and weaving axis options for boustrophedon folding.
 */
export type BoustrophedonAxis = "rows" | "columns";

/**
 * Options configuring the boustrophedon weave transformation.
 *
 * @example
 * ```typescript
 * const options: BoustrophedonWeaveOptions = {
 *   axis: "rows",
 * };
 * ```
 */
export interface BoustrophedonWeaveOptions {
  /**
   * Directional axis along which alternating reversal occurs.
   * - `"rows"`: Reverses odd-indexed rows (default).
   * - `"columns"`: Reverses odd-indexed columns.
   */
  readonly axis?: BoustrophedonAxis;
}

/**
 * Result record returned by the boustrophedon weave operator.
 *
 * Encapsulates the transformed matrix, the 0-based indices of all inverted
 * rows or columns, the active axis, and DevEx serialization formatters.
 *
 * @example
 * ```typescript
 * import { weaveBoustrophedon, type BoustrophedonWeaveResult } from "./index.ts";
 *
 * const result: BoustrophedonWeaveResult = weaveBoustrophedon([
 *   [1, 2, 3],
 *   [4, 5, 6],
 *   [7, 8, 9],
 * ]);
 * console.log(result.matrix[1]); // [6, 5, 4]
 * console.log(result.reversedIndices); // [1]
 * console.log(result.toString()); // "BoustrophedonWeave(3x3, reversedRows=[1])"
 * ```
 */
export interface BoustrophedonWeaveResult {
  /**
   * Deeply frozen 2D matrix produced after alternating boustrophedon reflection.
   */
  readonly matrix: readonly (readonly number[])[];

  /**
   * Strictly ordered, frozen array of 0-based row or column indices that underwent reversal.
   */
  readonly reversedIndices: readonly number[];

  /**
   * The directional axis applied during transformation ("rows" | "columns").
   */
  readonly axis: BoustrophedonAxis;

  /**
   * Formats the result into a human-readable DevEx inspection string.
   *
   * @returns Formatted summary string e.g. "BoustrophedonWeave(3x3, reversedRows=[1])".
   */
  toString(): string;

  /**
   * Serializes the weave result into a plain JSON-compatible record.
   *
   * @returns Serialized JSON dictionary.
   */
  toJSON(): Record<string, unknown>;
}

/**
 * Pure functional contract for the boustrophedon matrix weaving operator.
 *
 * @param matrix Input 2D numeric matrix.
 * @param options Optional configuration specifying traversal axis.
 * @returns Deeply frozen BoustrophedonWeaveResult.
 */
export type WeaveBoustrophedonFn = (
  matrix: readonly (readonly number[])[],
  options?: BoustrophedonWeaveOptions
) => BoustrophedonWeaveResult;

/**
 * Architectural alias matching lifecycle taxonomy for Step 38h.
 */
export type ChiralBoustrophedonWeaveFn = WeaveBoustrophedonFn;
