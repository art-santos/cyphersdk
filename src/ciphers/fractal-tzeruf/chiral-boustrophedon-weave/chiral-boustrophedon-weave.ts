/**
 * @file chiral-boustrophedon-weave.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/chiral-boustrophedon-weave
 * @description
 * Pure functional, deterministic implementation of the Chiral Boustrophedon Weave Quad,
 * operating at Step 38h of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * In ancient Semitic epigraphy and the cryptographic formulation of the 72 Divine Names
 * (Shem HaMephorash, Exodus 14:19-21), alternating tiers or lines were transcribed
 * boustrophedon ("as the ox plows"). This alternating directional traversal produces a
 * chiral symmetry loop that neutralizes unidirectional spatial bias across the 2D matrix canvas.
 *
 * Alternating Row Reflection Formula:
 * For a matrix $M \in \mathbb{R}^{R \times C}$ with row index $r \in [0, R - 1]$:
 * $$M'[r, :] = \begin{cases} M[r, :] & \text{if } r \equiv 0 \pmod 2 \\ \text{reverse}(M[r, :]) & \text{if } r \equiv 1 \pmod 2 \end{cases}$$
 *
 * Alternating Column Reflection Formula:
 * When configured with `axis: "columns"`, odd column vectors are reversed vertically:
 * $$M'[:, c] = \begin{cases} M[:, c] & \text{if } c \equiv 0 \pmod 2 \\ \text{reverse}(M[:, c]) & \text{if } c \equiv 1 \pmod 2 \end{cases}$$
 *
 * Involution Property Proof:
 * For any finite permutation $\sigma$, an operation is an involution if $\sigma^2 = \text{id}$.
 * Since reversing an array twice is the identity mapping:
 * $$\text{reverse}(\text{reverse}(v)) = v$$
 * Therefore, for all $M \in \mathbb{R}^{R \times C}$:
 * $$W(W(M)) \equiv M$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(R \times C)$ linear in the total number of cells.
 * - Space Complexity: $O(R \times C)$ deeply frozen immutable result matrix allocation.
 */

import { MatrixDimensionError } from "../../../domain/errors/index.ts";
import type {
  BoustrophedonAxis,
  BoustrophedonWeaveOptions,
  BoustrophedonWeaveResult,
  WeaveBoustrophedonFn,
} from "./chiral-boustrophedon-weave.types.ts";

/**
 * Concrete implementation of BoustrophedonWeaveResult adhering strictly to deep immutability.
 */
class BoustrophedonWeaveResultImpl implements BoustrophedonWeaveResult {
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
   * Constructs an immutable, frozen BoustrophedonWeaveResult instance.
   *
   * @param matrix Deeply frozen 2D matrix.
   * @param reversedIndices Frozen array of reversed indices.
   * @param axis Traversal axis used for reflection.
   */
  constructor(
    matrix: readonly (readonly number[])[],
    reversedIndices: readonly number[],
    axis: BoustrophedonAxis
  ) {
    this.matrix = matrix;
    this.reversedIndices = reversedIndices;
    this.axis = axis;
    Object.freeze(this);
  }

  /**
   * Formats the result into a human-readable DevEx inspection string.
   *
   * @returns Formatted summary string e.g. "BoustrophedonWeave(3x3, reversedRows=[1])".
   *
   * @example
   * ```typescript
   * console.log(result.toString()); // "BoustrophedonWeave(3x3, reversedRows=[1])"
   * ```
   */
  toString(): string {
    const rows = this.matrix.length;
    const cols = rows > 0 ? (this.matrix[0]?.length ?? 0) : 0;
    const axisLabel = this.axis === "columns" ? "reversedCols" : "reversedRows";
    return `BoustrophedonWeave(${rows}x${cols}, ${axisLabel}=[${this.reversedIndices.join(", ")}])`;
  }

  /**
   * Serializes the weave result into a plain JSON-compatible dictionary.
   *
   * @returns Serialized plain record.
   *
   * @example
   * ```typescript
   * const json = result.toJSON();
   * console.log(json.matrix);
   * ```
   */
  toJSON(): Record<string, unknown> {
    return {
      matrix: this.matrix.map((row) => [...row]),
      reversedIndices: [...this.reversedIndices],
      axis: this.axis,
    };
  }
}

