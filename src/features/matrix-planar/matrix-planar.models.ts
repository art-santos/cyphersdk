/**
 * @file matrix-planar.models.ts
 * @description The Axioms: Pure TypeScript type definitions and algebraic data types
 * for Matrix Planar & Tensor Engine (TB-176).
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * 0-indexed Cartesian coordinate pair [row, col] on a 2D planar matrix.
 * Row satisfies 0 <= row < rows, Column satisfies 0 <= col < cols.
 */
export type Coordinate2D = readonly [row: number, col: number];

/**
 * Generic immutable 2D planar matrix representation in the ULMM paradigm.
 * Represents an immutable grid of elements M in M_{r x c}(T).
 */
export type Matrix2D<T = number> = readonly (readonly T[])[];

/**
 * Geometric topology classification for a sequence of linguistic or numerical tokens:
 * - "Square2D": Planar square matrix embedding where L = d^2.
 * - "Cube3D": Spatial rank-3 tensor cube embedding where L = d^3.
 * - "LatticeOdd": Irregular or non-hypercubic coordinate lattice.
 */
export type DimensionGeometryType = "Square2D" | "Cube3D" | "LatticeOdd";

/**
 * Structural metadata describing the dimensional geometry of a sequence length.
 */
export interface DimensionGeometryInfo {
  readonly type: DimensionGeometryType;
  readonly dimension: number;
  readonly length: number;
  readonly isSquare: boolean;
  readonly isCube: boolean;
}

/**
 * Parameter contract for classifying the dimensional geometry of a sequence length.
 */
export interface ClassifyDimensionGeometryParams {
  readonly length: number;
}

/**
 * Dual input contract: accepts either a direct scalar length (number)
 * or a parameter object (ClassifyDimensionGeometryParams).
 */
export type ClassifyDimensionGeometryInput =
  | number
  | ClassifyDimensionGeometryParams;

/**
 * Parameter contract for normalizing uncial Greek text.
 */
export interface NormalizeUncialGreekParams {
  readonly text?: string;
  readonly rawText?: string;
}

/**
 * Dual input contract for uncial Greek normalization.
 */
export type NormalizeUncialGreekInput = string | NormalizeUncialGreekParams;

/**
 * Metadata and sequence for a 2D planar square matrix embedding.
 */
export interface SquareSegment {
  readonly text: string;
  readonly length: number;
  readonly dimension: number;
  readonly isExactSquare: boolean;
}

/**
 * Parameter contract for extracting a square segment of characters.
 */
export interface ExtractSquareSegmentParams {
  readonly text: string;
  readonly dimension?: number;
}

/**
 * Parameter contract for creating an immutable 2D planar square matrix.
 */
export interface CreateSquareMatrixParams<T = string> {
  readonly sequence: readonly T[] | string;
  readonly dimension?: number;
}

/**
 * Single uppercase character from the 24-letter Greek alphabet.
 */
export type GreekAlphabetChar =
  | "Α"
  | "Β"
  | "Γ"
  | "Δ"
  | "Ε"
  | "Ζ"
  | "Η"
  | "Θ"
  | "Ι"
  | "Κ"
  | "Λ"
  | "Μ"
  | "Ν"
  | "Ξ"
  | "Ο"
  | "Π"
  | "Ρ"
  | "Σ"
  | "Τ"
  | "Υ"
  | "Φ"
  | "Χ"
  | "Ψ"
  | "Ω";

/**
 * Parameter contract for single Greek character Atbash substitution.
 */
export interface GreekAtbashCharParams {
  readonly char: string;
}

/**
 * Dual input contract for single Greek character Atbash.
 */
export type GreekAtbashCharInput = string | GreekAtbashCharParams;

/**
 * Parameter contract for applying Greek Atbash substitution to a 2D matrix.
 */
export interface ApplyGreekAtbashMatrixParams {
  readonly matrix: Matrix2D<string>;
}

/**
 * Dual input contract for Greek Atbash matrix substitution.
 */
export type ApplyGreekAtbashMatrixInput =
  | Matrix2D<string>
  | ApplyGreekAtbashMatrixParams;

/**
 * Parameter contract for Greek character isopsephy valuation.
 */
export interface GreekCharToIsopsephyParams {
  readonly char: string;
}

/**
 * Valid axes of reflection for a 2D planar matrix:
 * - "horizontal": Reverses columns in each row (LTR to RTL Semitic alignment via M * J).
 * - "vertical": Reverses rows top-to-bottom (via J * M).
 * - "both": Centrosymmetric 180-degree rotation (via J * M * J).
 * - "none": Identity operator preserving orientation.
 */
export type MirrorMatrixAxis = "horizontal" | "vertical" | "both" | "none";

/**
 * Parameter contract for mirroring a 2D matrix.
 */
export interface MirrorMatrixParams<T = string> {
  readonly matrix: Matrix2D<T>;
  readonly axis?: MirrorMatrixAxis;
}

/**
 * Language systems supported for matrix-to-numerical grid valuation.
 */
export type NumericalGridLanguage = "greek" | "hebrew";

/**
 * Parameter contract for converting a 2D matrix into a numerical grid.
 */
export interface MatrixToNumericalGridParams {
  readonly matrix: Matrix2D<string>;
  readonly language?: NumericalGridLanguage;
}

/**
 * Dual input contract for matrix-to-numerical grid conversion.
 */
export type MatrixToNumericalGridInput =
  | Matrix2D<string>
  | MatrixToNumericalGridParams;

/**
 * Result structure for 2D numerical grid valuation with linear invariants.
 */
