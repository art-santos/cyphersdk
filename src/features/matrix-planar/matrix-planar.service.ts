/**
 * @file matrix-planar.service.ts
 * @description The Constructive Proof: Core deterministic business logic and mathematical
 * algorithms for Matrix Planar & Tensor Engine (TB-176).
 *
 * Implements:
 * 1. Ring Z/22Z Euclidean safe modulo reduction.
 * 2. Dimension geometry classification (ULMM).
 * 3. Uncial Greek normalization & square segment extraction.
 * 4. 2D planar square matrix creation & Atbash involution.
 * 5. Matrix to numerical grid valuation & linear invariant conservation.
 * 6. Matrix mirroring and permutation exchange (J_n).
 * 7. Numerical grid to Hebrew Mispar Gadol matrix conversion.
 * 8. Formatted framed matrix representation.
 * 9. Foundational tensor linear algebra operators.
 * 10. DevEx inspection entity (PlanarTensor).
 */

import { classifyDimensionGeometry as baseClassify } from "../../matrix-2d/classify-dimension-geometry/classify-dimension-geometry.ts";
import { normalizeUncialGreek as baseNormalize } from "../../matrix-2d/normalize-uncial-greek/normalize-uncial-greek.ts";
import { extractSquareSegment as baseExtract } from "../../matrix-2d/extract-square-segment/extract-square-segment.ts";
import { createSquareMatrix as baseCreateSquare } from "../../matrix-2d/create-square-matrix/create-square-matrix.ts";
import {
  greekAtbashChar as baseAtbashChar,
  GREEK_24_ALPHABET as baseGreekAlphabet,
  GREEK_ATBASH_MAP as baseGreekAtbashMap,
} from "../../matrix-2d/greek-atbash-char/greek-atbash-char.ts";
import { applyGreekAtbashMatrix as baseApplyAtbash } from "../../matrix-2d/apply-greek-atbash-matrix/apply-greek-atbash-matrix.ts";
import {
  greekCharToIsopsephy as baseIsopsephy,
  GREEK_ISOPSEPHY_MAP as baseIsopsephyMap,
} from "../../matrix-2d/greek-char-to-isopsephy/greek-char-to-isopsephy.ts";
import { mirrorMatrix as baseMirror } from "../../matrix-2d/mirror-matrix/mirror-matrix.ts";
import { matrixToNumericalGrid as baseNumericalGrid } from "../../matrix-2d/matrix-to-numerical-grid/matrix-to-numerical-grid.ts";
import {
  valueToMisparGadolChar as baseValToGadol,
  VALUE_TO_HEBREW_MISPAR_GADOL as baseValToGadolMap,
  HEBREW_MISPAR_GADOL_TO_VALUE as baseGadolToValMap,
} from "../../matrix-2d/value-to-mispar-gadol-char/value-to-mispar-gadol-char.ts";
import { numericalGridToHebrewMatrix as baseGridToHebrew } from "../../matrix-2d/numerical-grid-to-hebrew-matrix/numerical-grid-to-hebrew-matrix.ts";
import { formatFramedMatrix as baseFormatFramed } from "../../matrix-2d/format-framed-matrix/format-framed-matrix.ts";
import { matrixMultiply as baseMatrixMultiply } from "../../matrix-engine/matrix-multiply/matrix-multiply.ts";
import { matrixVectorMultiply as baseMatrixVectorMultiply } from "../../matrix-engine/matrix-vector-multiply/matrix-vector-multiply.ts";
import { bilinearSum as baseBilinearSum } from "../../matrix-engine/bilinear-sum/bilinear-sum.ts";
import { traceOperator as baseTrace } from "../../matrix-engine/trace-operator/trace-operator.ts";
import { antitraceOperator as baseAntitrace } from "../../matrix-engine/antitrace-operator/antitrace-operator.ts";
import { permutationExchange as basePermutation } from "../../matrix-engine/permutation-exchange/permutation-exchange.ts";
import { projectionSlice as baseProjectionSlice } from "../../matrix-engine/projection-slice/projection-slice.ts";
import { hadamardProduct as baseHadamard } from "../../matrix-engine/hadamard-product/hadamard-product.ts";
import { modularMatrixMultiply as baseModularMultiply } from "../../matrix-engine/modular-matrix-multiply/modular-matrix-multiply.ts";
import { modularMatrixInverse as baseModularInverse } from "../../matrix-engine/modular-matrix-inverse/modular-matrix-inverse.ts";
import { safeMod22 } from "../../shared/ring-z22z.ts";

