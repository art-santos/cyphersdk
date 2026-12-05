/**
 * @file geodesic-ray-extractor.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/geodesic-ray-extractor
 * @description
 * Pure functional, deterministic implementation of the Multi-Scale Geodesic Ray Extractor Quad,
 * operating at Step 38i of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * Extracts all 20 continuous linear geodesic rays traversing a $9 \times 9$ fractal grid:
 * - 9 horizontal row rays: $R_{\text{horiz}, r} = (M_{r, 0}, \dots, M_{r, 8})$ for $r \in [0..8]$
 * - 9 vertical column rays: $R_{\text{vert}, c} = (M_{0, c}, \dots, M_{8, c})$ for $c \in [0..8]$
 * - 1 main diagonal ray ($\searrow$): $R_{\text{main}} = (M_{0, 0}, M_{1, 1}, \dots, M_{8, 8})$
 * - 1 anti-diagonal ray ($\swarrow$): $R_{\text{anti}} = (M_{0, 8}, M_{1, 7}, \dots, M_{8, 0})$
 *
 * Triad Slot Partition Mapping:
 * Each 9-character ray divides strictly into three contiguous 3-letter slots:
 * - $S_0 = R[0..2]$ (slotIndex 0)
 * - $S_1 = R[3..5]$ (slotIndex 1)
 * - $S_2 = R[6..8]$ (slotIndex 2)
 *
 * Power Point Intersections:
 * Rays are evaluated for intersection with the 4 Rule-of-Thirds power points:
 * $(3, 3), (3, 6), (6, 3), (6, 6)$.
 *
 * Complexity:
 * - Time Complexity: $O(N^2)$ where $N = 9$ (linear in the total cell count of 81).
 * - Space Complexity: $O(N^2)$ for the deeply frozen ray and slot collections.
 */

import { MatrixDimensionError } from "../../../domain/errors/index.ts";
import type {
  ExtractGeodesicRaysFn,
  ExtractGeodesicRaysResult,
  GeodesicRay,
  GeodesicRaySlot,
  GeodesicRayType,
  MatrixCoordinate,
} from "./geodesic-ray-extractor.types.ts";

/**
 * The canonical dimension required for geodesic ray extraction.
 */
const MATRIX_SIZE = 9;

/**
 * Coordinate keys for the 4 Rule-of-Thirds power points in a 9x9 grid:
 * $(3, 3), (3, 6), (6, 3), (6, 6)$.
 */
const POWER_POINT_COORDINATES: ReadonlySet<string> = new Set([
  "3,3",
  "3,6",
  "6,3",
  "6,6",
]);

/**
 * Pure helper to test if a coordinate matches any of the 4 Rule-of-Thirds power points.
 *
 * @param row Row index.
 * @param col Column index.
 * @returns True if $(row, col)$ is a power point.
 */
function isPowerPoint(row: number, col: number): boolean {
  return POWER_POINT_COORDINATES.has(`${row},${col}`);
}

/**
 * Pure helper to partition a 9-element vector and coordinate path into three 3-letter slots.
 *
 * Partition formulas:
 * - Slot 0: elements at index 0, 1, 2
 * - Slot 1: elements at index 3, 4, 5
 * - Slot 2: elements at index 6, 7, 8
 *
 * @param vector Full 9-element numerical vector.
 * @param coordinates Full 9-element coordinate sequence.
 * @returns Deeply frozen tuple of three GeodesicRaySlot objects.
 */
function partitionSlots(
  vector: readonly number[],
  coordinates: readonly MatrixCoordinate[]
): readonly [GeodesicRaySlot, GeodesicRaySlot, GeodesicRaySlot] {
  const s0Coords: readonly MatrixCoordinate[] = Object.freeze([
    coordinates[0]!,
    coordinates[1]!,
    coordinates[2]!,
  ]);
  const s0Vector: readonly [number, number, number] = Object.freeze([
    vector[0]!,
    vector[1]!,
    vector[2]!,
  ]);
  const slot0: GeodesicRaySlot = Object.freeze({
    slotIndex: 0,
    vector: s0Vector,
    coordinates: s0Coords,
  });

  const s1Coords: readonly MatrixCoordinate[] = Object.freeze([
    coordinates[3]!,
    coordinates[4]!,
    coordinates[5]!,
  ]);
  const s1Vector: readonly [number, number, number] = Object.freeze([
    vector[3]!,
    vector[4]!,
    vector[5]!,
  ]);
  const slot1: GeodesicRaySlot = Object.freeze({
    slotIndex: 1,
    vector: s1Vector,
    coordinates: s1Coords,
  });

  const s2Coords: readonly MatrixCoordinate[] = Object.freeze([
    coordinates[6]!,
    coordinates[7]!,
    coordinates[8]!,
  ]);
  const s2Vector: readonly [number, number, number] = Object.freeze([
    vector[6]!,
    vector[7]!,
    vector[8]!,
  ]);
  const slot2: GeodesicRaySlot = Object.freeze({
    slotIndex: 2,
    vector: s2Vector,
    coordinates: s2Coords,
  });

  return Object.freeze([slot0, slot1, slot2]);
}

