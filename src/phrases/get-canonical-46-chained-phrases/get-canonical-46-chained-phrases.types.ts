/**
 * Universal Linguistic Matrix Model (ULMM) - Canonical 46 Chained Phrases Types
 *
 * The canonical catalog contains 46 contiguous 2-word chained phrases
 * formed by exact or contiguous physical cell coordinate handoffs on the 4x4 matrix.
 */

import type { MatrixCoordinate } from "../calculate-coordinate-distance/index.ts";

export type { MatrixCoordinate };

/**
 * Exact total count of canonical chained phrases in the catalog: 46.
 */
export const CANONICAL_46_CHAINED_PHRASES_COUNT = 46;

/**
 * Single chained phrase pairing in the canonical catalog.
 */
export interface CanonicalCatalogPair {
  readonly word1: string;
  readonly word2: string;
  readonly phraseHebrew: string;
  readonly combinedPhrase: string;
  readonly gematria: number;
  readonly linkCoordinate: MatrixCoordinate;
  readonly linkDescription: string;
  readonly linkCoordinateDescription: string;
  readonly relationship: string;
  readonly syntacticRelationship: string;
}

/**
 * Type alias for CanonicalCatalogPair.
 */
export type CanonicalChainedPhrase = CanonicalCatalogPair;

/**
 * Parameter object for getCanonical46ChainedPhrases.
 */
export interface GetCanonical46ChainedPhrasesParams {
  readonly filterByWord?: string;
  readonly filterByCoordinate?: MatrixCoordinate;
}