import type {
  DimensionGeometryInfo,
  ClassifyDimensionGeometryParams,
  ClassifyDimensionGeometryInput,
  NormalizeUncialGreekParams,
  NormalizeUncialGreekInput,
  SquareSegment,
  ExtractSquareSegmentParams,
  CreateSquareMatrixParams,
  GreekAtbashCharParams,
  GreekAtbashCharInput,
  ApplyGreekAtbashMatrixParams,
  ApplyGreekAtbashMatrixInput,
  GreekCharToIsopsephyParams,
  MirrorMatrixAxis,
  MirrorMatrixParams,
  NumericalGridLanguage,
  MatrixToNumericalGridParams,
  MatrixToNumericalGridInput,
  NumericalGridResult,
  ValueToMisparGadolCharParams,
  NumericalGridToHebrewMatrixParams,
  NumericalGridToHebrewMatrixInput,
  FormatFramedMatrixOptions,
  FormatFramedMatrixParams,
  FormatFramedMatrixInput,
  MatrixMultiplyParams,
  MatrixVectorMultiplyParams,
  BilinearSumParams,
  BilinearSumResult,
  TraceParams,
  TraceResult,
  AntiTraceParams,
  AntiTraceResult,
  PermutationExchangeParams,
  ProjectionSliceParams,
  ProjectionSliceResult,
  HadamardProductParams,
  ModularMatrixMultiplyParams,
  ModularMatrixInverseParams,
  ModularMatrixInverseResult,
  Matrix2D,
  PlanarTensor,
} from "./matrix-planar.models.ts";

/**
 * Classical 24-letter Greek Uncial Alphabet.
 */
export const GREEK_24_ALPHABET: readonly string[] = baseGreekAlphabet;

/**
 * Classical Greek Atbash Map (Reciprocal 24-letter substitution).
 */
export const GREEK_ATBASH_MAP: Record<string, string> = baseGreekAtbashMap;

/**
 * Standard Greek Isopsephy map (Milesian values of the 24 classical Greek uncials).
 */
export const GREEK_ISOPSEPHY_MAP: Record<string, number> = baseIsopsephyMap;

/**
 * Hebrew Mispar Gadol mapping: discrete integer value to Hebrew character.
 */
export const VALUE_TO_HEBREW_MISPAR_GADOL: Record<number, string> = baseValToGadolMap;

/**
 * Hebrew Mispar Gadol letter to integer value.
 */
export const HEBREW_MISPAR_GADOL_TO_VALUE: Record<string, number> = baseGadolToValMap;

/**
 * Computes canonical Euclidean modulo residue in Ring Z/22Z:
 * ((n % 22) + 22) % 22 in [0, 21].
 *
 * @param n Integer scalar value.
 * @returns Non-negative canonical residue in [0, 21].
 * @complexity O(1) constant time.
 * @example
 * ```typescript
 * import { mod22 } from "./matrix-planar.service.ts";
 * console.log(mod22(-1)); // 21
 * ```
 */
export function mod22(n: number): number {
  return safeMod22(n);
}

/**
 * Classifies a sequence length L into its canonical geometric topology:
 * Square2D (L = d^2), Cube3D (L = d^3), or LatticeOdd.
 *
 * @param input Scalar sequence length or parameter object.
 * @returns Dimension geometry classification metadata.
 * @complexity O(1) constant time arithmetic.
 * @example
 * ```typescript
 * import { classifyDimensionGeometry } from "./matrix-planar.service.ts";
 * const info = classifyDimensionGeometry(16);
 * console.log(info.type); // "Square2D"
 * ```
 */
