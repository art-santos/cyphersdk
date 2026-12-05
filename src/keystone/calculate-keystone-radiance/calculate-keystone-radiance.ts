/**
 * Pure Deterministic Keystone Radiance Calculation.
 *
 * Calculates the 16-cell vector radiance field originating from Keystone cell (0, 2)ת.
 * Evaluates Euclidean displacement, screen and mathematical angles, normalized direction,
 * and value-weighted vectors across the 4x4 matrix grid.
 *
 * Strictly adheres to the Matrix Multiplication Paradigm:
 * - Net directional row vector via bilinear form: \mathbf{1}^T \cdot \Delta R \cdot \mathbf{1}
 * - Net directional col vector via bilinear form: \mathbf{1}^T \cdot \Delta C \cdot \mathbf{1}
 * - Value-weighted net row vector via Hadamard product: \mathbf{1}^T \cdot (\Delta R \odot M) \cdot \mathbf{1}
 * - Value-weighted net col vector via Hadamard product: \mathbf{1}^T \cdot (\Delta C \odot M) \cdot \mathbf{1}
 */

import { hadamardProduct, bilinearSum } from "../../matrix-engine/index.ts";
import {
  KEYSTONE_COORDINATE,
  KEYSTONE_CHARACTER,
  KEYSTONE_VALUE,
  CANONICAL_KEYSTONE_HEBREW_MATRIX,
  CANONICAL_KEYSTONE_NUMERICAL_GRID,
  type MatrixCoordinate,
  type KeystoneRadianceVector,
  type CalculateKeystoneRadianceParams,
  type CalculateKeystoneRadianceResult,
} from "./calculate-keystone-radiance.types.ts";

/**
 * Type guard verifying if input conforms to CalculateKeystoneRadianceParams.
 */
function isParamsObject(
  input: unknown
): input is CalculateKeystoneRadianceParams {
  return typeof input === "object" && input !== null && !Array.isArray(input);
}

/**
 * Calculates the 16-cell vector radiance field originating from the Keystone cell.
 *
 * Supports dual invocation styles:
 * - Positional arguments: `calculateKeystoneRadiance(matrix?, numGrid?, keystoneCoord?)`
 * - Parameter object: `calculateKeystoneRadiance({ matrix?, numGrid?, keystoneCoord? })`
 *
 * @param matrixOrParams Optional 4x4 character matrix or parameter object
 * @param numGridParam Optional 4x4 numerical grid (Mispar Gadol values)
 * @param keystoneCoordParam Optional custom Keystone coordinate (defaults to row 0, col 2)
 * @returns Immutable CalculateKeystoneRadianceResult
 */
