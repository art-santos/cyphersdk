/**
 * 4D Tesseract Rotation Types - 6-Plane SO(4) Rotation
 *
 * In the 4D Euclidean coordinate space R^4, rotations are elements of SO(4).
 * There are 6 canonical coordinate rotation planes spanned by the standard basis vectors:
 * - XY (indices 0, 1)
 * - XZ (indices 0, 2)
 * - YZ (indices 1, 2)
 * - XW (indices 0, 3)
 * - YW (indices 1, 3)
 * - ZW (indices 2, 3)
 */

/**
 * Immutable 4D vector representation.
 */
export interface Vector4D {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
}

/**
 * Type alias for Vector4D backwards compatibility.
 */
export type Vector4 = Vector4D;

/**
 * Flexible input format for 4D vectors: either an object or a tuple / array of numbers.
 */
export type Vector4DInput =
  | Vector4D
  | readonly [number, number, number, number]
  | readonly number[];

/**
 * The 6 canonical coordinate rotation planes in 4-dimensional Euclidean space.
 */
export type RotationPlane4D = "XY" | "XZ" | "YZ" | "XW" | "YW" | "ZW";

/**
 * Rotation angles in radians for each of the 6 canonical 4D rotation planes.
 */
export interface RotationAngles4D {
  readonly xy?: number;
  readonly xz?: number;
  readonly yz?: number;
  readonly xw?: number;
  readonly yw?: number;
  readonly zw?: number;
}

/**
 * Type alias for RotationAngles4D backwards compatibility.
 */
export type Rotation4DAngles = RotationAngles4D;

/**
 * Parameter object for rotate4D.
 */
export interface Rotate4DParams {
  readonly point: Vector4D | readonly [number, number, number, number] | readonly number[];
  readonly plane: RotationPlane4D;
  readonly angle: number;
  readonly theta?: number;
}

/**
 * Parameter object for rotate4DComposite.
 */
export interface Rotate4DCompositeParams {
  readonly point?: Vector4D | readonly [number, number, number, number] | readonly number[] | readonly (Vector4D | readonly [number, number, number, number] | readonly number[])[];
  readonly points?: readonly (Vector4D | readonly [number, number, number, number] | readonly number[])[];
  readonly vertices?: readonly (Vector4D | readonly [number, number, number, number] | readonly number[])[];
  readonly angles: RotationAngles4D;
}

/**
 * Input contract for rotate4D.
 */
export type Rotate4DInput = Rotate4DParams;

/**
 * Return type for rotate4D.
 */
export type Rotate4DResult = Vector4D;