/**
 * Pure helper to build a single GeodesicRay instance.
 *
 * @param id Unique ray identifier.
 * @param type Trajectory classification.
 * @param index Sequence index within its type.
 * @param vector Harvested 9-element numerical vector.
 * @param coordinates Harvested 9-element coordinate trajectory.
 * @returns Deeply frozen GeodesicRay.
 */
function buildRay(
  id: string,
  type: GeodesicRayType,
  index: number,
  vector: readonly number[],
  coordinates: readonly MatrixCoordinate[]
): GeodesicRay {
  const frozenVector = Object.freeze([...vector]);
  const frozenCoordinates = Object.freeze(
    coordinates.map((c) => Object.freeze({ row: c.row, col: c.col }))
  );
  const slots = partitionSlots(frozenVector, frozenCoordinates);
  const intersectsPowerPoint = frozenCoordinates.some((c) =>
    isPowerPoint(c.row, c.col)
  );

  return Object.freeze({
    id,
    type,
    index,
    vector: frozenVector,
    slots,
    coordinates: frozenCoordinates,
    intersectsPowerPoint,
  });
}

/**
 * Immutable implementation record for ExtractGeodesicRaysResult.
 */
export class ExtractGeodesicRaysResultRecord implements ExtractGeodesicRaysResult {
  readonly totalRays: number;
  readonly rays: readonly GeodesicRay[];
  readonly powerPointRays: readonly GeodesicRay[];

  constructor(rays: readonly GeodesicRay[]) {
    this.totalRays = rays.length;
    this.rays = Object.freeze([...rays]);
    this.powerPointRays = Object.freeze(
      rays.filter((r) => r.intersectsPowerPoint)
    );
    Object.freeze(this);
  }

  /**
   * Formats human-readable DevEx inspection string.
   *
   * @example
   * ```typescript
   * console.log(result.toString()); // "ExtractGeodesicRaysResult(totalRays=20, powerPointHits=5)"
   * ```
   */
  toString(): string {
    return `ExtractGeodesicRaysResult(totalRays=${this.totalRays}, powerPointHits=${this.powerPointRays.length})`;
  }

  /**
   * Serializes the result into a plain JSON-compatible dictionary.
   *
   * @returns Serialized plain record.
   */
  toJSON(): Record<string, unknown> {
    return {
      totalRays: this.totalRays,
      rays: this.rays.map((ray) => ({
        id: ray.id,
        type: ray.type,
        index: ray.index,
        vector: [...ray.vector],
        slots: ray.slots.map((slot) => ({
          slotIndex: slot.slotIndex,
          vector: [...slot.vector],
          coordinates: slot.coordinates.map((c) => ({
            row: c.row,
            col: c.col,
          })),
        })),
        coordinates: ray.coordinates.map((c) => ({
          row: c.row,
          col: c.col,
        })),
        intersectsPowerPoint: ray.intersectsPowerPoint,
      })),
      powerPointRays: this.powerPointRays.map((ray) => ray.id),
    };
  }
}

/**
 * Extracts the 20 continuous linear geodesic rays across a $9 \times 9$ fractal grid,
 * partitioning each ray into three contiguous 3-letter slots $[S_0, S_1, S_2]$.
 *
 * Mathematical Slicing Trajectories:
 * - 9 Horizontal rays: $M_{r, c}$ for $c \in [0..8]$ across each row $r \in [0..8]$.
 * - 9 Vertical rays: $M_{r, c}$ for $r \in [0..8]$ across each column $c \in [0..8]$.
 * - 1 Main diagonal ray ($\searrow$): $M_{i, i}$ for $i \in [0..8]$.
 * - 1 Anti-diagonal ray ($\swarrow$): $M_{i, 8 - i}$ for $i \in [0..8]$.
 *
 * Power Point Intersections:
 * Evaluates rays against the Rule-of-Thirds power points $(3, 3), (3, 6), (6, 3), (6, 6)$.
 *
 * Complexity:
 * - Time Complexity: $O(N^2)$ with $N = 9$.
 * - Space Complexity: $O(N^2)$ allocation for frozen ray collections.
 *
 * @param matrix 2D square numerical matrix of dimension $9 \times 9$.
 * @returns Deeply frozen ExtractGeodesicRaysResult with exactly 20 rays.
 * @throws {MatrixDimensionError} If the matrix is empty, non-square, ragged, or has $N \ne 9$.
 *
 * @example
 * ```typescript
 * import { extractGeodesicRays } from "@geometry/matrix-sdk";
 *
 * const result = extractGeodesicRays(matrix9x9);
 * console.log(result.totalRays); // 20
 * console.log(result.powerPointRays.length); // 5
 * console.log(result.toString()); // "ExtractGeodesicRaysResult(totalRays=20, powerPointHits=5)"
 * ```
 */