export function calculateKeystoneRadiance(
  matrix?: readonly (readonly string[])[],
  numGrid?: readonly (readonly number[])[],
  keystoneCoord?: MatrixCoordinate
): CalculateKeystoneRadianceResult;
export function calculateKeystoneRadiance(
  params: CalculateKeystoneRadianceParams
): CalculateKeystoneRadianceResult;
export function calculateKeystoneRadiance(
  matrixOrParams?: readonly (readonly string[])[] | CalculateKeystoneRadianceParams,
  numGridParam?: readonly (readonly number[])[],
  keystoneCoordParam?: MatrixCoordinate
): CalculateKeystoneRadianceResult {
  let effectiveMatrixInput: readonly (readonly string[])[] | undefined;
  let effectiveGridInput: readonly (readonly number[])[] | undefined;
  let keystoneCoord: MatrixCoordinate = KEYSTONE_COORDINATE;

  if (isParamsObject(matrixOrParams)) {
    effectiveMatrixInput = matrixOrParams.matrix;
    effectiveGridInput = matrixOrParams.numGrid;
    if (matrixOrParams.keystoneCoord !== undefined) {
      keystoneCoord = matrixOrParams.keystoneCoord;
    }
  } else {
    effectiveMatrixInput = matrixOrParams;
    effectiveGridInput = numGridParam;
    if (keystoneCoordParam !== undefined) {
      keystoneCoord = keystoneCoordParam;
    }
  }

  const effectiveMatrix: readonly (readonly string[])[] =
    effectiveMatrixInput && effectiveMatrixInput.length === 4
      ? effectiveMatrixInput
      : CANONICAL_KEYSTONE_HEBREW_MATRIX;

  const effectiveGrid: readonly (readonly number[])[] =
    effectiveGridInput && effectiveGridInput.length === 4
      ? effectiveGridInput
      : CANONICAL_KEYSTONE_NUMERICAL_GRID;

  const keystoneChar =
    effectiveMatrix[keystoneCoord.row]?.[keystoneCoord.col] ?? KEYSTONE_CHARACTER;
  const keystoneValue =
    effectiveGrid[keystoneCoord.row]?.[keystoneCoord.col] ?? KEYSTONE_VALUE;

  const vectors: KeystoneRadianceVector[] = [];
  let totalDistance = 0;
  let minDistance = Infinity;
  let maxDistance = -Infinity;

  const deltaRRows: number[][] = [];
  const deltaCRows: number[][] = [];

  for (let r = 0; r < 4; r++) {
    const drRow: number[] = [];
    const dcRow: number[] = [];
    for (let c = 0; c < 4; c++) {
      const dr = r - keystoneCoord.row;
      const dc = c - keystoneCoord.col;
      drRow.push(dr);
      dcRow.push(dc);

      const distance = Math.hypot(dr, dc);
      if (distance < minDistance) minDistance = distance;
      if (distance > maxDistance) maxDistance = distance;
      totalDistance += distance;

      const char = effectiveMatrix[r]?.[c] ?? "";
      const value = effectiveGrid[r]?.[c] ?? 0;

      // Mathematical angle: positive Y is up (-dr), positive X is right (+dc)
      let mathAngle = Math.atan2(-dr, dc) * (180 / Math.PI);
      if (mathAngle < 0) mathAngle += 360;
      if (Object.is(mathAngle, -0)) mathAngle = 0;

      // Screen angle: positive Y is down (+dr), positive X is right (+dc)
      let screenAngle = Math.atan2(dr, dc) * (180 / Math.PI);
      if (screenAngle < 0) screenAngle += 360;
      if (Object.is(screenAngle, -0)) screenAngle = 0;

      const normDr = distance === 0 ? 0 : dr / distance;
      const normDc = distance === 0 ? 0 : dc / distance;

      const wDr = dr * value;
      const wDc = dc * value;

      vectors.push(
        Object.freeze({
          coord: Object.freeze({ row: r, col: c }),
          char,
          value,
          deltaRow: dr,
          deltaCol: dc,
          dr,
          dc,
          distance,
          screenAngle,
          mathAngle,
          normalized: Object.freeze({
            deltaRow: normDr,
            deltaCol: normDc,
            dr: normDr,
            dc: normDc,
          }),
          weightedVector: Object.freeze({
            deltaRow: wDr,
            deltaCol: wDc,
            dr: wDr,
            dc: wDc,
          }),
        })
      );
    }
    deltaRRows.push(drRow);
    deltaCRows.push(dcRow);
  }

  const deltaRMatrix: readonly (readonly number[])[] = deltaRRows;
  const deltaCMatrix: readonly (readonly number[])[] = deltaCRows;

  // Execute bilinear summations strictly via matrix-engine
  const netDr = bilinearSum({ matrix: deltaRMatrix }).total;
  const netDc = bilinearSum({ matrix: deltaCMatrix }).total;

  // Execute Hadamard products and subsequent bilinear contractions
  const weightedDeltaRMatrix = hadamardProduct({ a: deltaRMatrix, b: effectiveGrid });
  const weightedDeltaCMatrix = hadamardProduct({ a: deltaCMatrix, b: effectiveGrid });

  const weightedNetDr = bilinearSum({ matrix: weightedDeltaRMatrix }).total;
  const weightedNetDc = bilinearSum({ matrix: weightedDeltaCMatrix }).total;

  const averageDistance = totalDistance / 16;
  const netMagnitude = Math.hypot(netDr, netDc);
  const weightedNetMagnitude = Math.hypot(weightedNetDr, weightedNetDc);

  return Object.freeze({
    keystoneCoord: Object.freeze({ row: keystoneCoord.row, col: keystoneCoord.col }),
    keystoneChar,
    keystoneValue,
    vectors: Object.freeze(vectors),
    minDistance,
    maxDistance,
    averageDistance,
    netVector: Object.freeze({
      deltaRow: netDr,
      deltaCol: netDc,
      dr: netDr,
      dc: netDc,
      y: netDr,
      x: netDc,
      magnitude: netMagnitude,
    }),
    weightedNetVector: Object.freeze({
      deltaRow: weightedNetDr,
      deltaCol: weightedNetDc,
      dr: weightedNetDr,
      dc: weightedNetDc,
      y: weightedNetDr,
      x: weightedNetDc,
      magnitude: weightedNetMagnitude,
    }),
  });
}