export function classifyDimensionGeometry(
  length: number
): DimensionGeometryInfo;
export function classifyDimensionGeometry(
  params: ClassifyDimensionGeometryParams
): DimensionGeometryInfo;
export function classifyDimensionGeometry(
  input: ClassifyDimensionGeometryInput
): DimensionGeometryInfo;
export function classifyDimensionGeometry(
  input: ClassifyDimensionGeometryInput
): DimensionGeometryInfo {
  return baseClassify(input);
}

/**
 * Normalizes Greek text into canonical uppercase uncial form:
 * removes diacritics, whitespace, and maps final sigma to uppercase Sigma.
 *
 * @param input Raw text string or parameter object.
 * @returns Uppercase uncial Greek string without whitespace or accents.
 * @complexity O(N) where N is the character length of the input.
 * @example
 * ```typescript
 * import { normalizeUncialGreek } from "./matrix-planar.service.ts";
 * console.log(normalizeUncialGreek("Ἰησοῦς")); // "ΙΗΣΟΥΣ"
 * ```
 */
export function normalizeUncialGreek(text: string): string;
export function normalizeUncialGreek(params: NormalizeUncialGreekParams): string;
export function normalizeUncialGreek(input: NormalizeUncialGreekInput): string;
export function normalizeUncialGreek(input: NormalizeUncialGreekInput): string {
  if (typeof input === "string") {
    return baseNormalize(input);
  }
  const rawText = input.rawText ?? input.text ?? "";
  return baseNormalize({ rawText });
}

/**
 * Extracts an exact d x d square segment from a character sequence.
 *
 * @param params Object containing input text and optional dimension d (defaults to 4).
 * @returns Extracted SquareSegment with quadratic metadata.
 * @throws Error if sequence length is less than d^2.
 * @complexity O(d^2) where d is the matrix dimension.
 * @example
 * ```typescript
 * import { extractSquareSegment } from "./matrix-planar.service.ts";
 * const seg = extractSquareSegment({ text: "ΜΕΤΑΠΑΝΤΩΝΑΓΙΩΝΑ", dimension: 4 });
 * console.log(seg.isExactSquare); // true
 * ```
 */
export function extractSquareSegment(
  params: ExtractSquareSegmentParams
): SquareSegment {
  return baseExtract(params);
}

/**
 * Creates an immutable 2D planar square matrix from a linear sequence or string.
 *
 * @param params Object containing sequence and optional dimension (defaults to 4).
 * @returns Immutable 2D square matrix M in M_{d x d}(T).
 * @complexity O(d^2) where d is the matrix dimension.
 * @example
 * ```typescript
 * import { createSquareMatrix } from "./matrix-planar.service.ts";
 * const mat = createSquareMatrix({ sequence: "ΜΕΤΑΠΑΝΤΩΝΑΓΙΩΝΑ", dimension: 4 });
 * console.log(mat.length); // 4
 * ```
 */
export function createSquareMatrix<T = string>(
  params: CreateSquareMatrixParams<T>
): Matrix2D<T> {
  return baseCreateSquare(params);
}

/**
 * Computes reciprocal Greek Atbash involution on a single character:
 * A(c_k) = c_{23 - k} mod 24.
 *
 * @param input Single character string or parameter object.
 * @returns Reflected Greek character.
 * @complexity O(1) constant time lookup.
 * @example
 * ```typescript
 * import { greekAtbashChar } from "./matrix-planar.service.ts";
 * console.log(greekAtbashChar("Α")); // "Ω"
 * ```
 */
export function greekAtbashChar(char: string): string;
export function greekAtbashChar(params: GreekAtbashCharParams): string;
export function greekAtbashChar(input: GreekAtbashCharInput): string;
export function greekAtbashChar(input: GreekAtbashCharInput): string {
  return baseAtbashChar(input);
}

