/**
 * Matrix Optics & Toroidal Topology Subsystem for @geometry/matrix-sdk.
 *
 * Provides acrostic projections (isolateFirstLetter - Rashei Tevot),
 * telestic projections (isolateLastLetter - Sofei Tevot),
 * medial kernels (isolateCenterLetter - Toch Tevot),
 * functional row lenses (transformIsolatedWord),
 * and toroidal coordinate geometries with full Dihedral D4 group actions.
 *
 * @module @geometry/matrix-sdk/core/optics
 */

export { isolateFirstLetter, type IsolateFirstLetterFn } from "./isolate-first-letter/index.ts";
export { isolateLastLetter, type IsolateLastLetterFn } from "./isolate-last-letter/index.ts";
export { isolateCenterLetter, type CenterLetterOptions, type IsolateCenterLetterFn } from "./isolate-center-letter/index.ts";
export { transformIsolatedWord, type WordTransformFn, type TransformIsolatedWordFn } from "./transform-isolated-word/index.ts";
export {
  wrapToroidalCoordinate,
  rotate90,
  rotate180,
  rotate270,
  reflectHorizontal,
  reflectVertical,
  reflectDiagonal,
  reflectAntiDiagonal,
  type ToroidalCoordinate,
  type WrapToroidalCoordinateFn,
  type MatrixTransformFn,
} from "./toroidal-matrix-geometry/index.ts";
