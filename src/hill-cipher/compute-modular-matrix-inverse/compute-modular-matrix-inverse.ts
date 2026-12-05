/**
 * Universal Linguistic Matrix Model (ULMM) - Modular Matrix Inverse Operator
 *
 * Computes M^{-1} mod m = (det(M)^{-1} · adj(M)) mod m for a square matrix M.
 *
 * Conforms strictly to the Matrix Multiplication Law, delegating low-level operations
 * to `modularMatrixInverse` from `geometry/src/matrix-engine/modular-matrix-inverse/`.
 */

import { modularMatrixInverse } from "../../matrix-engine/modular-matrix-inverse/index.ts";
import type {
  ComputeModularMatrixInverseParams,
  ComputeModularMatrixInverseResult,
} from "./compute-modular-matrix-inverse.types.ts";

/**
 * Type guard for ComputeModularMatrixInverseParams.
 */
function isComputeModularMatrixInverseParams(
  arg: readonly (readonly number[])[] | ComputeModularMatrixInverseParams
): arg is ComputeModularMatrixInverseParams {
  return (
    typeof arg === "object" &&
    arg !== null &&
    "matrix" in arg &&
    "modulus" in arg
  );
}

/**
 * Computes the modular inverse of an n × n square matrix over ring ℤ/mℤ:
 * M^{-1} = (det(M)^{-1} · adj(M)) mod m
 *
 * Supports dual signatures:
 * - Positional arguments: `computeModularMatrixInverse(matrix, modulus)`
 * - Parameter object: `computeModularMatrixInverse({ matrix, modulus })`
 *
 * Delegates execution to the foundational linear algebra primitive `modularMatrixInverse`.
 *
 * @param matrix Square matrix or parameter object
 * @param modulus Ring modulus m > 1 (when using positional signature)
 * @returns Object containing inverse, determinant, determinantInverse, adjugate, and isInvertible
 * @throws Error if modulus <= 1, non-integer, or non-finite
 * @throws Error if matrix is empty, non-square, or ragged
 * @throws Error if matrix is singular or determinant is not coprime to modulus
 */
export function computeModularMatrixInverse(
  matrix: readonly (readonly number[])[],
  modulus: number
): ComputeModularMatrixInverseResult;
export function computeModularMatrixInverse(
  params: ComputeModularMatrixInverseParams
): ComputeModularMatrixInverseResult;
export function computeModularMatrixInverse(
  matrixOrParams: readonly (readonly number[])[] | ComputeModularMatrixInverseParams,
  modulusArg?: number
): ComputeModularMatrixInverseResult {
  if (isComputeModularMatrixInverseParams(matrixOrParams)) {
    return modularMatrixInverse(matrixOrParams);
  }

  if (modulusArg === undefined) {
    throw new Error(
      "Missing required parameter: modulus must be provided when using positional signature."
    );
  }

  return modularMatrixInverse({
    matrix: matrixOrParams,
    modulus: modulusArg,
  });
}