/**
 * Applies Greek Atbash substitution element-wise across an entire 2D matrix.
 *
 * @param input 2D matrix of strings or parameter object.
 * @returns Fresh 2D matrix where each character has undergone Atbash reflection.
 * @complexity O(R x C) where R, C are matrix rows and columns.
 * @example
 * ```typescript
 * import { applyGreekAtbashMatrix } from "./matrix-planar.service.ts";
 * const atbashMat = applyGreekAtbashMatrix([["Α", "Β"]]);
 * console.log(atbashMat[0][0]); // "Ω"
 * ```
 */
export function applyGreekAtbashMatrix(
  matrix: Matrix2D<string>
): Matrix2D<string>;
export function applyGreekAtbashMatrix(
  params: ApplyGreekAtbashMatrixParams
): Matrix2D<string>;
export function applyGreekAtbashMatrix(
  input: ApplyGreekAtbashMatrixInput
): Matrix2D<string>;
export function applyGreekAtbashMatrix(
  input: ApplyGreekAtbashMatrixInput
): Matrix2D<string> {
  return baseApplyAtbash(input);
}

/**
 * Maps a single Greek uncial character to its Milesian isopsephy numerical value.
 *
 * @param input Greek character string or parameter object.
 * @returns Integer isopsephy value (or 0 if outside Greek uncial alphabet).
 * @complexity O(1) constant time lookup.
 * @example
 * ```typescript
 * import { greekCharToIsopsephy } from "./matrix-planar.service.ts";
 * console.log(greekCharToIsopsephy("Α")); // 1
 * ```
 */
export function greekCharToIsopsephy(char: string): number;
export function greekCharToIsopsephy(params: GreekCharToIsopsephyParams): number;
export function greekCharToIsopsephy(input: string | GreekCharToIsopsephyParams): number;
export function greekCharToIsopsephy(input: string | GreekCharToIsopsephyParams): number {
  return baseIsopsephy(input);
}

/**
 * Mirrors a 2D matrix across specified reflection axis:
 * - "horizontal": column reversal via M * J
 * - "vertical": row reversal via J * M
 * - "both": 180-degree rotation via J * M * J
 * - "none": identity copy
 *
 * @param params Object containing 2D matrix and optional axis.
 * @returns Reflected 2D matrix.
 * @complexity O(R x C) where R, C are matrix dimensions.
 * @example
 * ```typescript
 * import { mirrorMatrix } from "./matrix-planar.service.ts";
 * const rev = mirrorMatrix({ matrix: [[1, 2], [3, 4]], axis: "horizontal" });
 * console.log(rev); // [[2, 1], [4, 3]]
 * ```
 */
export function mirrorMatrix<T = string>(
  params: MirrorMatrixParams<T>
): T[][] {
  return baseMirror(params);
}

/**
 * Converts a 2D character matrix into an isomorphic numerical grid using isopsephy/gematria,
 * computing row sums, column sums, diagonal traces, and grand total.
 *
 * @param input 2D character matrix or parameter object.
 * @param language Language valuation system ("greek" or "hebrew").
 * @returns NumericalGridResult containing numeric grid and linear invariants.
 * @complexity O(R x C) where R, C are matrix dimensions.
 * @example
 * ```typescript
 * import { matrixToNumericalGrid } from "./matrix-planar.service.ts";
 * const res = matrixToNumericalGrid({ matrix: [["Α", "Β"]], language: "greek" });
 * console.log(res.totalSum); // 3
 * ```
 */
export function matrixToNumericalGrid(
  matrix: Matrix2D<string>,
  language?: NumericalGridLanguage
): NumericalGridResult;
export function matrixToNumericalGrid(
  params: MatrixToNumericalGridParams
): NumericalGridResult;
export function matrixToNumericalGrid(
  input: MatrixToNumericalGridInput,
  language?: NumericalGridLanguage
): NumericalGridResult;
export function matrixToNumericalGrid(
  input: MatrixToNumericalGridInput,
  language?: NumericalGridLanguage
): NumericalGridResult {
  if (Array.isArray(input)) {
    return baseNumericalGrid({ matrix: input, language });
  }
  return baseNumericalGrid(input);
}

