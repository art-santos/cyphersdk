/**
 * Universal Linguistic Matrix Model (ULMM) - Temple Architecture Structural Decomposition
 *
 * Implements pure functional decomposition of the 4x4 matrix into:
 * 1. The 12-cell Outer Wall (Perimeter Gates of New Jerusalem, Rev 21:12-14)
 * 2. The 4-cell Inner Sanctuary (Throne Room / Holy of Holies, Rev 22:1-4)
 *
 * Adheres strictly to the Matrix Multiplication Law:
 * - Bilinear Idempotent Projector Decomposition:
 *   \Sigma_{wall}   = 1^T (M ⊙ \Pi_{wall}) 1   = 3794
 *   \Sigma_{throne} = 1^T (M ⊙ \Pi_{throne}) 1 = 122
 * - Grand Invariant Conservation:
 *   Raw:         3794 + 122 = 3916
 *   Consecrated: 3174 + 742 = 3916
 *   Keter Transfer: 620 (כתר)
 */

import { bilinearSum } from "../../matrix-engine/bilinear-sum/index.ts";
import { hadamardProduct } from "../../matrix-engine/hadamard-product/index.ts";
import {
  CANONICAL_KEYSTONE_HEBREW_MATRIX,
  CANONICAL_KEYSTONE_NUMERICAL_GRID,
} from "../../keystone/filter-keystone-word-paths/index.ts";
import { isInnerSanctuaryCoordinate } from "../is-inner-sanctuary-coordinate/index.ts";
import { isOuterWallCoordinate } from "../is-outer-wall-coordinate/index.ts";
import {
  CANONICAL_GATE_COORDINATES,
  CANONICAL_INNER_COORDINATES,
  INNER_SANCTUARY_PHRASE,
  OUTER_WALL_PHRASE,
  TEMPLE_KETER_TRANSFER,
  TEMPLE_TOTAL_INVARIANT,
  type DecomposeTempleStructureParams,
  type DecomposeTempleStructureResult,
  type TempleCell,
  type TempleZonePartition,
} from "./decompose-temple-structure.types.ts";

/**
 * Type guard identifying parameter object invocation.
 */
function isDecomposeParams(
  arg: unknown
): arg is DecomposeTempleStructureParams {
  return typeof arg === "object" && arg !== null && !Array.isArray(arg);
}

/**
 * Decomposes a 4x4 matrix into the 12-cell Outer Wall and 4-cell Inner Sanctuary.
 * Calculates raw sums, phrase allocations, Keter transfer, and consecrated sums
 * using bilinear matrix operators.
 *
 * Supports dual signatures:
 * - Direct arguments: `decomposeTempleStructure(matrix?, numGrid?)`
 * - Parameter object: `decomposeTempleStructure({ matrix?, numGrid? })`
 *
 * @param matrixOrParams Hebrew character matrix or parameter object
 * @param numGrid Numerical gematria grid (when using positional call)
 * @returns Complete Temple structural decomposition result
 */