/**
 * Transforms a 2D matrix by alternating the traversal direction of odd rows (or columns),
 * inducing chiral reflection across the fractal matrix canvas.
 *
 * Mathematical Invariants:
 * - Alternating reflection: $M'[r, :] = \begin{cases} M[r, :] & r \text{ even} \\ \text{reverse}(M[r, :]) & r \text{ odd} \end{cases}$
 * - Involution property: $W(W(M)) \equiv M$
 * - Complexity: $O(R \times C)$ linear time and space
 *
 * @param matrix Input 2D numeric matrix.
 * @param options Optional configuration specifying traversal axis ("rows" | "columns").
 * @returns Deeply frozen BoustrophedonWeaveResult containing woven matrix and metadata.
 * @throws {MatrixDimensionError} If column weaving is requested on a ragged matrix.
 *
 * @example
 * ```typescript
 * import { weaveBoustrophedon } from "./index.ts";
 *
 * const woven = weaveBoustrophedon([
 *   [1, 2, 3],
 *   [4, 5, 6], // reversed to [6, 5, 4]
 *   [7, 8, 9],
 * ]);
 * console.log(woven.matrix[1]); // [6, 5, 4]
 *
 * // Involution property:
 * const restored = weaveBoustrophedon(woven.matrix);
 * console.log(restored.matrix[1]); // [4, 5, 6]
 * ```
 */
export const weaveBoustrophedon: WeaveBoustrophedonFn = (
  matrix: readonly (readonly number[])[],
  options?: BoustrophedonWeaveOptions
): BoustrophedonWeaveResult => {
  const axis: BoustrophedonAxis = options?.axis ?? "rows";

  if (matrix.length === 0) {
    const emptyMatrix: readonly (readonly number[])[] = Object.freeze([]);
    const emptyIndices: readonly number[] = Object.freeze([]);
    return new BoustrophedonWeaveResultImpl(emptyMatrix, emptyIndices, axis);
  }

  const numRows = matrix.length;

  if (axis === "columns") {
    const numCols = matrix[0]?.length ?? 0;

    for (let r = 0; r < numRows; r++) {
      const rowLen = matrix[r]?.length ?? 0;
      if (rowLen !== numCols) {
        throw new MatrixDimensionError({
          message: `Ragged matrix cannot be column-woven: row ${r} has length ${rowLen}, expected ${numCols}`,
          expectedCols: numCols,
          actualCols: rowLen,
        });
      }
    }

    const reversedIndicesList: number[] = [];
    for (let c = 0; c < numCols; c++) {
      if (c % 2 === 1) {
        reversedIndicesList.push(c);
      }
    }

    const outputMatrix: (readonly number[])[] = new Array(numRows);
    for (let r = 0; r < numRows; r++) {
      const row: number[] = new Array(numCols);
      for (let c = 0; c < numCols; c++) {
        if (c % 2 === 1) {
          row[c] = matrix[numRows - 1 - r]![c]!;
        } else {
          row[c] = matrix[r]![c]!;
        }
      }
      outputMatrix[r] = Object.freeze(row);
    }

    return new BoustrophedonWeaveResultImpl(
      Object.freeze(outputMatrix),
      Object.freeze(reversedIndicesList),
      "columns"
    );
  }

  // Default: axis === "rows"
  const reversedIndicesList: number[] = [];
  const outputMatrix: (readonly number[])[] = new Array(numRows);

  for (let r = 0; r < numRows; r++) {
    const currentRow = matrix[r] ?? [];
    if (r % 2 === 1) {
      reversedIndicesList.push(r);
      outputMatrix[r] = Object.freeze([...currentRow].reverse());
    } else {
      outputMatrix[r] = Object.freeze([...currentRow]);
    }
  }

  return new BoustrophedonWeaveResultImpl(
    Object.freeze(outputMatrix),
    Object.freeze(reversedIndicesList),
    "rows"
  );
};

/**
 * Architectural alias matching the 50-step deciphering lifecycle taxonomy (Step 38h).
 */
export const chiralBoustrophedonWeave: WeaveBoustrophedonFn = weaveBoustrophedon;