/**
 * Converts a discrete integer value to its canonical Hebrew Mispar Gadol character.
 *
 * @param input Integer value or parameter object.
 * @returns Hebrew character corresponding to Mispar Gadol valuation.
 * @throws Error if value has no direct representation in Mispar Gadol.
 * @complexity O(1) constant time lookup.
 * @example
 * ```typescript
 * import { valueToMisparGadolChar } from "./matrix-planar.service.ts";
 * console.log(valueToMisparGadolChar(1)); // "א"
 * ```
 */
export function valueToMisparGadolChar(value: number): string;
export function valueToMisparGadolChar(params: ValueToMisparGadolCharParams): string;
export function valueToMisparGadolChar(input: number | ValueToMisparGadolCharParams): string;
export function valueToMisparGadolChar(input: number | ValueToMisparGadolCharParams): string {
  if (typeof input === "number") {
    return baseValToGadol(input);
  }
  const val = input.val ?? input.value ?? 0;
  return baseValToGadol({ val });
}

/**
 * Converts a 2D numerical grid into a Hebrew character matrix using Mispar Gadol.
 *
 * @param input 2D numerical grid or parameter object.
 * @returns 2D matrix of Hebrew characters.
 * @complexity O(R x C) where R, C are matrix dimensions.
 * @example
 * ```typescript
 * import { numericalGridToHebrewMatrix } from "./matrix-planar.service.ts";
 * const heb = numericalGridToHebrewMatrix({ numGrid: [[1, 2]] });
 * console.log(heb[0]); // ["א", "ב"]
 * ```
 */
export function numericalGridToHebrewMatrix(
  numGrid: Matrix2D<number>
): Matrix2D<string>;
export function numericalGridToHebrewMatrix(
  params: NumericalGridToHebrewMatrixParams
): Matrix2D<string>;
export function numericalGridToHebrewMatrix(
  input: NumericalGridToHebrewMatrixInput
): Matrix2D<string>;
export function numericalGridToHebrewMatrix(
  input: NumericalGridToHebrewMatrixInput
): Matrix2D<string> {
  return baseGridToHebrew(input);
}

/**
 * Formats a 2D matrix into a framed ASCII box representation with peripheral
 * row sums, column sums, diagonal traces, and grand total.
 *
 * @param input Matrix or parameter object containing matrix, numGrid, and options.
 * @param numGrid Numerical grid evaluation (if using positional arguments).
 * @param options Formatting options (cellWidth, title).
 * @returns Formatted ASCII grid string.
 * @complexity O(R x C) string formatting.
 * @example
 * ```typescript
 * import { formatFramedMatrix, matrixToNumericalGrid } from "./matrix-planar.service.ts";
 * const mat = [["Α", "Β"]];
 * const numGrid = matrixToNumericalGrid({ matrix: mat, language: "greek" });
 * console.log(formatFramedMatrix({ matrix: mat, numGrid }));
 * ```
 */
export function formatFramedMatrix(
  matrix: Matrix2D<string | number>,
  numGrid: NumericalGridResult,
  options?: FormatFramedMatrixOptions
): string;
export function formatFramedMatrix(
  params: FormatFramedMatrixParams
): string;
export function formatFramedMatrix(
  input: FormatFramedMatrixInput,
  numGrid?: NumericalGridResult,
  options?: FormatFramedMatrixOptions
): string;
export function formatFramedMatrix(
  input: FormatFramedMatrixInput,
  numGrid?: NumericalGridResult,
  options?: FormatFramedMatrixOptions
): string {
  if (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    "matrix" in input &&
    "numGrid" in input
  ) {
    return baseFormatFramed(input.matrix, input.numGrid, input.options);
  }
  if (numGrid !== undefined) {
    return baseFormatFramed(input as Matrix2D<string | number>, numGrid, options);
  }
  throw new Error("Invalid formatFramedMatrix arguments: expected FormatFramedMatrixParams or (matrix, numGrid).");
}