export function extractGeodesicRays(
  matrix: readonly (readonly number[])[]
): ExtractGeodesicRaysResult {
  if (!matrix || matrix.length < MATRIX_SIZE) {
    throw new MatrixDimensionError({
      message: `Geodesic ray extraction requires a 9x9 matrix, but received ${matrix?.length ?? 0} rows`,
      expectedRows: MATRIX_SIZE,
      actualRows: matrix?.length ?? 0,
      expectedCols: MATRIX_SIZE,
    });
  }

  const rowCount = matrix.length;
  if (rowCount !== MATRIX_SIZE) {
    throw new MatrixDimensionError({
      message: `Geodesic ray extraction requires a 9x9 matrix, but received ${rowCount} rows`,
      expectedRows: MATRIX_SIZE,
      actualRows: rowCount,
      expectedCols: MATRIX_SIZE,
    });
  }

  for (let r = 0; r < MATRIX_SIZE; r++) {
    const row = matrix[r];
    if (!row || row.length !== MATRIX_SIZE) {
      throw new MatrixDimensionError({
        message: `Row ${r} has invalid dimension: expected ${MATRIX_SIZE} columns, but received ${row?.length ?? 0}`,
        expectedRows: MATRIX_SIZE,
        actualRows: MATRIX_SIZE,
        expectedCols: MATRIX_SIZE,
        actualCols: row?.length ?? 0,
      });
    }
  }

  const rays: GeodesicRay[] = [];

  // 1. 9 Horizontal rays (rows 0..8)
  for (let r = 0; r < MATRIX_SIZE; r++) {
    const row = matrix[r]!;
    const vector: number[] = [];
    const coordinates: MatrixCoordinate[] = [];

    for (let c = 0; c < MATRIX_SIZE; c++) {
      vector.push(row[c]!);
      coordinates.push({ row: r, col: c });
    }

    rays.push(
      buildRay(`horizontal-${r}`, "horizontal", r, vector, coordinates)
    );
  }

  // 2. 9 Vertical rays (cols 0..8)
  for (let c = 0; c < MATRIX_SIZE; c++) {
    const vector: number[] = [];
    const coordinates: MatrixCoordinate[] = [];

    for (let r = 0; r < MATRIX_SIZE; r++) {
      const row = matrix[r]!;
      vector.push(row[c]!);
      coordinates.push({ row: r, col: c });
    }

    rays.push(
      buildRay(`vertical-${c}`, "vertical", c, vector, coordinates)
    );
  }

  // 3. 1 Main diagonal ray (SE: \ direction from (0,0) to (8,8))
  {
    const vector: number[] = [];
    const coordinates: MatrixCoordinate[] = [];

    for (let i = 0; i < MATRIX_SIZE; i++) {
      const row = matrix[i]!;
      vector.push(row[i]!);
      coordinates.push({ row: i, col: i });
    }

    rays.push(
      buildRay("main-diagonal", "main-diagonal", 0, vector, coordinates)
    );
  }

  // 4. 1 Anti-diagonal ray (SW: / direction from (0,8) to (8,0))
  {
    const vector: number[] = [];
    const coordinates: MatrixCoordinate[] = [];

    for (let i = 0; i < MATRIX_SIZE; i++) {
      const row = matrix[i]!;
      const col = MATRIX_SIZE - 1 - i;
      vector.push(row[col]!);
      coordinates.push({ row: i, col });
    }

    rays.push(
      buildRay("anti-diagonal", "anti-diagonal", 1, vector, coordinates)
    );
  }

  return new ExtractGeodesicRaysResultRecord(rays);
}

/**
 * Functional alias matching the component quad identity.
 */
export const geodesicRayExtractor: ExtractGeodesicRaysFn = extractGeodesicRays;
