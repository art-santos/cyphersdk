/**
 * Universal Linguistic Matrix Model (ULMM) - Numerical Grid to Hebrew Matrix Conversion
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - Planar numerical grids are modeled as 2D matrices N ∈ ℳ_{r × c}(ℕ).
 * - The transformation Φ: ℳ_{r × c}(ℕ) -> ℳ_{r × c}(Σ) applies the scalar
 *   Mispar Gadol projection map v^{-1} element-wise across all coordinates (i, j):
 *   [Φ(N)]_{i,j} = v^{-1}(N_{i,j})  ∀ 0 ≤ i < r, 0 ≤ j < c.
 * - Strictly satisfies the Master Implementation Invariants:
 *   1. Purity & Determinism: Identical numerical grids yield identical Hebrew matrices.
 *   2. Immutability: Input grid is treated as strictly read-only; returns a fresh decoupled 2D matrix.
 *   3. Coordinate Integrity: Preserves exact lattice dimensions and Cartesian coordinates (i, j).
 */

import { valueToMisparGadolChar } from "../value-to-mispar-gadol-char/index.ts";
import type {
  NumericalGridToHebrewMatrixInput,
  NumericalGridToHebrewMatrixParams,
  NumericalGridToHebrewMatrixResult,
} from "./numerical-grid-to-hebrew-matrix.types.ts";

/**
 * Type guard verifying if input conforms to the parameter object contract.
 */
function isParamsObject(
  input: NumericalGridToHebrewMatrixInput
): input is NumericalGridToHebrewMatrixParams {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    "numGrid" in input
  );
}

/**
 * Converts a numerical grid into a Hebrew Mispar Gadol character matrix.
 *
 * Supports dual invocation styles:
 * - Direct 2D numerical grid: `numericalGridToHebrewMatrix(grid)`
 * - Parameter object: `numericalGridToHebrewMatrix({ numGrid: grid })`
 *
 * Adheres strictly to the Matrix Multiplication Paradigm:
 * - Treats the input numerical grid as an immutable matrix N ∈ ℳ_{r × c}(ℕ).
 * - Maps each cell N_{i,j} into its canonical Hebrew character via `valueToMisparGadolChar`.
 * - Preserves matrix dimensions and grid coordinates.
 * - Guarantees immutability by returning a completely fresh, decoupled 2D array.
 *
 * @param numGrid 2D planar numerical grid of Mispar Gadol values
 * @returns Fresh 2D matrix of Hebrew Mispar Gadol characters
 */
export function numericalGridToHebrewMatrix(
  numGrid: readonly (readonly number[])[]
): NumericalGridToHebrewMatrixResult;
export function numericalGridToHebrewMatrix(
  params: NumericalGridToHebrewMatrixParams
): NumericalGridToHebrewMatrixResult;
export function numericalGridToHebrewMatrix(
  input: NumericalGridToHebrewMatrixInput
): NumericalGridToHebrewMatrixResult;
export function numericalGridToHebrewMatrix(
  input: NumericalGridToHebrewMatrixInput
): NumericalGridToHebrewMatrixResult {
  const numGrid = isParamsObject(input) ? input.numGrid : input;

  if (!Array.isArray(numGrid)) {
    throw new Error("Invalid numGrid: expected 2D array.");
  }

  return numGrid.map(row => row.map((v: number) => valueToMisparGadolChar(v)));
}