/**
 * Computes the algebraic matrix multiplication: C = A * B.
 *
 * @param params Object containing matrices A and B.
 * @returns Algebraic matrix product C.
 * @throws Error if column dimension of A does not match row dimension of B.
 * @complexity O(R_A x C_A x C_B) standard matrix multiplication.
 * @example
 * ```typescript
 * import { matrixMultiply } from "./matrix-planar.service.ts";
 * const C = matrixMultiply({ a: [[1, 2]], b: [[3], [4]] });
 * console.log(C); // [[11]]
 * ```
 */
export function matrixMultiply(
  params: MatrixMultiplyParams
): Matrix2D<number> {
  return baseMatrixMultiply(params);
}

/**
 * Computes matrix-vector multiplication: y = A * v.
 *
 * @param params Object containing matrix A and column vector v.
 * @returns Resulting column vector y.
 * @throws Error if matrix column count does not match vector length.
 * @complexity O(R x C) matrix-vector product.
 * @example
 * ```typescript
 * import { matrixVectorMultiply } from "./matrix-planar.service.ts";
 * const y = matrixVectorMultiply({ matrix: [[1, 2]], vector: [3, 4] });
 * console.log(y); // [11]
 * ```
 */
export function matrixVectorMultiply(
  params: MatrixVectorMultiplyParams
): readonly number[] {
  return baseMatrixVectorMultiply(params);
}

/**
 * Computes the bilinear form sum: 1^T * M * 1 with optional row/column weights.
 *
 * @param params Object containing matrix and optional row/column weights.
 * @returns BilinearSumResult with grand total, row sums, and column sums.
 * @complexity O(R x C).
 * @example
 * ```typescript
 * import { bilinearSum } from "./matrix-planar.service.ts";
 * const res = bilinearSum({ matrix: [[1, 2], [3, 4]] });
 * console.log(res.total); // 10
 * ```
 */
export function bilinearSum(
  params: BilinearSumParams
): BilinearSumResult {
  return baseBilinearSum(params);
}

/**
 * Computes the main diagonal trace: Tr(M) = sum_{i=0}^{N-1} M_{i,i}.
 *
 * @param params Object containing square matrix M.
 * @returns TraceResult with scalar trace and main diagonal vector.
 * @complexity O(N) where N is matrix order.
 * @example
 * ```typescript
 * import { traceOperator } from "./matrix-planar.service.ts";
 * const tr = traceOperator({ matrix: [[1, 2], [3, 4]] });
 * console.log(tr.trace); // 5
 * ```
 */
export function traceOperator(
  params: TraceParams
): TraceResult {
  return baseTrace(params);
}

/**
 * Computes the anti-diagonal trace: AntiTr(M) = Tr(M * J) = sum_{i=0}^{N-1} M_{i, N-1-i}.
 *
 * @param params Object containing square matrix M.
 * @returns AntiTraceResult with scalar antitrace and anti-diagonal vector.
 * @complexity O(N) where N is matrix order.
 * @example
 * ```typescript
 * import { antitraceOperator } from "./matrix-planar.service.ts";
 * const anti = antitraceOperator({ matrix: [[1, 2], [3, 4]] });
 * console.log(anti.antitrace); // 5
 * ```
 */
export function antitraceOperator(
  params: AntiTraceParams
): AntiTraceResult {
  return baseAntitrace(params);
}

/**
 * Computes permutation exchange via the exchange matrix J_n:
 * - "horizontal": M * J_n
 * - "vertical": J_m * M
 * - "both": J_m * M * J_n
 *
 * @param params Object containing matrix and reflection axis.
 * @returns Permuted 2D matrix.
 * @complexity O(R x C).
 * @example
 * ```typescript
 * import { permutationExchange } from "./matrix-planar.service.ts";
 * const p = permutationExchange({ matrix: [[1, 2]], axis: "horizontal" });
 * console.log(p); // [[2, 1]]
 * ```
 */
export function permutationExchange(
  params: PermutationExchangeParams
): Matrix2D<number> {
  return basePermutation(params);
}

