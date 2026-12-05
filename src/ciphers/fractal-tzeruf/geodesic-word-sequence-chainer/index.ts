/**
 * @file index.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer
 * @description
 * Barrel exports for the Geodesic Word Sequence Chainer Quad (Step 38k).
 */

export {
  chainWordSequences,
  geodesicWordSequenceChainer,
  GeodesicChainerResultRecord,
} from "./geodesic-word-sequence-chainer.ts";

export type {
  ChainedPhraseSlot,
  ChainedPhrase,
  GeodesicChainerOptions,
  GeodesicChainerResult,
  ChainWordSequencesFn,
  GeodesicWordSequenceChainerFn,
} from "./geodesic-word-sequence-chainer.types.ts";
