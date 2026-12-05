/**
 * Universal Linguistic Matrix Model (ULMM) - Dynamic Contiguous Chaining Engine Types
 *
 * Models contiguous word chaining across matrix paths where consecutive words
 * satisfy Chebyshev distance ||c_end - c_start||_∞ <= maxDistance.
 */

import type { MatrixCoordinate } from "../calculate-coordinate-distance/index.ts";

export type { MatrixCoordinate };

/**
 * Directed handoff between two consecutive words in a contiguous chain.
 */
export interface ContiguousTransition {
  readonly fromWord: string;
  readonly toWord: string;
  readonly distance: number;
  readonly fromCoord: MatrixCoordinate;
  readonly toCoord: MatrixCoordinate;
}

/**
 * Contiguous multi-word chain sequence.
 */
export interface ContiguousChain {
  readonly words: readonly string[];
  readonly totalGematria: number;
  readonly path: readonly MatrixCoordinate[];
  readonly transitions: readonly ContiguousTransition[];
  readonly phraseHebrew?: string;
}

/**
 * Type alias for ContiguousChain.
 */
export type ContiguousChainResult = ContiguousChain;

/**
 * Configuration options for searching contiguous chains.
 */
export interface ContiguousChainOptions {
  readonly minChainLength?: number;
  readonly maxChainLength?: number;
  readonly maxDistance?: number;
  readonly mustIntersect?: MatrixCoordinate;
  readonly allowedOrientations?: readonly string[];
}

/**
 * General interface for word path inputs (from ray tracing, keystone, or mock objects).
 */
export interface WordPathLike {
  readonly word: string;
  readonly coordinates: readonly MatrixCoordinate[];
  readonly gematriaSum?: number;
  readonly gematria?: number;
  readonly orthographicWord?: string;
  readonly direction?: string;
  readonly algorithmType?: string;
}

/**
 * Parameter object for findContiguousChains.
 */
export interface FindContiguousChainsParams {
  readonly wordPaths: readonly WordPathLike[];
  readonly options?: ContiguousChainOptions;
}