/**
 * Extracts an ordered linear projection slice (Ray Selection Matrix): v = S * vec(M).
 *
 * @param params Object containing matrix and list of 2D coordinates.
 * @returns ProjectionSliceResult containing extracted vector, scalar sum, and coordinates.
 * @complexity O(K) where K is the number of coordinates.
 * @example
 * ```typescript
 * import { projectionSlice } from "./matrix-planar.service.ts";
 * const slice = projectionSlice({ matrix: [[1, 2], [3, 4]], coordinates: [[0, 0], [1, 1]] });
 * console.log(slice.sum); // 5
 * ```
 */
export function projectionSlice(
  params: ProjectionSliceParams
): ProjectionSliceResult {
  return baseProjectionSlice(params);
}

/**
 * Computes the element-wise Hadamard matrix product: C_{i,j} = A_{i,j} * B_{i,j}.
 *
 * @param params Object containing identically dimensioned matrices A and B.
 * @returns Element-wise matrix product.
 * @throws Error if matrix dimensions mismatch.
 * @complexity O(R x C).
 * @example
 * ```typescript
 * import { hadamardProduct } from "./matrix-planar.service.ts";
 * const H = hadamardProduct({ a: [[1, 2]], b: [[3, 4]] });
 * console.log(H); // [[3, 8]]
 * ```
 */
export function hadamardProduct(
  params: HadamardProductParams
): Matrix2D<number> {
  return baseHadamard(params);
}

/**
 * Computes Modular Matrix Multiplication: C = (A * B) mod m.
 * All intermediate values are reduced into [0, m - 1].
 *
 * @param params Object containing matrices A, B, and modulus m > 1.
 * @returns Modular matrix product in [0, m - 1].
 * @throws Error if modulus <= 1 or inner dimensions mismatch.
 * @complexity O(R_A x C_A x C_B).
 * @example
 * ```typescript
 * import { modularMatrixMultiply } from "./matrix-planar.service.ts";
 * const modProd = modularMatrixMultiply({ a: [[1, 2]], b: [[3], [4]], modulus: 7 });
 * console.log(modProd); // [[4]]
 * ```
 */
export function modularMatrixMultiply(
  params: ModularMatrixMultiplyParams
): Matrix2D<number> {
  return baseModularMultiply(params);
}

/**
 * Computes Modular Matrix Inverse: M^{-1} = (det(M)^{-1} * adj(M)) mod m.
 * Validates that gcd(det(M), m) === 1.
 *
 * @param params Object containing square matrix M and modulus m > 1.
 * @returns ModularMatrixInverseResult with inverse matrix, determinant, and adjugate.
 * @throws Error if matrix is singular or determinant is not coprime to modulus.
 * @complexity O(N^3) Laplace/Gauss modular inverse.
 * @example
 * ```typescript
 * import { modularMatrixInverse } from "./matrix-planar.service.ts";
 * const inv = modularMatrixInverse({ matrix: [[1, 2], [3, 5]], modulus: 7 });
 * console.log(inv.isInvertible); // true
 * ```
 */
export function modularMatrixInverse(
  params: ModularMatrixInverseParams
): ModularMatrixInverseResult {
  return baseModularInverse(params);
}

/**
 * Pure immutable implementation of the PlanarTensor DevEx inspection entity.
 */
class PlanarTensorImpl<T = number> implements PlanarTensor<T> {
  readonly matrix: Matrix2D<T>;
  readonly rows: number;
  readonly cols: number;
  readonly isSquare: boolean;
  readonly grandTotal: number;
  readonly trace: number;
  readonly antitrace: number;
  readonly cornerSum: number;

