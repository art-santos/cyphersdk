/**
 * @file index.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/dual-word-cross-tensor
 * @description
 * Barrel exports for the Dual-Word Cross-Tensor Generator Quad (Step 38d).
 */

export {
  generateDualWordMatrix,
  dualWordCrossTensor,
} from "./dual-word-cross-tensor.ts";

export type {
  MatrixOperator,
  DualWordMatrixOptions,
  DualWordMatrixResult,
  GenerateDualWordMatrixFn,
  DualWordCrossTensorFn,
} from "./dual-word-cross-tensor.types.ts";
