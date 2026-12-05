/**
 * @file index.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/keyed-columnar-equal-rank-merging
 * @description
 * Public barrel export for the Keyed Columnar Equal Rank Merging Quad (Myszkowski Transposition),
 * operating at Step 37 of the 50-step deciphering lifecycle.
 */

export { KeyedColumnarEqualRankMerging } from "./keyed-columnar-equal-rank-merging.ts";
export type {
  KeyedColumnarMergingConfig,
  EncryptResult,
  DecryptResult,
  KeyedColumnarEqualRankMergingInterface,
} from "./keyed-columnar-equal-rank-merging.types.ts";