export function decomposeTempleStructure(
  params?: DecomposeTempleStructureParams
): DecomposeTempleStructureResult;
export function decomposeTempleStructure(
  matrix?: readonly (readonly string[])[],
  numGrid?: readonly (readonly number[])[]
): DecomposeTempleStructureResult;
export function decomposeTempleStructure(
  matrixOrParams?: readonly (readonly string[])[] | DecomposeTempleStructureParams,
  numGrid?: readonly (readonly number[])[]
): DecomposeTempleStructureResult {
  let effectiveMatrix: readonly (readonly string[])[] = CANONICAL_KEYSTONE_HEBREW_MATRIX;
  let effectiveGrid: readonly (readonly number[])[] = CANONICAL_KEYSTONE_NUMERICAL_GRID;

  if (isDecomposeParams(matrixOrParams)) {
    if (matrixOrParams.matrix && matrixOrParams.matrix.length === 4) {
      effectiveMatrix = matrixOrParams.matrix;
    }
    if (matrixOrParams.numGrid && matrixOrParams.numGrid.length === 4) {
      effectiveGrid = matrixOrParams.numGrid;
    }
  } else if (Array.isArray(matrixOrParams)) {
    if (matrixOrParams.length === 4) {
      effectiveMatrix = matrixOrParams;
    }
    if (numGrid && numGrid.length === 4) {
      effectiveGrid = numGrid;
    }
  } else if (numGrid && numGrid.length === 4) {
    effectiveGrid = numGrid;
  }

  const dimension = 4;

  // Bilinear Idempotent Projector Decomposition via Matrix Engine Primitives:
  // Construct dynamic idempotent projectors \Pi_{wall} and \Pi_{throne}
  const piWall: number[][] = Array.from({ length: dimension }, (_, r) =>
    Array.from({ length: dimension }, (_, c) => (isOuterWallCoordinate(r, c, dimension) ? 1 : 0))
  );
  const piThrone: number[][] = Array.from({ length: dimension }, (_, r) =>
    Array.from({ length: dimension }, (_, c) => (isInnerSanctuaryCoordinate(r, c, dimension) ? 1 : 0))
  );

  // Hadamard projection contractions: M ⊙ \Pi
  const wallMatrix = hadamardProduct({ a: effectiveGrid, b: piWall });
  const throneMatrix = hadamardProduct({ a: effectiveGrid, b: piThrone });

  // Bilinear scalar contractions: 1^T · (M ⊙ \Pi) · 1
  const rawOuterSum = bilinearSum({ matrix: wallMatrix }).total;
  const rawInnerSum = bilinearSum({ matrix: throneMatrix }).total;

  const outerCells: TempleCell[] = [];
  const innerCells: TempleCell[] = [];
  const allCells: TempleCell[] = [];

  // Populate Outer Wall cells with clockwise gateIndex 0..11
  CANONICAL_GATE_COORDINATES.forEach((coord, idx) => {
    const char = effectiveMatrix[coord.row]?.[coord.col] ?? "";
    const value = effectiveGrid[coord.row]?.[coord.col] ?? 0;
    const cell: TempleCell = {
      coord: { row: coord.row, col: coord.col },
      row: coord.row,
      col: coord.col,
      char,
      value,
      zone: "outerWall",
      gateIndex: idx,
    };
    outerCells.push(cell);
  });

  // Populate Inner Sanctuary cells
  CANONICAL_INNER_COORDINATES.forEach((coord) => {
    const char = effectiveMatrix[coord.row]?.[coord.col] ?? "";
    const value = effectiveGrid[coord.row]?.[coord.col] ?? 0;
    const cell: TempleCell = {
      coord: { row: coord.row, col: coord.col },
      row: coord.row,
      col: coord.col,
      char,
      value,
      zone: "innerSanctuary",
    };
    innerCells.push(cell);
  });

  // Build complete 16-cell list in row-major order
  for (let r = 0; r < dimension; r++) {
    for (let c = 0; c < dimension; c++) {
      const coord = { row: r, col: c };
      const char = effectiveMatrix[r]?.[c] ?? "";
      const value = effectiveGrid[r]?.[c] ?? 0;
      const isOuter = isOuterWallCoordinate(coord, dimension);
      const gateIndex = isOuter
        ? CANONICAL_GATE_COORDINATES.findIndex((g) => g.row === r && g.col === c)
        : undefined;

      allCells.push({
        coord,
        row: r,
        col: c,
        char,
        value,
        zone: isOuter ? "outerWall" : "innerSanctuary",
        ...(gateIndex !== undefined && gateIndex >= 0 ? { gateIndex } : {}),
      });
    }
  }

  const rawTotalSum = rawOuterSum + rawInnerSum;
  const isRawInvariantValid = rawTotalSum === TEMPLE_TOTAL_INVARIANT;

  const keterTransfer = TEMPLE_KETER_TRANSFER;
  const consecratedOuterSum = rawOuterSum - keterTransfer;
  const consecratedInnerSum = rawInnerSum + keterTransfer;
  const consecratedTotalSum = consecratedOuterSum + consecratedInnerSum;
  const isConsecratedInvariantValid = consecratedTotalSum === TEMPLE_TOTAL_INVARIANT;

  const outerWall: TempleZonePartition = {
    zone: "outerWall",
    coordinates: outerCells.map((c) => c.coord),
    cells: Object.freeze(outerCells),
    rawSum: rawOuterSum,
    keterTransfer: -keterTransfer,
    consecratedSum: consecratedOuterSum,
    phrase: OUTER_WALL_PHRASE.text,
    phraseGematria: OUTER_WALL_PHRASE.gematria,
    phraseSummary: OUTER_WALL_PHRASE,
  };

  const innerSanctuary: TempleZonePartition = {
    zone: "innerSanctuary",
    coordinates: innerCells.map((c) => c.coord),
    cells: Object.freeze(innerCells),
    rawSum: rawInnerSum,
    keterTransfer,
    consecratedSum: consecratedInnerSum,
    phrase: INNER_SANCTUARY_PHRASE.text,
    phraseGematria: INNER_SANCTUARY_PHRASE.gematria,
    phraseSummary: INNER_SANCTUARY_PHRASE,
  };

  return {
    outerWall,
    innerSanctuary,
    rawTotalSum,
    isRawInvariantValid,
    keterTransfer,
    consecratedTotalSum,
    isConsecratedInvariantValid,
    allCells: Object.freeze(allCells),
  };
}
