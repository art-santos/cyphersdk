import type { Effect } from "effect";
import type { MatrixDimensionError } from "../../errors/index.ts";

/**
 * Immutable 2D numerical matrix representation.
 */
export type Matrix2D = readonly (readonly number[])[];

/**
 * Validation options for matrix axiom verification.
 */
export interface MatrixAxiomOptions {
  /** Minimum number of rows required (default 1). */
  readonly minRows?: number;
  /** Minimum number of columns required (default 1). */
  readonly minCols?: number;
  /** Whether the matrix must be strictly square (m === n). */
  readonly square?: boolean;
}

/**
 * Pure functional contract for matrix axiom verification.
 */
export type VerifyMatrixAxiomFn = (
  matrix: unknown,
  options?: MatrixAxiomOptions
) => Effect.Effect<Matrix2D, MatrixDimensionError>;