  constructor(matrix: Matrix2D<T>) {
    this.matrix = Object.freeze(matrix.map((row) => Object.freeze([...row])));
    this.rows = matrix.length;
    this.cols = matrix[0]?.length ?? 0;
    this.isSquare = this.rows > 0 && this.rows === this.cols;

    let total = 0;
    let tr = 0;
    let antiTr = 0;

    for (let r = 0; r < this.rows; r++) {
      const row = this.matrix[r]!;
      for (let c = 0; c < this.cols; c++) {
        const val = row[c];
        if (typeof val === "number") {
          total += val;
          if (r === c) tr += val;
          if (r + c === this.rows - 1 && this.isSquare) antiTr += val;
        }
      }
    }

    this.grandTotal = total;
    this.trace = tr;
    this.antitrace = antiTr;

    if (this.rows > 0 && this.cols > 0) {
      const c00 = Number(this.matrix[0]?.[0] ?? 0);
      const c01 = Number(this.matrix[0]?.[this.cols - 1] ?? 0);
      const c10 = Number(this.matrix[this.rows - 1]?.[0] ?? 0);
      const c11 = Number(this.matrix[this.rows - 1]?.[this.cols - 1] ?? 0);
      this.cornerSum = c00 + c01 + c10 + c11;
    } else {
      this.cornerSum = 0;
    }
  }

  at(row: number, col: number): T | undefined {
    return this.matrix[row]?.[col];
  }

  row(r: number): readonly T[] | undefined {
    return this.matrix[r];
  }

  col(c: number): readonly T[] | undefined {
    if (c < 0 || c >= this.cols) return undefined;
    return this.matrix.map((row) => row[c]!);
  }

  multiply(other: Matrix2D<number>): PlanarTensor<number> {
    const prod = baseMatrixMultiply({
      a: this.matrix as unknown as Matrix2D<number>,
      b: other,
    });
    return new PlanarTensorImpl<number>(prod);
  }

  hadamard(other: Matrix2D<number>): PlanarTensor<number> {
    const prod = baseHadamard({
      a: this.matrix as unknown as Matrix2D<number>,
      b: other,
    });
    return new PlanarTensorImpl<number>(prod);
  }

  mirror(axis: MirrorMatrixAxis = "horizontal"): PlanarTensor<T> {
    const mirrored = baseMirror({ matrix: this.matrix, axis });
    return new PlanarTensorImpl<T>(mirrored);
  }

  modular(modulus: number): PlanarTensor<number> {
    const modded = this.matrix.map((row) =>
      row.map((val) => {
        const n = Number(val);
        return ((n % modulus) + modulus) % modulus;
      })
    );
    return new PlanarTensorImpl<number>(modded);
  }

  toString(): string {
    const header = `PlanarTensor(${this.rows}x${this.cols})\n`;
    const body = this.matrix.map((row) => row.join(" ")).join("\n");
    return header + body;
  }

  toJSON(): Matrix2D<T> {
    return this.matrix;
  }

  toDebugTable(): string {
    const rows: string[] = [];
    rows.push("+------------------------+------------------------+");
    rows.push("| METRIC                 | VALUE                  |");
    rows.push("+------------------------+------------------------+");
    rows.push(`| ROWS                   | ${String(this.rows).padEnd(22)} |`);
    rows.push(`| COLS                   | ${String(this.cols).padEnd(22)} |`);
    rows.push(`| IS_SQUARE              | ${String(this.isSquare).padEnd(22)} |`);
    rows.push(`| TOTAL                  | ${String(this.grandTotal).padEnd(22)} |`);
    rows.push(`| TRACE                  | ${String(this.trace).padEnd(22)} |`);
    rows.push(`| ANTITRACE              | ${String(this.antitrace).padEnd(22)} |`);
    rows.push(`| CORNER_SUM             | ${String(this.cornerSum).padEnd(22)} |`);
    rows.push("+------------------------+------------------------+");
    return rows.join("\n");
  }
}

/**
 * Creates a DevEx-inspected PlanarTensor entity wrapping a 2D matrix.
 *
 * @param matrix 2D planar array.
 * @returns PlanarTensor instance with operational and inspection methods.
 * @complexity O(R x C).
 * @example
 * ```typescript
 * import { createPlanarTensor } from "./matrix-planar.service.ts";
 * const tensor = createPlanarTensor([[1, 2], [3, 4]]);
 * console.log(tensor.toDebugTable());
 * ```
 */
export function createPlanarTensor<T = number>(
  matrix: Matrix2D<T>
): PlanarTensor<T> {
  return new PlanarTensorImpl<T>(matrix);
}
