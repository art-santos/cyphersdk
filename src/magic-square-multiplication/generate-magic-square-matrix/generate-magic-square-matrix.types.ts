/**
 * Generic 2D planar matrix representation.
 * Models an immutable grid of elements M ∈ ℳ_{r × c}(T).
 */
export type Matrix2D<T = number> = readonly (readonly T[])[];

/**
 * Supported planetary and harmonic magic square archetypes:
 * - "jupiter-34": Order-4 Agrippa/Dürer magic square (4 × 4), numbers 1..16, M = 34, det = 0.
 * - "harmonic-33": Order-4 Harmonic magic square (4 × 4), non-consecutive numbers {0..19}, M = 33, det = 10,857, det ≡ 1 (mod 23).
 * - "saturn-15": Order-3 Classical Saturn magic square (3 × 3), numbers 1..9, M = 15, det = -360.
 */
export type MagicSquareType = "jupiter-34" | "harmonic-33" | "saturn-15";

/**
 * Parameter contract for generating an immutable magic square matrix.
 */
export interface GenerateMagicSquareMatrixParams {
  readonly type?: MagicSquareType;
}

/**
 * Result contract returned by generateMagicSquareMatrix.
 * Encapsulates the immutable matrix, harmonic constants, determinants,
 * unimodularity status in SL_4(𝔽_23), and the underlying number set.
 */
export interface MagicSquareMatrixResult {
  readonly matrix: Matrix2D<number>;
  readonly magicConstant: number;
  readonly grandTotal: number;
  readonly determinant: number;
  readonly isSingular: boolean;
  readonly isUnimodularMod23: boolean;
  readonly numberSet: readonly number[];
}
