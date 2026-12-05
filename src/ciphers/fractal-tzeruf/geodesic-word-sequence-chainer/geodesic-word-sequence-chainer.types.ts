/**
 * @file geodesic-word-sequence-chainer.types.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer
 * @description
 * Strict TypeScript type definitions and contracts for the Geodesic Word Sequence Chainer Quad,
 * operating at Step 38k of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic & Kabbalistic Mathematics).
 *
 * Mathematical & Algorithmic Foundations:
 * Given a collection of 20 continuous linear geodesic rays traversing a $9 \times 9$ fractal grid,
 * each ray $R$ is partitioned into three 3-letter consonant slots:
 * - $S_0 = R[0..2]$
 * - $S_1 = R[3..5]$
 * - $S_2 = R[6..8]$
 *
 * For each slot $S_k$, candidate permutations $P(S_k)$ are evaluated in Ring $\mathbb{Z}/22\mathbb{Z}$
 * via multiset branch expansion ($3! = 6$ branches), and queried against the historical Hebrew
 * lexicon database (`geometry/data/lexicon.db`). Contiguous valid slot matches are chained
 * into multi-word phrases (2-word partial chains or complete 3-word sentences).
 *
 * Complexity:
 * - Time Complexity: $O(R \cdot S \cdot 3! \cdot \text{lookup})$ bounded time, where $R \le 20$ rays,
 *   $S = 3$ slots, $3! = 6$ permutations, and SQLite indexed lookup time $O(\log L)$.
 * - Space Complexity: $O(P)$ deeply frozen chained phrase structures in memory.
 */

import type { LexiconEntry } from "../../../../dictionary.ts";
import type { GeodesicRay } from "../geodesic-ray-extractor/geodesic-ray-extractor.types.ts";

/**
 * Deeply immutable record of a single matching word slot within a chained phrase.
 *
 * @example
 * ```typescript
 * const slot: ChainedPhraseSlot = {
 *   slotIndex: 0,
 *   matchedWord: "אלף",
 *   matches: [...],
 *   gematria: 111,
 * };
 * ```
 */
export interface ChainedPhraseSlot {
  /** 0-indexed slot position along the source geodesic ray ($0, 1, 2$). */
  readonly slotIndex: number;
  /** Orthographically normalized Hebrew word surface text. */
  readonly matchedWord: string;
  /** Immutable collection of matching historical lexicon database entries. */
  readonly matches: readonly LexiconEntry[];
  /** Standard Mispar Hechrachi gematria sum of the matched word. */
  readonly gematria: number;
}

/**
 * Deeply immutable multi-word chained phrase assembled across contiguous geodesic ray slots.
 *
 * @example
 * ```typescript
 * const phrase: ChainedPhrase = {
 *   rayId: "horizontal-3",
 *   rayType: "horizontal",
 *   rayIndex: 3,
 *   slots: [...],
 *   assembledText: "נאם יהוה אמת",
 *   isCompleteThreeWordPhrase: true,
 *   isPartialChain: false,
 *   intersectsPowerPoint: true,
 *   totalGematria: 593,
 * };
 * ```
 */
export interface ChainedPhrase {
  /** Identifier of the parent geodesic ray (e.g. `"horizontal-0"`, `"main-diagonal"`). */
  readonly rayId: string;
  /** Geometric trajectory classification of the source ray. */
  readonly rayType: string;
  /** 0-indexed sequence index within the ray's type group. */
  readonly rayIndex: number;
  /** Contiguous sequence of validated word slots forming this phrase. */
  readonly slots: readonly ChainedPhraseSlot[];
  /** Space-delimited surface text assembled from the matched slot words. */
  readonly assembledText: string;
  /** Whether this phrase spans all 3 slots ($S_0, S_1, S_2$) of the ray. */
  readonly isCompleteThreeWordPhrase: boolean;
  /** Whether this phrase is a partial contiguous subchain ($< 3$ words). */
  readonly isPartialChain: boolean;
  /** Whether this phrase pierces any Rule-of-Thirds power points: $(3, 3), (3, 6), (6, 3), (6, 6)$. */
  readonly intersectsPowerPoint: boolean;
  /** Total combined Mispar Hechrachi gematria of all constituent words. */
  readonly totalGematria: number;
}

/**
 * Configuration options for geodesic word sequence chaining.
 */
export interface GeodesicChainerOptions {
  /** Minimum number of consecutive matching words required to form a phrase (default: 2). */
  readonly minConsecutiveWords?: number;
}

/**
 * Immutable result container returned by geodesic word sequence chaining.
 *
 * @example
 * ```typescript
 * import { chainWordSequences, type GeodesicChainerResult } from "@geometry/matrix-sdk";
 *
 * const result: GeodesicChainerResult = chainWordSequences(extractedRays);
 * console.log(result.totalRaysScanned);
 * console.log(result.totalPhrasesDiscovered);
 * console.log(result.completePhrases.length);
 * console.log(result.toString()); // "GeodesicChainerResult(totalRays=20, phrases=14, keystone=4)"
 * ```
 */
export interface GeodesicChainerResult {
  /** Total number of geodesic rays scanned in the matrix. */
  readonly totalRaysScanned: number;
  /** Total count of multi-word phrases discovered across all rays. */
  readonly totalPhrasesDiscovered: number;
  /** Readonly collection of all discovered multi-word phrases. */
  readonly phrases: readonly ChainedPhrase[];
  /** Readonly collection of complete 3-word phrases spanning all ray slots. */
  readonly completePhrases: readonly ChainedPhrase[];
  /** Readonly collection of keystone phrases piercing Rule-of-Thirds power points. */
  readonly keystonePhrases: readonly ChainedPhrase[];
  /** Formats the result into a human-readable DevEx inspection string. */
  toString(): string;
  /** Serializes the result into a plain JSON-compatible dictionary. */
  toJSON(): Record<string, unknown>;
}

/**
 * Functional contract for chaining consecutive valid word sequences across geodesic rays.
 */
export type ChainWordSequencesFn = (
  rays: readonly GeodesicRay[],
  options?: GeodesicChainerOptions
) => GeodesicChainerResult;

/**
 * Functional component alias signature for `chainWordSequences`.
 */
export type GeodesicWordSequenceChainerFn = ChainWordSequencesFn;
