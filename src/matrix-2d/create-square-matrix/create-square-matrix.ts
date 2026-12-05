/**
 * Universal Linguistic Matrix Model (ULMM) - Square Matrix Creation
 *
 * Arranges a 1D sequence or string into an immutable 2D planar d × d square matrix
 * M ∈ ℳ_{d × d}(T) via the canonical unvectorization isomorphism:
 * vec_{d × d}^{-1}: ℳ_{1 × d²}(T) -> ℳ_{d × d}(T).
 */

import type { CreateSquareMatrixParams } from "./create-square-matrix.types.ts";

function isParamsObject<T>(
  input: readonly T[] | string | CreateSquareMatrixParams<T>
): input is CreateSquareMatrixParams<T> {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    "sequence" in input
  );
}

export function createSquareMatrix(
  sequence: string,
  dimension?: number
): string[][];
export function createSquareMatrix<T>(
  sequence: readonly T[],
  dimension?: number
): T[][];
export function createSquareMatrix<T = string>(
  params: CreateSquareMatrixParams<T>
): T[][];
export function createSquareMatrix<T>(
  input: readonly T[] | string | CreateSquareMatrixParams<T>,
  explicitDim?: number
): T[][] {
  let sequence: readonly T[] | string;
  let dimension = 4;

  if (typeof input === "string") {
    sequence = input;
    if (explicitDim !== undefined) {
      dimension = explicitDim;
    }
  } else if (isParamsObject(input)) {
    sequence = input.sequence;
    if (input.dimension !== undefined) {
      dimension = input.dimension;
    }
    if (explicitDim !== undefined) {
      dimension = explicitDim;
    }
  } else {
    sequence = input;
    if (explicitDim !== undefined) {
      dimension = explicitDim;
    }
  }

  const items: readonly T[] =
    typeof sequence === "string"
      ? (sequence.split("") as unknown as readonly T[])
      : sequence;

  const targetLength = dimension * dimension;
  if (items.length < targetLength) {
    throw new Error(
      `Sequence length (${items.length}) is insufficient for a ${dimension}x${dimension} matrix.`
    );
  }

  const matrix: T[][] = [];
  for (let r = 0; r < dimension; r++) {
    const row: T[] = [];
    const offset = r * dimension;
    for (let c = 0; c < dimension; c++) {
      row.push(items[offset + c]!);
    }
    matrix.push(row);
  }

  return matrix;
}
