/**
 * @file Public barrel exports for Multi-Tier Valid Words Filtration Pipeline Quad
 * @module @geometry/matrix-sdk/linguistics/filter-valid-words
 */

export { filterValidWords, safeModuloRing22 } from "./filter-valid-words.ts";
export type {
  FilterValidWordsOptions,
  FilterValidWordsFn,
  SafeModuloRing22Fn,
} from "./filter-valid-words.types.ts";