export interface NumericalGridResult {
  readonly grid: Matrix2D<number>;
  readonly rowSums: readonly number[];
  readonly colSums: readonly number[];
  readonly mainDiagonalSum: number;
  readonly antiDiagonalSum: number;
  readonly totalSum: number;
}

/**
 * Parameter contract for converting a numerical value to a Hebrew Mispar Gadol character.
 */
export interface ValueToMisparGadolCharParams {
  readonly value?: number;
  readonly val?: number;
}

/**
 * Parameter contract for converting a numerical grid to a Hebrew matrix.
 */
export interface NumericalGridToHebrewMatrixParams {
  readonly numGrid: Matrix2D<number>;
}

/**
 * Dual input contract for numerical grid to Hebrew matrix conversion.
 */
export type NumericalGridToHebrewMatrixInput =
  | Matrix2D<number>
  | NumericalGridToHebrewMatrixParams;

/**
 * Configuration options for formatting a framed matrix.
 */
export interface FormatFramedMatrixOptions {
  readonly cellWidth?: number;
  readonly title?: string;
}

/**
 * Parameter contract for formatting a framed matrix with peripheral sums.
 */
export interface FormatFramedMatrixParams {
  readonly matrix: Matrix2D<string | number>;
  readonly numGrid: NumericalGridResult;
  readonly options?: FormatFramedMatrixOptions;
}

/**
 * Dual input contract for framed matrix formatting.
 */
export type FormatFramedMatrixInput =
  | Matrix2D<string | number>
  | FormatFramedMatrixParams;

/**
 * Parameter contract for matrix multiplication A * B.
 */
export interface MatrixMultiplyParams {
  readonly a: Matrix2D<number>;
  readonly b: Matrix2D<number>;
}

/**
 * Parameter contract for matrix-vector multiplication A * v.
 */
export interface MatrixVectorMultiplyParams {
  readonly matrix: Matrix2D<number>;
  readonly vector: readonly number[];
}

/**
 * Parameter contract for bilinear sum: 1^T * M * 1 with optional weights.
 */
export interface BilinearSumParams {
  readonly matrix: Matrix2D<number>;
  readonly rowWeights?: readonly number[];
  readonly colWeights?: readonly number[];
}

/**
 * Result contract for bilinear sum.
 */
export interface BilinearSumResult {
  readonly total: number;
  readonly rowSums: readonly number[];
  readonly colSums: readonly number[];
}

/**
 * Parameter contract for computing the main diagonal trace Tr(M).
 */
export interface TraceParams {
  readonly matrix: Matrix2D<number>;
}

/**
 * Result contract for the main diagonal trace Tr(M).
 */
export interface TraceResult {
  readonly trace: number;
  readonly diagonal: readonly number[];
}

/**
 * Parameter contract for computing the anti-diagonal trace AntiTr(M) = Tr(M * J).
 */
export interface AntiTraceParams {
  readonly matrix: Matrix2D<number>;
}

/**
 * Result contract for the anti-diagonal trace AntiTr(M).
 */
export interface AntiTraceResult {
  readonly antitrace: number;
  readonly antidiagonal: readonly number[];
}

/**
 * Valid axes of reflection for permutation exchange via exchange matrix J.
 */
export type PermutationExchangeAxis = "horizontal" | "vertical" | "both";

/**
 * Parameter contract for permutation exchange.
 */
export interface PermutationExchangeParams {
  readonly matrix: Matrix2D<number>;
  readonly axis: PermutationExchangeAxis;
}

/**
 * Parameter contract for projection slice operator (Ray Selection Matrix).
 */
export interface ProjectionSliceParams {
  readonly matrix: Matrix2D<number>;
  readonly coordinates: readonly Coordinate2D[];
}

/**
 * Result contract for projection slice operator.
 */
export interface ProjectionSliceResult {
  readonly vector: readonly number[];
  readonly sum: number;
  readonly coordinates: readonly Coordinate2D[];
}

/**
 * Parameter contract for element-wise Hadamard product A (*) B.
 */
export interface HadamardProductParams {
  readonly a: Matrix2D<number>;
  readonly b: Matrix2D<number>;
}

/**
 * Parameter contract for modular matrix multiplication (A * B) mod m.
 */
export interface ModularMatrixMultiplyParams {
  readonly a: Matrix2D<number>;
  readonly b: Matrix2D<number>;
  readonly modulus: number;
}

/**
 * Parameter contract for modular matrix inverse M^-1 mod m.
 */
export interface ModularMatrixInverseParams {
  readonly matrix: Matrix2D<number>;
  readonly modulus: number;
}

/**
 * Result contract for modular matrix inverse M^-1 mod m.
 */
export interface ModularMatrixInverseResult {
  readonly inverse: Matrix2D<number>;
  readonly determinant: number;
  readonly determinantInverse: number;
  readonly adjugate: Matrix2D<number>;
  readonly isInvertible: boolean;
}

/**
 * DevEx entity for inspecting and operating on 2D Planar Tensors.
 */
export interface PlanarTensor<T = number> {
  readonly matrix: Matrix2D<T>;
  readonly rows: number;
  readonly cols: number;
  readonly isSquare: boolean;
  readonly grandTotal: number;
  readonly trace: number;
  readonly antitrace: number;
  readonly cornerSum: number;

  at(row: number, col: number): T | undefined;
  row(r: number): readonly T[] | undefined;
  col(c: number): readonly T[] | undefined;
  multiply(other: Matrix2D<number>): PlanarTensor<number>;
  hadamard(other: Matrix2D<number>): PlanarTensor<number>;
  mirror(axis?: MirrorMatrixAxis): PlanarTensor<T>;
  modular(modulus: number): PlanarTensor<number>;

  toString(): string;
  toJSON(): Matrix2D<T>;
  toDebugTable(): string;
}
