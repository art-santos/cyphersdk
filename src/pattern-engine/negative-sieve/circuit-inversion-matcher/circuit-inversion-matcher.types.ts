import type { Coordinate } from "../../../core/grid/grid.types.ts";
import type { LemmaCard } from "../elimination-sieve/elimination-sieve.types.ts";

/**
 * Matched pair of lemma cards related by 180° central inversion across a matrix grid.
 * Encapsulates the primary lemma card, the centrally inverted partner card,
 * and arithmetic comparison metrics over the Hebrew alphabet ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Mathematical Properties & Invariants:
 * - Central Inversion: Coordinates of `invertedCard` map to `primaryCard` via:
 *   $$r' = R - 1 - r, \quad c' = C - 1 - c$$
 *   where $R = \text{gridDimensions}[0]$ and $C = \text{gridDimensions}[1]$.
 * - Path Symmetry: Supports both forward and reversed coordinate traversal sequences.
 * - Arithmetic Congruence:
 *   $$\text{sumDelta} = |\text{primaryCard.gematria} - \text{invertedCard.gematria}|$$
 *   $$\text{isExactSumMatch} \iff \text{sumDelta} = 0$$
 *   $$\text{isModuloMatch} \iff \text{sumDelta} \equiv 0 \pmod m$$
 * - Deep Immutability: Every instance is deep-frozen via `Object.freeze()`.
 *
 * @example
 * ```typescript
 * const pair: InversionPair = {
 *   primaryCard: cardTop,
 *   invertedCard: cardBottom,
 *   isExactSumMatch: false,
 *   isModuloMatch: true,
 *   sumDelta: 22,
 * };
 * ```
 */
export interface InversionPair {
  /**
   * The reference candidate lemma card in the inversion pairing.
   */
  readonly primaryCard: LemmaCard;

  /**
   * The centrally inverted candidate lemma card satisfying 180° point reflection.
   */
  readonly invertedCard: LemmaCard;

  /**
   * True if both lemma cards have identical gematria valuation sums (`sumDelta === 0`).
   */
  readonly isExactSumMatch: boolean;

  /**
   * True if the gematria difference is congruent to zero modulo the configured modulus:
   * $$(\text{primaryCard.gematria} - \text{invertedCard.gematria}) \equiv 0 \pmod m$$
   * False if no modulus was configured in {@link InversionMatcherOptions}.
   */
  readonly isModuloMatch: boolean;

  /**
   * Absolute difference between the gematria values of the two paired cards:
   * $$|\text{primaryCard.gematria} - \text{invertedCard.gematria}|$$
   */
  readonly sumDelta: number;
}

/**
 * Configuration options for circuit inversion matching across matrix grids.
 */
export interface InversionMatcherOptions {
  /**
   * Spatial dimensions of the host matrix grid as a 2-tuple `[rows, cols]`.
   * For example, a standard $4 \times 4$ cipher matrix uses `[4, 4]`.
   */
  readonly gridDimensions: readonly [rows: number, cols: number];

  /**
   * Optional modulus $m > 0$ for modular congruence verification (e.g. 22 for Ring $\mathbb{Z}/22\mathbb{Z}$).
   * When provided, pairs will be evaluated for $(\text{sumA} - \text{sumB}) \equiv 0 \pmod m$.
   */
  readonly matchGematriaModulo?: number;

  /**
   * If true, restricts returned pairs strictly to those with identical gematria sums (`isExactSumMatch === true`).
   * Defaults to false (emits all geometrically valid inversion pairs).
   */
  readonly requireExactGematria?: boolean;
}

/**
 * Public function contract for circuit inversion matching.
 *
 * Operating at Step 43 of the 50-step deciphering lifecycle.
 * Identifies pairs of geometric lemma cards related by 180° central rotational reflection
 * across the specified grid dimensions.
 *
 * @param cards - Array of candidate lemma cards containing spatial coordinate paths
 * @param options - Configuration options specifying grid dimensions and gematria matching criteria
 * @returns Deeply frozen array of valid {@link InversionPair} records
 */
export type FindCircuitInversionPairsFn = (
  cards: readonly LemmaCard[],
  options: InversionMatcherOptions
) => readonly InversionPair[];
