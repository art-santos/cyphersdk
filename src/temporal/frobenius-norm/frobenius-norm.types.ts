import { Schema } from "effect";

/**
 * Thrown when comparing two matrices with incompatible dimensions.
 *
 * Mathematical / Structural Semantics:
 * In linear algebra, the Frobenius metric $\lVert A - B \rVert_F$ is defined only on isomorphic vector spaces
 * $\mathbb{R}^{m \times n} \times \mathbb{R}^{m \times n} \to \mathbb{R}_{\ge 0}$.
 * If $\dim(A) \ne \dim(B)$, the inner product and metric tensor are undefined.
 *
 * @example
 * ```typescript
 * throw new MatrixDimensionMismatchError({
 *   expectedRows: 2,
 *   expectedCols: 3,
 *   actualRows: 3,
 *   actualCols: 2,
 *   message: "Matrix dimension mismatch: expected 2x3, received 3x2"
 * });
 * ```
 */
export class MatrixDimensionMismatchError extends Schema.TaggedError<MatrixDimensionMismatchError>()(
  "MatrixDimensionMismatchError",
  {
    expectedRows: Schema.Number,
    expectedCols: Schema.Number,
    actualRows: Schema.Number,
    actualCols: Schema.Number,
    message: Schema.String,
  }
) {}

/**
 * Thrown when attempting to compute trajectory velocity on a matrix sequence with insufficient history.
 *
 * Mathematical / Structural Semantics:
 * Discrete trajectory velocity requires at least two sequential states $M_{k-1}, M_k$ to define the difference quotient
 * $v_k = \frac{\lVert M_k - M_{k-1} \rVert}{\Delta t}$. When $|\{M_k\}| < 2$ and strict mode is active, velocity is undefined.
 *
 * @example
 * ```typescript
 * throw new InsufficientHistoryError({
 *   historyLength: 1,
 *   message: "Velocity calculation requires at least 2 matrix states, received 1"
 * });
 * ```
 */
export class InsufficientHistoryError extends Schema.TaggedError<InsufficientHistoryError>()(
  "InsufficientHistoryError",
  {
    historyLength: Schema.Number,
    message: Schema.String,
  }
) {}

/**
 * Options for computing state velocity across a sequence of matrices.
 */
export interface VelocityCalculationOptions {
  /**
   * If true, calculates distance modulo the given modulus (default true).
   */
  readonly modular?: boolean;
  /**
   * Modular ring base (default 22 for Hebrew alphabet $\mathbb{Z}/22\mathbb{Z}$).
   */
  readonly modulus?: number;
  /**
   * Numerical epsilon tolerance for stationarity detection (default 1e-9).
   */
  readonly epsilon?: number;
  /**
   * If true, throws InsufficientHistoryError when history has fewer than 2 states (default false).
   */
  readonly strict?: boolean;
}

/**
 * Complete quantitative velocity profile of a matrix transformation trajectory.
 */
export interface StateVelocityProfile {
  /**
   * Step-by-step velocity between consecutive states: $\lVert M_k - M_{k-1} \rVert$.
   */
  readonly stepVelocities: readonly number[];
  /**
   * Mean step velocity across all transitions: $\bar{v} = \frac{1}{K} \sum_{k=1}^K v_k$.
   */
  readonly averageVelocity: number;
  /**
   * Peak step velocity observed across the sequence: $\max_k v_k$.
   */
  readonly maxVelocity: number;
  /**
   * Minimum step velocity observed across the sequence: $\min_k v_k$.
   */
  readonly minVelocity: number;
  /**
   * Total cumulative Euclidean or modular displacement: $\sum_{k=1}^K v_k$.
   */
  readonly totalDisplacement: number;
  /**
   * Total number of transitions evaluated ($K = \text{states.length} - 1$).
   */
  readonly stepsCount: number;
  /**
   * True if average velocity is below epsilon tolerance (convergence reached).
   */
  readonly isStationary: boolean;

  /**
   * Formats the velocity profile as a readable diagnostic string.
   */
  toString(): string;
  /**
   * Exports the profile as a JSON-serializable object.
   */
  toJSON(): Record<string, unknown>;
}

/**
 * 2D numerical matrix representation.
 */
export type Matrix2D = readonly (readonly number[])[];

/**
 * Computes the Euclidean Frobenius distance between two matrices.
 */
export type CalculateFrobeniusDistanceFn = (
  matrixA: Matrix2D,
  matrixB: Matrix2D
) => number;

/**
 * Computes the modular cyclic Frobenius distance between two matrices in Ring Z/mZ.
 */
export type CalculateModularFrobeniusDistanceFn = (
  matrixA: Matrix2D,
  matrixB: Matrix2D,
  modulus?: number
) => number;

/**
 * Computes the complete state velocity profile over an ordered sequence of matrices.
 */
export type CalculateStateVelocityFn = (
  history: readonly Matrix2D[],
  options?: VelocityCalculationOptions
) => StateVelocityProfile;
