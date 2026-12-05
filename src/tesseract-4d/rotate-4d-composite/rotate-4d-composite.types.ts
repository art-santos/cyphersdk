/**
 * 4D Tesseract Composite Rotation Types
 *
 * Models composite 4D orthogonal transformations in SO(4) chaining
 * rotations across any or all of the 6 canonical planes:
 * XY, XZ, YZ, XW, YW, ZW.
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
 * Parameter object for rotate4DComposite supporting single point or array of vertices.
 */
export interface Rotate4DCompositeParams {
  readonly point?: Vector4DInput | readonly Vector4DInput[];
  readonly points?: readonly Vector4DInput[];
  readonly vertices?: readonly Vector4DInput[];
  readonly angles: RotationAngles4D;
}

/**
 * Input contract for rotate4DComposite.
 */
export type Rotate4DCompositeInput = Rotate4DCompositeParams;

/**
 * Return type for rotate4DComposite.
 */
export type Rotate4DCompositeResult = Vector4D | readonly Vector4D[];
