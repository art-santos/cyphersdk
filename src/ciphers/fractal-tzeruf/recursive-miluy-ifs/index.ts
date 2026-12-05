/**
 * @file index.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/recursive-miluy-ifs
 * @description
 * Barrel exports for the Recursive Miluy d'Miluy IFS Engine Quad (Step 38c).
 */

export {
  expandMiluyRecursive,
  recursiveMiluyIfs,
} from "./recursive-miluy-ifs.ts";

export type {
  RecursiveMiluyNode,
  RecursiveMiluyResult,
  RecursiveMiluyOptions,
  ExpandMiluyRecursiveFn,
} from "./recursive-miluy-ifs.types.ts";
