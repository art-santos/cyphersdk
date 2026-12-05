/**
 * Universal Linguistic Matrix Model (ULMM) - Greek Atbash Matrix Transformation
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - A 2D planar linguistic versicle or grid is modeled as an immutable matrix
 *   M ∈ ℳ_{r × c}(Σ) (e.g., r = 4, c = 4 for 16-character canonical versicles).
 * - The Atbash matrix operator 𝒜: ℳ_{r × c}(Σ) -> ℳ_{r × c}(Σ) applies the scalar
 *   Greek Atbash involution element-wise across all coordinates (i, j):
 *   [𝒜(M)]_{i,j} = 𝒜(M_{i,j}) ∀ 0 ≤ i < r, 0 ≤ j < c.
 * - Under modular affine representation:
 *   𝒜(M) ≡ -M + 23 · J_{r × c} (mod 24)
 *   where J_{r × c} is the all-ones matrix.
 */

import { greekAtbashChar } from "../greek-atbash-char/greek-atbash-char.ts";
import type {
  ApplyGreekAtbashMatrixInput,
  ApplyGreekAtbashMatrixParams,
  Matrix2D,
} from "./apply-greek-atbash-matrix.types.ts";

/**
 * Type guard verifying if input conforms to the parameter object contract.
 */
function isParamsObject(
  input: ApplyGreekAtbashMatrixInput
): input is ApplyGreekAtbashMatrixParams {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    "matrix" in input
  );
}

/**
 * Applies Greek Atbash substitution to an entire 2D matrix.
 * Returns a fresh 2D matrix with identical dimensions where each character
 * has undergone Greek Atbash reflection.
 */
export function applyGreekAtbashMatrix(
  matrix: readonly (readonly string[])[]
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
  const matrix: readonly (readonly string[])[] = isParamsObject(input)
    ? input.matrix
    : input;
  return matrix.map((row: readonly string[]) =>
    row.map((char: string) => greekAtbashChar(char))
  );
}
